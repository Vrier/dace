// npm run consolidate — turn the Judge's event log into DACE's values (PLAN.md,
// "Judgement data", phase 4; the rules are in scripts/lib/consolidate.mjs).
//
//   1. Judges panel → download events.csv (and judges.csv) into judgements/ (gitignored);
//      for the volunteers, volunteer-events.csv and volunteers.csv beside them (optional).
//   2. npm run consolidate            (or: -- --dry-run to see what would change)
//   3. Adjudicate judgements/contested.md in data/adjudications.csv; run it again.
//   4. npm run build, npm test, commit data/predicates.csv, data/cells.csv and site/.
//
// Reads data/predicates.csv, data/adjudications.csv, data/consolidation.json,
// data/gold.csv and judgements/events.csv (if absent, no judgements: cells.csv is
// regenerated from the current values). Rewrites only the feature cells of
// predicates.csv, and data/cells.csv; writes judgements/contested.md and, if anyone has
// rated a card, judgements/ratings.csv: every usable rating by a person, one a row, for a
// statistical model of partial sets (CLAUDE.md, "Volunteers").
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';
import { buildData } from './lib/data.mjs';
import { frameRules, csvWriter } from './lib/frames.mjs';
import { consolidate, renderContested, isVolunteer } from './lib/consolidate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const rel = (p) => path.resolve(ROOT, p);
const read = (p) => fs.readFileSync(rel(p), 'utf8').replace(/\r\n?/g, '\n');
const readCsvIf = (p) => fs.existsSync(rel(p)) ? parseCSV(read(p)).records : null;

const data = buildData(ROOT);
data.byVerb = new Map(data.predicates.map((p) => [p.verb, p]));
const eventsPath = opt('--events', 'judgements/events.csv');
const events = readCsvIf(eventsPath);
if (!events) console.log(`(no ${eventsPath} — consolidating with no judgements)`);
const volunteerEvents = readCsvIf(opt('--volunteer-events', 'judgements/volunteer-events.csv')) || [];
const judgesCsv = [...(readCsvIf(opt('--judges', 'judgements/judges.csv')) || []), ...(readCsvIf(opt('--volunteers', 'judgements/volunteers.csv')) || [])];
{ // each file holds one kind of judge, so a mix-up of downloads is caught here
  const wrong = [...(events || []).filter((e) => isVolunteer(e.judge)), ...volunteerEvents.filter((e) => !isVolunteer(e.judge))];
  if (wrong.length) { console.error(`${wrong.length} event(s) are in the wrong file: events.csv is the judges', volunteer-events.csv the volunteers' (first: ${wrong[0].judge}).`); process.exit(1); }
}
const config = fs.existsSync(rel('data/consolidation.json')) ? JSON.parse(read('data/consolidation.json')) : {};
const res = consolidate({
  data, frames: frameRules(ROOT, data.frameV), events: [...(events || []), ...volunteerEvents],
  adjudications: readCsvIf('data/adjudications.csv') || [], config, register: judgesCsv,
  writeCsv: csvWriter(ROOT, data.binaryCols, data.header),
});

// ---- report ----
const s = res.summary, pct = (a, b) => b ? Math.round((a / b) * 100) + '%' : '—';
const variety = Object.fromEntries(judgesCsv.map((j) => [j.judge, j.variety]));
console.log(`\n${s.events.toLocaleString()} events from ${s.judges.length} judge(s).`);
for (const j of s.judges.filter((x) => !x.volunteer)) {
  console.log(`  ${j.judge}${variety[j.judge] ? ' (' + variety[j.judge] + ')' : ''}: ${j.used} responses used` +
    ` · gold ${j.goldSeen ? pct(j.goldAccuracy * j.goldSeen, j.goldSeen) + ' of ' + j.goldSeen : 'none seen'}` +
    ` · retest ${j.retest ? pct(j.retestAgree, j.retest) + ' of ' + j.retest : 'none'}` +
    (j.retestShift !== null ? ` (shift ${j.retestShift > 0 ? '+' : ''}${j.retestShift})` : '') +
    (j.ratings ? ` · mean rating ${j.meanRating}` : '') +
    (j.excluded === 'LLM' ? `  — language model (${j.model}), not counted with people` : j.excluded ? `  — EXCLUDED (${j.excluded})` : '') +
    (j.vsMajority && j.vsMajority.overlap ? ` · within a point of the judges' median ${pct(j.vsMajority.agree, j.vsMajority.overlap)} of ${j.vsMajority.overlap}` : ''));
}
if (s.droppedFrames) console.log(`  ${s.droppedFrames} response(s) on superseded frame versions left out.`);
if (s.droppedScale) console.log(`  ${s.droppedScale} three-point answer(s) to cards that are now rated 1–7 left out.`);
if (s.legacyUsed) console.log(`  ${s.legacyUsed} pre-versioning (legacy) response(s) used.`);
console.log(`Agreement: ordinal Krippendorff's α = ${s.alpha === null ? 'n/a' : s.alpha.toFixed(3)} over ${s.alphaUnits} rated cell(s) with 2+ judges` +
  (s.yesNo.cells ? `; Yes / No cards: ${pct(s.yesNo.agree, s.yesNo.cells)} of ${s.yesNo.cells} unanimous.` : '.'));
if (Object.keys(s.readings).length) console.log('Better on another reading: ' + Object.entries(s.readings).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · '));
if (!config.cutoffs) console.log('Cut-offs are not set (data/consolidation.json): ratings are recorded in cells.csv, and no rated cell changes value.');
for (const p of s.pairs) console.log(`  ${p.a} × ${p.b}: ${p.agree}/${p.overlap} (${pct(p.agree, p.overlap)})`);
if (s.authorVsOthers.overlap) console.log(`  Author vs the others: ${s.authorVsOthers.agree}/${s.authorVsOthers.overlap} (${pct(s.authorVsOthers.agree, s.authorVsOthers.overlap)})`);
const V = s.judges.filter((j) => j.volunteer), vol = s.volunteers;
if (V.length) {
  const out = V.filter((j) => j.excluded);
  console.log(`Volunteers: ${V.length}, ${V.reduce((n, j) => n + j.used, 0).toLocaleString()} answers used, ${vol.cells.toLocaleString()} cells rated; never counted with the judges.`);
  const seen = V.reduce((n, j) => n + j.checksSeen, 0);
  console.log(`  Attention checks: ${seen ? `${pct(V.reduce((n, j) => n + j.checksRight, 0), seen)} right of ${seen}` : 'none seen'}`);
  if (out.length) console.log(`  Left out: ${out.map((j) => `${j.judge} (${j.excluded}${j.excluded === 'attention' ? `, ${j.checksRight} of ${j.checksSeen} checks` : ''})`).join(', ')}`);
  const hasty = V.filter((j) => !j.excluded && ((j.seconds !== null && j.seconds < 2) || (j.sameShare !== null && j.sameShare >= 0.8)));
  if (hasty.length) console.log(`  Worth a look, not left out: ${hasty.map((j) => `${j.judge} (${j.seconds === null ? '?' : j.seconds} s a card, ${pct(j.sameShare, 1)} the same rating)`).join(', ')}`);
  console.log(`  Agreement among them: ordinal Krippendorff's α = ${vol.alpha === null ? 'n/a' : vol.alpha.toFixed(3)} over ${vol.alphaUnits} cell(s) with 2+ ratings`);
  if (vol.vsPanel.overlap) console.log(`  Against the judges: medians within a point on ${pct(vol.vsPanel.agree, vol.vsPanel.overlap)} of ${vol.vsPanel.overlap} shared cell(s), ${vol.vsPanel.shift > 0 ? '+' : ''}${vol.vsPanel.shift} on average`);
}
console.log('\nCells: ' + Object.entries(res.counts).filter(([, n]) => n).map(([k, n]) => `${k} ${n.toLocaleString()}`).join(' · '));
console.log(`${res.changed.length} value(s) change in data/predicates.csv` + (res.changed.length ? ':' : '.'));
for (const c of res.changed.slice(0, 30)) console.log(`  ${c.verb}.${c.feature}: ${c.from} → ${c.to} (${c.status})`);
if (res.changed.length > 30) console.log(`  … and ${res.changed.length - 30} more`);
if (res.contested.length) console.log(`${res.contested.length} contested cell(s): see judgements/contested.md.`);

if (dry) { console.log('\n--dry-run: nothing written.'); process.exit(0); }
const write = (p, text) => { if (!fs.existsSync(rel(p)) || read(p) !== text) { fs.mkdirSync(path.dirname(rel(p)), { recursive: true }); fs.writeFileSync(rel(p), text); console.log('wrote ' + p); } };
write('data/predicates.csv', res.csv);
write('data/cells.csv', res.cellsCsv);
if (res.ratings.length) {
  const who = Object.fromEntries(judgesCsv.map((j) => [j.judge, j]));
  const q = (x) => /[",\n]/.test(String(x)) ? '"' + String(x).replace(/"/g, '""') + '"' : String(x);
  const COLS = ['judge', 'group', 'variety', 'linguist', 'verb', 'feature', 'item', 'frame_v', 'rating', 'anchor', 'nth', 'at'];
  write('judgements/ratings.csv', [COLS.join(','), ...res.ratings.map((x) => { const w = who[x.judge] || {}; return COLS.map((c) => q(c in x ? x[c] : w[c] ?? '')).join(','); })].join('\n') + '\n');
}
write('judgements/contested.md', renderContested(res.contested));
console.log('\nNext: npm run build && npm test, then commit data/ and site/.');
