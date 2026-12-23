// judge-card.js — the words on a Judge card: the question above the test sentence,
// the scale and the buttons under it. Shared by the Judge (src/judge-app.jsx) and the
// LLM judges (scripts/lib/llm-prompt.mjs), so a model is asked exactly what a person sees.
//
// Every card but one is rated from 1 to 7 (since Dec 2026; PLAN.md, "The 1–7 scale").
// A rating is logged as "1" … "7". Only the ends of the scale are labelled.

// Question types:
//   accept   how natural is the sentence? (every feature not listed here)
//   meaning  neg_raising — can the first sentence mean the second? (≈ in the frame)
//   same     harm_* — does the first sentence say the same as the second? (≈ in the frame)
//   nominal  derived_nominal — a plain Yes / No, logged as acceptable / unacceptable,
//            then the noun(s)
window.DACE_QUESTION_TYPE = {
  derived_nominal: "nominal", neg_raising: "meaning",
  harm_poss: "same", harm_nec: "same", harm_deon_must: "same", harm_deon_should: "same",
};
window.daceQuestionType = function (fk) { return window.DACE_QUESTION_TYPE[fk] || "accept"; };
window.daceIsRated = function (fk) { return window.daceQuestionType(fk) !== "nominal"; };

// what 1 and 7 mean on each kind of rated card
window.DACE_SCALE = {
  accept:  { lo: "completely unacceptable", hi: "completely natural" },
  meaning: { lo: "it cannot mean that", hi: "it clearly can" },
  same:    { lo: "says something clearly different", hi: "says the same thing" },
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
};
// The whether card keeps the heading it was first rated under, though the Explorer now
// calls the feature Whether-question (comp_wh is the who-question beside it).
window.DACE_CARD_HEAD = {
  comp_interrog: { label: "Interrogative", sec: 3, def: "Responsive predicate — takes an embedded question alongside a declarative." },
};
window.daceCardHead = function (fk) {
  if (window.DACE_CARD_HEAD[fk]) return window.DACE_CARD_HEAD[fk];
  const f = window.DACE_FEATURES[fk] || {}, own = window.DACE_CARD_LABEL[fk];
  return own ? { label: own, sec: null, def: "" } : { label: f.label || fk, sec: f.sec || null, def: f.def || "" };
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
  const q = "How natural is the sentence?";
  if (fk === "weak_island") return q + " Read <i>how</i> as asking about the fixing (the gap is inside the bracket), not about the matrix predicate. (High = bridge verb, low = weak island.)";
  if (fk === "stative") return q + " It puts " + v + " in the progressive. (High = eventive, low = stative.)";
  if (fk === "pro_complement") return q + " In the reply, <i>so</i> stands for the clause the question raises (as in <i>I think so</i>), not for a degree or a manner.";
  if (fk === "comp_wh") return q + " Read the <i>who</i>-clause as a question, not as “the person who …”.";
  if (fk === "comp_wh_inf") return q + " Read <i>who to invite</i> as a question about which person to invite.";
  return q + daceReadModal(fk);
};
