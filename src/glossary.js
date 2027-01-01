// DACE glossary — feature definitions, short examples, and deep-links into the
// source repository's documentation. Each binary/categorical column in
// predicates.csv corresponds to a numbered section of alternations.md; semantic
// classes correspond to Parts of verb_classes.md.

const ALT = "docs/alternations.html";
const VC = "docs/verb_classes.html";

// group keys map to the five Parts of alternations.md
window.DACE_GROUPS = [
  { key: "A", label: "Complement-type selection", note: "What morphosyntactic form the complement may take." },
  { key: "B", label: "Matrix structural alternations", note: "Levin-style rearrangements at the matrix-clause level." },
  { key: "C", label: "Complement–matrix interface", note: "Substitution and polarity that cross the clause boundary." },
  { key: "D", label: "Semantic & inferential properties", note: "Inference patterns over the truth and type of the complement." },
  { key: "E", label: "Morpholexical classification", note: "Properties of the predicate's own lexical form." },
  { key: "F", label: "Modals and ordering", note: "Which modals the clause accepts, whether they add anything, and whether the attitude ranks possibilities." },
];

// feature key -> { label, group, def, eg, sec, url, kind }
// kind: "binary" | "cat" (categorical) — categorical ones get value glossaries below.
window.DACE_FEATURES = {
  comp_that:        { label: "Declarative that-clause", group: "A", sec: 1, url: ALT + "#1-the-declarative-that-clause-complement",
    def: "Takes a finite declarative <i>that</i>-clause complement — the baseline construction of the inventory, judged rather than assumed since Oct 2026.", eg: "She believed that he had left." ,
    test: "<em>She [VERB]-ed [that he had left].</em> — finite declarative complement; for psych verbs the clause is the subject (<em>[That he had left] surprised her</em>)." },
  that_omission:    { label: "That-omission",        group: "A", sec: 1,  url: ALT + "#1-the-declarative-that-clause-complement",
    def: "The complementiser <i>that</i> may be dropped before the finite declarative complement.", eg: "She believed (that) he was innocent." ,
    test: "Insert / remove <i>that</i>: <em>She [VERB3] (that) he had left.</em> — is omission natural?" },
  comp_inf:         { label: "Infinitival",          group: "A", sec: 2,  url: ALT + "#2-the-infinitival-complement-alternation",
    def: "Alternates a finite <i>that</i>-clause with a non-finite <i>to</i>-VP complement.", eg: "He expects to win / that he will win." ,
    test: "<em>She [VERB3] [to leave / him to leave].</em> — can the that-clause be replaced by a to-VP?" },
  ecm:              { label: "ECM",                  group: "A", sec: 2,  url: ALT + "#2-the-infinitival-complement-alternation",
    def: "Exceptional Case Marking: the embedded subject surfaces as accusative in the matrix (raising-to-object).", eg: "She believes him to be honest." ,
    test: "<em>She [VERB3] him to be honest.</em> — accusative subject of infinitive, no theta-role from matrix." },
  comp_interrog:    { label: "Whether-question",     group: "A", sec: 3,  url: ALT + "#whether-questions",
    def: "Takes a finite embedded <i>whether</i>-question alongside a declarative.", eg: "She knows whether he left." ,
    test: "<em>She [VERB]-ed [whether he had left].</em> — replace the declarative with a <i>whether</i>-clause." },
  comp_wh:          { label: "Who-question",         group: "A", sec: 3,  url: ALT + "#who-questions", blank: true,  // blank: may be unjudged (npm test)
    def: "Takes a finite embedded question introduced by a <i>wh</i>-word, tested with <i>who</i>.", eg: "She was surprised at who had left." ,
    test: "<em>She [VERB]-ed [who had left].</em> — replace the declarative with a <i>who</i>-clause, read as a question and not as \u2018the person who had left\u2019." },
  comp_wh_inf:      { label: "Infinitival question", group: "A", sec: 3,  url: ALT + "#infinitival-questions", blank: true,
    def: "Takes an embedded question whose verb is an infinitive, tested with <i>who to</i>.", eg: "She knew who to invite." ,
    test: "<em>She [VERB]-ed (him) [who to invite].</em> — the question asks who someone should or could invite." },
  comp_gerund:      { label: "Gerund",               group: "A", sec: 4,  url: ALT + "#4-the-gerund-complement-alternation",
    def: "Alternates a finite clause with an <i>-ing</i> gerundive complement.", eg: "He regretted leaving early." ,
    test: "<em>She [VERB3] [leaving early].</em> — replace that-clause with -ing gerund form." },
  comp_small_clause:{ label: "Small clause",         group: "A", sec: 5,  url: ALT + "#5-the-small-clause-complement",
    def: "Selects a verbless predicative phrase as complement.", eg: "I consider him a fool." ,
    test: "<em>She [VERB3] [him a fool / the proposal unacceptable].</em> — predicative phrase without tensed verb." },
  np_comp_alt:      { label: "NP complement",        group: "A", sec: 6,  url: ALT + "#6-the-np-complement-alternation",
    def: "Alternates a finite clause with a noun-phrase object.", eg: "She announced the decision / that she'd resign." ,
    test: "<em>She [VERB3] [the decision / the fact].</em> — replace clause with propositional NP." },
  direct_speech:    { label: "Direct speech",        group: "A", sec: 7,  url: ALT + "#7-the-quotative-direct-speech-alternation",
    def: "Quotative frame — admits a verbatim direct-speech complement.", eg: "\u201cI quit,\u201d she said." ,
    test: "<em>\u201cHe was late,\u201d she [VERB]-ed.</em> — quotative inversion: a verbatim quote in place of the that-clause." },
  slifting:         { label: "Slifting",             group: "A", sec: 7,  url: ALT + "#slifting", blank: true,
    def: "The clause may come first, without <i>that</i>, and the predicate follow as a parenthetical. No quotation is involved.", eg: "He had left, she thought." ,
    test: "<em>He had left, she [VERB]-ed.</em> — the clause fronted, the predicate as a comment on it." },
  main_point:       { label: "Clause as main point", group: "A", sec: 7,  url: ALT + "#can-the-clause-be-the-main-point", blank: true,
    def: "The predicate with its clause can answer a question that only the clause answers.", eg: "Why wasn\u2019t he at dinner? \u2014 She heard that he had left." ,
    test: "<em>Why wasn\u2019t he at dinner? \u2014 She [VERB]-ed that he had left.</em> — how well does the reply answer the question?" },
  subjunctive_comp: { label: "Mandative subj.",      group: "A", sec: 8,  url: ALT + "#8-the-mandative-subjunctive-complement",
    def: "Selects a mandative subjunctive complement (bare base verb).", eg: "She insisted that he be present." ,
    test: "<em>She [VERB3] [that he <b>leave</b>].</em> — bare base form (not inflected) in embedded clause." },
  comp_for_to:      { label: "For-to",               group: "A", sec: 9,  url: ALT + "#9-the-for-to-infinitival-complement",
    def: "Permits an infinitival complement with an overt <i>for</i>-subject.", eg: "She prefers for him to leave." ,
    test: "<em>She [VERB3] [for him to leave].</em> — embedded subject inside for-CP; expletive it possible." },
  comp_bare_inf:    { label: "Bare infinitive",      group: "A", sec: 10, url: ALT + "#10-the-bare-infinitive-vs-participial-progressive-complement",
    def: "Perception frame — bare infinitive vs. participial complement.", eg: "I saw him leave / leaving." ,
    test: "<em>She [VERB3] [him leave / him leaving].</em> — complete event vs. ongoing; aspectual contrast." },
  comp_exclamative: { label: "Wh-exclamative",       group: "A", sec: 11, url: ALT + "#11-the-embedded-wh-exclamative-complement",
    def: "Admits an embedded wh-exclamative complement.", eg: "You won't believe how tall he is." ,
    test: "<em>She [VERB]-ed [what a linguist he is].</em> — a degree reading; after an emotive adjective or participle, with its preposition (<em>amazed at what a linguist he is</em>)." },
  comp_poss_ing:    { label: "Poss-ing",             group: "A", sec: 12, url: ALT + "#12-the-possessive-vs-accusative-gerund-poss-ing-acc-ing",
    def: "Allows a possessive (vs. accusative) subject on the gerund.", eg: "I resented his leaving." ,
    test: "<em>She [VERB3] [<b>his</b> leaving].</em> — genitive/possessive subject on gerund; contrast accusative." },

  extraposition:    { label: "Extraposition",        group: "B", sec: 13, url: ALT + "#13-the-extraposition-alternation",
    def: "Alternates a clausal subject with an expletive-<i>it</i> matrix.", eg: "It surprised me that she came." ,
    test: "<em>It [VERB]-ed her [that he had come].</em> — expletive <i>it</i> subject; clausal subject extraposed." },
  raising:          { label: "Raising",              group: "B", sec: 14, url: ALT + "#14-the-raising-alternation",
    def: "Subject-to-subject raising: the subject belongs to the infinitive, not to the predicate. In the active for <i>seem</i>-type predicates, in the passive for verbs with a subject of their own.", eg: "He seems to have left. / He is said to have left." ,
    test: "<em>There [VERB]ed to be a problem.</em> — expletive subject, active; for a verb with an agent or experiencer subject, the passive: <em>There was [VERB]ed to be a problem.</em>" },
  ditransitive:     { label: "Ditransitive",         group: "B", sec: 15, url: ALT + "#15-the-recipient-ditransitive-alternation",
    def: "Takes an optional/obligatory recipient NP before the clause.", eg: "She told me that he left." ,
    test: "<em>She [VERB]-ed him [that he should leave].</em> — recipient NP between verb and clause." },
  factive_passive:  { label: "Personal passive",     group: "B", sec: 16, url: ALT + "#16-the-personal-passive",
    def: "Allows the passive that promotes the experiencer or recipient object to subject and keeps the clause.", eg: "She was surprised that he left. / He was told that it was over." ,
    test: "<em>She was [VERB]-ed [that he had left].</em> — experiencer/recipient promoted to subject; clause retained." },
  impersonal_passive: { label: "Impersonal passive", group: "B", sec: 16, url: ALT + "#the-impersonal-passive", blank: true,
    def: "Allows a passive with empty <i>it</i> as subject and the clause in place.", eg: "It was believed that he had left." ,
    test: "<em>It was [VERB]-ed [that he had left].</em> — no experiencer or recipient; the clause stays where it is." },
  neg_raising:      { label: "Neg-raising",          group: "B", sec: 17, url: ALT + "#17-negative-raising",
    def: "Matrix negation is interpreted in the embedded clause.", eg: "I don't think he left \u2248 I think he didn't." ,
    test: "<em>I don't [VERB] that he'll come \u2248 I [VERB] that he won't come.</em> — negation shifts to embedded clause." },
  weak_island:      { label: "Weak island / bridge", group: "B", sec: 18, url: ALT + "#18-weak-island-sensitivity-and-bridge-effects",
    def: "Resists long-distance extraction from its complement (1 = weak island; 0 = bridge verb, extraction fine).", eg: "*Who did she regret that he saw __? (vs. Who did she say that he saw __?)" ,
    test: "<em>How did she [VERB] [that he fixed it ___]?</em> — adjunct wh-extraction from the embedded clause (the gap inside the bracket); degradation = weak island." },

  pro_complement:   { label: "Pro-complement (so/not)", group: "C", sec: 19, url: ALT + "#19-the-pro-complement-sonot-alternation",
    def: "Allows the proform <i>so</i>/<i>not</i> in place of the clause.", eg: "I think so. / I hope not." ,
    test: "<em>Had he left? \u2014 She [VERB]-ed so.</em> — the proform stands for the whole embedded clause (the lead-in question supplies it)." },
  npi_licenser:     { label: "NPI licenser",         group: "C", sec: 20, url: ALT + "#20-npi-licensing",
    def: "Licenses negative-polarity items in its complement.", eg: "I doubt he has any money." ,
    test: "<em>She [VERB]-ed [that anyone left].</em> — a weak polarity item (<i>any</i>, <i>ever</i>) in the clause." },

  stative:          { label: "Stative",              group: "D", sec: 21, url: ALT + "#21-the-stativeachievement-distinction",
    def: "Lexical aspect is stative rather than an achievement/event.", eg: "She knows the answer (state)." ,
    test: "<em>*She is [VERB]-ing that he is there.</em> — progressive anomalous if stative (psych verbs in the active: <em>It is [VERB]-ing her that…</em>)." },
  factivity:        { label: "Factivity",            group: "D", sec: 22, url: ALT + "#22-factivity", kind: "cat",
    def: "Whether the predicate presupposes the truth of its complement." ,
    test: "<em>She [VERB]s / doesn't [VERB] [that he left].</em> — does \u2018he left\u2019 hold under negation / questioning?" },
  veridicality:     { label: "Veridicality",         group: "D", sec: 23, url: ALT + "#23-veridicality", kind: "cat",
    def: "Whether the truth of the matrix entails the truth of the complement." ,
    test: "<em>She [VERB]s that p, but p is false.</em> — contradiction for veridical; compatible for non-veridical." },
  infer_pos:        { label: "Truth follows",        group: "D", sec: 23, url: ALT + "#does-the-truth-of-the-clause-follow", blank: true,
    def: "If the sentence is true, so is its clause. This is measured, unlike the coded value of veridicality.", eg: "She knew that he had left \u2192 He had left." ,
    test: "<em>She [VERB]-ed that he had left \u2192 He had left.</em> — 1 = certainly false, 4 = open, 7 = certainly true." },
  infer_neg:        { label: "Truth survives negation", group: "D", sec: 22, url: ALT + "#does-it-survive-negation", blank: true,
    def: "If the negated sentence is true, the clause is still true. This is measured, unlike the coded value of factivity.", eg: "She didn\u2019t know that he had left \u2192 He had left." ,
    test: "<em>She didn\u2019t [VERB] that he had left \u2192 He had left.</em> — 1 = certainly false, 4 = open, 7 = certainly true." },
  infer_question:   { label: "Truth survives a question", group: "D", sec: 22, url: ALT + "#does-it-survive-a-question", blank: true,
    def: "Somebody who asks the question takes the clause to be true. This is measured, for 53 predicates only.", eg: "Did she know that he had left? \u2192 He had left." ,
    test: "<em>Did she [VERB] that he had left? \u2192 He had left.</em> — 1 = the speaker is certain that it is false, 4 = open, 7 = certain that it is true." },
  content_noun_fact:{ label: "Content noun: fact",   group: "D", sec: 24, url: ALT + "#24-content-noun-compatibility",
    def: "Takes a noun phrase headed by the content noun <i>fact</i>.", eg: "She regretted the fact that he left." ,
    test: "<em>She [VERB]-ed [the fact that he left].</em> — the content noun <i>fact</i> before the clause." },
  content_noun_claim:{ label: "Content noun: claim", group: "D", sec: 24, url: ALT + "#the-claim-that", blank: true,
    def: "Takes a noun phrase headed by the content noun <i>claim</i>, which leaves open whether the clause is true.", eg: "She denied the claim that he left." ,
    test: "<em>She [VERB]-ed [the claim that he left].</em> — the <i>fact</i> sentence with only the noun changed." },
  clause_type:      { label: "Clauses it takes",     group: "A", sec: 3,  url: ALT + "#which-clauses-a-predicate-takes", kind: "derived",
    def: "Whether the predicate takes a <i>that</i>-clause, a question, or both: worked out from the ratings, not stored." },

  derived_nominal:  { label: "Derived nominal",      group: "E", sec: 25, url: ALT + "#25-derived-nominals",
    def: "Has a corresponding derived nominal taking the same complement.", eg: "belief / claim / discovery that\u2026" ,
    test: "<em>her [NOMINAL] that p</em> / <em>her [NOMINAL] of having done so</em> — nominal inherits argument structure." },
  phrasal:          { label: "Phrasal",              group: "E", sec: 26, url: ALT + "#26-phrasal-verb-status",
    def: "Multi-word phrasal verb (verb + particle).", eg: "find out, point out, figure out" ,
    test: "<em>She [VERB PARTICLE] [that he was there].</em> — multi-word form; particle is part of the predicate." },
  be_copula:        { label: "Copular",              group: "E", sec: 27, url: ALT + "#27-copular-be-adjectivenoun-constructions",
    def: "A copular <i>be</i> + adjective/noun predicate.", eg: "be glad / be aware that\u2026" ,
    test: "<em>She is [ADJ/N] [that he was wrong].</em> — copula + predicative adjective/noun embedding a clause." },

  epi_base:         { label: "Plain clause (control)", group: "F", sec: 28, url: ALT + "#28-epistemic-might",
    def: "The same <i>that</i>-clause without a modal: the baseline for the epistemic modals.", eg: "She hoped that he was left-handed.",
    test: "<em>She [VERB]-ed [that he was left-handed].</em>" },
  epi_poss:         { label: "Epistemic might", group: "F", sec: 28, url: ALT + "#28-epistemic-might",
    def: "Accepts an epistemic possibility modal in its <i>that</i>-clause.", eg: "She hoped that he might be left-handed.",
    test: "<em>She [VERB]-ed [that he might be left-handed].</em> — read as about how likely it is." },
  harm_poss:        { label: "Harmonic might", group: "F", sec: 29, url: ALT + "#29-harmonic-might",
    def: "<i>Might</i> in the complement can add little or nothing to the attitude (a harmonic modal).", eg: "She feared that he might be left-handed \u2248 She feared that he was left-handed.",
    test: "<em>She [VERB]-ed that he might be left-handed \u2248 She [VERB]-ed that he was left-handed.</em>" },
  epi_nec:          { label: "Epistemic had to", group: "F", sec: 30, url: ALT + "#30-epistemic-had-to",
    def: "Accepts an epistemic necessity modal in its <i>that</i>-clause.", eg: "She concluded that he had to be left-handed.",
    test: "<em>She [VERB]-ed [that he had to be left-handed].</em> — read as about how likely it is, not as an obligation." },
  harm_nec:         { label: "Harmonic had to", group: "F", sec: 31, url: ALT + "#31-harmonic-had-to",
    def: "Epistemic <i>had to</i> in the complement can add little or nothing to the attitude.", eg: "She concluded that he had to be left-handed \u2248 She concluded that he was left-handed.",
    test: "<em>She [VERB]-ed that he had to be left-handed \u2248 She [VERB]-ed that he was left-handed.</em>" },
  deon_must:        { label: "Deontic must", group: "F", sec: 32, url: ALT + "#32-deontic-must",
    def: "Accepts deontic <i>must</i> in its <i>that</i>-clause.", eg: "She demanded that he must leave.",
    test: "<em>She [VERB]-ed [that he must leave].</em> — read as an obligation." },
  harm_deon_must:   { label: "Harmonic must", group: "F", sec: 33, url: ALT + "#33-harmonic-must",
    def: "Deontic <i>must</i> in the complement says what the mandative subjunctive says.", eg: "She demanded that he must leave \u2248 She demanded that he leave.",
    test: "<em>She [VERB]-ed that he must leave \u2248 She [VERB]-ed that he leave.</em>" },
  deon_should:      { label: "Deontic should", group: "F", sec: 34, url: ALT + "#34-deontic-should",
    def: "Accepts deontic <i>should</i> in its <i>that</i>-clause.", eg: "She demanded that he should leave.",
    test: "<em>She [VERB]-ed [that he should leave].</em> — read as an obligation." },
  harm_deon_should: { label: "Harmonic should", group: "F", sec: 35, url: ALT + "#35-harmonic-should",
    def: "Deontic <i>should</i> in the complement says what the mandative subjunctive says.", eg: "She demanded that he should leave \u2248 She demanded that he leave.",
    test: "<em>She [VERB]-ed that he should leave \u2248 She [VERB]-ed that he leave.</em>" },
  modal_profile:    { label: "Modal profile", group: "F", sec: 36, url: ALT + "#36-the-modal-profile", kind: "derived",
    def: "Which epistemic modals the complement accepts: worked out from <i>might</i> and <i>had to</i>, not stored." },
  ordering:         { label: "Ordering", group: "F", sec: 37, url: ALT + "#37-ordering", kind: "cat",
    def: "Whether the predicate ranks possibilities, by preference or by likelihood, or only describes them.",
    test: "<em>She [VERB]-ed [that he had won].</em> \u2014 does it say that some outcomes are better, or likelier, than others?" },
};

// categorical value glossaries
window.DACE_CATS = {
  factivity: {
    label: "Factivity",
    values: {
      "factive":        { label: "factive",        def: "Presupposes the complement is true (survives negation)." },
      "semi-factive":   { label: "semi-factive",   def: "Veridical, and the clause survives negation; in questions and conditionals the inference is easily lost." },
      "non-factive":    { label: "non-factive",    def: "No presupposition that the complement is true." },
      "counter-factive":{ label: "counter-factive", def: "Presupposes the complement is false." },
    }
  },
  veridicality: {
    label: "Veridicality",
    values: {
      "veridical":      { label: "veridical",      def: "Matrix truth entails complement truth." },
      "non-veridical":  { label: "non-veridical",  def: "Matrix truth entails nothing about complement truth." },
      "anti-veridical": { label: "anti-veridical", def: "The sentence presents the complement as false, at least for its subject (deny, doubt, pretend)." },
    }
  },
  // blank in the CSV = not coded yet, never "none" (alternations.md §37)
  ordering: {
    label: "Ordering",
    values: {
      "preference":     { label: "preference",     def: "Ranks possibilities by someone's wishes, aims or rules, by how good or bad they are, or against what was expected." },
      "likelihood":     { label: "likelihood",     def: "Ranks possibilities by how likely they are, without presenting the clause as settled." },
      "none":           { label: "none",           def: "Describes what the subject takes, says or finds to be so, with no ranking." },
    }
  }
};

// semantic_class -> { label, def, url, accent (hue token) }
window.DACE_CLASSES = {
  cognitive:     { label: "Cognitive",     url: VC + "#part-i-cognitive-predicates",
    def: "A propositional attitude of a cognitive agent toward a proposition (know, believe, realize)." },
  communicative: { label: "Communicative", url: VC + "#part-iv-communicative-predicates",
    def: "Verbs of saying \u2014 a complement denoting a transmitted message (say, claim, report)." },
  emotive:       { label: "Emotive",       url: VC + "#part-ii-emotive-predicates",
    def: "An affective attitude of an experiencer toward a proposition (regret, fear, be glad)." },
  psych:         { label: "Psych-causative", url: VC + "#part-iii-psych-causative-predicates",
    def: "Object-experiencer causatives where the stimulus clause induces a mental state (amaze, annoy)." },
  desiderative:  { label: "Desiderative",  url: VC + "#part-v-desiderative-predicates",
    def: "Verbs of wanting and intending toward an unrealised state (want, hope, intend)." },
  directive:     { label: "Directive",     url: VC + "#part-vi-directive-predicates",
    def: "Verbs imposing an action on an addressee (order, ask, command, allow)." },
  evidential:    { label: "Raising-evidential", url: VC + "#part-vii-raising-evidential-predicates",
    def: "Raising predicates conveying an evidential source for the proposition (seem, appear, turn out)." },
  perception:    { label: "Perception",    url: VC + "#part-viii-perception-predicates",
    def: "Verbs of direct sensory apprehension (see, hear, notice, feel)." },
  imaginative:   { label: "Imaginative",   url: VC + "#14-imagine-verbs",
    def: "Verbs of mental construction of a non-actual scenario (imagine, dream, pretend)." },
};

// sense suffixes a verb key may carry (worry.oe): the label shown with the predicate
window.DACE_SENSES = { oe: "object-experiencer sense", se: "subject-experiencer sense", impl: "implicative sense", ev: "evidential sense" };

// csv: the site's own copy of data/predicates.csv (copied into site/data/ by the build)
// Modal profile (alternations.md §36), derived from the two epistemic cells and never
// stored: which kind of attitude the complement's modals point to. The profile does not
// say that a predicate is preferential; it is the evidence for or against it.
window.DACE_MODAL_PROFILES = {
  representational: { label: "representational", def: "Takes both possibility and necessity modals, as attitudes of acceptance do (believe, conclude)." },
  mixed:            { label: "mixed", def: "Takes a possibility modal but resists a necessity modal, as attitudes with a preference or likelihood ordering do (hope, fear, doubt)." },
  neither:          { label: "non-representational", def: "Resists both modals although the plain clause is fine, as desideratives do (wish)." },
  necessity:        { label: "necessity only", def: "Takes a necessity modal but resists a possibility modal, as predicates of certainty may (be certain, be sure)." },
};
window.daceModalProfile = function (p) {
  if (!(p.modal || "").includes("e") || p.epi_base === 0) return null;
  const a = p.epi_poss, b = p.epi_nec;
  if (![0, 1].includes(a) || ![0, 1].includes(b)) return null;  // not judged yet, or marginal
  return a ? (b ? "representational" : "mixed") : b ? "necessity" : "neither";
};

// Which clauses a predicate takes (alternations.md §3), derived from the ratings and never
// stored: people's median where there is one, else the models'. DACE_YES_FROM is a working
// threshold for this label alone; the cut-offs for the cells themselves are in
// data/consolidation.json.
window.DACE_YES_FROM = 5;
window.DACE_CLAUSE_TYPES = {
  declarative: { label: "that-clause only", def: "Takes a that-clause and none of the three questions (anti-rogative), by the ratings: 5 or more of 7 counts as yes." },
  both:        { label: "that-clause and question", def: "Takes a that-clause and at least one of the three questions (responsive), by the ratings: 5 or more of 7 counts as yes." },
  question:    { label: "question only", def: "Takes at least one of the three questions but no that-clause, by the ratings: 5 or more of 7 counts as yes." },
  neither:     { label: "neither", def: "Takes neither a that-clause nor a question, by the ratings: 5 or more of 7 counts as yes." },
};
window.DACE_QUESTION_COLS = ["comp_interrog", "comp_wh", "comp_wh_inf"];
window.daceClauseType = function (p) {
  const r = (fk) => (p.rt && p.rt[fk] ? p.rt[fk][0] : null);
  // the that-clause in complement position: for a psych verb that is She was surprised that…
  const t = window.daceFrameType(p.levin_class, p.display), that = r(t === "psych" ? "factive_passive" : t === "stim" ? "extraposition" : "comp_that");
  const qs = window.DACE_QUESTION_COLS.map(r);
  if (that === null) return null;
  const yes = (x) => x !== null && x >= window.DACE_YES_FROM, q = qs.some(yes);
  if (!q && qs.some((x) => x === null)) return null;  // a question not rated yet could still change the answer
  return yes(that) ? (q ? "both" : "declarative") : q ? "question" : "neither";
};

// The predicates whose ratings are closest to this one's: the mean difference, on the 1–7
// scale, over the cards of the main features that at least one of the two rates 3 or more
// (two predicates are not alike because both refuse most constructions). A card that the predicate has no form for, or
// whose sentence with the plain clause was already rated out, counts as 1; a card not rated
// yet is left out.
window.DACE_SIMILAR_MIN = 15;  // cards that both must have
window.DACE_SIMILAR_FROM = 3;  // a card counts if one of the two reaches this
let daceProfiles = null;
const daceProfileCols = () => window.DACE_BINARY_COLS.filter((k) => !window.DACE_UNJUDGED.includes(k) && !window.DACE_MODELS_ONLY.includes(k) && window.DACE_FEATURES[k].group !== "F");
const daceProfile = function (p, cols) {
  return cols.map((k) => {
    const r = p.rt && p.rt[k];
    if (r) return r[0];
    if (window.daceInapplicable(p.verb, k, p.levin_class, p.display, p.modal)) return 1;
    const dep = window.daceGate(p.verb, k, p.levin_class, p.display), d = dep && p.rt && p.rt[dep];
    return d && d[0] < window.DACE_GATE_MIN ? 1 : null;
  });
};
window.daceSimilar = function (p, n) {
  if (!daceProfiles) { const cols = daceProfileCols(); daceProfiles = window.DACE_PREDICATES.map((x) => [x, daceProfile(x, cols)]); }
  const own = daceProfiles.find(([x]) => x.verb === p.verb)[1], out = [];
  for (const [x, prof] of daceProfiles) {
    if (x.verb === p.verb) continue;
    let sum = 0, k = 0, both = 0;
    for (let i = 0; i < own.length; i++) if (own[i] !== null && prof[i] !== null) { both++; if (Math.max(own[i], prof[i]) >= window.DACE_SIMILAR_FROM) { sum += Math.abs(own[i] - prof[i]); k++; } }
    if (both >= window.DACE_SIMILAR_MIN && k) out.push({ p: x, d: sum / k });
  }
  return out.sort((a, b) => a.d - b.d || a.p.verb.localeCompare(b.p.verb)).slice(0, n);
};

window.DACE_LINKS = { alt: ALT, vc: VC, csv: "data/predicates.csv" };

// Minimal pairs shown under the Judge's question: one predicate that clearly has
// the feature and one that clearly lacks it. Edit freely — plain text, * marks the
// bad sentence. For the two inverted features (DACE_INVERTED in frames.js: weak_island,
// stative) an ACCEPTABLE sentence means the feature is ABSENT, and the pair says so.
window.DACE_FEATURE_PAIRS = {
  comp_that:        { good: "She believed that he had left.",           bad: "*She envied that he had left." },
  that_omission:    { good: "She thought he had left.",                 bad: "*She resented he had left." },
  comp_inf:         { good: "She expected to win.",                     bad: "*She doubted to win." },
  ecm:              { good: "She believed there to be a problem.",     bad: "*She hoped there to be a problem." },
  comp_interrog:    { good: "She knew whether he had left.",            bad: "*She believed whether he had left." },
  comp_wh:          { good: "She knew who had left.",                   bad: "*She believed who had left." },
  comp_wh_inf:      { good: "She knew who to invite.",                  bad: "*She believed who to invite." },
  comp_gerund:      { good: "She regretted leaving early.",             bad: "*She thought leaving early." },
  comp_small_clause:{ good: "She considered him a fool.",               bad: "*She knew him a fool." },
  np_comp_alt:      { good: "She announced the decision.",              bad: "*She thought the decision." },
  direct_speech:    { good: "\u201cI quit,\u201d she said.",             bad: "*\u201cI quit,\u201d she believed." },
  slifting:         { good: "He had left, rumour had it.",             bad: "*He had left, she begrudged." },  // predicates that DACE does not have
  main_point:       { good: "Why wasn\u2019t he at dinner? \u2014 Rumour had it that he had left.", bad: "Why wasn\u2019t he at dinner? \u2014 It was a myth that he had left." },  // not about any predicate that is judged
  subjunctive_comp: { good: "She insisted that he be present.",         bad: "*She knew that he be present." },
  comp_for_to:      { good: "She preferred for him to leave.",          bad: "*She thought for him to leave." },
  comp_bare_inf:    { good: "She saw him leave.",                       bad: "*She knew him leave." },
  comp_exclamative: { good: "She realized what a linguist he was.",     bad: "*She thought what a linguist he was." },
  comp_poss_ing:    { good: "She resented his leaving.",                bad: "*She saw his leaving." },
  extraposition:    { good: "It surprised her that he had left.",       bad: "*It regretted her that he had left." },
  raising:          { good: "There seemed to be a problem.",            bad: "*There hoped to be a problem." },
  ditransitive:     { good: "She told him that it was over.",           bad: "*She said him that it was over." },
  factive_passive:  { good: "He was told that the meeting was cancelled.", bad: "*He was known that he was guilty." },
  impersonal_passive: { good: "It was rumoured that he had left.",       bad: "*It was yearned that he had left." },
  neg_raising:      { good: "I didn\u2019t think that he left \u2248 I thought that he didn\u2019t.", bad: "I didn\u2019t know that he left \u2260 I knew that he didn\u2019t." },
  weak_island:      { good: "How did she say that he fixed it __?  (bridge)", bad: "*How did she regret that he fixed it __?  (weak island)" },
  pro_complement:   { good: "Had he left? \u2014 She thought so.",     bad: "*Had he left? \u2014 She regretted so." },
  npi_licenser:     { good: "I doubt he has any money.",                bad: "*I think he has any money." },
  stative:          { good: "discover: She is discovering the answer.  (eventive)", bad: "know: *She is knowing the answer.  (stative)" },
  content_noun_fact:{ good: "She regretted the fact that he had left.", bad: "*She thought the fact that he had left." },
  content_noun_claim: { good: "She refuted the claim that he had left.", bad: "*She wondered the claim that he had left." },
  // the infer_* examples are not about any predicate that is judged
  infer_pos:        { good: "It was common knowledge that he had left. \u2192 He had left.", bad: "It was a myth that he had left. \u2192 He had left." },
  infer_neg:        { good: "It wasn\u2019t common knowledge that he had left. \u2192 He had left.", bad: "It wasn\u2019t the case that he had left. \u2192 He had left." },
  infer_question:   { good: "Did she talk about the fact that he had left? \u2192 He had left.", bad: "Did she have the false impression that he had left? \u2192 He had left." },
  derived_nominal:  { good: "believe \u2192 her belief that he had left", bad: "find out \u2192 *her find-out that he had left" },
  // modals (§§28–35): the examples use frames of their own, never a predicate that is judged
  epi_base:         { good: "It was common knowledge that he was left-handed.", bad: "*She tended that he was left-handed." },
  epi_poss:         { good: "She had a hunch that he might be left-handed.", bad: "*She tended that he might be left-handed." },
  harm_poss:        { good: "There was a possibility that he might be left-handed. \u2248 There was a possibility that he was left-handed.", bad: "There was proof that he might be left-handed. \u2260 There was proof that he was left-handed." },
  epi_nec:          { good: "She took the view that he had to be left-handed.", bad: "*She tended that he had to be left-handed." },
  harm_nec:         { good: "There was no escaping the conclusion that he had to be left-handed. \u2248 There was no escaping the conclusion that he was left-handed.", bad: "It was an open question whether he had to be left-handed. \u2260 It was an open question whether he was left-handed." },
  deon_must:        { good: "She took the view that he must leave.", bad: "*She tended that he must leave." },
  harm_deon_must:   { good: "It was compulsory that he must leave. \u2248 It was compulsory that he leave.", bad: "There was a rumour that he must leave. \u2260 There was a rumour that he had left." },
  deon_should:      { good: "She took the view that he should leave.", bad: "*She tended that he should leave." },
  harm_deon_should: { good: "It was compulsory that he should leave. \u2248 It was compulsory that he leave.", bad: "There was a rumour that he should leave. \u2260 There was a rumour that he had left." },
};

// Nominalising suffixes, with an example each, for the derived-nominal question.
window.DACE_NOMINAL_SUFFIXES = [
  ["-tion / -sion", "assert \u2192 assertion, decide \u2192 decision"],
  ["-ment", "announce \u2192 announcement"],
  ["-ance / -ence", "assure \u2192 assurance, insist \u2192 insistence"],
  ["-al", "deny \u2192 denial, propose \u2192 proposal"],
  ["-y / -ery", "discover \u2192 discovery"],
  ["-ure", "disclose \u2192 disclosure, fail \u2192 failure"],
  ["zero (noun = verb)", "claim \u2192 claim, hope \u2192 hope, doubt \u2192 doubt"],
];
