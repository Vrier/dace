// judge-rounds.js — which card a volunteer is given next (PLAN.md, "Two kinds of
// judge"). Pure: no page, no network, so npm test can run it. The page is
// src/judge-volunteer.jsx.
//
// A volunteer works in rounds of DACE_ROUND cards. In each round three are anchors
// (data/gold_candidates.csv): the same ones in the same order for everybody, so that
// volunteers with no other card in common can still be compared. The rest are drawn at
// random from the cards that the fewest volunteers have answered: first those in
// data/volunteer_pool.csv with fewer than DACE_ROUND_TARGET answers, then any card.
//
// A card that waits for another (window.daceGate) comes a few cards after it, and only
// if this volunteer rated that one DACE_GATE_MIN or more, as for the panel.
// Where a volunteer is in a round follows from how many cards they have answered, so
// nothing about it is stored.

window.DACE_ROUND = 20;
window.DACE_ROUND_ANCHORS = [0, 8, 15];  // places in the round: clear, middling, clear
window.DACE_ROUND_TARGET = 3;            // answers wanted for each card of the pool
window.DACE_ROUND_GAP = 4;               // a waiting card comes this many cards after the one it waits for

// everybody's anchors, in one fixed order: clear, middling, clear, clear, middling, clear …
window.daceAnchorOrder = function (clear, middling) {
  let a = 20261228;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (xs) => { const o = [...xs].sort(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const c = mix(clear), m = mix(middling), out = [];
  while (c.length || m.length) for (const from of [c, m, c]) if (from.length) out.push(from.shift());
  return out;
};

// cells: [{ key, verb }] every card, key = "verb|feature"; pool: Set of keys;
// anchors: daceAnchorOrder(…); depOf(key) → the key it waits for, or null; rnd() → [0, 1)
// Returns { next(done, judged, counts) → key or null }: done = cards answered so far,
// judged = { key: response }, counts = { key: volunteers who have answered it }.
window.daceRounds = function ({ cells, pool, anchors, depOf, gateMin, rnd }) {
  const random = rnd || Math.random;
  const isAnchor = new Set(anchors);
  const verbOf = new Map(cells.map((c) => [c.key, c.verb]));
  const inPool = cells.filter((c) => pool.has(c.key) && !isAnchor.has(c.key));
  const others = cells.filter((c) => !pool.has(c.key) && !isAnchor.has(c.key));
  let waiting = [];   // [{ key, after }] cards whose own card has been given out
  let recent = [];    // the last predicates shown, so that none comes twice in a round
  const passes = (key, judged) => { const d = depOf(key); return !d || Number(judged[d]) >= gateMin; };

  // at random among the least answered of xs; the predicates just seen only if nothing else is left
  function least(xs, judged, counts) {
    for (const fresh of [true, false]) {
      let best = [], low = Infinity;
      for (const c of xs) {
        if (judged[c.key] !== undefined || waiting.some((w) => w.key === c.key)) continue;
        if (fresh && recent.includes(c.verb)) continue;
        const d = depOf(c.key);
        if (d && judged[d] !== undefined && !passes(c.key, judged)) continue; // rated out
        const n = counts[c.key] || 0;
        if (n < low) { low = n; best = [c]; } else if (n === low) best.push(c);
      }
      if (best.length) return best[Math.floor(random() * best.length)].key;
    }
    return null;
  }

  function choose(done, judged, counts) {
    if (window.DACE_ROUND_ANCHORS.includes(done % window.DACE_ROUND)) {
      const a = anchors.find((k) => judged[k] === undefined);
      if (a) return a;
    }
    waiting = waiting.filter((w) => judged[w.key] === undefined && (judged[depOf(w.key)] === undefined || passes(w.key, judged)));
    const ready = waiting.find((w) => done >= w.after && judged[depOf(w.key)] !== undefined);
    if (ready) { waiting = waiting.filter((w) => w !== ready); return ready.key; }
    const key = least(inPool.filter((c) => (counts[c.key] || 0) < window.DACE_ROUND_TARGET), judged, counts) || least(others.concat(inPool), judged, counts);
    if (!key) {
      const w = waiting.find((x) => judged[depOf(x.key)] !== undefined) || null; // nothing else left: don't keep it back
      if (w) waiting = waiting.filter((x) => x !== w);
      return w ? w.key : anchors.find((k) => judged[k] === undefined) || null;
    }
    const dep = depOf(key);
    if (dep && judged[dep] === undefined) { waiting.push({ key, after: done + window.DACE_ROUND_GAP }); return dep; }
    return key;
  }

  return {
    next(done, judged, counts) {
      const key = choose(done, judged, counts || {});
      if (key) recent = recent.concat(verbOf.get(key)).slice(-window.DACE_ROUND + 1);
      return key;
    },
  };
};

// How far the volunteers are with the pool: { cards, full, got, wanted, share }
window.dacePoolProgress = function (pool, counts) {
  let full = 0, got = 0;
  for (const k of pool) { const n = Math.min(counts[k] || 0, window.DACE_ROUND_TARGET); got += n; if (n === window.DACE_ROUND_TARGET) full++; }
  const cards = pool.size;
  const wanted = cards * window.DACE_ROUND_TARGET;
  return { cards, full, got, wanted, share: wanted ? got / wanted : 0 };
};
