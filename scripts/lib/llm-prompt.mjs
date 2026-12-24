// llm-prompt.mjs — the LLM judge's view of a Judge card (CLAUDE.md, "The LLM judge").
// The cells and card text come from the built site (data.js + lexicon.js), so the
// prompt is what a person sees: the question and buttons from src/judge-card.js,
// the minimal pair, and the sentence from daceTestItem. Used by
// scripts/llm-page.mjs (which builds the claude.ai page that asks Claude) and npm test.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// ---- the site's own data and lexicon (exactly what the Judge loads) -------------
// files: built site files in memory (npm test), else site/ on disk
export function loadSite(files) {
  const w = {}; w.window = w;
  const ctx = vm.createContext(w);
  for (const f of ['assets/data.js', 'assets/lexicon.js']) {
    vm.runInContext(files ? files[f] : fs.readFileSync(path.join(ROOT, 'site', f), 'utf8'), ctx, { filename: f });
  }
  return w;
}

// the Judge's 29,036 cells (Dec 2026: 973 predicates, 27 features plus the nine modal ones where in
// scope, minus the n/a cells), in predicates.csv order (judge-app.jsx QUEUE)
export function judgeQueue(W) {
  const q = [];
  for (const p of W.DACE_PREDICATES) for (const fk of W.DACE_BINARY_COLS) {
    if (W.DACE_UNJUDGED.includes(fk) || W.daceInapplicable(p.verb, fk)) continue;
    const ti = W.daceTestItem(fk, p.levin_class, p.display);
    if (!ti) continue;
    q.push({ verb: p.verb, display: p.display, head: headLine(W, p), feature: fk, item: ti.item, frame_v: ti.frame_v, sentence: ti.text });
  }
  return q;
}

// the card's first line: the predicate, with its gloss (data/glosses.csv) or sense label
export const headLine = (W, p) => p.display + (p.gloss ? ' \u2014 sense: ' + p.gloss : p.sense ? ' \u2014 ' + ((W.DACE_SENSES || {})[p.sense] || p.sense) : '');

const text = (html) => String(html || '')
  .replace(/<li>/g, '\n  - ').replace(/<\/li>|<\/?ul[^>]*>/g, '')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').trim();

export function cardPrompt(W, c) {
  const head = W.daceCardHead(c.feature);
  const pair = W.DACE_FEATURE_PAIRS[c.feature];
  const qtype = W.daceQuestionType(c.feature);
  const scale = W.daceCardScale(c.feature);
  const lines = [`Predicate: ${c.head || c.display}`, `Construction: ${head.label}${head.sec ? ` (§${head.sec})` : ''}${head.def ? ` — ${text(head.def)}` : ''}`, '',
    `Question: ${text(W.daceCardQuestion(c.feature, c.display))}`, ''];
  if (qtype === 'meaning' || qtype === 'same') {
    const [a, b] = c.sentence.split(' \u2248 ');
    lines.push(`First sentence: ${a}`, `Second sentence: ${b}`);
  } else if (qtype === 'nominal') {
    lines.push(`Frame (the blank is the nominal): ${c.sentence}`);
  } else {
    lines.push(`Sentence: ${c.sentence}`);
  }
  lines.push('');
  if (scale) {
    lines.push(`Scale: 1 = ${scale.lo}, 7 = ${scale.hi}. Answer with a whole number from 1 to 7, or cant_judge (${W.DACE_CANT.sub}).`);
    if (pair) lines.push(`Example near 7: ${pair.good}`, `Example near 1: ${pair.bad}`);
  } else {
    lines.push('Answer yes or no.');
    if (pair) lines.push(`Example of yes: ${pair.good}`, `Example of no: ${pair.bad}`);
  }
  return lines.join('\n');
}
