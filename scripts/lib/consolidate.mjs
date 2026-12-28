// consolidate.mjs — turn the judgement log into DACE's cell values (PLAN.md,
// "Judgement data" and "The 1–7 scale"). Pure: no file access, so npm test can run it
// on a fixture. scripts/consolidate.mjs does the reading and writing.
//
// Every card but the derived nominal is RATED from 1 to 7. For each cell, in order:
//   adjudicated  an entry in data/adjudications.csv (Thomas's decision) wins;
//   — people have answered it —
//   rated        …but `cutoffs` in data/consolidation.json is null, so a rating doesn't
//                stand for a value yet: the ratings go into cells.csv, the value stays;
//   consensus    ≥ min_judges answers, ≥ majority of them within `spread` of the median;
//   provisional  fewer judges than that, all within `spread` of the median;
//   contested    judged but split — keeps its current value until adjudicated;
//   — nobody has answered it —
//   llm          the language models' first pass, if `llm_first_pass` is on, the
//                cut-offs are set and ≥ min_models models answered: the median over models;
//   estimated / coded / unjudged   the current value stands: an estimate (row marked
//                "features estimated"), Thomas's pre-Judge coding, or blank;
//   lexical / na  phrasal, be_copula, and cells with no form to test — never judged.
//   (na also covers a harmonic card whose sentence with the modal was rated out.)
// With cut-offs, a median ≥ acceptable_min is 1, ≤ unacceptable_max is 0, and 5
// (marginal) in between; weak_island and stative flip 1 and 0. The nominal card is Yes /
// No: value by majority, consensus if ≥ majority of ≥ min_judges agree.
//
// A usable answer is each judge's latest `judge` event for the cell that is not a
// repeat, not `clear`, not Can't judge, legal on the card (a three-point answer to a
// card that is now rated is kept in the log but not used), on the current version of
// its frame, from a judge who isn't excluded (author, listed in `exclude`, failing the
// gold cells, or a language model — register variety "LLM: …"). Models never count as
// people. A model that answered under several judge codes counts once (its variety up to
// the first comma names it), with its latest code.
//
// VOLUNTEERS (codes V001 …; PLAN.md, "Two kinds of judge") rate a part of the cards each.
// Their answers never decide a cell or count towards min_judges: a cell gets their number
// and median (vol_n, vol_median) beside the panel's, and the report says how the two groups
// compare where both have answered. `ratings` lists every usable rating by a person, one a
// row, for a model of the judges and the cards, which is the way to use partial sets.
import { krippendorffAlpha, pairwiseAgreement } from './agreement.mjs';

export const STATUSES = ['adjudicated', 'consensus', 'provisional', 'contested', 'rated', 'llm', 'estimated', 'coded', 'unjudged', 'lexical', 'na'];
export const RATINGS = ['1', '2', '3', '4', '5', '6', '7'];
const YESNO = ['acceptable', 'unacceptable'];
export const DEFAULT_CONFIG = {
  cutoffs: null, min_judges: 3, majority: 0.75, spread: 1, current_frames_only: true, use_legacy: true,
  min_gold_accuracy: 0.8, min_gold_seen: 10, author: [], exclude_author: false,
  exclude: [], llm_first_pass: false, min_models: 2, volunteer_min_gold_seen: 6, min_checks_seen: 2, min_check_accuracy: 0.75,
};

/** Is this the code of a volunteer (V001 …)? */
export const isVolunteer = (judge) => /^V\d+$/.test(judge || '');

const round2 = (x) => Math.round(x * 100) / 100;
export const median = (xs) => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const sd = (xs) => { if (xs.length < 2) return 0; const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); };

/** The feature value a (median) rating stands for, given the cut-offs: "1" / "0" / "5". */
export function ratingValue(fk, r, inverted, cutoffs) {
  if (r > cutoffs.unacceptable_max && r < cutoffs.acceptable_min) return '5';
  const has = r >= cutoffs.acceptable_min;
  return (inverted.includes(fk) ? !has : has) ? '1' : '0';
}
const yesNoValue = (resp) => (resp === 'acceptable' ? '1' : '0');

/** Does an answer meet a gold cell's expectation? null = a middling cell, not scored. */
export function goldRight(expected, resp) {
  if (expected === 'marginal') return null;
  if (RATINGS.includes(resp)) return expected === 'acceptable' ? Number(resp) >= 5 : Number(resp) <= 3;
  return resp === expected;
}

/** Is this the answer an attention check asks for (src/judge-rounds.js)? null = says nothing either way. */
export const CHECK_VERB = 'attention_check';
export function checkRight(feature, resp) {
  const tell = /^tell_(\d)_/.exec(feature);
  if (tell) return resp === tell[1];
  if (!RATINGS.includes(resp)) return null; // Can't judge
  return /^odd_/.test(feature) ? Number(resp) <= 3 : /^plain_/.test(feature) ? Number(resp) >= 5 : null;
}

/** The model behind an LLM judge's register variety: "LLM: Opus 5.6, prompt …" → "Opus 5.6". */
export const modelOf = (variety) => ((variety || '').match(/^LLM\b:?\s*([^,]*)/i) || [])[1]?.trim() || null;

/** Signs of haste, reported and never acted on: median seconds between one answer and the
 *  next (pauses over five minutes left out; the server's clock), and the share of the ratings
 *  that are the judge's commonest one. */
function habits(events) {
  const at = events.map((e) => Date.parse(String(e.at || '').replace(' ', 'T'))).filter((t) => !Number.isNaN(t)).sort((a, b) => a - b);
  const gaps = at.slice(1).map((t, i) => (t - at[i]) / 1000).filter((g) => g <= 300);
  const rs = events.map((e) => e.response).filter((r) => RATINGS.includes(r)), tally = {};
  for (const r of rs) tally[r] = (tally[r] || 0) + 1;
  return { seconds: gaps.length >= 10 ? round2(median(gaps)) : null, sameShare: rs.length >= 10 ? round2(Math.max(...Object.values(tally)) / rs.length) : null };
}

/**
 * data:      buildData() result (predicates, binaryCols, header, gold)
 * frames:    { item(fk, p) → item id or null, version(item) → number, rated(fk) → bool,
 *              gate: { fk: fk of the sentence it depends on }, gateMin,
 *              gateOf(fk, p) → the card this cell waits for, or null (optional: without it, gate),
 *              unjudged: [...], inverted: [...], inapplicable(verb, fk, p) → bool }
 * events:    rows of events.csv (strings), oldest first
 * adjudications: rows of data/adjudications.csv
 * config:    data/consolidation.json, over DEFAULT_CONFIG
 * register:  rows of judges.csv (judge, variety, …), optional
 * writeCsv:  (predicates, judgementsMap) → predicates.csv text (src/csv-export.js)
 */
export function consolidate({ data, frames, events, adjudications, config, writeCsv, register }) {
  const cfg = { ...DEFAULT_CONFIG, ...(config || {}) };
  const { predicates, binaryCols } = data;
  const key = (v, f) => v + '|' + f;
  const authors = new Set(cfg.author || []);
  const listed = new Set(cfg.exclude || []);
  const models = new Map(); // LLM judge code -> model name
  for (const j of register || []) if (/^LLM\b/i.test(j.variety || '')) models.set(j.judge, modelOf(j.variety) || j.judge);

  // ---- latest non-repeat judge event per (judge, cell); repeats kept aside ----
  const latest = new Map(); // judge -> Map(cell -> event)
  const repeats = [];
  const history = new Map(); // judge|cell -> [non-repeat judge events], for the retest
  const notes = new Map(); // cell -> [{judge, text}]
  const marks = { flag: new Map(), reading: new Map() }; // cell -> Set(judge)
  const mark = (kind, cell, judge, on) => { const m = marks[kind]; if (!m.has(cell)) m.set(cell, new Set()); m.get(cell)[on ? 'add' : 'delete'](judge); };
  events.forEach((e, i) => {
    e._i = i;
    const cell = key(e.verb, e.feature);
    if (e.kind === 'judge') {
      if (Number(e.repeat) > 0) { repeats.push(e); return; }
      if (!latest.has(e.judge)) latest.set(e.judge, new Map());
      latest.get(e.judge).set(cell, e); // events arrive oldest first: later overwrites
      const hk = e.judge + '|' + cell;
      if (!history.has(hk)) history.set(hk, []);
      history.get(hk).push(e);
    } else if (e.kind === 'note') {
      const list = (notes.get(cell) || []).filter((n) => n.judge !== e.judge);
      if (e.response) list.push({ judge: e.judge, text: e.response });
      notes.set(cell, list);
    } else if (e.kind === 'flag' || e.kind === 'unflag') mark('flag', cell, e.judge, e.kind === 'flag');
    else if (e.kind === 'reading' || e.kind === 'unreading') mark('reading', cell, e.judge, e.kind === 'reading');
  });
  const legal = (fk, resp) => (frames.rated(fk) ? RATINGS : YESNO).includes(resp);

  // ---- judges: gold accuracy, retest, exclusion ----
  const judgeInfo = {};
  for (const [j, cells] of latest) {
    let goldSeen = 0, right = 0, checksSeen = 0, checksRight = 0;
    const ratings = [];
    for (const [cell, e] of cells) {
      const fk = cell.slice(cell.lastIndexOf('|') + 1);
      if (e.verb === CHECK_VERB) {
        const ok = e.response === 'clear' ? null : checkRight(fk, e.response);
        if (ok !== null) { checksSeen++; if (ok) checksRight++; }
        continue;
      }
      if (RATINGS.includes(e.response) && frames.rated(fk)) ratings.push(Number(e.response));
      const exp = data.gold[cell];
      if (exp === undefined || !legal(fk, e.response)) continue;
      const ok = goldRight(exp, e.response);
      if (ok === null) continue;
      goldSeen++;
      if (ok) right++;
    }
    judgeInfo[j] = { judge: j, checksSeen, checksRight, ...habits([...cells.values()].filter((e) => e.verb !== CHECK_VERB)), goldSeen, goldAccuracy: goldSeen ? right / goldSeen : null, retest: 0, retestAgree: 0, retestShift: null, excluded: null, used: 0,
      volunteer: isVolunteer(j), ratings: ratings.length, meanRating: ratings.length ? round2(mean(ratings)) : null, model: models.get(j) || null };
    if (models.has(j)) judgeInfo[j].excluded = 'LLM';
    else if (listed.has(j)) judgeInfo[j].excluded = 'listed';
    else if (authors.has(j) && cfg.exclude_author) judgeInfo[j].excluded = 'author';
    else if (checksSeen >= cfg.min_checks_seen && checksRight / checksSeen < cfg.min_check_accuracy) judgeInfo[j].excluded = 'attention';
    else if (goldSeen >= (isVolunteer(j) ? cfg.volunteer_min_gold_seen : cfg.min_gold_seen) && right / goldSeen < cfg.min_gold_accuracy) judgeInfo[j].excluded = 'gold';
  }
  // retest: a repeat agrees if it is within `spread` of the answer it repeats; the shift
  // (repeat minus first answer, averaged) shows a judge drifting up or down the scale
  const shifts = {};
  for (const r of repeats) {
    const before = (history.get(r.judge + '|' + key(r.verb, r.feature)) || []).filter((e) => e._i < r._i && e.item === r.item && e.frame_v === r.frame_v);
    const orig = before[before.length - 1], info = judgeInfo[r.judge];
    if (!orig || !info || !legal(r.feature, r.response) || !legal(r.feature, orig.response)) continue;
    info.retest++;
    if (frames.rated(r.feature)) {
      const d = Number(r.response) - Number(orig.response);
      (shifts[r.judge] = shifts[r.judge] || []).push(d);
      if (Math.abs(d) <= cfg.spread) info.retestAgree++;
    } else if (orig.response === r.response) info.retestAgree++;
  }
  for (const [j, ds] of Object.entries(shifts)) judgeInfo[j].retestShift = round2(mean(ds));

  // ---- usable answers per cell: people in `usable`, models in `byModel` ----
  const usable = new Map(); // cell -> [{judge, response, sentence}]  (Can't judge included)
  const byModel = new Map(); // cell -> Map(model -> event)
  const byVolunteers = new Map(); // cell -> [rating]
  const personRatings = []; // every usable rating by a person: { judge, group, verb, feature, item, rating, … }
  let droppedFrames = 0, droppedScale = 0, legacyUsed = 0;
  // null if the event is on the frame in use, else 'frame'
  const stale = (fk, p, e) => {
    if (Number(e.frame_v) === 0) return cfg.use_legacy ? null : 'frame';
    if (!cfg.current_frames_only) return null;
    const item = frames.item(fk, p);
    return e.item !== item || Number(e.frame_v) !== frames.version(item) ? 'frame' : null;
  };
  for (const [j, cells] of latest) {
    const model = models.get(j);
    if (judgeInfo[j].excluded && !(model && !listed.has(j))) continue;
    for (const [cell, e] of cells) {
      if (e.response === 'clear') continue;
      const cut = cell.lastIndexOf('|'), verb = cell.slice(0, cut), fk = cell.slice(cut + 1);
      const p = data.byVerb.get(verb);
      if (!p || !binaryCols.includes(fk)) continue;
      if (e.response !== 'cant_judge' && !legal(fk, e.response)) { droppedScale++; continue; }
      if (stale(fk, p, e)) { droppedFrames++; continue; }
      if (model) {
        if (!byModel.has(cell)) byModel.set(cell, new Map());
        const m = byModel.get(cell), had = m.get(model);
        if (!had || had._i < e._i) m.set(model, e);
        continue;
      }
      const isRated = frames.rated(fk) && e.response !== 'cant_judge';
      if (isRated) personRatings.push({ judge: j, group: isVolunteer(j) ? 'volunteer' : 'panel', verb, feature: fk, item: e.item, frame_v: e.frame_v,
        rating: Number(e.response), anchor: Number(e.gold) > 0 ? 1 : 0, _i: e._i, at: e.at || '' });
      if (isVolunteer(j)) {
        if (isRated) { if (!byVolunteers.has(cell)) byVolunteers.set(cell, []); byVolunteers.get(cell).push(Number(e.response)); }
        judgeInfo[j].used++;
        continue;
      }
      if (Number(e.frame_v) === 0) legacyUsed++;
      if (!usable.has(cell)) usable.set(cell, []);
      usable.get(cell).push({ judge: j, response: e.response, sentence: e.sentence });
      judgeInfo[j].used++;
    }
  }

  // the place of each rating in its judge's own sequence (use of the scale can drift)
  const place = {};
  for (const x of personRatings.sort((a, b) => a._i - b._i)) { x.nth = place[x.judge] = (place[x.judge] || 0) + 1; delete x._i; }

  // ---- cells ----
  const typical = new Map(); // cell -> people's median rating or majority answer
  const adj = new Map(adjudications.map((a) => [key(a.verb, a.feature), a]));
  const rows = [], contested = [], decided = {}, changed = [];
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  const alphaUnits = [], yesNo = { cells: 0, agree: 0 };
  const byJudge = {}; // judge -> { cell: answer } for pairwise agreement
  const authorVsOthers = { overlap: 0, agree: 0 };
  const volUnits = [], volVsPanel = { overlap: 0, agree: 0, shift: 0 }; // volunteers' median against the panel's
  const near = (a, b) => (RATINGS.includes(String(a)) ? Math.abs(Number(a) - Number(b)) <= cfg.spread : a === b);
  const tallyOf = (list) => { const t = {}; for (const x of list) t[x] = (t[x] || 0) + 1; return t; };
  const topOf = (list) => Object.entries(tallyOf(list)).sort((a, b) => b[1] - a[1])[0];
  // the models' answer to a cell: { n, median } for ratings, { n, top } for Yes / No
  const modelAnswer = (cell, fk) => {
    const es = [...(byModel.get(cell) || new Map()).values()].filter((e) => legal(fk, e.response));
    if (!es.length) return null;
    return frames.rated(fk) ? { n: es.length, median: median(es.map((e) => Number(e.response))) } : { n: es.length, top: topOf(es.map((e) => e.response)) };
  };

  for (const p of predicates) {
    const estimatedRow = /features estimated/i.test(p.notes || '');
    for (const fk of binaryCols) {
      const cell = key(p.verb, fk);
      const current = p[fk] === null || p[fk] === undefined ? '' : String(p[fk]);
      const na = frames.inapplicable(p.verb, fk, p), lexical = frames.unjudged.includes(fk);
      const item = lexical || na ? null : frames.item(fk, p);
      const row = { verb: p.verb, feature: fk, value: current, status: '', n: 0, agreement: '', frame_v: item ? frames.version(item) : '', median: '', mean: '', sd: '', llm_n: 0, llm_median: '', vol_n: 0, vol_median: '' };
      if (lexical) row.status = 'lexical';
      else if (na) row.status = 'na';
      else {
        const rs = usable.get(cell) || [];
        const votes = rs.filter((r) => r.response !== 'cant_judge');
        const cant = rs.length - votes.length, n = votes.length;
        const rated = frames.rated(fk);
        const llm = modelAnswer(cell, fk);
        if (llm) { row.llm_n = llm.n; if (rated) row.llm_median = llm.median; }
        const vs = byVolunteers.get(cell);
        if (vs) {
          Object.assign(row, { vol_n: vs.length, vol_median: median(vs) });
          if (vs.length >= 2) volUnits.push(vs);
        }
        row.n = n;
        let value = null, share = 0, md = null;
        if (n && rated) {
          const xs = votes.map((v) => Number(v.response));
          md = median(xs);
          Object.assign(row, { median: md, mean: round2(mean(xs)), sd: round2(sd(xs)) });
          share = xs.filter((x) => Math.abs(x - md) <= cfg.spread).length / n;
          value = cfg.cutoffs ? ratingValue(fk, md, frames.inverted, cfg.cutoffs) : null;
          typical.set(cell, md);
          if (vs) { volVsPanel.overlap++; volVsPanel.shift += median(vs) - md; if (Math.abs(median(vs) - md) <= cfg.spread) volVsPanel.agree++; }
          if (n >= 2) alphaUnits.push(xs);
        } else if (n) {
          const top = topOf(votes.map((v) => v.response));
          share = top[1] / n;
          value = yesNoValue(top[0]);
          typical.set(cell, top[0]);
          if (n >= 2) { yesNo.cells++; if (share === 1) yesNo.agree++; }
        }
        if (n) row.agreement = round2(share);
        for (const v of votes) (byJudge[v.judge] = byJudge[v.judge] || {})[cell] = v.response;
        const authorVote = votes.find((v) => authors.has(v.judge));
        const others = votes.filter((v) => !authors.has(v.judge)).map((v) => v.response);
        if (authorVote && others.length) {
          authorVsOthers.overlap++;
          if (near(authorVote.response, rated ? median(others.map(Number)) : topOf(others)[0])) authorVsOthers.agree++;
        }

        // a harmonic card depends on the sentence with the modal, a card built on the
        // that-clause on the plain clause: out there, n/a here
        const dep = frames.gateOf ? frames.gateOf(fk, p) : frames.gate[fk];
        const depVotes = dep ? (usable.get(key(p.verb, dep)) || []).filter((r) => RATINGS.includes(r.response)).map((r) => Number(r.response)) : [];
        const depLlm = dep ? modelAnswer(key(p.verb, dep), dep) : null;
        const gatedOut = dep && !n && (depVotes.length ? median(depVotes) < frames.gateMin
          : !!depLlm && cfg.llm_first_pass && depLlm.n >= cfg.min_models && depLlm.median < frames.gateMin);

        const keep = () => { row.status = current === '' ? 'unjudged' : estimatedRow ? 'estimated' : 'coded'; };
        if (adj.has(cell)) { row.status = 'adjudicated'; row.value = String(adj.get(cell).value); }
        else if (gatedOut) { row.status = 'na'; if (frames.gate[fk]) row.value = ''; }  // a that-gated cell keeps its coded value
        else if (n === 0) {
          const first = llm && cfg.llm_first_pass && cfg.cutoffs && llm.n >= cfg.min_models
            ? (rated ? ratingValue(fk, llm.median, frames.inverted, cfg.cutoffs) : llm.top[1] / llm.n > 0.5 ? yesNoValue(llm.top[0]) : null) : null;
          if (first !== null) { row.status = 'llm'; row.value = first; } else keep();
        }
        else if (value === null) row.status = 'rated';
        else if (n >= cfg.min_judges && share >= cfg.majority) { row.status = 'consensus'; row.value = value; }
        else if (n < cfg.min_judges && share === 1) { row.status = 'provisional'; row.value = value; }
        else {
          row.status = 'contested';
          contested.push({ verb: p.verb, feature: fk, current, tally: tallyOf(votes.map((v) => v.response)), median: md, cant, n,
            sentences: [...new Set(rs.map((r) => r.sentence).filter(Boolean))],
            responses: rs.map((r) => `${r.judge}: ${r.response}`),
            notes: notes.get(cell) || [], flagged: [...(marks.flag.get(cell) || [])], reading: [...(marks.reading.get(cell) || [])] });
        }
      }
      counts[row.status]++;
      if (['adjudicated', 'consensus', 'provisional', 'llm'].includes(row.status) || (row.status === 'na' && row.value !== current)) decided[cell] = row.value;
      if (row.value !== current) changed.push({ verb: p.verb, feature: fk, from: current, to: row.value, status: row.status });
      rows.push(row);
    }
  }

  // judges left out, against the typical answer of those counted (cells both answered)
  for (const [j, cells] of latest) {
    const info = judgeInfo[j];
    if (!info.excluded) continue;
    info.vsMajority = { overlap: 0, agree: 0 };
    for (const [cell, e] of cells) {
      const cut = cell.lastIndexOf('|'), fk = cell.slice(cut + 1), p = data.byVerb.get(cell.slice(0, cut));
      if (!p || !typical.has(cell) || !legal(fk, e.response) || stale(fk, p, e)) continue;
      info.vsMajority.overlap++;
      if (near(e.response, typical.get(cell))) info.vsMajority.agree++;
    }
  }

  // sentences that people found better on another reading: the frame may need work
  const readings = {};
  for (const [cell, js] of marks.reading) {
    const fk = cell.slice(cell.lastIndexOf('|') + 1), k = [...js].filter((j) => !models.has(j) && !isVolunteer(j)).length;
    if (k) readings[fk] = (readings[fk] || 0) + k;
  }

  if (volVsPanel.overlap) volVsPanel.shift = round2(volVsPanel.shift / volVsPanel.overlap);

  // rows with no estimated cell left lose their "features estimated" note: hand
  // csv-export every cell of such a row, which is its rule for dropping it
  const stillEstimated = new Set(rows.filter((r) => ['estimated', 'llm', 'rated'].includes(r.status)).map((r) => r.verb));
  const judgements = { ...decided };
  for (const p of predicates) {
    if (!/features estimated/i.test(p.notes || '') || stillEstimated.has(p.verb)) continue;
    for (const fk of binaryCols) if (judgements[key(p.verb, fk)] === undefined) judgements[key(p.verb, fk)] = p[fk] === null ? '' : String(p[fk]);
  }
  const csv = writeCsv(predicates, judgements);

  const COLS = ['verb', 'feature', 'value', 'status', 'n', 'agreement', 'frame_v', 'median', 'mean', 'sd', 'llm_n', 'llm_median', 'vol_n', 'vol_median'];
  const cellsCsv = [COLS.join(','), ...rows.map((r) => COLS.map((c) => r[c]).join(','))].join('\n') + '\n';

  return {
    csv, cellsCsv, rows, contested, changed, counts, ratings: personRatings,
    summary: {
      events: events.length, judges: Object.values(judgeInfo), droppedFrames, droppedScale, legacyUsed,
      alpha: krippendorffAlpha(alphaUnits, 'ordinal'), alphaUnits: alphaUnits.length, yesNo,
      pairs: Object.values(pairwiseAgreement(byJudge, near)), authorVsOthers, readings,
      volunteers: { alpha: krippendorffAlpha(volUnits, 'ordinal'), alphaUnits: volUnits.length, cells: byVolunteers.size, vsPanel: volVsPanel },
    },
  };
}

/** judgements/contested.md — one section per contested cell, for adjudication. */
export function renderContested(contested) {
  if (!contested.length) return '# Contested cells\n\nNone.\n';
  const out = ['# Contested cells', '',
    `${contested.length} cell(s) where the judges split. Decide each in data/adjudications.csv`,
    '(verb,feature,value,rationale,date) and run npm run consolidate again.', ''];
  for (const c of contested) {
    out.push(`## ${c.verb} · ${c.feature}`, '');
    for (const s of c.sentences) out.push(`> ${s}`, '');
    out.push(`- Answers: ${Object.entries(c.tally).map(([v, k]) => `${v} × ${k}`).join(', ')}` + (c.median !== null ? `; median ${c.median}` : '') +
      (c.cant ? `; can't judge × ${c.cant}` : '') + ` (current value ${c.current})`);
    out.push(`- Responses: ${c.responses.join('; ')}`);
    if (c.flagged.length) out.push(`- Flagged by ${c.flagged.join(', ')}`);
    if (c.reading.length) out.push(`- Better on another reading: ${c.reading.join(', ')}`);
    for (const n of c.notes) out.push(`- Note (${n.judge}): ${n.text}`);
    out.push('');
  }
  return out.join('\n');
}
