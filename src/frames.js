// frames.js — class-aware test-sentence frames for DACE predicates.
// Each Levin class maps to an argument-structure FRAME TYPE; each feature has a
// frame template per type (falling back to `base`). Placeholders:
//   [VD] 3rd-sg present · [VD] simple past · [VN] past participle (passives) · [VG] -ing
//   [V] base · [ADJ] bare adjective of a copular predicate · [NOM] derived nominal
// Frames are in the past tense (Oct 2026): the simple present forces a habitual or
// stative reading on eventive predicates ("She catches on that…"), the past fits both.
// A template may be a string (one line) or {active, passive} (two voice lines, for psych).

// Levin class -> frame type
window.DACE_FRAME_TYPE = {
  "1.1": "cog", "1.2": "cog", "1.3": "cog", "1.4": "cog",
  "2.1": "cog", "2.2": "cog",
  "3.1": "psych",
  "4.1": "say", "4.2": "tell",
  "3.2": "stim", "6.2": "stim",
  "5.1": "desid", "6.1": "dir", "7.1": "raise", "7.2": "stim", "8.1": "percep", "9.1": "impl",
};

// Copular (be_*) predicates: features that cannot apply to an adjective. The factive
// passive and the recipient ditransitive are verbal constructions — *be surprised*
// IS the factive passive of *surprise*, coded on the verb's row. These cells are
// fixed at 0 in the CSV (npm test checks), skipped by the Judge and shown as n/a.
// Since Oct 2026 any table may mark a feature n/a with a null template (the psych
// table's ECM, bare infinitive, small clause, raising and pro-complement, the raise
// table's quotative …): daceInapplicable() is true for every such cell.
window.DACE_COPULAR_NA = ["factive_passive", "ditransitive"];
// Features that are lexical facts settled in the CSV, not judgements: the Judge
// never shows them (phrasal = has a particle; be_copula = is a be-predicate).
window.DACE_UNJUDGED = ["phrasal", "be_copula"];
// Cards the models answer and people are not asked. Whether a predicate has a derived
// nominal is a lexical fact, not a gradient judgement (Thomas, 24 Dec 2026).
window.DACE_MODELS_ONLY = ["derived_nominal"];
// Features whose value 1 means the test sentence is BAD: weak_island (1 = resists
// extraction) and stative (1 = stative, so the progressive is out). The Judge
// records Acceptable as 0 for these; daceTestSentence stars them when on.
window.DACE_INVERTED = ["weak_island", "stative"];

// --- modals in the complement (alternations.md §§28–35) ---
// epi_*: an epistemic modal in the that-clause (might, had to), with the plain clause
// as its control; deon_*: a deontic one (must, should). harm_*: does the sentence with
// the modal say the same as the one without it (a harmonic modal)?
window.DACE_MODAL_EPI = ["epi_base", "epi_poss", "harm_poss", "epi_nec", "harm_nec"];
window.DACE_MODAL_DEON = ["deon_must", "harm_deon_must", "deon_should", "harm_deon_should"];
// The control is judged so that a modal's rating can be read against the same clause
// without it. It is not a property of its own, so the Explorer never shows it.
window.DACE_CONTROLS = ["epi_base"];
// A harm_* card is asked only if the same judge gave the sentence with the modal at
// least DACE_GATE_MIN out of 7.
window.DACE_GATE = { harm_poss: "epi_poss", harm_nec: "epi_nec", harm_deon_must: "deon_must", harm_deon_should: "deon_should" };
window.DACE_GATE_MIN = 3;
// The same gate for the cards built on the plain that-clause (Dec 2026: 190 predicates
// rate it 3 or less, and for them these cards measured the clause, not the construction).
// It holds only where the card's sentence contains the clause as comp_that has it: not in
// the psych and stimulus tables, whose comp_that is a subject clause, and not for a
// template without "that" (the implicatives' progressive).
window.DACE_THAT_GATED = ["that_omission", "npi_licenser", "weak_island", "stative", "neg_raising", "ditransitive", "factive_passive"];
// Does the clause's truth follow from the sentence (infer_pos) and from its negation
// (infer_neg), and does somebody who asks the question take the clause to be true
// (infer_question)? All wait for the card that has the same sentence without the question,
// and so does main_point (is the clause an answer to a question?).
window.DACE_INFER = ["infer_pos", "infer_neg", "infer_question"];
// infer_question is asked of these predicates only: the twenty of Degen & Tonhauser (2022,
// 2025) less be right, which DACE does not have, so that the ratings can be set beside
// theirs; the other predicates of discovery and perception, where negation and questions
// are said to come apart; and emotive, doxastic and reportative predicates to compare.
window.DACE_QUESTION_SCOPE = new Set([
  "be_annoyed", "discover", "know", "reveal", "see", "think", "say", "suggest", "pretend", "announce", "demonstrate", "confirm", "establish", "prove", "acknowledge", "admit", "confess", "inform", "hear",
  "realize", "notice", "learn", "find_out", "figure_out", "work_out", "recognize", "observe", "spot", "detect", "remember", "forget", "be_aware", "be_conscious", "understand", "deduce", "conclude", "point_out", "mention", "disclose",
  "regret", "resent", "hate", "appreciate", "be_glad", "be_surprised", "be_happy", "be_sorry",
  "believe", "guess", "suppose", "claim", "deny", "hope",
]);
// The card with the predicate and its plain that-clause: comp_that, except where that one
// has the clause as subject (psych: She was surprised that…; stimulus adjectives: It was
// odd that…) and except for the implicatives, whose clause is an infinitive.
window.daceClauseCard = function (levinClass, display) {
  const type = window.daceFrameType(levinClass || "", display);
  return type === "psych" ? "factive_passive" : type === "stim" ? "extraposition" : type === "impl" ? "comp_inf" : "comp_that";
};
// The card a cell waits for: a feature key, or null. Arguments as for daceInapplicable.
window.daceGate = function (verb, fk, levinClass, display) {
  if (DACE_GATE[fk]) return DACE_GATE[fk];
  if (!DACE_THAT_GATED.includes(fk) && !DACE_INFER.includes(fk) && fk !== "main_point" && fk !== "content_noun_claim") return null;
  if (levinClass === undefined && window.DACE_PREDICATES) {
    daceByVerb = daceByVerb || new Map(window.DACE_PREDICATES.map((x) => [x.verb, x]));
    const p = daceByVerb.get(verb);
    if (p) { levinClass = p.levin_class; display = p.display; }
  }
  const disp = display || verb.replace(/_/g, " ");
  if (DACE_INFER.includes(fk) || fk === "main_point") return window.daceClauseCard(levinClass, disp);
  // the claim-card needs a noun phrase in that position at all (n/a in the raising table: no gate)
  if (fk === "content_noun_claim") { const np = window.daceFrameSource("np_comp_alt", levinClass || "", disp); return np && np.tmpl !== null ? "np_comp_alt" : null; }
  const base = window.daceFrameSource("comp_that", levinClass || "", disp), own = window.daceFrameSource(fk, levinClass || "", disp);
  if (!base || !own || typeof base.tmpl !== "string" || typeof own.tmpl !== "string") return null;
  if (/^\[That\b/.test(base.tmpl)) return null;
  if (fk !== "that_omission" && !/\bthat\b/.test(own.tmpl)) return null;
  return "comp_that";
};
// n/a for this predicate: a copular n/a cell, or a null template in its table.
// levinClass and display are needed for the table lookup; without them (old
// callers) only the copular rule applies.
// The modal features also need the predicate's scope (p.modal: "e", "d", "ed" or "",
// from data/modal_scope.csv).
var daceByVerb = null;
window.daceInapplicable = function (verb, fk, levinClass, display, modal) {
  if (levinClass === undefined && window.DACE_PREDICATES) {
    daceByVerb = daceByVerb || new Map(window.DACE_PREDICATES.map((x) => [x.verb, x]));
    const p = daceByVerb.get(verb);
    if (p) { levinClass = p.levin_class; display = p.display; modal = p.modal; }
  }
  if (DACE_MODAL_EPI.includes(fk)) return !(modal || "").includes("e");
  if (DACE_MODAL_DEON.includes(fk)) return !(modal || "").includes("d");
  if (fk === "infer_question" && !DACE_QUESTION_SCOPE.has(verb)) return true;
  const disp = display || verb.replace(/_/g, " ");
  if (verb.startsWith("be_") && window.DACE_COPULAR_NA.includes(fk) && window.daceFrameType(levinClass || "", disp) !== "stim") return true;
  if (levinClass === undefined) return false;
  const src = window.daceFrameSource(fk, levinClass, disp);
  return !!src && src.tmpl === null;
};

// Predicates that need a direct object before their clause (*She fooled that he had
// left; She fooled him that he had left). Their sentences come from the tell table,
// which puts a recipient in every frame where the object isn't what is being tested,
// so the test isn't spoiled by the missing object. Tell-class (4.2) verbs get that
// table anyway; this set is for object-taking verbs in other classes.
window.DACE_OBJECT_REQUIRED = new Set([
  "admonish", "apprise", "bring_home", "chastise", "chide", "congratulate", "console", "consult", "contact", "deceive", "delude", "dupe", "educate", "email", "fax", "fool", "implicate", "inform", "insult", "josh", "lecture", "misinform", "mislead", "notify", "pester", "phone", "radio", "rouse", "teach", "tease", "telegraph", "text", "trick", "update",
]);
// Not here: Order-class verbs that need an object (force, exhort) keep the dir table,
// whose clausal frames are infinitival with the object already in place.
// The converse: Tell-class (4.2) verbs that take no bare object before their clause
// (*She swore him that…; confide and get across/through want to/through, which the
// frames leave out). They take the say table, with no recipient. Verbs whose object
// is optional (promise, signal, threaten, warn, advise, caution) stay on tell.
window.DACE_NO_BARE_OBJECT = new Set(["confide", "demonstrate", "get_across", "get_through", "pledge", "swear", "vow"]);
// The frame type a predicate's sentences come from: its class's, tell for the
// object-taking verbs above, say for the Tell verbs without one.
// Predicates whose clause needs an expletive subject (It sank in that he had left; *She
// sank in that…). They take the raising table, whatever their class.
window.DACE_IMPERSONAL = new Set(["sink_in", "get_around", "go_around", "get_out", "happen"]);
// Predicates that need a plural subject (They were unanimous that…). Their sentences are
// the usual templates with the subject changed, as items of their own ("<item>+pl").
window.DACE_PLURAL_SUBJECT = new Set(["be_unanimous"]);
window.dacePluralSubject = function (s) {
  const be = { was: "were", is: "are", "wasn\u2019t": "weren\u2019t", "isn\u2019t": "aren\u2019t", Was: "Were", Is: "Are" };
  return s.replace(/\bShe\b/g, "They").replace(/\bshe\b/g, "they").replace(/\bher\b/g, "their").replace(/\bHer\b/g, "Their")
    .replace(/\b(They|they) (<strong>)?(was|is|wasn\u2019t|isn\u2019t)\b/g, (m, p, st, v) => p + " " + (st || "") + be[v])
    .replace(/\b(Was|was|Is|is) they\b/g, (m, v) => (be[v] || v) + " they").replace(/\/ wasn\u2019t\b/g, "/ weren\u2019t");
};
// Predicates whose clause looks forward (She pledged that he would leave; ?She pledged that
// he had left): commissives and predictions. Wherever a template's fixed content is past
// or present, they get it in the future, as an item of its own ("<item>+fut").
window.DACE_FUTURE = new Set(["anticipate", "forecast", "foresee", "foretell", "pledge", "predict", "prognosticate", "project", "promise", "prophesy", "threaten", "vow"]);
const DACE_FUTURE_RULES = [
  [/Had he left\?/g, "Would he leave?"],
  [/he had left/g, "he would leave"],
  [/the buyer had left/g, "the buyer would leave"],
  [/who had left/g, "who would leave"],
  [/that anyone (had )?left/g, "that anyone would leave"],
  [/the meeting was cancelled/g, "the meeting would be cancelled"],
  [/\u201cThe meeting is cancelled,\u201d/g, "\u201cThe meeting will be cancelled,\u201d"],
  [/\u201cHe was late,\u201d/g, "\u201cHe will be late,\u201d"],
  [/to have seen him/g, "to see him"],
  [/\[having left\]/g, "[leaving]"],
  [/that he fixed it/g, "that he would fix it"],
  [/that he is there/g, "that he will be there"],
  [/that he left/g, "that he would leave"],
  // the infer_* conclusions (→ He left) and the slifted clause (He would leave, she predicted)
  [/\u2192 He had left\./, "\u2192 He left."],
  [/^He had left, /, "He would leave, "],
  [/^The meeting was cancelled, /, "The meeting would be cancelled, "],
  // the question on the main-point card, so that the clause is still what it asks for
  [/^Why wasn\u2019t he at dinner\?/, "Was he staying for dinner?"],
  [/^Why was the room empty\?/, "Would the room be free?"],
];
// The directive table has the same gap: its own frames have the mandative clause (that he
// should leave), but the frames it takes from the base table had a past one (?She demanded
// that anyone left). They get the mandative content, as items "<item>+mand".
const DACE_MANDATIVE_RULES = [
  [/Had he left\?/g, "Should he leave?"],
  [/he had left/g, "he should leave"],
  [/that anyone (had )?left/g, "that anyone should leave"],
  [/\[having left\]/g, "[leaving]"],
  [/that he fixed it/g, "that he should fix it"],
  [/that he is there/g, "that he should be there"],
  [/that he left/g, "that he should leave"],
  // the tell table's content, for the directive verbs that keep their person (DACE_DIRECTIVE_OBJECT)
  [/the meeting was cancelled/g, "he should leave"],
  [/\u201cThe meeting is cancelled,\u201d/g, "\u201cLeave at once,\u201d"],
  [/the buyer had left/g, "the buyer should leave"],
  [/who had left/g, "who should leave"],
  [/\u2192 (He had left|The meeting was cancelled)\./, "\u2192 He left."],
  [/^(He had left|The meeting was cancelled), /, "He should leave, "],
];
const DACE_CONTENT_RULES = { fut: DACE_FUTURE_RULES, mand: DACE_MANDATIVE_RULES };
window.daceContent = function (t, mode) {
  if (t === null || t === undefined) return t;
  if (typeof t === "object") return { active: window.daceContent(t.active, mode), passive: window.daceContent(t.passive, mode) };
  return DACE_CONTENT_RULES[mode].reduce((x, [re, to]) => x.replace(re, to), t);
};
// Which content a predicate's clauses take: "fut" for the forward-looking verbs and the
// desiderative table (whose own frames have it already), "mand" for the directive table.
window.daceContentMode = function (levinClass, display) {
  if (display.startsWith("be ")) return null;
  if (DACE_FUTURE.has(display.replace(/ /g, "_"))) return "fut";
  const type = window.daceFrameType(levinClass, display);
  return type === "desid" ? "fut" : type === "dir" || window.DACE_DIRECTIVE_OBJECT.has(display.replace(/ /g, "_")) ? "mand" : null;
};
// The preposition an adjective takes before a noun phrase or gerund (glad about the news,
// proud of his leaving). Used by the four copular frames that have no bare form; an
// adjective with none would be n/a there. A first pass, to be checked.
window.DACE_ADJ_PREP = {
  about: "adamant angry anguished anxious apologetic apoplectic apprehensive bitter clueless concerned delirious depressed disgruntled distraught doubtful dubious ecstatic embarrassed emphatic euphoric excited explicit frantic fretful furious giddy glad gleeful happy heartbroken heartsick incorrect irate joyful jubilant livid mad maniacal nervous optimistic overconfident paranoid peeved pessimistic pissed pleased positive regretful remorseful resolute sad sanguine self-assured self-aware sorrowful sorry steadfast thrilled unabashed unanimous unconcerned uneasy unhappy uninformed upbeat upset uptight vehement wistful worried wrathful",
  at: "abashed aggrieved aghast amazed amused annoyed appalled astonished astounded delighted disappointed disgusted dismayed displeased elated exultant flabbergasted horrified incredulous indignant irritated outraged overjoyed relieved shocked surprised unsurprised",
  by: "awed befuddled bemused bewildered exhilarated gratified hurt mystified pained puzzled unfazed unimpressed",
  for: "grateful impatient thankful ungrateful",
  "in": "fortunate lucky",
  of: "afraid appreciative ashamed aware certain cocksure cognizant confident conscious convinced despairing envious fearful frightened hopeful ignorant jealous leery mindful petrified proud resentful scared skeptical sure suspicious unaware uncertain unconvinced unsure wary well aware",
  on: "insistent keen",
  to: "oblivious",
  "with": "dissatisfied satisfied",
};
const DACE_PREP_OF = {};
for (const [prep, adjs] of Object.entries(DACE_ADJ_PREP)) for (const a of adjs.replace(/well aware/, "well_aware").split(" ")) DACE_PREP_OF[a.replace(/_/g, " ")] = prep;
// For a psych verb the same question arises with its participle (She was surprised at who
// had left): the participle's preposition if it is an adjective in the list, else "by".
window.daceAdjPrep = (display) => {
  if (display.startsWith("be ")) return DACE_PREP_OF[display.replace(/^be /, "")] || null;
  return DACE_PREP_OF[window.daceForms(display).vn] || "by";
};
// Extraposition (It worried her that…) needs an experiencer object, so outside the psych,
// stimulus and raising tables and the adjectives (It was clear that…) it is n/a, except
// for these verbs, which have one although their class's table is another.
window.DACE_EXTRAPOSITION_TABLES = new Set(["psych", "stim", "raise"]);
window.DACE_EXTRAPOSING = new Set(["agonize", "console", "flip_out", "freak_out", "grieve", "gripe", "insult", "obsess", "panic", "reassure", "worry"]);
// Verbs coded for extraposition from object position (She admired it that he had left).
// They are judged on that frame (the "objx" table); stand and bear, in the sense of
// tolerate, need can't or couldn't ("objx_neg").
window.DACE_OBJECT_EXTRAPOSING = new Set(["admire", "adore", "bear", "cherish", "face", "respect", "stand", "tolerate", "value"]);
window.DACE_NEEDS_COULDNT = new Set(["bear", "stand"]);
window.daceFrameType = function (levinClass, display) {
  const key = display.replace(/ /g, "_");
  if (DACE_IMPERSONAL.has(key)) return "raise";
  if (DACE_OBJECT_REQUIRED.has(key) || window.DACE_DIRECTIVE_OBJECT.has(key)) return "tell";
  if (DACE_NO_BARE_OBJECT.has(key)) return "say";
  // a subclass (4.1.2) takes its class's table (4.1) unless it has one of its own
  return DACE_FRAME_TYPE[levinClass] || DACE_FRAME_TYPE[String(levinClass).split(".").slice(0, 2).join(".")] || "base";
};

// Psych verbs that strongly prefer the passive — active marked (?) marginal
window.DACE_PASSIVE_LEANING = new Set(["abash", "nonplus", "discomfit"]);

// --- conjugation ---
// Irregular pasts and participles for the verb heads in predicates.csv
// (multi-word predicates conjugate their first word: "catch on" → "caught on").
window.DACE_IRREGULAR = {
  bear: ["bore", "borne"], beseech: ["besought", "besought"], bet: ["bet", "bet"],
  bring: ["brought", "brought"], broadcast: ["broadcast", "broadcast"], burst: ["burst", "burst"],
  catch: ["caught", "caught"], come: ["came", "come"], feel: ["felt", "felt"], find: ["found", "found"],
  forecast: ["forecast", "forecast"], foresee: ["foresaw", "foreseen"], foretell: ["foretold", "foretold"],
  forget: ["forgot", "forgotten"], forgive: ["forgave", "forgiven"], get: ["got", "got"], give: ["gave", "given"],
  go: ["went", "gone"], hear: ["heard", "heard"], hold: ["held", "held"], hurt: ["hurt", "hurt"],
  know: ["knew", "known"], lay: ["laid", "laid"], let: ["let", "let"], lie: ["lied", "lied"],
  make: ["made", "made"], mean: ["meant", "meant"], mislead: ["misled", "misled"], overhear: ["overheard", "overheard"],
  put: ["put", "put"], read: ["read", "read"], say: ["said", "said"], see: ["saw", "seen"], show: ["showed", "shown"],
  sing: ["sang", "sung"], sink: ["sank", "sunk"], spellbind: ["spellbound", "spellbound"], stand: ["stood", "stood"],
  swear: ["swore", "sworn"], take: ["took", "taken"], teach: ["taught", "taught"], tell: ["told", "told"],
  think: ["thought", "thought"], throw: ["threw", "thrown"], understand: ["understood", "understood"],
  uphold: ["upheld", "upheld"], upset: ["upset", "upset"], weep: ["wept", "wept"], write: ["wrote", "written"],
  wot: ["wist", "wist"],
};
// Final consonant doubles before -ed/-ing in a stressed final CVC syllable
// (beg → begged, admit → admitted); British -l doubling (marvel → marvelled).
window.DACE_DOUBLING = new Set(["admit", "permit", "omit", "regret", "prefer", "concur", "demur", "submit",
  "dispel", "infer", "repel", "commit", "refer", "deter", "occur", "incur", "upset", "abet", "equip", "remit",
  "transmit", "quarrel", "signal", "marvel", "yodel", "carol", "counsel", "label", "level", "model", "travel",
  "abhor", "recap", "forget", "beget", "rebut", "allot", "compel", "excel", "propel", "expel", "confer", "aver", "recur", "befit"]);
function daceDouble(w) {
  if (DACE_DOUBLING.has(w)) return true;
  // one syllable, ends consonant-vowel-consonant, final consonant not w/x/y
  return /^[^aeiou]*[aeiou][bcdfghjklmnpqrstvz]$/.test(w) || /^[^aeiou]*qu[aeiou][bcdfghjklmnpqrstvz]$/.test(w);
}
function daceForms(display) {
  const v = display.replace(/_/g, " ");
  const fw = (w, fn) => { const p = w.split(" "); return [fn(p[0]), ...p.slice(1)].join(" "); };
  if (v.startsWith("be ")) {
    const adj = v.slice(3);
    return { v, v3: "is " + adj, ved: "was " + adj, vn: "been " + adj, ving: "being " + adj, adj };
  }
  const v3 = (w) => /(?:s|x|z|ch|sh|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
  const ed = (w) => DACE_IRREGULAR[w] ? DACE_IRREGULAR[w][0]
    : w.endsWith("e") ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : w.endsWith("c") ? w + "ked" : daceDouble(w) ? w + w.slice(-1) + "ed" : w + "ed";
  const en = (w) => DACE_IRREGULAR[w] ? DACE_IRREGULAR[w][1] : ed(w);
  const ing = (w) => w.endsWith("ie") ? w.slice(0, -2) + "ying"
    : (w.endsWith("e") && !w.endsWith("ee") && !w.endsWith("ye") && !w.endsWith("oe")) ? w.slice(0, -1) + "ing"
    : w.endsWith("c") ? w + "king" : daceDouble(w) ? w + w.slice(-1) + "ing" : w + "ing";
  return { v, v3: fw(v, v3), ved: fw(v, ed), vn: fw(v, en), ving: fw(v, ing) };
}
window.daceForms = daceForms;
// "[VD] him" with a particle verb puts the pronoun before the particle: tipped him
// off, freaked her out (an "[X] him" / "[X] her" right after a verb slot).
function daceObjectParticle(s) {
  const PART = /^(in|out|off|up|on|down|over|away|across|through|about|around|home|clean|slip)$/;
  return s.replace(/\b(\w+) (\w+)(<\/strong>)? (him|her)\b/g, (m, v, part, tag, obj) =>
    PART.test(part) ? (tag ? `${v}${tag} ${obj} <strong>${part}</strong>` : `${v} ${obj} ${part}`) : m);
}

// --- frame templates ---
window.DACE_FRAMES = {
  base: {
    comp_that:        "She [VD] [that he had left].",
    that_omission:    "She [VD] (that) he had left.",
    comp_inf:         "She [VD] [to lock the door].",  // subject-control to-VP; ECM has its own frame
    ecm:              "She [VD] [there to be a problem].",  // expletive object: ECM (believe) vs object control (*order)
    comp_interrog:    "She [VD] [whether he had left].",
    comp_wh:          "She [VD] [who had left].",
    comp_wh_inf:      "She [VD] [who to invite].",
    comp_gerund:      "She [VD] [having left].",
    comp_small_clause:"She [VD] [him a fool].",
    np_comp_alt:      "She [VD] [the news].",
    // quotative inversion: a colon frame (She was pleased: "…") reads as an explanation
    direct_speech:    "\u201cHe was late,\u201d she [VD].",
    subjunctive_comp: "She [VD] [that he leave].",
    comp_for_to:      "She [VD] [for him to leave].",
    comp_bare_inf:    "She [VD] [him leave].",
    comp_exclamative: "She [VD] [what a linguist he is].",  // no matrix "!": it invites a direct-quote reading
    comp_poss_ing:    "She [VD] [his leaving].",
    extraposition:    "It [VD] her [that he had left].",
    raising:          "There [VD] to be a problem.",  // expletive subject: raising vs control
    ditransitive:     "She [VD] him [that he had left].",
    // the object (experiencer / recipient) promoted to subject, clause retained (§16)
    factive_passive:  "She was [VN] [that he had left].",
    neg_raising:      "She didn\u2019t [V] that he\u2019d come \u2248 She [VD] that he wouldn\u2019t come.",
    // adjunct extraction (how), the gap inside the bracket: the sharper weak-island test
    weak_island:      "How did she [V] [that he fixed it ___]?",
    // a lead-in so that "so" is the clausal proform, not a degree or manner adverb
    pro_complement:   "Had he left? \u2014 She [VD] so.",
    npi_licenser:     "She [VD] [that anyone left].",
    stative:          "She is [VG] that he is there.",
    factivity:        "She [VD] / didn\u2019t [V] [that he left] \u2014 does \u2018he left\u2019 survive negation?",
    veridicality:     "She [VD] that p, but p is false \u2014 contradiction?",
    content_noun_fact:"She [VD] [the fact that he left].",
    // what follows, slifting, the impersonal passive and the second content noun (Dec 2026)
    infer_pos:        "She [VD] that he had left \u2192 He had left.",
    infer_neg:        "She didn\u2019t [V] that he had left \u2192 He had left.",
    slifting:         "He had left, she [VD].",
    // a question and a reply: is the clause an answer? (Jan 2027)
    main_point:       "Why wasn\u2019t he at dinner? \u2014 She [VD] that he had left.",
    infer_question:   "Did she [V] that he had left? \u2192 He had left.",
    impersonal_passive: "It was [VN] [that he had left].",
    content_noun_claim: "She [VD] [the claim that he left].",  // the fact-card with only the noun changed
    derived_nominal:  "her [NOM] that he left",
    phrasal:          "She [VD] [that he was there].",
    be_copula:        "She is [glad / aware] [that he was wrong].",
    // modals in the complement (§§28–35); in scope: data/modal_scope.csv
    epi_base:         "She [VD] [that he was left-handed].",
    epi_poss:         "She [VD] [that he might be left-handed].",
    harm_poss:        "She [VD] that he might be left-handed \u2248 She [VD] that he was left-handed.",
    epi_nec:          "She [VD] [that he had to be left-handed].",
    harm_nec:         "She [VD] that he had to be left-handed \u2248 She [VD] that he was left-handed.",
    deon_must:        "She [VD] [that he must leave].",
    harm_deon_must:   "She [VD] that he must leave \u2248 She [VD] that he leave.",
    deon_should:      "She [VD] [that he should leave].",
    harm_deon_should: "She [VD] that he should leave \u2248 She [VD] that he leave.",
  },

  // assertive report — like base, quotative emphasised
  say: {
    direct_speech:    "\u201cHe was late,\u201d she [VD].",
    comp_inf:         "She [VD] [to have seen him].",
    np_comp_alt:      "She [VD] [the decision].",
    derived_nominal:  "her [NOM] that he had left",
  },

  // psych-causative — stimulus subject, experiencer object (*She depressed that…).
  // A clause, question or quote goes with the experiencer as subject, i.e. the
  // adjectival passive (as for the copular be_* predicates: She was depressed that…);
  // the active keeps the frames whose stimulus IS the subject (the news, that he had
  // left, his leaving), the subject-extraposition test, the progressive and the
  // ditransitive. Null = n/a: the construction has no form with an experiencer
  // subject (ECM, bare infinitive, small clause, raising) or no psych reading (so).
  psych: {
    comp_that:        "[That he had left] [VD] her.",
    that_omission:    "She was [VN] (that) he had left.",
    comp_inf:         "She was [VN] [to find the room empty].",
    ecm:              null,
    // with the participle's preposition: a question after an emotive needs one
    // (She was surprised at who had left; Thomas, 24 Dec 2026)
    comp_interrog:    "She was [VN] [P] [whether he had left].",
    comp_wh:          "She was [VN] [P] [who had left].",
    comp_wh_inf:      "She was [VN] [P] [who to invite].",
    comp_gerund:      "[Leaving early] [VD] her.",
    comp_small_clause: null,
    np_comp_alt:      "[The news] [VD] her.",
    direct_speech:    "\u201cHe was late,\u201d she was [VN].",
    subjunctive_comp: "She was [VN] [that he leave].",
    comp_for_to:      "She was [VN] [for him to leave].",
    comp_bare_inf:    null,
    comp_exclamative: "She was [VN] [P] [what a linguist he is].",  // the participle’s preposition, as for the questions
    comp_poss_ing:    "[His leaving] [VD] her.",
    extraposition:    "It [VD] her [that he had left].",
    raising:          null,
    factive_passive:  "She was [VN] [that he had left].",
    neg_raising:      "She wasn\u2019t [VN] that he\u2019d come \u2248 She was [VN] that he wouldn\u2019t come.",
    weak_island:      "How was she [VN] [that he fixed it ___]?",
    pro_complement:   null,
    npi_licenser:     "She was [VN] [that anyone left].",
    stative:          "It is [VG] her that he is there.",  // the active: the passive's "is being V-ed" reads as agentive
    factivity:        "She was [VN] / wasn\u2019t [VN] [that he left] \u2014 does \u2018he left\u2019 survive negation?",
    veridicality:     "She was [VN] that p \u2014 does the matrix entail p?",
    content_noun_fact:"[The fact that he left] [VD] her.",
    infer_pos:        "She was [VN] that he had left \u2192 He had left.",
    infer_neg:        "She wasn\u2019t [VN] that he had left \u2192 He had left.",
    slifting:         "He had left, she was [VN].",
    main_point:       "Why wasn\u2019t he at dinner? \u2014 She was [VN] that he had left.",
    infer_question:   "Was she [VN] that he had left? \u2192 He had left.",
    impersonal_passive: null,  // the passive promotes the experiencer (§16)
    content_noun_claim: "[The claim that he left] [VD] her.",
    derived_nominal:  "her [NOM] that he had left",
    be_copula:        "She is [VN] [that he was wrong].",
    // modals in the complement (§§28–35); in scope: data/modal_scope.csv
    epi_base:         "She was [VN] [that he was left-handed].",
    epi_poss:         "She was [VN] [that he might be left-handed].",
    harm_poss:        "She was [VN] that he might be left-handed \u2248 She was [VN] that he was left-handed.",
    epi_nec:          "She was [VN] [that he had to be left-handed].",
    harm_nec:         "She was [VN] that he had to be left-handed \u2248 She was [VN] that he was left-handed.",
    deon_must:        "She was [VN] [that he must leave].",
    harm_deon_must:   "She was [VN] that he must leave \u2248 She was [VN] that he leave.",
    deon_should:      "She was [VN] [that he should leave].",
    harm_deon_should: "She was [VN] that he should leave \u2248 She was [VN] that he leave.",
  },

  // tell / report-to — agent + recipient + clause
  tell: {
    comp_that:        "She [VD] him [that he had left].",
    that_omission:    "She [VD] him (that) the meeting was cancelled.",
    comp_inf:         "She [VD] him [to leave].",
    comp_interrog:    "She [VD] him [whether the buyer had left].",
    comp_wh:          "She [VD] him [who had left].",
    comp_wh_inf:      "She [VD] him [who to invite].",
    ditransitive:     "She [VD] him [that the meeting was cancelled].",
    factive_passive:  "He was [VN] [that the meeting was cancelled].",
    direct_speech:    "\u201cThe meeting is cancelled,\u201d she [VD] him.",
    np_comp_alt:      "She [VD] him [the news].",
    subjunctive_comp: "She [VD] him [that he leave].",
    derived_nominal:  "her [NOM] to him that the meeting was cancelled",
    extraposition:    "It [VD] him [that the meeting was cancelled].",
    pro_complement:   "Had he left? \u2014 She [VD] him so.",
    comp_gerund:      "She [VD] him [leaving].",
    comp_poss_ing:    "She [VD] him [his leaving].",
    comp_for_to:      null,  // no recipient-plus-for-clause construction to test
    raising:          null,
    factivity:        "She [VD] him / didn\u2019t [V] him [that p] \u2014 does p survive negation?",
    neg_raising:      "She didn\u2019t [V] him that he\u2019d come \u2248 She [VD] him that he wouldn\u2019t come.",
    // the object stays wherever it isn't the thing tested (*How did she tell that he fixed it?)
    weak_island:      "How did she [V] him [that he fixed it ___]?",
    npi_licenser:     "She [VD] him [that anyone had left].",
    comp_exclamative: "She [VD] him [what a linguist he is].",
    stative:          "She is [VG] him that he is there.",
    content_noun_fact:"She [VD] him [the fact that he left].",
    infer_pos:        "She [VD] him that the meeting was cancelled \u2192 The meeting was cancelled.",
    infer_neg:        "She didn\u2019t [V] him that the meeting was cancelled \u2192 The meeting was cancelled.",
    slifting:         "The meeting was cancelled, she [VD] him.",
    main_point:       "Why was the room empty? \u2014 She [VD] him that the meeting was cancelled.",
    infer_question:   "Did she [V] him that the meeting was cancelled? \u2192 The meeting was cancelled.",
    impersonal_passive: null,  // the passive promotes the recipient (§16)
    content_noun_claim: "She [VD] him [the claim that he left].",
    // modals in the complement (§§28–35); in scope: data/modal_scope.csv
    epi_base:         "She [VD] him [that the buyer was left-handed].",
    epi_poss:         "She [VD] him [that the buyer might be left-handed].",
    harm_poss:        "She [VD] him that the buyer might be left-handed \u2248 She [VD] him that the buyer was left-handed.",
    epi_nec:          "She [VD] him [that the buyer had to be left-handed].",
    harm_nec:         "She [VD] him that the buyer had to be left-handed \u2248 She [VD] him that the buyer was left-handed.",
    deon_must:        "She [VD] him [that he must leave].",
    harm_deon_must:   "She [VD] him that he must leave \u2248 She [VD] him that he leave.",
    deon_should:      "She [VD] him [that he should leave].",
    harm_deon_should: "She [VD] him that he should leave \u2248 She [VD] him that he leave.",
  },

  // desiderative — subject-control infinitive primary
  desid: {
    comp_that:        "She [VD] [that he would come].",
    that_omission:    "She [VD] (that) he would come.",
    comp_inf:         "She [VD] [to leave].",
    comp_for_to:      "She [VD] [for him to leave].",
    extraposition:    "It [VD] her [to leave].",
    ditransitive:     "She [VD] him [that he would come].",
    factive_passive:  "She was [VN] [that he would come].",
    derived_nominal:  "her [NOM] to leave",
    comp_interrog:    "She [VD] [whether he would come].",
    comp_wh:          "She [VD] [who would come].",
    comp_wh_inf:      "She [VD] [who to invite].",
    infer_pos:        "She [VD] that he would come \u2192 He came.",
    infer_neg:        "She didn\u2019t [V] that he would come \u2192 He came.",
    slifting:         "He would come, she [VD].",
    main_point:       "Was he coming to dinner? \u2014 She [VD] that he would come.",
    infer_question:   "Did she [V] that he would come? \u2192 He came.",
    impersonal_passive: "It was [VN] [that he would come].",
    ecm:              "He was [VN] [to leave].",  // want-type verbs take expletive objects too; the passive tells them apart
  },

  // directive — agent + addressee, mandative / object-control
  dir: {
    comp_that:        "She [VD] [that he should leave].",
    main_point:       null,  // the clause says what should happen, so it cannot inform
    infer_pos:        null,  // nor is it true or false that he left (Jan 2027)
    infer_neg:        null,
    infer_question:   null,
    that_omission:    "She [VD] (that) he leave at once.",
    comp_inf:         "She [VD] him [to leave].",
    subjunctive_comp: "She [VD] [that he leave].",
    ditransitive:     "She [VD] him [that he should leave].",
    factive_passive:  "He was [VN] [that he should leave].",
    np_comp_alt:      "She [VD] [his departure].",
    derived_nominal:  "her [NOM] that he leave",
    comp_interrog:    "She [VD] [whether he should leave].",
    comp_wh:          "She [VD] [who should leave].",
    comp_wh_inf:      "She [VD] him [who to invite].",
    extraposition:    "It [VD] him [to leave].",
    direct_speech:    "\u201cLeave at once,\u201d she [VD].",  // the quotative needs no addressee
  },

  // raising-evidential — expletive subject, raising. Null = no construction with an
  // expletive subject exists, and a "She"-subject frame would fail for the wrong reason.
  raise: {
    comp_that:        "It [VD] [that he is ill].",
    that_omission:    "It [VD] (that) he is ill.",
    extraposition:    "It [VD] [that he is ill].",
    comp_inf:         "He [VD] [to be ill].",
    comp_interrog:    "It [VD] [whether he is ill].",
    comp_wh:          "It [VD] [who is ill].",
    comp_wh_inf:      "It [VD] [who to invite].",
    ditransitive:     "It [VD] her [that he is ill].",
    factive_passive:  null,
    ecm:              "It [VD] [him to be ill].",
    neg_raising:      "It didn\u2019t [V] that he was ill \u2248 It [VD] that he wasn\u2019t ill.",
    derived_nominal:  "the [NOM] that he is ill",
    stative:          "It is [VG] that he is ill.",
    factivity:        "It [VD] / didn\u2019t [V] [that he was ill] \u2014 no entailment of \u2018he is ill\u2019.",
    veridicality:     "It [VD] that p \u2014 does the matrix entail p?",
    pro_complement:   "Was he ill? \u2014 It [VD] so.",
    content_noun_fact:"[The fact that he is ill] [VD].",
    infer_pos:        "It [VD] that he was ill \u2192 He was ill.",
    infer_neg:        "It didn\u2019t [V] that he was ill \u2192 He was ill.",
    slifting:         "He was ill, it [VD].",
    main_point:       "Why wasn\u2019t he at work? \u2014 It [VD] that he was ill.",
    infer_question:   "Did it [V] that he was ill? \u2192 He was ill.",
    impersonal_passive: null,
    content_noun_claim: "[The claim that he is ill] [VD].",
    weak_island:      "How did it [V] [that he fixed it ___]?",
    npi_licenser:     "It [VD] [that anyone left].",
    subjunctive_comp: "It [VD] [that he leave].",
    comp_gerund:      null,
    comp_poss_ing:    null,
    comp_small_clause: null,
    comp_bare_inf:    null,
    comp_for_to:      null,
    comp_exclamative: null,
    np_comp_alt:      null,
    direct_speech:    null,
    // modals in the complement (§§28–35); in scope: data/modal_scope.csv
    epi_base:         "It [VD] [that he was left-handed].",
    epi_poss:         "It [VD] [that he might be left-handed].",
    harm_poss:        "It [VD] that he might be left-handed \u2248 It [VD] that he was left-handed.",
    epi_nec:          "It [VD] [that he had to be left-handed].",
    harm_nec:         "It [VD] that he had to be left-handed \u2248 It [VD] that he was left-handed.",
    deon_must:        "It [VD] [that he must leave].",
    harm_deon_must:   "It [VD] that he must leave \u2248 It [VD] that he leave.",
    deon_should:      "It [VD] [that he should leave].",
    harm_deon_should: "It [VD] that he should leave \u2248 It [VD] that he leave.",  },

  // perception — perceiver + perceived event
  percep: {
    comp_that:        "She [VD] [that he was nervous].",
    that_omission:    "She [VD] (that) he was nervous.",
    comp_bare_inf:    "She [VD] [him cross the road].",
    comp_small_clause: "She [VD] [him angry].",  // verbless AP small clause
    comp_interrog:    "She [VD] [whether he was nervous].",
    comp_wh:          "She [VD] [who was nervous].",
    comp_wh_inf:      "She [VD] [who to invite].",
    np_comp_alt:      "She [VD] [the news].",
    derived_nominal:  "her [NOM] that he was nervous",
    ditransitive:     "She [VD] her [that he was nervous].",
    factive_passive:  "He was [VN] [that he was nervous].",
    pro_complement:   "Was he nervous? \u2014 She [VD] so.",
    infer_pos:        "She [VD] that he was nervous \u2192 He was nervous.",
    infer_neg:        "She didn\u2019t [V] that he was nervous \u2192 He was nervous.",
    slifting:         "He was nervous, she [VD].",
    main_point:       "Why was he pacing up and down? \u2014 She [VD] that he was nervous.",
    infer_question:   "Did she [V] that he was nervous? \u2192 He was nervous.",
    impersonal_passive: "It was [VN] [that he was nervous].",
    direct_speech:    "\u201cHe was nervous,\u201d she [VD].",
    extraposition:    "It [VD] her [that he was nervous].",
  },

  // implicative — infinitival, truth-entailing
  impl: {
    comp_that:        "She [VD] [that she had escaped].",
    comp_inf:         "She [VD] [to escape].",
    that_omission:    "She [VD] (that) she would escape.",
    comp_interrog:    "She [VD] [whether she had escaped].",
    comp_wh:          "She [VD] [who had escaped].",
    comp_wh_inf:      "She [VD] [who to invite].",
    ditransitive:     "She [VD] him [that she had escaped].",
    factive_passive:  "She was [VN] [that she had escaped].",
    extraposition:    "It [VD] her [to escape].",
    stative:          "She is [VG] to escape.",
    // the infinitive, which is what these verbs are implicative about
    infer_pos:        "She [VD] to escape \u2192 She escaped.",
    infer_neg:        "She didn\u2019t [V] to escape \u2192 She escaped.",
    slifting:         "She had escaped, she [VD].",
    main_point:       null,  // the clause is an infinitive
    infer_question:   "Did she [V] to escape? \u2192 She escaped.",
    impersonal_passive: null,
    veridicality:     "She [VD] to escape \u2014 entails she escaped (implicative).",
    derived_nominal:  "her [NOM] to escape",
  },

  // stimulus adjectives (It was surprising / clear / important that…): the clause
  // is the subject, so the adjective takes it as a clausal subject or extraposed
  // with expletive it; it never has an experiencer subject. No fallback to base.
  stim: {
    comp_that:        "[That he had left] was [ADJ].",
    that_omission:    "It was [ADJ] he had left.",
    comp_inf:         "It was [ADJ] [to lock the door].",
    ecm:              null,
    comp_interrog:    "It was [ADJ] [whether he had left].",
    comp_wh:          "It was [ADJ] [who had left].",
    comp_wh_inf:      "It was [ADJ] [who to invite].",
    comp_gerund:      "[Leaving early] was [ADJ].",
    comp_small_clause: null,
    np_comp_alt:      "[The news] was [ADJ].",
    direct_speech:    null,
    subjunctive_comp: "It was [ADJ] [that he leave].",
    comp_for_to:      "It was [ADJ] [for him to leave].",
    comp_bare_inf:    null,
    comp_exclamative: "It was [ADJ] [what a linguist he is].",
    comp_poss_ing:    "[His leaving] was [ADJ].",
    extraposition:    "It was [ADJ] [that he had left].",
    raising:          "There was [ADJ] to be a problem.",
    ditransitive:     null,
    factive_passive:  null,
    neg_raising:      "It wasn\u2019t [ADJ] that he\u2019d come \u2248 It was [ADJ] that he wouldn\u2019t come.",
    weak_island:      "How was it [ADJ] [that he fixed it ___]?",
    pro_complement:   null,
    npi_licenser:     "It was [ADJ] [that anyone left].",
    stative:          null,
    factivity:        "It was / wasn\u2019t [ADJ] [that he left] \u2014 does \u2018he left\u2019 survive negation?",
    veridicality:     "It was [ADJ] that p, but p is false \u2014 contradiction?",
    content_noun_fact:"[The fact that he left] was [ADJ].",
    infer_pos:        "It was [ADJ] that he had left \u2192 He had left.",
    infer_neg:        "It wasn\u2019t [ADJ] that he had left \u2192 He had left.",
    slifting:         "He had left, it was [ADJ].",
    main_point:       "Why wasn\u2019t he at dinner? \u2014 It was [ADJ] that he had left.",
    infer_question:   "Was it [ADJ] that he had left? \u2192 He had left.",
    impersonal_passive: null,
    content_noun_claim: "[The claim that he left] was [ADJ].",
    derived_nominal:  "the [NOM] that he left",
    phrasal:          "It was [ADJ] [that he was there].",
    be_copula:        "It is [ADJ] [that he was wrong].",
    // modals in the complement (§§28–35); in scope: data/modal_scope.csv
    epi_base:         "It was [ADJ] [that he was left-handed].",
    epi_poss:         "It was [ADJ] [that he might be left-handed].",
    harm_poss:        "It was [ADJ] that he might be left-handed \u2248 It was [ADJ] that he was left-handed.",
    epi_nec:          "It was [ADJ] [that he had to be left-handed].",
    harm_nec:         "It was [ADJ] that he had to be left-handed \u2248 It was [ADJ] that he was left-handed.",
    deon_must:        "It was [ADJ] [that he must leave].",
    harm_deon_must:   "It was [ADJ] that he must leave \u2248 It was [ADJ] that he leave.",
    deon_should:      "It was [ADJ] [that he should leave].",
    harm_deon_should: "It was [ADJ] that he should leave \u2248 It was [ADJ] that he leave.",
  },
};

// Copular predicates (be glad, be certain …): the frames that hinge on a verbal
// auxiliary are rewritten around the copula; [ADJ] is the bare adjective. Other
// features use the class frames, where "was glad" simply fills the verb slot.
window.DACE_FRAMES.copular = {
  comp_that:        "She was [ADJ] [that he had left].",
  extraposition:    "It was [ADJ] [that he had left].",
  neg_raising:      "She wasn\u2019t [ADJ] that he\u2019d come \u2248 She was [ADJ] that he wouldn\u2019t come.",
  weak_island:      "How was she [ADJ] [that he fixed it ___]?",
  factivity:        "She was [ADJ] / wasn\u2019t [ADJ] [that he left] \u2014 does \u2018he left\u2019 survive negation?",
  veridicality:     "She was [ADJ] that p, but p is false \u2014 contradiction?",
  stative:          "She was being [ADJ] that he was there.",
  factive_passive:  null, // n/a — see DACE_COPULAR_NA
  ditransitive:     null,
  raising:          "There was [ADJ] to be a problem.",
  ecm:              null,  // an adjective has no ECM construction; for-to is the test
  pro_complement:   "Had he left? \u2014 She was [ADJ] so.",
  // With the adjective's own preposition ([P], DACE_ADJ_PREP): an adjective takes no bare
  // gerund or noun phrase (*She was glad the news), so until Dec 2026 these cards failed for all.
  comp_gerund:      "She was [ADJ] [P] [having left].",
  np_comp_alt:      "She was [ADJ] [P] [the news].",
  comp_poss_ing:    "She was [ADJ] [P] [his leaving].",
  // the three questions too: *She was surprised who had left; She was surprised at who had left
  comp_interrog:    "She was [ADJ] [P] [whether he had left].",
  comp_wh:          "She was [ADJ] [P] [who had left].",
  comp_wh_inf:      "She was [ADJ] [P] [who to invite].",
  // and the exclamative (Jan 2027): *She was amazed what a linguist he is; … amazed at what a linguist he is
  comp_exclamative: "She was [ADJ] [P] [what a linguist he is].",
  content_noun_fact:"She was [ADJ] [P] [the fact that he left].",
  content_noun_claim: "She was [ADJ] [P] [the claim that he left].",
  // all three with the clause that comp_that has here, whatever the class
  infer_pos:        "She was [ADJ] that he had left \u2192 He had left.",
  infer_neg:        "She wasn\u2019t [ADJ] that he had left \u2192 He had left.",
  slifting:         "He had left, she was [ADJ].",
  main_point:       "Why wasn\u2019t he at dinner? \u2014 She was [ADJ] that he had left.",
  infer_question:   "Was she [ADJ] that he had left? \u2192 He had left.",
  impersonal_passive: null,
};
// Directive verbs that take a person and an infinitive and nothing else (She exhorted him to
// leave; *She exhorted that he should leave): the person is there in every frame, as for the
// verbs in DACE_OBJECT_REQUIRED, with the directive table's mandative clause.
window.DACE_DIRECTIVE_OBJECT = new Set(["authorize", "exhort", "force", "permit"]);
// The person belongs before a clause only. The noun phrase and the gerunds have none
// (She permitted [his departure]; *She permitted him [the news]), so those three cards
// stay on the directive table.
window.DACE_DIRECTIVE_OBJECT_PLAIN = new Set(["np_comp_alt", "comp_gerund", "comp_poss_ing"]);
// The cards that ask whether the clause is true or what it answers: the mandative clause
// (that he should leave) is neither, so they are n/a in the directive table and here.
const DACE_NOT_MANDATIVE = new Set(["main_point", "infer_pos", "infer_neg", "infer_question"]);
// Predicates of the raising table that never have a personal subject (It sank in that…;
// It followed that…): the infinitive card (He … to be ill) is n/a for them.
window.DACE_NO_PERSONAL_SUBJECT = new Set(["sink_in", "get_around", "go_around", "get_out", "follow"]);
// A subclass may take one frame from another table: manner-of-speaking verbs take the base
// noun phrase (She whispered the news), which suits them better than the say table's
// (the decision).
window.DACE_FRAME_FROM = { "4.1.3": { np_comp_alt: "base" } };
// Verbs whose gerund is about something still to come (She suggested leaving; ?She suggested
// having left): their gerund card has no perfect. The item is the one the forward-looking
// verbs and the desiderative table have.
const DACE_PROSPECTIVE_GERUND = new Set(["consider", "contemplate", "debate", "envisage", "envision", "suggest"]);
// Adjectives that take a question with no preposition (certain who had left). The three
// question cards leave it out; their other cards keep it (certain of the news).
const DACE_BARE_QUESTION = new Set(["be_certain", "be_sure", "be_uncertain", "be_unsure"]);
const DACE_QUESTION_CARDS = ["comp_interrog", "comp_wh", "comp_wh_inf"];
// The noun on the noun-phrase card, where the table's own (the news; the decision in the say
// table) is not something the predicate can apply to (?She proved the decision; She proved
// the point). The feature is whether the predicate takes a noun phrase, so the noun has to
// suit it. Each noun is an item of its own ("np_comp_alt:base+point"), so correcting one asks
// only its cards again. Chosen by hand in Jan 2027 among the predicates that the models rated
// under 5 and whose reasons, or those of a near synonym, blamed the noun; a first pass.
// A predicate that takes no noun phrase whatever the noun (say, think, claim) stays as it was.
window.DACE_NP_NOUN = {
  truth: "ascertain deduce determine discern divine figure_out find infer intuit preach realize recognize sense surmise suspect work_out",
  error: "admit confess detect expose forgive identify observe perceive",
  point: "argue assert concede demonstrate establish get_across grant prove",
  story: "corroborate put_about relate",
  news: "impart let_out volunteer",
  loss: "grieve mind",
  outcome: "envisage imagine intend visualize",
  decision: "admire respect",
};
// The same for the adjectives: with their preposition, or as subject of a stimulus adjective.
window.DACE_NP_NOUN_ADJ = {
  truth: "be_convinced be_unconvinced",
  error: "be_apparent be_evident",
  point: "be_adamant be_insistent",
  outcome: "be_confident be_likely be_possible be_probable",
};
const DACE_NOUN_OF = {};
for (const list of [DACE_NP_NOUN, DACE_NP_NOUN_ADJ]) for (const [noun, verbs] of Object.entries(list)) for (const v of verbs.split(" ")) DACE_NOUN_OF[v] = noun;
// The noun put into a noun-phrase template; the item's suffix is the noun.
const daceWithNoun = (t, noun) => t.replace(/the news|the decision/, "the " + noun).replace("The news", "The " + noun);
// Directive verbs that take no addressee as object (She proposed to leave; *She proposed
// him to leave): their infinitive is tested without one. The other frames of the directive
// table have no object, or test for one (the ditransitive).
window.DACE_NO_ADDRESSEE = new Set(["advocate", "decree", "demand", "dictate", "negotiate", "ordain", "plead", "propose", "recommend", "rule", "stipulate", "vote"]);
window.DACE_FRAMES.dir_bare = { comp_inf: "She [VD] [to leave].", comp_wh_inf: "She [VD] [who to invite]." };
// Raising (§14) covers the passive since Dec 2026: a verb whose subject is an agent or
// experiencer cannot raise in the active (*There said to be a problem), but many raise
// when passive (There was said to be a problem). So outside the raising and implicative
// tables the raising card is the passive one, except for the few verbs that raise in the
// active (There proved / continued to be a problem).
window.DACE_ACTIVE_RAISING = new Set(["continue", "fail", "figure", "prove"]);
window.DACE_PASSIVE_RAISING_TABLES = new Set(["base", "cog", "say", "dir", "desid", "percep"]);
window.DACE_FRAMES.passive = { raising: "There was [VN] to be a problem." };
// Extraposition from object position (DACE_OBJECT_EXTRAPOSING)
window.DACE_FRAMES.objx = { extraposition: "She [VD] it [that he had left]." };
window.DACE_FRAMES.objx_neg = { extraposition: "She couldn\u2019t [V] it [that he had left]." };

// --- frame items and versions ---
// A frame ITEM is one template: "<feature>:<table>", where <table> is the frame type
// the template comes from ("base", "psych", "copular", …). Judgements are logged with
// the item and its version (window.DACE_FRAME_VERSIONS, generated into data.js from
// data/frames.lock.json), so a judgement always says which sentence was judged.
// Change a template → `npm test` fails until `npm run frames:lock` bumps its version.

// Where a feature's template comes from for a predicate: { item, tmpl } — tmpl is
// null for a copular n/a cell; the result is null if no table has a frame.
window.daceFrameSource = function (fk, levinClass, display) {
  const src = daceFrameSourceOf(fk, levinClass, display), key = display.replace(/ /g, "_");
  if (!src || src.tmpl === null) return src;
  // a noun of the predicate's own on the noun-phrase card (DACE_NP_NOUN)
  if (fk === "np_comp_alt" && DACE_NOUN_OF[key]) {
    const prep = src.tmpl.includes("[P]") ? "+" + window.daceAdjPrep(display) : "";
    return { item: src.item + prep + "+" + DACE_NOUN_OF[key], tmpl: daceWithNoun(src.tmpl, DACE_NOUN_OF[key]) };
  }
  // certain whether, sure who: the question cards without the adjective's preposition
  if (DACE_BARE_QUESTION.has(key) && DACE_QUESTION_CARDS.includes(fk)) return { item: src.item + "+bare", tmpl: src.tmpl.replace("[P] ", "") };
  if (DACE_PLURAL_SUBJECT.has(key)) return { item: src.item + (src.tmpl.includes && src.tmpl.includes("[P]") ? "+" + window.daceAdjPrep(display) : "") + "+pl", tmpl: src.tmpl, plural: true };
  // an adjective's frame with its preposition is an item of its own, so that correcting
  // the preposition asks the card again
  if (typeof src.tmpl === "string" && src.tmpl.includes("[P]")) return { item: src.item + "+" + window.daceAdjPrep(display), tmpl: src.tmpl };
  const mode = window.daceContentMode(levinClass, display);
  if (mode) {
    const t = window.daceContent(src.tmpl, mode);
    if (JSON.stringify(t) !== JSON.stringify(src.tmpl)) return { item: src.item + "+" + mode, tmpl: t };
  }
  return src;
};
function daceFrameSourceOf(fk, levinClass, display) {
  const frameType = window.daceFrameType(levinClass, display);
  if (fk === "extraposition" && DACE_OBJECT_EXTRAPOSING.has(display.replace(/ /g, "_"))) {
    const t = DACE_NEEDS_COULDNT.has(display.replace(/ /g, "_")) ? "objx_neg" : "objx";
    return { item: "extraposition:" + t, tmpl: DACE_FRAMES[t].extraposition };
  }
  if (fk === "extraposition" && !DACE_EXTRAPOSITION_TABLES.has(frameType) && !display.startsWith("be ") && !DACE_EXTRAPOSING.has(display.replace(/ /g, "_"))) {
    return { item: "extraposition:" + frameType, tmpl: null };
  }
  // stimulus adjectives have their own complete table: no copular or base fallback
  if (frameType === "stim") {
    const t = DACE_FRAMES.stim[fk];
    return t === undefined ? null : { item: fk + ":stim", tmpl: t };
  }
  if (display.startsWith("be ") && fk in DACE_FRAMES.copular) {
    const t = DACE_FRAMES.copular[fk];
    // the frames with the adjective's preposition are n/a for an adjective that has none
    return { item: fk + ":copular", tmpl: t && t.includes("[P]") && !window.daceAdjPrep(display) ? null : t };
  }
  if (fk === "comp_inf" && frameType === "raise" && DACE_NO_PERSONAL_SUBJECT.has(display.replace(/ /g, "_"))) {
    return { item: "comp_inf:raise", tmpl: null };
  }
  if (DACE_DIRECTIVE_OBJECT.has(display.replace(/ /g, "_")) && DACE_DIRECTIVE_OBJECT_PLAIN.has(fk)) {
    const t = DACE_FRAMES.dir[fk] !== undefined ? "dir" : "base";
    return { item: fk + ":" + t, tmpl: DACE_FRAMES[t][fk] };
  }
  // the directive verbs that keep their person: as in the directive table
  if (DACE_NOT_MANDATIVE.has(fk) && DACE_DIRECTIVE_OBJECT.has(display.replace(/ /g, "_"))) return { item: fk + ":dir", tmpl: null };
  // a gerund about something still to come, and a noun that suits the predicate
  if (fk === "comp_gerund" && DACE_PROSPECTIVE_GERUND.has(display.replace(/ /g, "_"))) {
    return { item: "comp_gerund:base+fut", tmpl: window.daceContent(DACE_FRAMES.base.comp_gerund, "fut") };
  }
  if (fk === "np_comp_alt" && DACE_NOUN_OF[display.replace(/ /g, "_")]) return { item: "np_comp_alt:base", tmpl: DACE_FRAMES.base.np_comp_alt };
  const from = (DACE_FRAME_FROM[levinClass] || {})[fk];
  if (from) return { item: fk + ":" + from, tmpl: DACE_FRAMES[from][fk] };
  if (fk === "raising" && DACE_PASSIVE_RAISING_TABLES.has(frameType) && !display.startsWith("be ") && !DACE_ACTIVE_RAISING.has(display.replace(/ /g, "_"))) {
    return { item: "raising:passive", tmpl: DACE_FRAMES.passive.raising };
  }
  if (frameType === "dir" && fk in DACE_FRAMES.dir_bare && DACE_NO_ADDRESSEE.has(display.replace(/ /g, "_"))) {
    return { item: fk + ":dir_bare", tmpl: DACE_FRAMES.dir_bare[fk] };
  }
  const frames = DACE_FRAMES[frameType] || {};
  if (frames[fk] !== undefined) return { item: fk + ":" + frameType, tmpl: frames[fk] };
  if (DACE_FRAMES.base[fk] !== undefined) return { item: fk + ":base", tmpl: DACE_FRAMES.base[fk] };
  return null;
}

// Every template, keyed by item (n/a entries skipped) — what data/frames.lock.json hashes.
window.daceFrameTemplates = function () {
  const out = {};
  const preps = Object.keys(DACE_ADJ_PREP);
  for (const [table, frames] of Object.entries(DACE_FRAMES)) {
    for (const [fk, tmpl] of Object.entries(frames)) {
      if (tmpl === null) continue;
      // a frame with the adjective's preposition: one item for each preposition
      if (typeof tmpl === "string" && tmpl.includes("[P]")) for (const prep of preps) out[fk + ":" + table + "+" + prep] = tmpl.replace("[P]", prep);
      else out[fk + ":" + table] = tmpl;
    }
  }
  // the future and mandative items, wherever the rules change a template of the tables
  // those predicates use
  for (const [mode, tables] of [["fut", ["base", "say", "tell", "desid"]], ["mand", ["base", "tell", "dir"]]]) {
    for (const table of tables) for (const [fk, tmpl] of Object.entries(DACE_FRAMES[table])) {
      const t = window.daceContent(tmpl, mode);
      if (tmpl !== null && JSON.stringify(t) !== JSON.stringify(tmpl)) out[fk + ":" + table + "+" + mode] = t;
    }
  }
  // the noun-phrase cards with a noun of the predicate's own, and the bare questions
  for (const noun of Object.keys(DACE_NP_NOUN)) out["np_comp_alt:base+" + noun] = daceWithNoun(DACE_FRAMES.base.np_comp_alt, noun);
  for (const [noun, adjs] of Object.entries(DACE_NP_NOUN_ADJ)) for (const adj of adjs.split(" ")) {
    const prep = DACE_PREP_OF[adj.slice(3).replace(/_/g, " ")], table = prep ? "copular" : "stim";
    out["np_comp_alt:" + table + (prep ? "+" + prep : "") + "+" + noun] = daceWithNoun(DACE_FRAMES[table].np_comp_alt, noun).replace("[P]", prep || "");
  }
  for (const fk of DACE_QUESTION_CARDS) out[fk + ":copular+bare"] = DACE_FRAMES.copular[fk].replace("[P] ", "");
  // the plural-subject items: be unanimous is a say-class adjective, so copular, say and base
  if (DACE_PLURAL_SUBJECT.size) for (const table of ["base", "copular", "say"]) {
    for (const [fk, tmpl] of Object.entries(DACE_FRAMES[table])) {
      if (tmpl === null) continue;
      if (typeof tmpl === "string" && tmpl.includes("[P]")) { const prep = window.daceAdjPrep("be unanimous"); out[fk + ":" + table + "+" + prep + "+pl"] = tmpl.replace("[P]", prep); }
      else out[fk + ":" + table + "+pl"] = tmpl;
    }
  }
  return out;
};

// --- build a test sentence for a feature on a given predicate ---
// Default: HTML for the Explorer, starred when the predicate lacks the feature.
// opts.judge: as the Judge shows it — never starred (the judge decides), the
// that-omission test without "(that)", and the derived nominal left blank ("___"). opts.plain: plain text, voice lines joined
// with " | " (what the judgement log stores as the sentence judged).
window.daceTestSentence = function (fk, on, levinClass, display, _nominalIgnored, opts) {
  const o = opts || {};
  const src = window.daceFrameSource(fk, levinClass, display);
  if (!src) return null;
  if (src.tmpl === null) {
    return o.plain ? null : `<div class="test-line na">Not applicable: this predicate's class has no form of the construction.</div>`;
  }
  let tmpl = src.tmpl;
  if (o.judge && fk === "that_omission") {
    const drop = (s) => s.replace(/\(that\) /g, "");
    tmpl = typeof tmpl === "object" ? { active: drop(tmpl.active), passive: drop(tmpl.passive) } : drop(tmpl);
  }

  const frameType = window.daceFrameType(levinClass, display);
  const forms = daceForms(display);
  const verbKey = display.replace(/ /g, "_");
  const passiveLeaning = frameType === "psych" && DACE_PASSIVE_LEANING.has(verbKey);
  // judge mode leaves the nominal blank: showing a candidate would give the answer away
  const nomInfo = !o.judge && window.daceNominal ? window.daceNominal(verbKey, display) : null;
  const nominal = nomInfo ? nomInfo.nom : null;
  const nomCandidate = nomInfo ? nomInfo.candidate : false;

  const b = (s, attrs) => o.plain ? s : `<strong${attrs || ""}>${s}</strong>`;
  function fill(s) {
    return daceObjectParticle(s
      .replace(/\[V3\]/g, b(forms.v3))
      .replace(/\[VD\]/g, b(forms.ved))
      .replace(/\[VN\]/g, b(forms.vn))
      .replace(/\[VG\]/g, b(forms.ving))
      .replace(/\[ADJ\]/g, b(forms.adj || forms.v))
      .replace(/\[P\]/g, window.daceAdjPrep(display) || "")
      .replace(/\[NOM\]/g, nominal ? b(nominal, nomCandidate ? ' class="nom-candidate" title="candidate form"' : "") : o.judge ? "___" : "[nominal]")
      .replace(/\[V\]/g, b(forms.v)));
  }
  const bad = !o.judge && (DACE_INVERTED.includes(fk) ? !!on : !on);
  const star = bad ? (o.plain ? "*" : `<span class="bad">*</span>`) : "";

  if (typeof tmpl === "object") {
    const aMark = passiveLeaning ? (o.plain ? "(?) " : `<span class="marginal">(?)</span> `) : "";
    if (o.plain) return `${star}${aMark}${fill(tmpl.active)} | ${star}${fill(tmpl.passive)}`;
    return (
      `<div class="test-line">${star}${aMark}${fill(tmpl.active)} <span class="voice">active</span></div>` +
      `<div class="test-line">${star}${fill(tmpl.passive)} <span class="voice">passive</span></div>`
    );
  }
  const they = src.plural ? window.dacePluralSubject : (x) => x;
  return o.plain ? `${star}${they(fill(tmpl))}` : `<div class="test-line">${star}${they(fill(tmpl))}</div>`;
};

// The Judge's item for a cell: { item, frame_v, text } — text is the plain sentence
// exactly as the Judge shows it. Null for cells with no frame (copular n/a).
window.daceTestItem = function (fk, levinClass, display) {
  const src = window.daceFrameSource(fk, levinClass, display);
  if (!src || src.tmpl === null) return null;
  const versions = window.DACE_FRAME_VERSIONS || {};
  return {
    item: src.item,
    frame_v: versions[src.item] || 0,
    text: window.daceTestSentence(fk, 1, levinClass, display, null, { judge: true, plain: true }),
  };
};

// Plain-text canonical example for a predicate (used as the editable default in the
// Judge and the example line in the Explorer). Uses the that_omission frame, or the
// first feature frame the predicate's class provides.
window.daceDefaultExample = function (verb, display, levinClass) {
  const tryFeatures = ["comp_that", "that_omission", "comp_inf", "direct_speech", "np_comp_alt", "extraposition"];
  for (const fk of tryFeatures) {
    const html = window.daceTestSentence(fk, 1, levinClass, display, null);
    if (html) {
      const d = document.createElement("div");
      d.innerHTML = html;
      d.querySelectorAll(".voice, .marginal, .bad").forEach((n) => n.remove()); // keep the plain sentence only
      const first = d.querySelector(".test-line");
      const text = (first ? first.textContent : d.textContent).trim();
      if (text) return text;
    }
  }
  return "";
};
