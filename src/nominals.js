// nominals.js — derived nominal forms for predicates where derived_nominal=1
// Format: verb_key -> nominal string (shown in detail view instead of just a checkmark)

window.DACE_NOMINALS = {
  // Cognitive
  know: "knowledge", realize: "realization", discover: "discovery",
  understand: "understanding", recognize: "recognition", conclude: "conclusion",
  deduce: "deduction", infer: "inference", believe: "belief", think: "thought",
  suppose: "supposition", assume: "assumption", suspect: "suspicion",
  expect: "expectation", doubt: "doubt", notice: "notice", observe: "observation",
  perceive: "perception", sense: "sense", discern: "discernment", divine: "divination",
  intuit: "intuition", grasp: "grasp", fathom: "fathom", register: "registration",
  credit: "credit", appreciate: "appreciation", calculate: "calculation",
  conceive: "conception", conjecture: "conjecture", determine: "determination",
  estimate: "estimate", find: "finding", guess: "guess", judge: "judgment",
  deem: "judgment", consider: "consideration", maintain: "maintenance",
  presume: "presumption", reckon: null, trust: "trust", verify: "verification",
  anticipate: "anticipation", pretend: "pretense", imagine: "imagination",
  dream: "dream", contend: "contention",

  // Communicative
  claim: "claim", assert: "assertion", report: "report", announce: "announcement",
  admit: "admission", deny: "denial", acknowledge: "acknowledgement",
  mention: "mention", insist: "insistence", argue: "argument", suggest: "suggestion",
  warn: "warning", predict: "prediction", confirm: "confirmation",
  reveal: "revelation", prove: "proof", explain: "explanation",
  declare: "declaration", decree: "decree", exclaim: "exclamation",
  guarantee: "guarantee", imply: "implication", indicate: "indication",
  note: "note", proclaim: "proclamation", promise: "promise",
  propose: "proposal", recall: "recollection", state: "statement",
  swear: "oath", vow: "vow", avow: "avowal", protest: "protest",
  profess: "profession", hold: null, opine: null, intimate: "intimation",
  venture: null, object: "objection", grant: null, plead: "plea",
  represent: "representation", threaten: "threat", pledge: "pledge",
  caution: "caution", recommend: "recommendation", admonish: "admonishment",
  declaim: "declamation", adjudge: "judgment", recant: "recantation",
  petition: "petition", concede: "concession",

  // Emotive
  regret: "regret", be_glad: "gladness", be_sorry: "sorrow",
  be_surprised: "surprise", be_proud: "pride", lament: "lament",
  fear: "fear", dread: "dread", worry: "worry", complain: "complaint",
  rejoice: "rejoicing", exult: "exultation", bemoan: "bemoaning",
  bewail: "bewailing", abhor: "abhorrence", welcome: "welcome",
  disdain: "disdain", be_afraid: "fear", be_aware: "awareness",
  be_certain: "certainty", be_confident: "confidence",
  be_conscious: "consciousness", be_convinced: "conviction",
  be_happy: "happiness", be_pleased: "pleasure", be_relieved: "relief",
  be_sad: "sadness", be_satisfied: "satisfaction", be_sure: "certainty",
  be_unaware: null, be_uncertain: "uncertainty", be_worried: "worry",

  // Desiderative
  hope: "hope", wish: "wish", desire: "desire", intend: "intention",
  decide: "decision", prefer: "preference", agree: "agreement",
  accept: "acceptance",

  // Directive
  order: "order", request: "request", command: "command",
  require: "requirement", demand: "demand",

  // Evidential
  emerge: "emergence", transpire: null,

  // Perception (already handled above mostly)
  feel: "feeling",
};

// The derived nominal of a predicate, { nom } or null. Only nouns in the list above or in
// data/annotations/nominals.json: until Jan 2027 a form was made up for every other
// predicate by rule (advise -> advization) and shown with a question mark.
window.daceNominal = function (verb) {
  const own = window.DACE_CUSTOM_NOMINALS && window.DACE_CUSTOM_NOMINALS[verb];
  if (own) return { nom: own, custom: true };
  return DACE_NOMINALS[verb] ? { nom: DACE_NOMINALS[verb] } : null;
};
