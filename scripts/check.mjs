// npm test — the checks CI runs before every deploy (see .github/workflows/deploy.yml).
// A failing check stops the deploy, so a broken push never reaches the server.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCSV } from './lib/csv.mjs';
import { headingIds } from './lib/docs.mjs';
import { buildSite, listFiles } from './lib/site.mjs';
import { frameTemplates, readLock, nextLock, frameRules, csvWriter } from './lib/frames.mjs';
import { krippendorffAlpha } from './lib/agreement.mjs';
import { consolidate, STATUSES, ratingValue, checkRight, CHECK_VERB } from './lib/consolidate.mjs';
import { loadSite, judgeQueue, cardPrompt } from './lib/llm-prompt.mjs';
import { buildPage } from './llm-page.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n?/g, '\n');
let failed = 0;
function check(name, fn) {
  let problems;
  try { problems = fn() || []; } catch (e) { problems = [String((e && e.stack) || e)]; }
  if (!problems.length) { console.log(`✓ ${name}`); return; }
  failed++;
  console.log(`✗ ${name}`);
  problems.slice(0, 15).forEach((p) => console.log('    ' + p));
  if (problems.length > 15) console.log(`    … and ${problems.length - 15} more`);
}

// Runs before the build, so a half-resolved merge is named here and not as a build error.
check('no leftover merge-conflict markers (lines opening with seven <, | or >)', () => {
  // The laptop and chat sessions both push to main, so a half-resolved merge has to stop at
  // this gate. Seven "=" are not tested: they open ordinary lines too (Markdown underlines).
  let rels;
  try { rels = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean); }
  catch {
    // not a git checkout (a source zip, say): scan the folder itself
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (!e.isDirectory() ? [path.join(dir, e.name)]
      : ['.git', 'node_modules'].includes(e.name) ? [] : walk(path.join(dir, e.name))));
    rels = walk(ROOT).map((f) => path.relative(ROOT, f).split(path.sep).join('/'));
  }
  const P = [];
  for (const rel of rels) {
    const file = path.join(ROOT, rel);
    if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) continue; // deleted in the working tree
    const buf = fs.readFileSync(file);
    if (buf.includes(0)) continue; // binary
    buf.toString('utf8').split('\n').forEach((line, i) => {
      if (/^(?:<{7}|\|{7}|>{7})/.test(line)) P.push(`${rel}:${i + 1}: ${line.slice(0, 60).trimEnd()}`);
    });
  }
  return P;
});

let built;
try { built = await buildSite(ROOT); }
catch (e) { console.log('✗ build failed\n' + ((e && e.stack) || e)); process.exit(1); }
const { files, data } = built;
const { header, records, binaryCols, predicates, lex } = data;

check('data/predicates.csv — columns and allowed values', () => {
  const P = [];
  const lead = ['verb', 'semantic_class', 'ahg_class', 'ahg_rofi', 'ahg_factive', 'ahg_alt_classes', 'ahg_subclass'];
  if (header.slice(0, lead.length).join() !== lead.join()) P.push(`header must start with ${lead.join(',')}`);
  if (header[header.length - 1] !== 'notes') P.push('the last column must be notes');
  // DACE_FEATURES also documents the categorical columns and the derived modal profile; only binary ones are feature columns
  const feats = Object.keys(lex.DACE_FEATURES).filter((k) => !['cat', 'derived'].includes(lex.DACE_FEATURES[k].kind));
  const missing = feats.filter((k) => !binaryCols.includes(k)), extra = binaryCols.filter((k) => !feats.includes(k));
  if (missing.length) P.push('features defined in src/glossary.js but missing from the CSV: ' + missing.join(', '));
  if (extra.length) P.push('CSV columns with no DACE_FEATURES entry in src/glossary.js: ' + extra.join(', '));
  const fac = Object.keys(lex.DACE_CATS.factivity.values), ver = Object.keys(lex.DACE_CATS.veridicality.values), ord = Object.keys(lex.DACE_CATS.ordering.values);
  const sem = Object.keys(lex.DACE_CLASSES), ahg = Object.keys(lex.DACE_AHG_CLASSES);
  const seen = new Set();
  records.forEach((r, i) => {
    const at = `line ${i + 2} (${r.verb})`;
    if (!/^[a-z][a-z0-9_'-]*(\.[a-z]+)?$/.test(r.verb)) P.push(`${at}: verb keys are lower case with underscores (an optional .sense suffix: worry.oe)`);
    if (seen.has(r.verb)) P.push(`${at}: duplicate verb`);
    seen.add(r.verb);
    if (!sem.includes(r.semantic_class)) P.push(`${at}: unknown semantic_class "${r.semantic_class}"`);
    if (!fac.includes(r.factivity)) P.push(`${at}: unknown factivity "${r.factivity}"`);
    if (!ver.includes(r.veridicality)) P.push(`${at}: unknown veridicality "${r.veridicality}"`);
    if (r.ordering !== '' && !ord.includes(r.ordering)) P.push(`${at}: unknown ordering "${r.ordering}" (blank = not coded yet)`);
    // blank = not judged yet: only the modal features (§§28–35) and comp_wh, comp_wh_inf (§3), which have no hand coding
    for (const k of binaryCols) if (!['0', '1', '5'].includes(r[k]) && !(r[k] === '' && (lex.DACE_FEATURES[k].group === 'F' || lex.DACE_FEATURES[k].blank))) P.push(`${at}: ${k} must be 0, 1 or 5 (marginal), not "${r[k]}"`);
    if (r.ahg_class === '') {
      if (r.ahg_rofi || r.ahg_factive || r.ahg_alt_classes || r.ahg_subclass) P.push(`${at}: AHG columns filled but ahg_class is empty`);
    } else {
      if (!ahg.includes(r.ahg_class)) P.push(`${at}: unknown ahg_class "${r.ahg_class}"`);
      if (!['0', '1'].includes(r.ahg_rofi) || !['0', '1'].includes(r.ahg_factive)) P.push(`${at}: ahg_rofi and ahg_factive must be 0 or 1`);
      for (const a of r.ahg_alt_classes ? r.ahg_alt_classes.split(';') : []) if (!ahg.includes(a)) P.push(`${at}: unknown class "${a}" in ahg_alt_classes`);
    }
  });
  return P;
});

check('data/ordering_basis.csv — a reason for every ordering value, and no others', () => {
  const P = [];
  const byVerb = new Map(records.map((r) => [r.verb, r]));
  const seen = new Set();
  for (const b of data.basisRows) {
    const r = byVerb.get(b.verb);
    if (seen.has(b.verb)) P.push(`${b.verb}: listed twice`);
    seen.add(b.verb);
    if (!r) P.push(`${b.verb}: not in predicates.csv`);
    else if (r.ordering !== b.ordering) P.push(`${b.verb}: "${b.ordering}" here, "${r.ordering}" in predicates.csv`);
    if (!b.basis || !b.coder) P.push(`${b.verb}: basis and coder must be filled`);
  }
  for (const r of records) if (r.ordering && !seen.has(r.verb)) P.push(`${r.verb}: has an ordering but no reason`);
  return P;
});

check('data/ahg_senses.csv — multi-sense AHG entries agree with predicates.csv', () => {
  const P = [];
  const byVerb = new Map(records.map((r) => [r.verb, r]));
  const groups = new Map();
  for (const s of parseCSV(read('data/ahg_senses.csv')).records) {
    if (!groups.has(s.verb)) groups.set(s.verb, []);
    groups.get(s.verb).push(s);
  }
  for (const [verb, ss] of groups) {
    const r = byVerb.get(verb);
    if (!r) { P.push(`${verb}: not in predicates.csv`); continue; }
    if (ss.length < 2) P.push(`${verb}: list every sense, primary included (at least two rows)`);
    const prim = ss.find((s) => s.ahg_class === r.ahg_class);
    if (!prim) P.push(`${verb}: its primary class (${r.ahg_class || 'none'}) is not among its senses`);
    else if (prim.ahg_rofi !== r.ahg_rofi || prim.ahg_factive !== r.ahg_factive || prim.ahg_subclass !== r.ahg_subclass) {
      P.push(`${verb}: primary-sense values differ from predicates.csv`);
    }
    const alts = ss.filter((s) => s !== prim).map((s) => s.ahg_class).sort().join(';');
    const want = (r.ahg_alt_classes ? r.ahg_alt_classes.split(';') : []).sort().join(';');
    if (alts !== want) P.push(`${verb}: other senses (${alts || 'none'}) ≠ ahg_alt_classes (${want || 'none'})`);
  }
  for (const r of records) if (r.ahg_alt_classes && !groups.has(r.verb)) P.push(`${r.verb}: has ahg_alt_classes but no rows in ahg_senses.csv`);
  return P;
});

check('src/levin_classes.js — every class member is in predicates.csv, once', () => {
  const P = [];
  const verbs = new Set(records.map((r) => r.verb));
  const where = new Map();
  for (const [code, c] of Object.entries(lex.DACE_LEVIN_CLASSES)) {
    for (const m of c.members) {
      if (!verbs.has(m)) P.push(`${code}: member "${m}" is not in predicates.csv`);
      if (where.has(m)) P.push(`"${m}" is listed in both ${where.get(m)} and ${code}`);
      where.set(m, code);
    }
  }
  // a predicate may be in other classes too (`also`): it needs a home, and the other class
  // must not be its home, the home's class or one of the home's subclasses
  const up = (c) => (lex.DACE_LEVIN_CLASSES[c] || {}).parent || c;
  for (const [code, c] of Object.entries(lex.DACE_LEVIN_CLASSES)) {
    const seen = new Set();
    for (const m of c.also || []) {
      const home = where.get(m);
      if (!home) P.push(`${code}: also-member "${m}" has no home class (list it in one class's members)`);
      else if (up(home) === up(code)) P.push(`${code}: also-member "${m}" already counts here through its home class ${home}`);
      if (seen.has(m)) P.push(`${code}: also-member "${m}" is listed twice`);
      seen.add(m);
    }
  }
  return P;
});

check('the Judge leaves the models-only cards out (src/judge-app.jsx, DACE_MODELS_ONLY)', () => {
  const P = [];
  const sb = { console };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(files['assets/data.js'] + '\n;\n' + files['assets/lexicon.js'], sb);
  if (String(sb.DACE_MODELS_ONLY) !== 'derived_nominal') P.push(`DACE_MODELS_ONLY is ${sb.DACE_MODELS_ONLY}`);
  let n = 0;
  for (const p of sb.DACE_PREDICATES) for (const fk of sb.DACE_BINARY_COLS) {
    if (sb.DACE_UNJUDGED.includes(fk) || sb.DACE_MODELS_ONLY.includes(fk) || sb.daceInapplicable(p.verb, fk)) continue;
    n++;
  }
  if (n !== 33449) P.push(`expected 33,449 cards for people, found ${n.toLocaleString()} (update this check if the grid changed on purpose)`);
  for (const a of Object.values(sb.DACE_ANCHORS || {}).flat()) if (sb.DACE_MODELS_ONLY.includes(String(a).split('|')[1])) P.push(`anchor on a models-only card: ${a}`);
  if (!/DACE_MODELS_ONLY\.includes\(fk\)\) continue;/.test(fs.readFileSync(path.join(ROOT, 'src/judge-app.jsx'), 'utf8'))) P.push('src/judge-app.jsx no longer skips DACE_MODELS_ONLY in its queue');
  return P;
});

check('documentation deep links resolve to headings', () => {
  const P = [];
  const ids = {};
  for (const pg of ['docs/alternations.html', 'docs/verb_classes.html']) ids[pg] = headingIds(files[pg]);
  let n = 0;
  for (const name of ['DACE_FEATURES', 'DACE_CLASSES', 'DACE_LEVIN_CLASSES', 'DACE_AHG_CLASSES']) {
    for (const [k, v] of Object.entries(lex[name] || {})) {
      if (!v || typeof v.url !== 'string') continue;
      n++;
      const [pg, anchor] = v.url.split('#');
      if (!ids[pg]) P.push(`${name}.${k}: links to ${pg}, which the build does not produce`);
      else if (anchor && !ids[pg].has(anchor)) P.push(`${name}.${k}: #${anchor} is not a heading in ${pg} (renamed?)`);
    }
  }
  if (n < 40) P.push(`only ${n} deep links found — did src/glossary.js load?`);
  return P;
});

check('CSV writer (src/csv-export.js) reproduces data/predicates.csv exactly', () => {
  const P = [];
  const sb = {};
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('src/csv-export.js'), sb);
  const csv = read('data/predicates.csv');
  const lines = csv.split('\n');
  const out = sb.daceMergedCSV(predicates, {}, binaryCols, header);
  if (out !== csv) {
    const a = out.split('\n');
    const i = a.findIndex((l, j) => l !== lines[j]);
    P.push(`first difference at line ${i + 1}:`, `  export: ${a[i]}`, `  csv:    ${lines[i]}`);
  }
  const est = predicates.find((p) => /features estimated/i.test(p.notes));
  if (est) {
    const all = Object.fromEntries(binaryCols.map((k) => [`${est.verb}|${k}`, String(est[k])]));
    const changed = sb.daceMergedCSV(predicates, all, binaryCols, header).split('\n').filter((l, j) => l !== lines[j]);
    if (changed.length !== 1 || /features estimated/i.test(changed[0])) {
      P.push(`judging every feature of "${est.verb}" should change only its notes (drop "features estimated")`);
    }
  }
  return P;
});

check('n/a cells (copular factive passive / ditransitive, null frame templates) are 0', () => {
  // mirrors daceInapplicable in src/frames.js: DACE_COPULAR_NA plus every null template
  const P = [];
  const rules = frameRules(ROOT, data.frameV);
  for (const p of predicates) for (const fk of binaryCols) {
    if (rules.inapplicable(p.verb, fk, p) && String(p[fk]) !== '0') P.push(`${p.verb}.${fk} = ${p[fk]} (must be 0: the construction does not apply to this predicate's class)`);
  }
  return P;
});

check('data/glosses.csv — glosses name known predicates, once', () => {
  const P = [], verbs = new Set(records.map((r) => r.verb)), seen = new Set();
  const gp = path.join(ROOT, 'data/glosses.csv');
  if (!fs.existsSync(gp)) return P;
  const { header, records: g } = parseCSV(fs.readFileSync(gp, 'utf8'));
  if (header.join() !== 'verb,gloss') P.push('columns must be verb,gloss');
  for (const r of g) {
    if (!verbs.has(r.verb)) P.push(`"${r.verb}" is not in predicates.csv`);
    if (seen.has(r.verb)) P.push(`"${r.verb}" appears twice`);
    seen.add(r.verb);
    if (!r.gloss) P.push(`"${r.verb}" has an empty gloss`);
  }
  return P;
});

check('data/annotations — sidecar entries name known predicates', () => {
  const verbs = new Set(records.map((r) => r.verb));
  const P = [];
  for (const [type, map] of Object.entries(data.baked)) for (const v of Object.keys(map)) if (!verbs.has(v)) P.push(`${type}.json: unknown verb "${v}"`);
  return P;
});

check('test-sentence frames match data/frames.lock.json (if not: npm run frames:lock, then npm run build)', () => {
  // a template changed without a version bump would attach new judgements to an old
  // version (or old judgements to a sentence nobody saw) — see scripts/lib/frames.mjs
  const { changes } = nextLock(readLock(ROOT), frameTemplates(ROOT));
  return changes;
});

check('every judgeable cell has a frame item, a version and a plain sentence (daceTestItem)', () => {
  const P = [];
  const sb = { console };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(files['assets/data.js'] + '\n;\n' + files['assets/lexicon.js'], sb);
  let n = 0;
  for (const p of sb.DACE_PREDICATES) for (const fk of sb.DACE_BINARY_COLS) {
    if (sb.DACE_UNJUDGED.includes(fk) || sb.daceInapplicable(p.verb, fk)) continue;
    n++;
    const it = sb.daceTestItem(fk, p.levin_class, p.display);
    if (!it) { P.push(`${p.verb}.${fk}: no frame item`); continue; }
    if (!(it.frame_v > 0)) P.push(`${p.verb}.${fk}: ${it.item} has no version in data/frames.lock.json`);
    if (!it.text || /[<>]|\(that\)/.test(it.text) || it.text.startsWith('*')) P.push(`${p.verb}.${fk}: bad plain sentence "${it.text}"`);
  }
  if (n !== 34422) P.push(`expected 34,422 judgeable cells, found ${n.toLocaleString()} (update this check if the grid changed on purpose)`);
  return P;
});

check('LLM judge (scripts/lib/llm-prompt.mjs, scripts/llm-page.mjs) — a prompt for every judgeable cell, same sentence and buttons as the Judge', () => {
  const P = [];
  const W = loadSite(files);
  const q = judgeQueue(W);
  if (q.length !== 34422) P.push(`${q.length} cells in the LLM judge's queue, expected 34,422`);
  for (const c of q) {
    const pr = cardPrompt(W, c);
    const scale = W.daceCardScale(c.feature);
    const allowed = Object.keys(W.daceCardButtons(c.feature)).join();
    if (allowed !== (scale ? '1,2,3,4,5,6,7,cant_judge' : 'acceptable,unacceptable')) P.push(`${c.verb}.${c.feature}: the Judge offers ${allowed}`);
    if (!pr.includes(scale ? `Scale: 1 = ${scale.lo}, 7 = ${scale.hi}.` : 'Answer yes or no.')) { P.push(`${c.verb}.${c.feature}: the prompt lacks the card's scale`); continue; }
    if (/harmonic/i.test(pr)) P.push(`${c.verb}.${c.feature}: the prompt names the idea it tests`);
    if (!/^Example (near 7|of yes): /m.test(pr)) P.push(`${c.verb}.${c.feature}: the prompt lacks the reference pair`);
    if (/^(infer_|main_point$)/.test(c.feature) && /factive|veridic|presuppos|entail|at.issue|main point/i.test(pr.split(c.display).join(''))) P.push(`${c.verb}.${c.feature}: the prompt names the idea it tests`);
    for (const part of c.sentence.split(/ [\u2248\u2192] /)) if (!pr.includes(part)) P.push(`${c.verb}.${c.feature}: prompt lacks the sentence "${part}"`);
    if (/<[a-z\/][^>]*>/.test(pr)) P.push(`${c.verb}.${c.feature}: HTML left in the prompt`);
  }
  // the claude.ai page rebuilds each prompt from per-feature templates: they must agree
  const page = buildPage(files);
  if (page.mismatches) P.push(`${page.mismatches} card(s) where the LLM judge page's prompt differs from cardPrompt()`);
  return P;
});

check('data/gold.csv — gold cells are judgeable cells with a valid expected response', () => {
  const P = [];
  const byVerb = new Map(predicates.map((p) => [p.verb, p]));
  const seen = new Set();
  data.goldRows.forEach((g, i) => {
    const at = `line ${i + 2} (${g.verb}.${g.feature})`;
    if (!byVerb.has(g.verb)) P.push(`${at}: unknown verb`);
    if (!binaryCols.includes(g.feature)) P.push(`${at}: unknown feature`);
    if (['phrasal', 'be_copula'].includes(g.feature) || (g.verb.startsWith('be_') && ['factive_passive', 'ditransitive'].includes(g.feature))) P.push(`${at}: not a judged cell`);
    if (!['acceptable', 'marginal', 'unacceptable'].includes(g.expected)) P.push(`${at}: expected must be acceptable, marginal or unacceptable`);
    const k = g.verb + '|' + g.feature;
    if (seen.has(k)) P.push(`${at}: listed twice`);
    seen.add(k);
  });
  return P;
});

check('data/gold_candidates.csv — anchor cells are rated cells, once each', () => {
  const P = [], rules = frameRules(ROOT, data.frameV), byVerb = new Map(predicates.map((p) => [p.verb, p])), seen = new Set();
  data.anchorRows.forEach((a, i) => {
    const at = `line ${i + 2} (${a.verb}.${a.feature})`, p = byVerb.get(a.verb), k = a.verb + '|' + a.feature;
    if (!p || !binaryCols.includes(a.feature)) { P.push(`${at}: no such cell`); return; }
    if (rules.unjudged.includes(a.feature) || rules.inapplicable(a.verb, a.feature, p) || !rules.rated(a.feature)) P.push(`${at}: not a rated cell`);
    if (!['acceptable', 'marginal', 'unacceptable'].includes(a.llm)) P.push(`${at}: llm must be acceptable, marginal or unacceptable`);
    if (seen.has(k)) P.push(`${at}: listed twice`);
    seen.add(k);
  });
  return P;
});

check('data/modal_scope.csv — known predicates; a harmonic card always has its sentence with the modal', () => {
  const P = [], verbs = new Set(predicates.map((p) => p.verb)), seen = new Set(), rules = frameRules(ROOT, data.frameV);
  for (const s of data.scopeRows) {
    if (!verbs.has(s.verb)) P.push(`"${s.verb}" is not in predicates.csv`);
    if (seen.has(s.verb)) P.push(`"${s.verb}" is listed twice`);
    seen.add(s.verb);
    if (!['0', '1'].includes(s.epistemic) || !['0', '1'].includes(s.deontic) || s.epistemic + s.deontic === '00') P.push(`${s.verb}: epistemic and deontic must be 0 or 1, at least one of them 1`);
  }
  for (const [fk, dep] of Object.entries(rules.gate)) for (const p of predicates) if (rules.inapplicable(p.verb, fk, p) !== rules.inapplicable(p.verb, dep, p)) P.push(`${p.verb}: ${fk} and ${dep} must be in scope together`);
  // the that-clause gate: the plain clause is there to be rated wherever a card waits for it
  let thatGated = 0;
  for (const p of predicates) for (const fk of data.binaryCols) {
    const dep = rules.gateOf(fk, p);
    if (!dep || rules.gate[fk] || rules.inapplicable(p.verb, fk, p)) continue;
    thatGated++;
    // the infer_* cards and main_point wait for whichever card has the predicate with its plain clause, and
    // the claim-card for the plain noun phrase
    if (rules.infer.includes(fk) || fk === 'main_point' ? !['comp_that', 'factive_passive', 'extraposition', 'comp_inf'].includes(dep) : dep !== (fk === 'content_noun_claim' ? 'np_comp_alt' : 'comp_that')) P.push(`${p.verb}.${fk}: waits for ${dep}, which is neither its modal sentence nor the plain that-clause`);
    if (rules.inapplicable(p.verb, dep, p)) P.push(`${p.verb}.${fk}: waits for ${dep}, which is n/a for this predicate`);
    if (dep === 'comp_that' && rules.item(fk, p) && /:(psych|stim)$/.test(rules.item('comp_that', p) || '')) P.push(`${p.verb}.${fk}: gated on a subject clause`);
  }
  if (thatGated < 4000) P.push(`only ${thatGated} cards wait for the that-clause: has the gate been lost?`);
  return P;
});

check("agreement — Krippendorff's alpha matches the published example", () => {
  // Krippendorff (2011), 4 coders × 12 units with missing values; reference values
  // from the paper and the `krippendorff` Python package
  const N = null;
  const d = [[1, 2, 3, 3, 2, 1, 4, 1, 2, N, N, N], [1, 2, 3, 3, 2, 2, 4, 1, 2, 5, N, 3],
    [N, 3, 3, 3, 2, 3, 4, 2, 2, 5, 1, N], [1, 2, 3, 3, 2, 4, 4, 1, 2, 5, 1, N]];
  const units = d[0].map((_, u) => d.map((r) => r[u]).filter((x) => x !== N));
  const P = [];
  for (const [level, want] of [['nominal', 0.743421], ['ordinal', 0.815388], ['interval', 0.849107]]) {
    const got = krippendorffAlpha(units, level);
    if (Math.abs(got - want) > 1e-6) P.push(`${level}: ${got} ≠ ${want}`);
  }
  return P;
});

const cellsRows = fs.existsSync(path.join(ROOT, 'data/cells.csv')) ? parseCSV(read('data/cells.csv')).records : null;
check('data/volunteer_pool.csv — rated cards that people are asked, no anchors', () => {
  const P = [], rules = frameRules(ROOT, data.frameV), byVerb = new Map(predicates.map((p) => [p.verb, p])), seen = new Set();
  const anchors = new Set([...data.anchors.clear, ...data.anchors.middling]);
  data.poolRows.forEach((r, i) => {
    const at = `line ${i + 2} (${r.verb}.${r.feature})`, p = byVerb.get(r.verb), k = r.verb + '|' + r.feature;
    if (!p || !binaryCols.includes(r.feature)) P.push(`${at}: no such cell`);
    else if (rules.unjudged.includes(r.feature) || !rules.rated(r.feature) || rules.inapplicable(r.verb, r.feature, p)) P.push(`${at}: not a rated card`);
    if (anchors.has(k)) P.push(`${at}: an anchor, which every volunteer meets anyway`);
    if (seen.has(k)) P.push(`${at}: listed twice`);
    seen.add(k);
  });
  return P;
});

check('volunteers — rounds (src/judge-rounds.js) and plain cards (src/judge-card.js)', () => {
  const P = [];
  const W = loadSite(files);
  vm.runInContext(read('src/judge-rounds.js'), W);
  const cells = [];
  for (const p of W.DACE_PREDICATES) for (const fk of W.DACE_BINARY_COLS) {
    if (W.DACE_UNJUDGED.includes(fk) || W.DACE_MODELS_ONLY.includes(fk) || W.daceInapplicable(p.verb, fk)) continue;
    cells.push({ key: p.verb + '|' + fk, verb: p.verb, fk, p });
  }
  const of = new Map(cells.map((c) => [c.key, c]));
  const { clear, middling } = W.DACE_ANCHORS;
  for (const k of [...clear, ...middling]) if (!of.has(k)) P.push(`${k}: an anchor on a card that people are not asked`);
  const pool = new Set(W.DACE_POOL), isAnchor = new Set([...clear, ...middling]);
  const order = W.daceAnchorOrder(clear, middling);
  if (order.length !== isAnchor.size || new Set(order).size !== order.length) P.push('daceAnchorOrder must give every anchor once');
  if (order.join() !== W.daceAnchorOrder([...clear].reverse(), middling).join()) P.push('the anchors must come in the same order for everybody');
  const depOf = (key) => {
    const c = of.get(key), d = isAnchor.has(key) ? null : W.daceGate(c.verb, c.fk);
    return d && c.verb + '|' + d;
  };
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const counts = {}, firsts = [];
  // 40 volunteers, five rounds each; every third rating is a 1, so that some cards are rated out
  for (let v = 0; v < 40; v++) {
    const R = W.daceRounds({ cells, pool, anchors: order, depOf, gateMin: W.DACE_GATE_MIN, rnd }), judged = {}, dealt = [];
    const theirCounts = { ...counts };
    for (let n = 0; n < 100; n++) {
      const k = R.next(n, judged, theirCounts);
      if (!k || judged[k] !== undefined) { P.push(`volunteer ${v}, card ${n}: ${k ? k + ' twice' : 'nothing'}`); break; }
      const spots = W.DACE_ROUND_CHECKS[Math.floor(n / W.DACE_ROUND) % W.DACE_ROUND_CHECKS.length];
      if (spots.includes(n % W.DACE_ROUND) !== !!W.DACE_CHECKS[k]) P.push(`volunteer ${v}, card ${n}: ${k} ${W.DACE_CHECKS[k] ? 'is an attention check out of place' : 'should be an attention check'}`);
      if (W.DACE_CHECKS[k]) { judged[k] = '4'; dealt.push(k); continue; }
      if (W.DACE_ROUND_ANCHORS.includes(n % W.DACE_ROUND) !== isAnchor.has(k)) P.push(`volunteer ${v}, card ${n}: ${k} ${isAnchor.has(k) ? 'is an anchor out of place' : 'is not an anchor'}`);
      const d = depOf(k);
      if (d && !(Number(judged[d]) >= W.DACE_GATE_MIN)) P.push(`volunteer ${v}: ${k} came without its ${d}`);
      judged[k] = n % 3 === 0 ? '1' : '6';
      dealt.push(k);
      if (!isAnchor.has(k)) counts[k] = (counts[k] || 0) + 1;
    }
    firsts.push(dealt.filter((k) => isAnchor.has(k)).join());
    for (let i = 0; i < dealt.length; i += W.DACE_ROUND) {
      const seen = {};
      for (const k of dealt.slice(i, i + W.DACE_ROUND).filter((x) => !isAnchor.has(x))) { const vb = k.split('|')[0]; seen[vb] = (seen[vb] || 0) + 1; }
      const often = Object.entries(seen).find(([, n]) => n > 2);
      if (often) P.push(`volunteer ${v}: ${often[0]} ${often[1]} times in a round`);
    }
    if (P.length > 8) break;
  }
  if (new Set(firsts).size !== 1) P.push('volunteers do not share their anchors');
  // the attention checks: in every round one that names a number and one sentence, none twice, each scored as it reads
  const checks = Object.values(W.DACE_CHECKS), inOrder = W.DACE_CHECK_ORDER.flat();
  if (inOrder.some((k) => !W.DACE_CHECKS[k]) || new Set(inOrder).size !== inOrder.length || inOrder.length !== checks.length) P.push('every attention check must be used once');
  if (W.DACE_CHECK_ORDER.some((r) => r.filter((k) => /\|tell_/.test(k)).length !== 1)) P.push('each round needs one check that names a number');
  for (const c of checks) {
    if (W.DACE_CHECK_VERB !== CHECK_VERB || W.DACE_PREDICATES.some((p) => p.verb === CHECK_VERB)) { P.push('the verb of the attention checks'); break; }
    const right = ['1', '2', '3', '4', '5', '6', '7'].filter((r) => checkRight(c.feature, r)).join('');
    const named = (c.html.match(/<strong>(\d)</) || [])[1];
    if (right !== (named || (/^odd_/.test(c.feature) ? '123' : '567'))) P.push(`${c.feature}: “${c.html}” is right at ${right}`);
    if (!/<strong>/.test(c.html)) P.push(`${c.feature}: no word in bold, unlike the other cards`);
  }
  for (const c of cells) { const d = depOf(c.key); if (d && !of.has(d)) P.push(`${c.key} waits for ${d}, which is never asked`); }
  const waitedFor = new Set(cells.map((c) => depOf(c.key))); // given out more often, for the cards that wait for them
  const given = [...pool].map((k) => counts[k] || 0);
  if (Math.max(...given.filter((_, i) => !waitedFor.has([...pool][i]))) - Math.min(...given) > 3) P.push(`the pool is filled unevenly: ${Math.min(...given)} to ${Math.max(...given)}`);

  // the plain card: the same sentence, and none of the theory
  const THEORY = /bridge|island|eventive|stative|matrix|predicate|modal|negation|clause|complement|\bNPI\b|§|[[\]*_]|High =/i;
  for (const c of cells) {
    const q = W.dacePlainQuestion(c.fk, c.p.display).replace(/<[^>]+>/g, ''), pr = W.dacePlainPair(c.fk);
    const s = W.dacePlainSentence(W.daceTestItem(c.fk, c.p.levin_class, c.p.display).text);
    for (const [what, x] of [['question', q], ['sentence', s], ['pair', pr ? pr.good + ' ' + pr.bad : '']]) {
      const hit = x.match(THEORY);
      if (hit && !(what === 'question' && c.p.display.includes(hit[0])) && !(what === 'sentence' && /[a-z]/i.test(hit[0]))) P.push(`${c.key}: the plain ${what} says "${hit[0]}"`);
    }
    if (P.length > 12) break;
  }
  return P;
});

check('the published site says nothing about the language models (data/consolidation.json, publish_models)', () => {
  if (JSON.parse(read('data/consolidation.json')).publish_models === true) return [];
  const P = [];
  for (const [rel, text] of Object.entries(built.files)) {
    if (/assets\/(react|pocketbase|qr)\.js$/.test(rel)) continue;
    const m = text.match(/\bLLMs?\b|llm_|language models?|three models|three-model|\bOpus\b|\bSonnet\b|\bHaiku\b/);
    if (m) P.push(`site/${rel}: "${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}"`);
  }
  return P;
});

check('data/cells.csv — one row per cell, agreeing with predicates.csv (if not: npm run consolidate)', () => {
  if (!cellsRows) return ['data/cells.csv is missing — run npm run consolidate'];
  const P = [];
  const rules = frameRules(ROOT, data.frameV);
  let i = 0;
  for (const p of predicates) for (const fk of binaryCols) {
    const r = cellsRows[i++];
    const at = `${p.verb}.${fk}`;
    if (!r || r.verb !== p.verb || r.feature !== fk) { P.push(`row ${i + 1}: expected ${at}, found ${r ? r.verb + '.' + r.feature : 'nothing'}`); return P; }
    if (r.value !== (p[fk] === null ? '' : String(p[fk]))) P.push(`${at}: cells.csv says "${r.value}", predicates.csv "${p[fk] ?? ''}"`);
    if (!STATUSES.includes(r.status)) P.push(`${at}: unknown status ${r.status}`);
    const lexical = rules.unjudged.includes(fk), na = rules.inapplicable(p.verb, fk, p);
    if (lexical !== (r.status === 'lexical')) P.push(`${at}: status ${r.status}, but the cell is ${lexical ? '' : 'not '}lexical`);
    const gated = r.status === 'na' && (rules.gate[fk] ? r.value === '' : !!rules.gateOf(fk, p)); // the card it waits for was rated out
    if (na !== (r.status === 'na') && !gated) P.push(`${at}: status ${r.status}, but the cell is ${na ? '' : 'not '}n/a`);
    if (r.status === 'unjudged' && r.value !== '') P.push(`${at}: unjudged, but it has a value`);
    if (r.status === 'estimated' && !/features estimated/i.test(p.notes)) P.push(`${at}: estimated, but the row isn't marked "features estimated"`);
  }
  if (cellsRows.length !== i) P.push(`${cellsRows.length - i} extra row(s) at the end`);
  return P;
});

check('data/adjudications.csv — names judged cells with legal values', () => {
  const P = [];
  const rows = parseCSV(read('data/adjudications.csv')).records;
  const rules = frameRules(ROOT, data.frameV);
  const verbs = new Set(predicates.map((p) => p.verb));
  const seen = new Set();
  rows.forEach((a, i) => {
    const at = `line ${i + 2} (${a.verb}.${a.feature})`;
    if (!verbs.has(a.verb) || !binaryCols.includes(a.feature)) P.push(`${at}: no such cell`);
    else if (rules.unjudged.includes(a.feature) || rules.inapplicable(a.verb, a.feature, predicates.find((p) => p.verb === a.verb))) P.push(`${at}: not a judged cell`);
    if (!['0', '1', '5'].includes(a.value)) P.push(`${at}: value must be 0, 1 or 5`);
    if (!a.rationale) P.push(`${at}: give a rationale`);
    if (seen.has(a.verb + '|' + a.feature)) P.push(`${at}: listed twice`);
    seen.add(a.verb + '|' + a.feature);
  });
  return P;
});

check('consolidation rules (scripts/lib/consolidate.mjs) on a fixture log', () => {
  const P = [];
  const rules = frameRules(ROOT, data.frameV);
  const writeCsv = csvWriter(ROOT, binaryCols, header);
  const byVerb = new Map(predicates.map((p) => [p.verb, p]));
  const base = { ...data, byVerb, gold: {} };
  const know = byVerb.get('know');
  const est = predicates.find((p) => /features estimated/i.test(p.notes) && !p.modal);
  const J = (judge, verb, fk, response, extra = {}) => {
    const item = rules.item(fk, byVerb.get(verb));
    return { judge, verb, feature: fk, kind: 'judge', response: String(response), item, frame_v: String(rules.version(item)), sentence: 's', gold: '0', repeat: '0', ...extra };
  };
  const all = (judges, fk, rs) => rs.map((r, i) => J(judges[i], 'know', fk, r));
  const J3 = ['J01', 'J02', 'J03'];
  const CUT = { acceptable_min: 5.5, unacceptable_max: 2.5 };
  const events = [
    ...all(J3, 'comp_inf', [7, 6, 6]), ...all(J3, 'ecm', [6, 2, 2]), ...all(J3, 'comp_for_to', [3, 4, 5]), ...all(['J01', 'J02'], 'comp_bare_inf', [5, 6]),
    J('J01', 'know', 'weak_island', 7),
    J('J01', 'know', 'stative', 7), J('J01', 'know', 'stative', 'clear'),
    J('J01', 'know', 'raising', 'cant_judge'),
    J('J01', 'know', 'comp_gerund', 7, { frame_v: '99' }), J('J02', 'know', 'comp_gerund', 'marginal'), J('J03', 'know', 'comp_gerund', 4),
    J('J01', 'know', 'np_comp_alt', 6), J('J01', 'know', 'np_comp_alt', 7, { repeat: '1' }), J('J01', 'know', 'ecm', 2, { repeat: '1' }),
    J('J01', 'know', 'comp_exclamative', 1),
    J('J04', 'know', 'that_omission', 1), J('J04', 'know', 'ecm', 7),
    ...all(J3, 'derived_nominal', ['acceptable', 'acceptable', 'acceptable']),
    J('J01', 'know', 'epi_poss', 2), J('J01', 'know', 'epi_nec', 6), J('J01', 'know', 'harm_nec', 5),
    { judge: 'J01', verb: 'know', feature: 'epi_nec', kind: 'reading', response: '', item: '', frame_v: '0', repeat: '0' },
    ...binaryCols.filter((fk) => !rules.unjudged.includes(fk) && !rules.inapplicable(est.verb, fk, est)).map((fk) => J('J01', est.verb, fk, rules.rated(fk) ? 4 : 'unacceptable')),
  ];
  const adjudications = [{ verb: 'know', feature: 'comp_exclamative', value: '1', rationale: 'fixture', date: '2026-12-22' }];
  const run = (config, gold = {}, register = [], evs = events) => consolidate({ data: { ...base, gold }, frames: rules, events: evs, adjudications, config: { cutoffs: CUT, min_gold_seen: 1, ...config }, writeCsv, register });
  const cell = (res, verb, fk) => res.rows.find((r) => r.verb === verb && r.feature === fk) || {};
  const old = (fk) => (know[fk] === null ? '' : String(know[fk]));
  const want = (res, verb, fk, status, value, label) => {
    const r = cell(res, verb, fk);
    if (r.status !== status || (value !== undefined && r.value !== value)) P.push(`${label}: ${verb}.${fk} is ${r.status} "${r.value}", expected ${status} "${value ?? ''}"`);
  };
  // the median and the cut-offs
  for (const [fk, r, v] of [['ecm', 5.5, '1'], ['ecm', 5, '5'], ['ecm', 2.5, '0'], ['ecm', 3, '5'], ['weak_island', 7, '0'], ['stative', 1, '1'], ['stative', 4, '5']])
    if (ratingValue(fk, r, rules.inverted, CUT) !== v) P.push(`ratingValue(${fk}, ${r}) should be ${v}`);

  const a = run({}, { 'know|that_omission': 'acceptable', 'know|comp_for_to': 'marginal' });
  want(a, 'know', 'comp_inf', 'consensus', '1', '7, 6, 6');
  want(a, 'know', 'ecm', 'contested', old('ecm'), '6, 2, 2: one of three far off; J04 excluded on gold');
  want(a, 'know', 'comp_for_to', 'consensus', '5', '3, 4, 5: all within a point of 4');
  want(a, 'know', 'comp_bare_inf', 'provisional', '1', '5 and 6: median 5.5, two judges');
  want(a, 'know', 'weak_island', 'provisional', '0', 'inverted feature, one judge');
  want(a, 'know', 'stative', 'coded', old('stative'), 'cleared judgement');
  want(a, 'know', 'raising', 'coded', old('raising'), "can't judge only");
  want(a, 'know', 'comp_gerund', 'provisional', '5', 'superseded frame and three-point answer dropped');
  want(a, 'know', 'np_comp_alt', 'provisional', '1', 'repeat ignored');
  want(a, 'know', 'comp_exclamative', 'adjudicated', '1', 'adjudication wins');
  want(a, 'know', 'extraposition', 'na', '0', 'extraposition is n/a outside its tables');
  // the that-clause gate: the plain clause rated out makes the cards built on it n/a, values kept
  const g = run({}, {}, [], [...events, J('J01', 'know', 'comp_that', 2)]);
  want(g, 'know', 'npi_licenser', 'na', old('npi_licenser'), 'that-clause rated 2: the NPI card is n/a and keeps its value');
  want(g, 'know', 'weak_island', 'provisional', '0', 'a gated card that was rated all the same counts');
  want(g, 'know', 'comp_gerund', 'provisional', '5', 'a card that is not built on the that-clause is not gated');
  want(a, 'know', 'npi_licenser', 'coded', old('npi_licenser'), 'no rating of the that-clause: no gate');
  want(a, 'know', 'phrasal', 'lexical', String(know.phrasal), 'lexical');
  want(a, 'know', 'derived_nominal', 'consensus', '1', 'three Yes');
  want(a, 'know', 'harm_poss', 'na', '', 'might rated out, so the harmonic card is n/a');
  want(a, 'know', 'harm_nec', 'provisional', '5', 'had to is fine, so the harmonic card counts');
  want(a, 'know', 'epi_base', 'unjudged', '', 'not judged yet');
  if (a.summary.droppedScale !== 1 || a.summary.droppedFrames !== 1) P.push(`dropped ${a.summary.droppedScale} three-point and ${a.summary.droppedFrames} superseded answers, expected 1 and 1`);
  const ci = cell(a, 'know', 'comp_inf');
  if (ci.median !== 6 || ci.mean !== 6.33 || ci.sd !== 0.58 || ci.agreement !== 1) P.push(`know.comp_inf: median ${ci.median}, mean ${ci.mean}, sd ${ci.sd}, agreement ${ci.agreement}`);
  if (a.summary.readings.epi_nec !== 1) P.push('the reading mark on epi_nec should be counted');
  if (!a.summary.judges.find((j) => j.judge === 'J04' && j.excluded === 'gold')) P.push('J04 should be excluded for failing the gold cell');
  if (a.summary.judges.find((j) => j.judge === 'J02').goldSeen !== 0) P.push('a middling gold cell must not be scored');
  const j1 = a.summary.judges.find((j) => j.judge === 'J01');
  if (!j1 || j1.retest !== 2 || j1.retestAgree !== 1 || j1.retestShift !== -1.5) P.push(`J01 retest should be 1 of 2 within a point, shift -1.5; got ${j1.retestAgree} of ${j1.retest}, ${j1.retestShift}`);
  if (a.contested.length !== 1 || a.contested[0].feature !== 'ecm') P.push('exactly know.ecm should be contested');
  const estLine = a.csv.split('\n').find((l) => l.startsWith(est.verb + ','));
  if (/features estimated/i.test(estLine)) P.push(`${est.verb}: fully judged, but "features estimated" was kept`);

  // without cut-offs ratings are recorded and no rated cell moves
  const z = run({ cutoffs: null });
  want(z, 'know', 'comp_inf', 'rated', old('comp_inf'), 'no cut-offs');
  want(z, 'know', 'derived_nominal', 'consensus', '1', 'Yes / No needs no cut-offs');
  if (cell(z, 'know', 'comp_inf').median !== 6) P.push('without cut-offs the median should still be recorded');
  if (z.changed.some((c) => rules.rated(c.feature) && !['adjudicated', 'na'].includes(c.status))) P.push('without cut-offs no rated cell may change value');

  const b = run({ author: ['J03'], exclude_author: true });
  want(b, 'know', 'comp_inf', 'provisional', '1', 'author excluded leaves 2 judges');
  want(run({ exclude: ['J02'] }), 'know', 'comp_inf', 'provisional', '1', 'listed judge excluded');

  // language models: never counted with people; their first pass fills cells no one has judged
  const reg = [['LLM31', 'Opus 5.6'], ['LLM32', 'Sonnet 5.6'], ['LLM33', 'Haiku 5.5'], ['LLM21', 'Opus 5.6']].map(([judge, m]) => ({ judge, variety: `LLM: ${m}, prompt x` }));
  const M3 = ['LLM31', 'LLM32', 'LLM33'];
  const withLlm = [J('LLM21', 'know', 'comp_small_clause', 1), ...events, ...all(M3, 'comp_inf', [1, 1, 1]), ...all(M3, 'comp_small_clause', [6, 7, 3]), J('LLM31', 'know', 'subjunctive_comp', 7),
    ...all(M3, 'epi_base', [7, 7, 6]), ...all(['LLM32', 'LLM33'], 'epi_poss', [7, 7])];
  const off = run({}, {}, reg, withLlm);
  want(off, 'know', 'comp_inf', 'consensus', '1', 'models do not count with people');
  want(off, 'know', 'comp_small_clause', 'coded', old('comp_small_clause'), 'first pass switched off');
  const oc = cell(off, 'know', 'comp_small_clause');
  if (oc.llm_n !== 3 || oc.llm_median !== 6) P.push(`the models' median should be recorded, one answer a model: ${oc.llm_n} models, median ${oc.llm_median}`);
  const on = run({ llm_first_pass: true }, {}, reg, withLlm);
  want(on, 'know', 'comp_small_clause', 'llm', '1', 'first pass: median of three models');
  want(on, 'know', 'subjunctive_comp', 'coded', old('subjunctive_comp'), 'one model is not enough');
  want(on, 'know', 'epi_base', 'llm', '1', 'first pass fills a blank cell');
  want(on, 'know', 'epi_poss', 'provisional', '0', "a person's rating beats the models'");
  want(run({ llm_first_pass: true, cutoffs: null }, {}, reg, withLlm), 'know', 'comp_small_clause', 'coded', old('comp_small_clause'), 'no first pass without cut-offs');
  const l1 = on.summary.judges.find((j) => j.judge === 'LLM31');
  if (!l1 || l1.excluded !== 'LLM' || l1.model !== 'Opus 5.6') P.push('LLM31 should be recognised as Opus 5.6');
  else if (!l1.vsMajority || l1.vsMajority.overlap !== 1 || l1.vsMajority.agree !== 0) P.push("a model's agreement with the judges should be reported");

  // volunteers: beside the judges, never among them
  const V3 = ['V001', 'V002', 'V003'];
  const withVol = [...events, ...all(V3, 'comp_inf', [2, 3, 7]), ...all(V3, 'comp_small_clause', [6, 6, 7]), ...all(V3, 'ecm', [4, 4, 4]), J('V001', 'know', 'raising', 'cant_judge'),
    { judge: 'V001', verb: 'know', feature: 'epi_nec', kind: 'reading', response: '', item: '', frame_v: '0', repeat: '0' }];
  const v = run({}, { 'know|comp_small_clause': 'unacceptable' }, [], withVol);
  want(v, 'know', 'comp_inf', 'consensus', '1', 'volunteers do not change a consensus');
  want(v, 'know', 'comp_small_clause', 'coded', old('comp_small_clause'), 'three volunteers who agree decide nothing');
  const vc = cell(run({}, {}, [], withVol), 'know', 'comp_inf');
  if (vc.n !== 3 || vc.vol_n !== 3 || vc.vol_median !== 3) P.push(`know.comp_inf: ${vc.n} judges, ${vc.vol_n} volunteers with median ${vc.vol_median}; expected 3, 3 and 3`);
  if (cell(v, 'know', 'ecm').vol_n !== 3 || v.summary.judges.some((j) => j.volunteer && j.excluded)) P.push('a volunteer is not left out before volunteer_min_gold_seen clear gold cells');
  const strict = run({ volunteer_min_gold_seen: 1 }, { 'know|comp_small_clause': 'unacceptable' }, [], withVol);
  if (cell(strict, 'know', 'comp_inf').vol_n !== 0 || !strict.summary.judges.find((j) => j.judge === 'V001' && j.excluded === 'gold')) P.push('volunteers who fail the gold cells are left out');
  if (v.summary.readings.epi_nec !== 1) P.push('a mark by a volunteer must not count with the judges');
  const chk = (judge, feature, response) => ({ judge, verb: CHECK_VERB, feature, kind: 'judge', response, item: 'attention:' + feature, frame_v: '1', sentence: 's', gold: '1', repeat: '0' });
  const at = run({}, {}, [], [...withVol, chk('V001', 'odd_1', '2'), chk('V001', 'tell_2_1', '2'), chk('V002', 'odd_1', '2'), chk('V002', 'tell_2_1', '5'), chk('V003', 'tell_2_1', '5')]);
  const seenBy = (j) => { const x = at.summary.judges.find((y) => y.judge === j); return `${x.checksRight}/${x.checksSeen} ${x.excluded}`; };
  if (['V001', 'V002', 'V003'].map(seenBy).join() !== '2/2 null,1/2 attention,0/1 null') P.push('attention checks: ' + ['V001', 'V002', 'V003'].map(seenBy).join());
  if (cell(at, 'know', 'comp_inf').vol_n !== 2 || at.ratings.some((x) => x.verb === 'attention_check')) P.push('ratings of a volunteer who fails the attention checks are left out, and the checks are no ratings');
  const u = run({}, {}, [], withVol), vp = u.summary.volunteers.vsPanel;
  if (vp.overlap !== 2 || vp.agree !== 1 || vp.shift !== -1.5) P.push(`volunteers against the judges: ${vp.agree} of ${vp.overlap}, shift ${vp.shift}; expected 1 of 2, -1.5`);
  if (u.ratings.filter((x) => x.group === 'volunteer').length !== 9 || u.ratings.some((x) => !x.rating) || Math.max(...u.ratings.filter((x) => x.judge === 'V001').map((x) => x.nth)) !== 3) P.push('ratings: one row for each usable rating, numbered within a judge');

  const none = consolidate({ data: base, frames: rules, events: [], adjudications: [], config: {}, writeCsv });
  if (none.csv !== read('data/predicates.csv')) P.push('with no judgements, consolidation must reproduce data/predicates.csv exactly');
  return P;
});

check('built scripts compile (syntax, clashing top-level names)', () => {
  const P = [];
  for (const [rel, src] of Object.entries(files)) {
    if (!rel.endsWith('.js')) continue;
    try { new vm.Script(src, { filename: rel }); } catch (e) { P.push(`${rel}: ${e.message}`); }
  }
  // each page runs data + lexicon + its app in one global scope
  for (const app of ['explorer.js', 'judge.js']) {
    try { new vm.Script(['data.js', 'lexicon.js', app].map((n) => files['assets/' + n]).join('\n;\n')); }
    catch (e) { P.push(`data.js + lexicon.js + ${app}: ${e.message}`); }
  }
  return P;
});

check('site/ matches the sources (if not: npm run build, then commit site/)', () => {
  const dir = path.join(ROOT, 'site');
  if (!fs.existsSync(dir)) return ['site/ is missing — run npm run build'];
  const P = [];
  const onDisk = new Set(listFiles(dir).map((f) => path.relative(dir, f).split(path.sep).join('/')));
  for (const [rel, content] of Object.entries(files)) {
    if (!onDisk.has(rel)) { P.push(`missing: site/${rel}`); continue; }
    onDisk.delete(rel);
    if (!fs.readFileSync(path.join(dir, rel)).equals(Buffer.from(content))) P.push(`out of date: site/${rel}`);
  }
  for (const rel of onDisk) P.push(`not produced by the build: site/${rel}`);
  return P;
});

const s = data.stats;
console.log(failed ? `\n${failed} check(s) failed.` :
  `\nAll checks passed — ${s.predicates} predicates, ${s.features} features, ${s.estimated} estimated.`);
process.exit(failed ? 1 : 0);
