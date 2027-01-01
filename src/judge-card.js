// judge-card.js — the words on a Judge card: the question above the test sentence,
// the scale and the buttons under it. Shared by the Judge (src/judge-app.jsx) and the
// LLM judges (scripts/lib/llm-prompt.mjs). Since 28 Dec 2026 people see the plain card at
// the end of this file; the models are still asked daceCardQuestion, with the feature's name
// and definition, so that run 4 stays one run (CLAUDE.md, "The plain card").
//
// Every card but one is rated from 1 to 7 (since Dec 2026; PLAN.md, "The 1–7 scale").
// A rating is logged as "1" … "7". Only the ends of the scale are labelled.

// Question types:
//   accept   how natural is the sentence? (every feature not listed here)
//   meaning  neg_raising — can the first sentence mean the second? (≈ in the frame)
//   same     harm_* — does the first sentence say the same as the second? (≈ in the frame)
//   infer    infer_pos, infer_neg — if the first sentence is true, is the second? (→ in the frame)
//   ask      infer_question — does somebody who asks the first take the second to be true?
//   answer   main_point — how well does the reply answer the question? (one line, — between them)
//   nominal  derived_nominal — a plain Yes / No, logged as acceptable / unacceptable,
//            then the noun(s)
window.DACE_QUESTION_TYPE = {
  derived_nominal: "nominal", neg_raising: "meaning",
  harm_poss: "same", harm_nec: "same", harm_deon_must: "same", harm_deon_should: "same",
  infer_pos: "infer", infer_neg: "infer", infer_question: "ask",
  main_point: "answer",
};
// The cards with two sentences, and what joins them in the frame.
window.DACE_TWO_SENTENCES = new Set(["meaning", "same", "infer", "ask"]);
window.DACE_JOIN = / [\u2248\u2192] /;
window.daceQuestionType = function (fk) { return window.DACE_QUESTION_TYPE[fk] || "accept"; };
window.daceIsRated = function (fk) { return window.daceQuestionType(fk) !== "nominal"; };

// what 1 and 7 mean on each kind of rated card
window.DACE_SCALE = {
  accept:  { lo: "completely unacceptable", hi: "completely natural" },
  meaning: { lo: "it cannot mean that", hi: "it clearly can" },
  same:    { lo: "says something clearly different", hi: "says the same thing" },
  infer:   { lo: "the second sentence is certainly false", hi: "the second sentence is certainly true" },
  ask:     { lo: "the speaker is certain that it is false", hi: "the speaker is certain that it is true" },
  answer:  { lo: "it does not answer the question", hi: "it answers the question directly" },
};
window.daceCardScale = function (fk) { return window.DACE_SCALE[window.daceQuestionType(fk)] || null; };

// response -> button. Rated cards: 1–7 and Can't judge; the nominal card: Yes / No.
window.DACE_CANT = { label: "Can't judge", key: "9", cls: "vcj", sub: "no reading to rate" };
window.DACE_YESNO = {
  acceptable:   { label: "Yes", key: "1", cls: "v1", sub: "it has one" },
  unacceptable: { label: "No",  key: "0", cls: "v0", sub: "no such noun" },
};
window.daceCardButtons = function (fk) {
  const s = window.daceCardScale(fk);
  if (!s) return window.DACE_YESNO;
  const out = {};
  for (let i = 1; i <= 7; i++) out[i] = { label: String(i), key: String(i), cls: "r" + i, sub: i === 1 ? s.lo : i === 7 ? s.hi : "" };
  out.cant_judge = window.DACE_CANT;
  return out;
};
// is this a legal answer to this card? (answers from before the 1–7 scale are not)
window.daceIsResponse = function (fk, resp) { return Object.prototype.hasOwnProperty.call(window.daceCardButtons(fk), resp); };

// how to read the modal on the §§28–35 cards: rule out the other flavour, say nothing else
const daceReadModal = function (fk) {
  if (/^(epi|harm)_(poss|nec)$/.test(fk)) return " Read the modal as about how likely it is that he was left-handed, not as an obligation, permission or ability.";
  const m = fk.match(/deon_(must|should)$/);
  return m ? " Read <i>" + m[1] + "</i> as about what he is obliged or supposed to do, not about what is likely." : "";
};

// The card's heading: { label, sec, def }. The modal cards (§§28–35) have a neutral label of
// their own and no definition, so that nobody rates them from the idea of a harmonic modal.
window.DACE_CARD_LABEL = {
  epi_base: "Plain that-clause", epi_poss: "might in the that-clause", epi_nec: "had to in the that-clause",
  deon_must: "must in the that-clause", deon_should: "should in the that-clause",
  harm_poss: "Meaning with and without might", harm_nec: "Meaning with and without had to",
  harm_deon_must: "Meaning with and without must", harm_deon_should: "Meaning with and without should",
  // the same for what follows from a sentence: no card says "factive" or "entails"
  infer_pos: "What the sentence tells you", infer_neg: "What the negated sentence tells you",
  infer_question: "What the question tells you about the speaker",
  main_point: "Answering a question",
};
// The whether card keeps the heading it was first rated under, though the Explorer now
// calls the feature Whether-question (comp_wh is the who-question beside it).
window.DACE_CARD_HEAD = {
  comp_interrog: { label: "Interrogative", sec: 3, def: "Responsive predicate — takes an embedded question alongside a declarative." },
  // the Explorer calls it Personal passive since Jan 2027: it has nothing to do with factivity
  factive_passive: { label: "Factive passive", sec: 16, def: "Allows the passive that promotes the experiencer or recipient object to subject and keeps the clause." },
  content_noun_fact: { label: "Content-noun", sec: 24, def: "Grammatical with a content noun (<i>the fact / idea that\u2026</i>)." },
};
window.daceCardHead = function (fk) {
  if (window.DACE_CARD_HEAD[fk]) return window.DACE_CARD_HEAD[fk];
  const f = window.DACE_FEATURES[fk] || {}, own = window.DACE_CARD_LABEL[fk];
  return own ? { label: own, sec: null, def: "" } : { label: f.label || fk, sec: f.sec || null, def: f.def || "" };
};

// The two cards about a small piece of talk: the same words for people and for the models.
const DACE_TALK_QUESTION = {
  ask: "Somebody asks the first sentence in earnest, as a question. How certain do they seem to be that the second sentence is true? Answer <b>4</b> if they could just as well think that it is false. Read the question with no special stress.",
  answer: "How well does the reply answer the question? Take the people mentioned to be known to both speakers. The reply need not settle the matter: <i>He might have left</i> would be an answer too.",
};

// The question, as HTML (the Judge renders it; the LLM prompt strips the tags).
window.daceCardQuestion = function (fk, display) {
  const v = "<b>" + display + "</b>";
  const type = window.daceQuestionType(fk);
  if (type === "nominal") {
    return "Does " + v + " have a nominalisation that fits the frame — either a noun it is derived from (<i>hope</i> → <i>her hope that…</i>) or one formed with a suffix? Think of every candidate noun, put each in the blank, and answer <b>Yes</b> if any gives a natural phrase; then list every noun that does." +
      '<ul class="card-suffixes">' + window.DACE_NOMINAL_SUFFIXES.map(([suf, eg]) => "<li><b>" + suf + "</b> <span>" + eg + "</span></li>").join("") + "</ul>";
  }
  if (type === "meaning") return "Read the first sentence with ordinary, unstressed negation. Can it be used to mean what the second sentence says, with the negation understood inside the clause? If the first sentence is not an acceptable sentence at all, answer <b>Can't judge</b>.";
  if (type === "same") return "How close is the first sentence, as it would normally be used, to saying what the second says?" + daceReadModal(fk);
  if (type === "infer") return "Suppose that someone who knows the facts says the first sentence, and that it is true. How sure can you then be about the second? Answer <b>4</b> if it could just as well be true as false. This is not about whether the two sentences mean the same." +
    (fk === "infer_neg" ? " Read the negation as ordinary and unstressed." : "");
  if (type === "ask" || type === "answer") return DACE_TALK_QUESTION[type];
  const q = "How natural is the sentence?";
  if (fk === "weak_island") return q + " Read <i>how</i> as asking about the fixing (the gap is inside the bracket), not about the matrix predicate. (High = bridge verb, low = weak island.)";
  if (fk === "stative") return q + " It puts " + v + " in the progressive. (High = eventive, low = stative.)";
  if (fk === "pro_complement") return q + " In the reply, <i>so</i> stands for the clause the question raises (as in <i>I think so</i>), not for a degree or a manner.";
  if (fk === "slifting") return q + " Read the part before the comma as what " + v + " is about (as in <i>He had left, I think</i>), not as a separate statement and not as a quotation.";
  if (fk === "content_noun_claim") return q + " Read <i>the claim that he left</i> as what " + v + " is about, not as the act of making the claim.";
  if (fk === "impersonal_passive") return q + " Read <i>it</i> as empty, as in <i>It turned out that he had left</i>, not as referring to something.";
  if (fk === "comp_wh") return q + " Read the <i>who</i>-clause as a question, not as “the person who …”.";
  if (fk === "comp_wh_inf") return q + " Read <i>who to invite</i> as a question about which person to invite.";
  return q + daceReadModal(fk);
};

// ---- the plain card, which people see (CardFace in src/judge-app.jsx) ---------------
// The same question about the same sentence, without the theory: no feature name, class
// or section, no "high = bridge verb", no brackets, gaps or stars. The frame item is the
// same as the models'; the event logs the sentence as it was shown.
const dacePlainHint = {
  weak_island: "Read <i>how</i> as asking in what way he fixed it.",
  pro_complement: "Read <i>so</i> in the reply as in <i>I think so</i>.",
  comp_wh: "Read the part with <i>who</i> as a question, as in <i>I wondered who it was</i>, not as “the person who …”.",
  comp_wh_inf: "Read <i>who to invite</i> as a question about which person to invite.",
  impersonal_passive: "Read <i>it</i> as in <i>It turned out that he had left</i>, not as referring to something.",
  epi_poss: "Read <i>might</i> as about how likely it is that he was left-handed, not as about permission.",
  epi_nec: "Read <i>had to</i> as about how likely it is that he was left-handed, not as about a duty.",
};
dacePlainHint.harm_poss = dacePlainHint.epi_poss;
dacePlainHint.harm_nec = dacePlainHint.epi_nec;
window.dacePlainQuestion = function (fk, display) {
  const v = "<b>" + display + "</b>", type = window.daceQuestionType(fk), hint = dacePlainHint[fk] ? " " + dacePlainHint[fk] : "";
  if (type === "meaning") return "Could someone say the first sentence and mean what the second one says? Read the <i>not</i> with no special stress. If you couldn’t say the first sentence at all, answer <b>Can’t judge</b>.";
  if (type === "same") return "How close is the first sentence, as people would normally use it, to saying what the second says?" + (hint || daceReadModal(fk));
  if (type === "infer") return "Suppose that someone who knows the facts says the first sentence, and that it is true. How sure can you then be about the second? Answer <b>4</b> if it could just as well be true as false." +
    (fk === "infer_neg" ? " Read the <i>not</i> with no special stress." : "");
  if (type === "ask" || type === "answer") return DACE_TALK_QUESTION[type];
  const q = "How natural is the sentence?";
  if (fk === "slifting") return q + " Read the part before the comma as what " + v + " is about, as in <i>He had left, I think</i>, not as a quotation.";
  if (fk === "content_noun_claim") return q + " Read <i>the claim that he left</i> as what " + v + " is about, not as the act of making the claim.";
  return q + (hint || daceReadModal(fk));
};
// a sentence as the plain card shows it (HTML or plain text)
window.dacePlainSentence = function (s) { return String(s || "").replace(/\s*_{2,}/g, "").replace(/[[\]]/g, ""); };
// the reference pair without stars, labels or the predicate named in front
window.dacePlainPair = function (fk) {
  const pr = window.DACE_FEATURE_PAIRS && window.DACE_FEATURE_PAIRS[fk];
  if (!pr) return null;
  const join = window.daceQuestionType(fk) === "meaning" ? ["can mean", "cannot mean"] : ["says the same as", "doesn’t say the same as"];
  const plain = (x) => window.dacePlainSentence(String(x).replace(/<[^>]+>/g, "")).replace(/\s*\((bridge|weak island|eventive|stative)\)\s*$/, "")
    .replace(/^[a-z ]+: (?=\*?[A-Z])/, "").replace(/^\*/, "").replace(/\.? ≈ /, " — " + join[0] + " — ").replace(/\.? ≠ /, " — " + join[1] + " — ").trim();
  return { good: plain(pr.good), bad: plain(pr.bad) };
};
