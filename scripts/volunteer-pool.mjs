// npm run volunteer-pool — write data/volunteer_pool.csv, the cards volunteers are given
// first (src/judge-rounds.js): those where the language models' ratings are SPAN or more
// points apart, counting each model once, on the sentence in use now. Reads the same files
// as npm run consolidate: judgements/events.csv and judgements/judges.csv.
//   npm run volunteer-pool -- [--events f] [--judges f] [--span 3] [--dry-run]
// Run it again after each run of the LLM judges, then npm run build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';
import { buildData } from './lib/data.mjs';
import { frameRules } from './lib/frames.mjs';
import { modelOf, median, RATINGS } from './lib/consolidate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const records = (p) => parseCSV(fs.readFileSync(path.resolve(ROOT, p), 'utf8').replace(/\r\n?/g, '\n')).records;
const span = Number(opt('--span', 3));

const data = buildData(ROOT), rules = frameRules(ROOT, data.frameV);
const models = new Map(records(opt('--judges', 'judgements/judges.csv')).filter((j) => modelOf(j.variety)).map((j) => [j.judge, modelOf(j.variety)]));
const byVerb = new Map(data.predicates.map((p) => [p.verb, p]));
const given = new Map(); // cell -> model -> [ratings by its latest code]
for (const e of records(opt('--events', 'judgements/events.csv'))) {
  const p = byVerb.get(e.verb);
  if (!models.has(e.judge) || e.kind !== 'judge' || !RATINGS.includes(e.response) || !p || !data.binaryCols.includes(e.feature)) continue;
  if (rules.unjudged.includes(e.feature) || !rules.rated(e.feature) || rules.inapplicable(e.verb, e.feature, p)) continue;
  const item = rules.item(e.feature, p);
  if (e.item !== item || Number(e.frame_v) !== rules.version(item)) continue;
  const cell = e.verb + '|' + e.feature, m = models.get(e.judge);
  if (!given.has(cell)) given.set(cell, new Map());
  const had = given.get(cell).get(m);
  if (!had || had.judge !== e.judge) given.get(cell).set(m, { judge: e.judge, xs: [Number(e.response)] });
  else had.xs.push(Number(e.response));
}
const anchors = new Set([...data.anchors.clear, ...data.anchors.middling]);
const out = ['verb,feature,span'];
let compared = 0;
for (const p of data.predicates) for (const fk of data.binaryCols) {
  const cell = p.verb + '|' + fk, g = given.get(cell);
  if (!g || g.size < 3 || anchors.has(cell)) continue;
  compared++;
  const xs = [...g.values()].map((m) => median(m.xs)), d = Math.max(...xs) - Math.min(...xs);
  if (d >= span) out.push([p.verb, fk, d].join(','));
}
console.log(`${(out.length - 1).toLocaleString()} of ${compared.toLocaleString()} cards rated by three models are ${span} or more points apart.`);
if (!args.includes('--dry-run')) { fs.writeFileSync(path.join(ROOT, 'data/volunteer_pool.csv'), out.join('\n') + '\n'); console.log('wrote data/volunteer_pool.csv — now npm run build'); }
