// levin_classes.js — Levin subclass definitions for DACE predicates
// Sourced from verb_classes.md. Members lists match exactly.

const VC_L = "docs/verb_classes.html";

window.DACE_LEVIN_CLASSES = {
  "1.1": { label: "Comprehend", sec: "§1.1", short: "Comprehend (1.1)",
    fullName: "Comprehend Verbs",
    ahg: "cognitive",
    url: VC_L + "#11-comprehend-verbs",
    def: "Stative factive verbs expressing an enduring cognitive relation. The subject knows, understands, or is aware of a presupposed fact.",
    levin: "Levin §87.1 / VerbNet comprehend-87",
    members: ["appreciate","be_aware","be_certain","be_conscious","be_convinced","be_sure","be_unaware","comprehend","forget","know","remember","understand"] },

  "1.2": { label: "Discover", sec: "§1.2", short: "Discover (1.2)",
    fullName: "Discover Verbs",
    ahg: "cognitive",
    url: VC_L + "#12-discover-verbs",
    def: "Achievement verbs: the subject comes to know a fact. Semi-factive — the complement is presupposed true at the result state.",
    levin: "Levin §87.2 / VerbNet discover-84",
    also: ["spot"],
    members: ["accept","ascertain","catch_on","check","conclude","cotton_on","deduce","detect","determine","diagnose","discern","discover","divine","fathom","figure_out","find","find_out","grasp","identify","ignore","infer","intuit","learn","miss","pick_up","piece_together","realize","recognize","register","rumble","sink_in","suss_out","take_in","twig","verify","work_out"] },

  "1.3": { label: "Conjecture", sec: "§1.3", short: "Conjecture (1.3)",
    fullName: "Conjecture Verbs",
    ahg: "cognitive",
    url: VC_L + "#13-conjecture-verbs",
    def: "Stative non-factive doxastic verbs. The subject takes an epistemic stance without presupposing the complement's truth. Anti-responsive (no interrogative complement). Diagnostic: pro-complement alternation (think so, believe so).",
    levin: "Levin §29.5 / VerbNet conjecture-29.5",
    also: ["imagine"],
    members: ["assess","assume","be_confident","be_skeptical","be_uncertain","believe","calculate","categorize","conceive","conjecture","consider","contemplate","credit","deem","derive","disbelieve","dismiss","doubt","evaluate","expect","fancy","figure","foresee","gather","gauge","generalize","guess","hallucinate","investigate","judge","make_out","measure","muse","ponder","posit","presuppose","reason","reason_out","reckon","recollect","reconsider","rediscover","ruminate","suppose","surmise","suspect","theorize","think","trust","visualize"] },

  "1.4": { label: "Imagine", sec: "§1.4", short: "Imagine (1.4)",
    fullName: "Imagine Verbs",
    ahg: "imaginative",
    url: VC_L + "#14-imagine-verbs",
    def: "Verbs of imaginative or fictive engagement. The subject entertains a non-actual scenario without commitment to its truth. Counter-factive (pretend) or non-factive (imagine, dream).",
    levin: "No established Levin class; closest VerbNet consider-29.9",
    members: ["daydream","dream","fantasize","imagine","pretend"] },

  "2.1": { label: "Regret", sec: "§2.1", short: "Regret (2.1)",
    fullName: "Regret Verbs (Factive Emotive)",
    ahg: "emotive",
    url: VC_L + "#21-regret-verbs-factive-emotive",
    def: "Factive subject-experiencer verbs expressing an affective attitude toward a true fact. Diagnostic: gerund complement (regret lying).",
    levin: "Levin §31.2 / VerbNet admire-31.2",
    members: ["abhor","bemoan","bewail","bristle","deplore","despise","detest","dislike","enjoy","envy","exult","flip_out","freak_out","fuss","gloat","groan","grumble","hate","lament","like","loathe","love","marvel","mind","mourn","overlook","panic","pout","regret","rejoice","relish","resent","rue","savour","seethe","wail","welcome"] },

  "2.1.1": { label: "Emotive Adjectives", sec: "§2.1.1", short: "Emotive Adjectives (2.1.1)", parent: "2.1",
    fullName: "Emotive Adjectives (Factive)",
    ahg: "emotive",
    url: VC_L + "#211-emotive-adjectives-factive",
    def: "A subclass of the regret verbs: adjectives of emotional reaction to a fact (be glad, be shocked, be furious). The experiencer is the subject and the complement is presupposed true.",
    levin: "No Levin class; the adjectival counterparts of Levin §31.2 admire verbs",
    members: ["be_abashed","be_aggrieved","be_aghast","be_amazed","be_angry","be_annoyed","be_apoplectic","be_appalled","be_appreciative","be_ashamed","be_astonished","be_astounded","be_awed","be_bemused","be_bewildered","be_bitter","be_delighted","be_depressed","be_disappointed","be_disgruntled","be_disgusted","be_dismayed","be_displeased","be_distraught","be_ecstatic","be_elated","be_embarrassed","be_euphoric","be_excited","be_exhilarated","be_flabbergasted","be_frantic","be_furious","be_glad","be_gleeful","be_gratified","be_happy","be_heartbroken","be_heartsick","be_horrified","be_hurt","be_indignant","be_irate","be_irritated","be_jealous","be_joyful","be_jubilant","be_livid","be_mad","be_outraged","be_overjoyed","be_pained","be_peeved","be_pissed","be_pleased","be_proud","be_puzzled","be_regretful","be_relieved","be_resentful","be_sad","be_satisfied","be_shocked","be_sorry","be_surprised","be_thankful","be_thrilled","be_unfazed","be_unhappy","be_unimpressed","be_unsurprised","be_upset"] },

  "2.2": { label: "Fear", sec: "§2.2", short: "Fear (2.2)",
    fullName: "Fear Verbs (Non-Factive Emotive)",
    ahg: "emotive",
    url: VC_L + "#22-fear-verbs-non-factive-emotive",
    def: "Non-factive subject-experiencer emotive verbs. The subject has a prospective or evaluatively uncommitted affective attitude toward a proposition that may not obtain.",
    levin: "Levin §31.2 (non-factive subset)",
    members: ["agonize","be_afraid","be_worried","celebrate","complain","cringe","despair","disdain","disregard","dread","fear","fret","fume","grieve","moan","pray","scoff","sigh","worry"] },

  "3.1": { label: "Amuse", sec: "§3.1", short: "Amuse (3.1)",
    fullName: "Amuse Verbs (Psych Causative)",
    ahg: "psych",
    url: VC_L + "#31-amuse-verbs-psych-causative",
    def: "Factive object-experiencer psych-causative verbs. A stimulus subject causes a psychological state in an experiencer object. Obligatory extraposition in active voice; diagnostic factive passive (she was surprised that…).",
    levin: "Levin §31.1 / VerbNet amuse-31.1",
    also: ["insult"],
    members: ["abash","affront","aggravate","agitate","alarm","alienate","amaze","amuse","anger","anguish","annoy","antagonize","appall","appease","arouse","astonish","astound","awe","baffle","befuddle","bewilder","boggle","bore","bother","bug","calm","captivate","chagrin","charm","cheer","chill","comfort","concern","confound","confuse","console.oe","content","crush","daunt","daze","dazzle","deject","delight","demoralize","depress","devastate","disappoint","disarm","discomfit","disconcert","discourage","disgrace","disgruntle","disgust","dishearten","disillusion","dismay","dispirit","displease","disquiet","dissatisfy","distress","disturb","dumbfound","dupe","elate","electrify","embarrass","embitter","embolden","enchant","encourage","enrage","enrapture","entertain","enthrall","enthuse","entrance","exasperate","excite","exhilarate","fascinate","faze","flabbergast","flatter","floor","fluster","freak_out.oe","frighten","frustrate","gall","galvanize","gladden","gratify","grieve.oe","haunt","hearten","horrify","humble","hurt","impress","incense","infuriate","inspire","interest","intimidate","intrigue","invigorate","irk","irritate","jade","jar","madden","mesmerize","miff","mortify","move","mystify","nauseate","nettle","nonplus","offend","outrage","overwhelm","pain","perplex","petrify","please","puzzle","rankle","relieve","repel","revolt","rile","sadden","satisfy","scare","shame","shock","sicken","soothe","spellbind","spook","startle","stimulate","stun","stupefy","surprise","tantalize","terrify","thrill","tire","torment","torture","traumatize","trouble","unnerve","unsettle","upset","vex","worry.oe","wow"] },

  "3.2": { label: "Surprising", sec: "§3.2", short: "Surprising (3.2)",
    fullName: "Surprising Adjectives (Stimulus Psych Adjectives)",
    ahg: "psych",
    url: VC_L + "#32-surprising-adjectives-stimulus-psych-adjectives",
    def: "Factive adjectives whose clausal argument is the stimulus and surfaces as subject or extraposed with expletive it (It was surprising that…); there is no experiencer subject. The adjectival counterparts of the amuse verbs.",
    levin: "No Levin class; the participial/evaluative adjectives of Levin §31.1",
    members: ["be_amazing","be_annoying","be_depressing","be_disappointing","be_embarrassing","be_frustrating","be_odd","be_shocking","be_strange","be_surprising","be_upsetting"] },

  "4.1": { label: "Say", sec: "§4.1", short: "Say (4.1)",
    fullName: "Say Verbs (Assertive Report)",
    ahg: "communicative",
    url: VC_L + "#41-say-verbs-assertive-report",
    def: "Non-factive assertive communicative verbs. A speaking agent communicates propositional content. Largest class. Diagnostic: quotative alternation (direct speech).",
    levin: "Levin §37.7 / VerbNet say-37.7",
    also: ["grumble", "complain"],
    members: ["add","add_in","address","adjudge","admonish","advertise","affirm","agree","allege","announce","answer","argue","articulate","assert","asseverate","attest","aver","avow","beam","bet","bicker","bitch","blog","blurt","blurt_out","boast","brag","bring_up","broadcast","burst_out","call_out","certify","challenge","charge","chide","chime_in","choke_out","chronicle","circulate","claim","clarify","comment","communicate","compute","concur","contend","contest","convey","correct","corroborate","counter","cry_out","debate","deceive","declaim","declare","denounce","deny","depict","describe","disagree","discuss","dispel","display","dispute","divulge","editorialize","educate","elaborate","email","embellish","emphasize","endorse","ensure","envision","establish","estimate","exclaim","exhibit","explain","expose","expostulate","express","fax","forecast","foretell","gab","get_around","get_out","go_around","gossip","grant","grouse","guarantee","gush","hazard","hint","hold","hush_up","impart","imply","indicate","indict","insinuate","insist","intercept","interject","intimate","jest","joke","josh","lay_out","leak","lecture","log","maintain","mark","mention","moralize","narrate","note","object","obsess","omit","opine","overemphasize","pester","philosophize","phone","picture","pinpoint","post","praise","preach","predict","prejudge","presume","proclaim","profess","pronounce","prophesy","protest","publicize","publish","put_about","put_across","put_in","quarrel","question","quip","quote","radio","ramble","rant","rationalize","rave","read","read_out","reaffirm","reassert","recall","recant","recap","recite","record","reflect","reiterate","reject","relate","relay","remark","reminisce","repeat","reply","report","represent","repress","research","respond","restate","retort","say","scribble","select","showcase","signify","simulate","sketch","snitch","soliloquize","specify","spell_out","spout","state","submit","suggest","summarize","tease","telegraph","test","testify","throw_in","tout","tweet","type","uncover","underestimate","underline","underscore","update","uphold","utter","venture","verbalize","videotape","voice","volunteer","wager","warrant","write"] },

  "4.2": { label: "Tell", sec: "§4.2", short: "Tell (4.2)",
    fullName: "Tell Verbs (Report-To)",
    ahg: "communicative",
    url: VC_L + "#42-tell-verbs-report-to",
    def: "Non-factive communicative verbs with an obligatory or optional recipient. Information transfer from speaker to addressee. Diagnostic: recipient ditransitive + factive passive on recipient (he was told that…).",
    levin: "Levin §37.1.1 / VerbNet tell-37.2, advise-37.9",
    also: ["notify"],
    members: ["advise","alert","assure","caution","confide","convince","demonstrate","forewarn","get_across","get_through","implore","instruct","persuade","pledge","promise","reassure","remind","signal","swear","tell","threaten","tip_off","vow","warn"] },

  "4.1.1": { label: "Confess", sec: "§4.1.1", short: "Confess (4.1.1)", parent: "4.1",
    fullName: "Confess Verbs (Concessive)",
    ahg: "communicative",
    url: VC_L + "#411-confess-verbs-concessive",
    def: "A subclass of the say verbs: factive communicative verbs. The speaker acknowledges the truth of a proposition — a concession, disclosure, or confirmation. Intersection of communicative and factive.",
    levin: "Levin §37.10 / VerbNet confess-37.10",
    members: ["acknowledge","admit","apologize","approve","bear_out","blame","bless","bring_home","chastise","come_clean","conceal","concede","confess","confirm","congratulate","console","consult","contact","depose","detail","disapprove","disclose","document","fess_up","flaunt","forgive","gasp","give_away","grimace","inform","insult","let_on","let_out","let_slip","notify","own","own_up","pity","point_out","prove","reveal","rouse","share","show","stress","weep","whine"] },

  "4.1.2": { label: "Lie", sec: "§4.1.2", short: "Lie (4.1.2)", parent: "4.1",
    fullName: "Lie Verbs (Counter-Factive)",
    ahg: "communicative",
    url: VC_L + "#412-lie-verbs-counter-factive",
    def: "A subclass of the say verbs: counter-factive communicative verbs. The speaker presents a false proposition as true, or retracts a prior assertion. The complement is presupposed false.",
    levin: "No established Levin class; closest VerbNet say-37.7 counter-factive subset",
    members: ["delude","fabricate","fake","feign","fib","fool","lie","manufacture","misinform","mislead","retract","trick"] },

  "4.1.3": { label: "Manner of Speaking", sec: "§4.1.3", short: "Manner of Speaking (4.1.3)", parent: "4.1",
    fullName: "Manner-of-Speaking Verbs",
    ahg: "communicative",
    url: VC_L + "#413-manner-of-speaking-verbs",
    def: "A subclass of the say verbs: verbs that name the sound or manner of an utterance (mutter, shout, hiss). The quotative is their most natural frame; most also take a that-clause.",
    levin: "Levin §37.3 / VerbNet manner_speaking-37.3",
    also: ["wail", "groan", "sigh"],
    members: ["babble","bark","bellow","boom","cackle","carol","chant","chatter","chirp","chortle","chuckle","cluck","coo","crow","cry","drawl","explode","giggle","growl","grunt","harrumph","hiss","holler","hoot","howl","mumble","murmur","mutter","rage","roar","scream","shout","shriek","sing","snap","snarl","sneer","snicker","sniff","snort","snuffle","sob","splutter","sputter","squall","squawk","squeak","squeal","stammer","stutter","thunder","trill","trumpet","twitter","warble","wheeze","whimper","whisper","whistle","whoop","yammer","yap","yell","yelp","yodel"] },

  "5.1": { label: "Want", sec: "§5.1", short: "Want (5.1)",
    fullName: "Want Verbs (Desiderative)",
    ahg: "desiderative",
    url: VC_L + "#51-want-verbs-desiderative",
    def: "Non-factive desiderative/volitional verbs. The subject desires, intends, or prefers a prospective state of affairs. Diagnostic: subject-control infinitive (want to leave).",
    levin: "Levin §32.1 / VerbNet want-32.1",
    also: ["expect"],
    members: ["anticipate","consent","decide","desire","hope","intend","plan","prefer","resolve","want","wish"] },

  "6.1": { label: "Order", sec: "§6.1", short: "Order (6.1)",
    fullName: "Order Verbs (Directive)",
    ahg: "directive",
    url: VC_L + "#61-order-verbs-directive",
    def: "Non-factive directive verbs. The matrix subject attempts to bring about an action by the complement subject. Range: polite request to strong command to permission. Diagnostic: mandative subjunctive (ordered that he leave).",
    levin: "Levin §§58–67 / VerbNet order-60.1, ask-58.3, force-59",
    also: ["implore"],
    members: ["allow","ask","beg","command","demand","direct","enjoin","exhort","force","mandate","order","permit","prescribe","request","require","urge","advocate","decree","dictate","negotiate","ordain","petition","plead","propose","recommend","rule","stipulate","vote","will","authorize"] },

  "6.2": { label: "Important", sec: "§6.2", short: "Important (6.2)",
    fullName: "Important Adjectives (Deontic Stimulus Adjectives)",
    ahg: "directive",
    url: VC_L + "#62-important-adjectives-deontic-stimulus-adjectives",
    def: "Non-factive evaluative adjectives that take the clause as subject or extraposed and select the mandative subjunctive (It was important that he leave). Adjectival counterparts of the order verbs.",
    levin: "No Levin class",
    members: ["be_crucial","be_essential","be_imperative","be_important","be_necessary","be_vital"] },

  "7.1": { label: "Seem", sec: "§7.1", short: "Seem (7.1)",
    fullName: "Seem Verbs (Raising Evidential)",
    ahg: "evidential",
    url: VC_L + "#71-seem-verbs-raising-evidential",
    def: "Non-factive raising-evidential verbs. The predicate expresses an epistemic stance without assigning a theta-role to the matrix subject. Diagnostic: subject-to-subject raising (he seems to be ill).",
    levin: "Levin §109 / VerbNet seem-109",
    members: ["appear","emerge","follow","mean","seem","transpire","turn_out"] },

  "7.2": { label: "Likely", sec: "§7.2", short: "Likely (7.2)",
    fullName: "Likely Adjectives (Epistemic Stimulus Adjectives)",
    ahg: "evidential",
    url: VC_L + "#72-likely-adjectives-epistemic-stimulus-adjectives",
    def: "Epistemic and evidential adjectives that take the clause as subject or extraposed (It was clear / likely that…); some raise (There was likely to be a problem). Adjectival counterparts of the seem verbs.",
    levin: "No Levin class; cf. VerbNet seem-109 for the raising members",
    members: ["be_apparent","be_clear","be_evident","be_false","be_likely","be_obvious","be_plausible","be_possible","be_probable","be_true"] },

  "8.1": { label: "See", sec: "§8.1", short: "See (8.1)",
    fullName: "See Verbs (Perception)",
    ahg: "perception",
    url: VC_L + "#81-see-verbs-perception",
    def: "Semi-factive direct perception verbs. The subject perceives a state of affairs. Responsive (interrogative complement allowed). Diagnostic: bare infinitive / progressive small clause (saw him leave / leaving).",
    levin: "Levin §§30–30.4 / VerbNet see-30.1, hear-30.2",
    members: ["feel","hear","notice","observe","overhear","perceive","see","sense","spot","watch","witness"] },

  "9.1": { label: "Manage", sec: "§9.1", short: "Manage (9.1)",
    fullName: "Manage Verbs (Implicative)",
    ahg: "cognitive",
    url: VC_L + "#91-manage-verbs-implicative",
    def: "Implicative predicates: the complement's truth value is entailed by (or follows from the negation of) the matrix. Positive implicatives (manage, happen) entail complement truth; negative implicatives (fail) entail complement falsity.",
    levin: "Levin §§95–96 / VerbNet succeed-74, try-61",
    members: ["bother.impl","care","fail","happen","manage","try"] },
};

// A subclass names its class in `parent`. Its members count as members of the class too:
// daceLevinIn(code, selected) is true if the code, or the class it belongs to, is selected.
window.daceLevinParent = (code) => (window.DACE_LEVIN_CLASSES[code] || {}).parent || null;
window.daceLevinIn = (code, selected) => selected.has(code) || selected.has(window.daceLevinParent(code));

// Build fast verb → levin_class lookup
window.DACE_VERB_TO_LEVIN = {};
Object.entries(window.DACE_LEVIN_CLASSES).forEach(([code, c]) => {
  c.members.forEach((v) => { window.DACE_VERB_TO_LEVIN[v] = code; });
});

// More than one class (Dec 2026). A predicate has one home class: it is in that class's
// `members`, and the home class decides its test sentences. It may be listed as well in
// other classes' `also` (wail is a regret verb and a manner-of-speaking verb). Where the
// two uses take different constructions, a second sense row (worry.oe) is the tool, not this.
window.DACE_VERB_ALSO = {};
Object.entries(window.DACE_LEVIN_CLASSES).forEach(([code, c]) => {
  (c.also || []).forEach((v) => { (window.DACE_VERB_ALSO[v] = window.DACE_VERB_ALSO[v] || []).push(code); });
});
// daceLevinOf(verb): its classes, home first. daceLevinAll(verb): those and the classes
// they are subclasses of, each once: every class the predicate counts in.
window.daceLevinOf = (verb) => [window.DACE_VERB_TO_LEVIN[verb], ...(window.DACE_VERB_ALSO[verb] || [])].filter(Boolean);
window.daceLevinAll = (verb) => {
  const all = new Set();
  for (const c of window.daceLevinOf(verb)) { all.add(c); const up = window.daceLevinParent(c); if (up) all.add(up); }
  return [...all];
};
window.daceLevinHas = (verb, selected) => window.daceLevinAll(verb).some((c) => selected.has(c));

// Ordered list of Levin class codes
window.DACE_LEVIN_ORDER = ["1.1","1.2","1.3","1.4","2.1","2.1.1","2.2","3.1","3.2","4.1","4.1.1","4.1.2","4.1.3","4.2","5.1","6.1","6.2","7.1","7.2","8.1","9.1"];

// Distinct colors for each Levin class (16 colors)
window.DACE_LEVIN_COLORS = {
  "1.1":"#3b6ea5","1.2":"#2e8a6e","1.3":"#7a59b8","1.4":"#b88630",
  "2.1":"#3f8f70","2.1.1":"#5aa98a","2.2":"#6b80c0",
  "3.1":"#c05070","3.2":"#d07a95",
  "4.1":"#1f7a63","4.1.1":"#7a6830","4.1.2":"#a03848","4.1.3":"#3d9a84","4.2":"#2a6f3a",
  "5.1":"#c08030",
  "6.1":"#b03060","6.2":"#c86a90",
  "7.1":"#408888","7.2":"#6aa8a8",
  "8.1":"#5060c0",
  "9.1":"#808040",
};
