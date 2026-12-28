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
// Two more are attention checks (DACE_CHECKS): one tells the volunteer which number to
// choose, the other is a sentence nobody could be unsure of, scrambled and plain by turns.
// They are logged like any card, under the verb `attention_check`, and consolidation
// scores them by the feature (checkRight in scripts/lib/consolidate.mjs). They come at
// places that change from round to round, and the volunteer is never told how they did.
//
// A card that waits for another (window.daceGate) comes a few cards after it, and only
// if this volunteer rated that one DACE_GATE_MIN or more, as for the panel.
// Where a volunteer is in a round follows from how many cards they have answered, so
// nothing about it is stored.

window.DACE_ROUND = 20;
window.DACE_ROUND_ANCHORS = [0, 8, 15];  // places in the round: clear, middling, clear
window.DACE_ROUND_CHECKS = [[4, 12], [6, 11], [5, 13]]; // places of the two checks, round by round
window.DACE_ROUND_TARGET = 3;            // answers wanted for each card of the pool
window.DACE_ROUND_GAP = 4;               // a waiting card comes this many cards after the one it waits for

// The attention checks, key -> { key, feature, html }. `tell_<n>_<i>` is right at exactly n,
// `odd_<i>` at 3 or less, `plain_<i>` at 5 or more. Never reword one under the same id.
window.DACE_CHECK_VERB = "attention_check";
window.DACE_CHECKS = (function () {
  const b = (s) => s.replace(/\*(.+?)\*/, "<strong>$1</strong>");
  const TELL = ["Please choose *N* for this one.", "This one is a check: choose *N*.", "No sentence this time. Please choose *N*.",
    "To show that you are reading, choose *N*.", "Whatever you think of this card, choose *N*.", "For this card, please choose *N*."];
  const ODD = ["Door the she *opened*.", "Letter he the twice *read*.", "*Went* the they home children early.", "Her *made* for sister tea she.",
    "Of *lost* she keys the.", "The at *barked* postman dog the.", "To *walked* work he the.", "Cold *was* soup the very.",
    "We train the *missed* last.", "Garden the in children the *played*.", "*Bought* a he yesterday coat.", "Phone her *ringing* the was."];
  const PLAIN = ["She *opened* the door.", "He *read* the letter twice.", "The children *went* home early.", "She *made* tea for her sister.",
    "He *lost* his keys.", "The dog *barked* at the postman.", "He *walked* to work.", "The soup *was* very cold.",
    "We *missed* the last train.", "The children *played* in the garden.", "He *bought* a coat yesterday.", "Her phone was *ringing*."];
  const out = {}, add = (feature, text) => { const key = window.DACE_CHECK_VERB + "|" + feature; out[key] = { key, feature, html: b(text) }; return key; };
  const nums = [2, 6, 3, 5], tell = [], sentence = [];
  for (let i = 0; i < TELL.length * nums.length; i++) {
    const n = nums[(i + Math.floor(i / 12)) % nums.length], w = i % TELL.length;
    tell.push(add(`tell_${n}_${w + 1}`, TELL[w].replace("*N*", "*" + n + "*")));
  }
  // a scrambled sentence and its plain version are half the list apart
  for (let i = 0; i < ODD.length; i++) sentence.push(add(`odd_${i + 1}`, ODD[i]), add(`plain_${(i + 6) % PLAIN.length + 1}`, PLAIN[(i + 6) % PLAIN.length]));
  window.DACE_CHECK_ORDER = tell.map((t, i) => (i % 2 ? [t, sentence[i]] : [sentence[i], t]));
  return out;
})();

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
    const round = Math.floor(done / window.DACE_ROUND), places = window.DACE_ROUND_CHECKS;
    const check = (window.DACE_CHECK_ORDER[round] || [])[places[round % places.length].indexOf(done % window.DACE_ROUND)];
    if (check && judged[check] === undefined) return check;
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
      if (key && !window.DACE_CHECKS[key]) recent = recent.concat(verbOf.get(key)).slice(-window.DACE_ROUND + 1);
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
