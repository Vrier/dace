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
  "4.1": "say", "4.2": "tell", "4.3": "say", "4.4": "say",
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
// The card a cell waits for: a feature key, or null. Arguments as for daceInapplicable.
window.daceGate = function (verb, fk, levinClass, display) {
  if (DACE_GATE[fk]) return DACE_GATE[fk];
  if (!DACE_THAT_GATED.includes(fk)) return null;
  if (levinClass === undefined && window.DACE_PREDICATES) {
    daceByVerb = daceByVerb || new Map(window.DACE_PREDICATES.map((x) => [x.verb, x]));
    const p = daceByVerb.get(verb);
    if (p) { levinClass = p.levin_class; display = p.display; }
  }
  const disp = display || verb.replace(/_/g, " ");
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
  "admonish", "chide", "deceive", "educate", "lecture", "pester", "tease",      // 4.1 Say
  "chastise", "congratulate", "inform", "insult", "notify", "rouse",            // 4.3 Confess
  "delude", "fool", "misinform", "mislead", "trick",                             // 4.4 Lie
  // added after the LLM pilot (Oct 2026): the judge flagged every object-less frame
  "apprise", "beseech", "bring_home", "console", "consult", "contact", "expose", "implicate", "update",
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
// Extraposition (It worried her that…) needs an experiencer object, so outside the psych,
// stimulus and raising tables and the adjectives (It was clear that…) it is n/a, except
// for these verbs, which have one although their class's table is another.
window.DACE_EXTRAPOSITION_TABLES = new Set(["psych", "stim", "raise"]);
window.DACE_EXTRAPOSING = new Set(["agonize", "console", "flip_out", "freak_out", "grieve", "gripe", "insult", "obsess", "panic", "reassure", "worry"]);
// Coded 1 for extraposition from object position (She couldn't stand it that…), which no
// frame tests yet. They stay judged, on the subject frame, until they have a frame of their own.
window.DACE_OBJECT_EXTRAPOSING = new Set(["admire", "adore", "bear", "cherish", "face", "respect", "stand", "tolerate", "value"]);
window.daceFrameType = function (levinClass, display) {
  const key = display.replace(/ /g, "_");
  if (DACE_IMPERSONAL.has(key)) return "raise";
  if (DACE_OBJECT_REQUIRED.has(key)) return "tell";
  if (DACE_NO_BARE_OBJECT.has(key)) return "say";
  return DACE_FRAME_TYPE[levinClass] || "base";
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
  put: ["put", "put"], read: ["read", "read"], say: ["said", "said"], see: ["saw", "seen"],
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
    comp_interrog:    "She was [VN] [whether he had left].",
    comp_wh:          "She was [VN] [who had left].",
    comp_wh_inf:      "She was [VN] [who to invite].",
    comp_gerund:      "[Leaving early] [VD] her.",
    comp_small_clause: null,
    np_comp_alt:      "[The news] [VD] her.",
    direct_speech:    "\u201cHe was late,\u201d she was [VN].",
    subjunctive_comp: "She was [VN] [that he leave].",
    comp_for_to:      "She was [VN] [for him to leave].",
    comp_bare_inf:    null,
    comp_exclamative: "She was [VN] [what a linguist he is].",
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
    ecm:              "He was [VN] [to leave].",  // want-type verbs take expletive objects too; the passive tells them apart
  },

  // directive — agent + addressee, mandative / object-control
  dir: {
    comp_that:        "She [VD] [that he should leave].",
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
};

// --- frame items and versions ---
// A frame ITEM is one template: "<feature>:<table>", where <table> is the frame type
// the template comes from ("base", "psych", "copular", …). Judgements are logged with
// the item and its version (window.DACE_FRAME_VERSIONS, generated into data.js from
// data/frames.lock.json), so a judgement always says which sentence was judged.
// Change a template → `npm test` fails until `npm run frames:lock` bumps its version.

// Where a feature's template comes from for a predicate: { item, tmpl } — tmpl is
// null for a copular n/a cell; the result is null if no table has a frame.
window.daceFrameSource = function (fk, levinClass, display) {
  const src = daceFrameSourceOf(fk, levinClass, display);
  if (!src || src.tmpl === null || !DACE_PLURAL_SUBJECT.has(display.replace(/ /g, "_"))) return src;
  return { item: src.item + "+pl", tmpl: src.tmpl, plural: true };
};
function daceFrameSourceOf(fk, levinClass, display) {
  const frameType = window.daceFrameType(levinClass, display);
  if (fk === "extraposition" && !DACE_EXTRAPOSITION_TABLES.has(frameType) && !display.startsWith("be ")
    && !DACE_EXTRAPOSING.has(display.replace(/ /g, "_")) && !DACE_OBJECT_EXTRAPOSING.has(display.replace(/ /g, "_"))) {
    return { item: "extraposition:" + frameType, tmpl: null };
  }
  // stimulus adjectives have their own complete table: no copular or base fallback
  if (frameType === "stim") {
    const t = DACE_FRAMES.stim[fk];
    return t === undefined ? null : { item: fk + ":stim", tmpl: t };
  }
  if (display.startsWith("be ") && fk in DACE_FRAMES.copular) {
    return { item: fk + ":copular", tmpl: DACE_FRAMES.copular[fk] };
  }
  const frames = DACE_FRAMES[frameType] || {};
  if (frames[fk] !== undefined) return { item: fk + ":" + frameType, tmpl: frames[fk] };
  if (DACE_FRAMES.base[fk] !== undefined) return { item: fk + ":base", tmpl: DACE_FRAMES.base[fk] };
  return null;
}

// Every template, keyed by item (n/a entries skipped) — what data/frames.lock.json hashes.
window.daceFrameTemplates = function () {
  const out = {};
  for (const [table, frames] of Object.entries(DACE_FRAMES)) {
    for (const [fk, tmpl] of Object.entries(frames)) if (tmpl !== null) out[fk + ":" + table] = tmpl;
  }
  // the plural-subject items: the adjectives that need them are unclassified, so base and copular
  if (DACE_PLURAL_SUBJECT.size) for (const table of ["base", "copular"]) {
    for (const [fk, tmpl] of Object.entries(DACE_FRAMES[table])) if (tmpl !== null) out[fk + ":" + table + "+pl"] = tmpl;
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
