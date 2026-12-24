# The class pass of 24 December 2026

Thomas asked for a pass over every predicate: is its class right, and does it belong to a second one? The decision for each of the 973 is a row of `class-pass-2026-12.csv` (home before and after, other classes, the basis, the frames the models rated 5 or more, and a note where its factivity coding disagrees with its class). The changes to other columns are in `class-pass-2026-12-columns.csv`. This note gives the rules and the lists.

## Rules

- A class is decided by meaning, against its definition in `docs-src/verb_classes.md`. The three-model ratings (run 3, medians) are evidence for it; the classifier of `class-review-2026-12.md` only pointed at predicates to look at, and within the Say family it cannot tell the subclasses apart.
- A home class is changed where the predicate does not meet its class's definition and meets another's.
- A second class is given where the predicate has a use that meets the other class's definition and, where that class has a diagnostic frame, the models rated it 5 or more (the quotation for Say, the ditransitive for Tell, the subjunctive for Order, extraposition for Amuse and the stimulus adjectives, raising in the active for Seem).
- A quotation after a verb of thought reports a thought (*"He had left," she concluded*), so it does not make the verb a Say verb.
- The factivity coding was not changed. Where a predicate's coding and its class disagree, the row says so.
- No class was added. Two groups that have none are listed at the end.

## Counts

- 64 predicates moved to another home class.
- 113 of the 120 with no class were given one; 7 are left.
- 81 predicates are in a second class (11 before).
- 735 are as they were.

| Class | Before | After | Also |
|---|---|---|---|
| 1.1 Comprehend | 12 | 19 | 0 |
| 1.2 Discover | 36 | 48 | 6 |
| 1.3 Conjecture | 50 | 65 | 5 |
| 1.4 Imagine | 5 | 10 | 0 |
| 2.1 Regret | 37 | 48 | 1 |
| 2.1.1 Emotive adjectives | 72 | 93 | 0 |
| 2.2 Fear | 19 | 35 | 1 |
| 3.1 Amuse | 162 | 160 | 3 |
| 3.2 Surprising | 11 | 11 | 4 |
| 4.1 Say | 220 | 211 | 15 |
| 4.1.1 Confess | 47 | 49 | 0 |
| 4.1.2 Lie | 12 | 16 | 1 |
| 4.1.3 Manner of speaking | 65 | 80 | 7 |
| 4.2 Tell | 24 | 33 | 9 |
| 5.1 Want | 11 | 13 | 6 |
| 6.1 Order | 30 | 33 | 15 |
| 6.2 Important | 6 | 6 | 0 |
| 7.1 Seem | 7 | 7 | 2 |
| 7.2 Likely | 10 | 11 | 3 |
| 8.1 See | 11 | 13 | 0 |
| 9.1 Manage | 6 | 5 | 3 |
| no class | 120 | 7 | |

## Moved

- Comprehend → Conjecture: *be certain* (certainty is a belief, with no presupposed fact (AHG: doxastic)); *be convinced* (a belief, with no presupposed fact (AHG: doxastic)); *be sure* (certainty is a belief, with no presupposed fact (AHG: doxastic))
- Conjecture → Comprehend: *recollect* (to remember; the same frames as remember (who, gerund, the fact that))
- Conjecture → Discover: *reason out* (to work out; takes whether and who (rated 5+)); *rediscover* (to discover again); *make out* (to discern; takes that and who (rated 5+))
- Conjecture → Imagine: *hallucinate* (perceiving what is not there: an imagine verb); *visualize* (forming a mental picture; takes the gerund, like imagine)
- Regret → Discover: *overlook* (failing to notice a fact, like miss; not an emotion)
- Regret → Fear: *panic* (fear of what may happen)
- Fear → Discover: *disregard* (paying no heed to a fact, like ignore; not an emotion)
- Fear → Regret: *celebrate* (an attitude to a fact; gerund, noun phrase and the fact that rated 5+); *grieve* (sorrow at a fact); *disdain* (scorn, like despise; noun phrase and the fact that rated 5+)
- Fear → Manner of speaking: *scoff* (derision that reports speech, like sneer and snort; only the quotation is rated 5+)
- Fear → Want: *pray* (to hope or ask for; subjunctive and for-to rated 5+)
- Amuse → Say: *enthuse* (to speak with enthusiasm, like gush and rave (AHG: communicative))
- Amuse → Lie: *dupe* (to deceive, like fool and trick)
- Say → Comprehend: *recall* (to remember; the same frames as remember (AHG: doxastic))
- Say → Discover: *pinpoint* (to identify exactly, like identify); *uncover* (to find out; whether and who rated 5+)
- Say → Conjecture: *compute* (to calculate; not a speech act); *estimate* (a judgement of quantity; not a speech act); *prejudge* (to judge beforehand, like judge); *presume* (a belief; ECM, small clause and so rated 5+ (AHG: doxastic)); *underestimate* (a judgement of quantity; not a speech act)
- Say → Imagine: *envision* (forming a mental picture); *picture* (forming a mental picture; only the gerund is rated 5+)
- Say → Fear: *obsess* (an anxious preoccupation, like agonize and fret (AHG: emotive))
- Say → Confess: *divulge* (a disclosure, like disclose and reveal); *establish* (to show to be true, like prove and show); *expose* (a disclosure); *hush up* (the opposite of disclosing, like conceal); *leak* (a disclosure); *snitch* (a disclosure); *grant* (to concede)
- Say → Lie: *deceive* (the basic verb of the lie class); *recant* (to retract, which is in the class); *simulate* (to feign, which is in the class)
- Say → Manner of speaking: *beam* (non-verbal expression that reports speech, like chuckle; only the quotation is rated 5+); *choke out* (names how the words came out); *call out* (to shout); *cry out* (to shout)
- Say → Tell: *educate* (informing a person, like teach); *email* (communication to a person; tested with one (She emailed him that...); ditransitive rated 5+); *fax* (communication to a person; ditransitive rated 5+); *radio* (communication to a person; ditransitive rated 5+); *update* (informing a person; ditransitive rated 5+); *telegraph* (communication to a person; ditransitive rated 5+); *phone* (communication to a person)
- Confess → Regret: *pity* (an emotion toward a fact; not a speech act)
- Confess → Say: *detail* (to set out, like lay out and recap); *depose* (to testify; acknowledges nothing)
- Confess → Manner of speaking: *gasp* (names the sound); *weep* (non-verbal expression that reports speech, like sob and cry); *whine* (names the sound); *grimace* (non-verbal expression, like sneer)
- Confess → Tell: *contact* (getting in touch with a person; acknowledges nothing)
- Confess → Order: *rouse* (moving a person to act (She roused him to leave))
- Tell → Confess: *demonstrate* (to show to be true, like prove and show; takes no recipient)
- Tell → Order: *implore* (to beg; only the infinitive is rated 5+)
- Want → Conjecture: *anticipate* (to expect; no infinitive (AHG: doxastic))
- Manage → Regret: *care* (an attitude to a fact (She cared that he had left); AHG: emotive)

## Given a class

- Comprehend (8): *be clueless*, *be cognizant*, *be ignorant*, *be mindful*, *be oblivious*, *be self-aware*, *be uninformed*, *be well aware*
- Discover (5): *absorb*, *catch*, *face*, *get*, *internalize*
- Conjecture (12): *be cocksure*, *be doubtful*, *be dubious*, *hypothesize*, *be overconfident*, *be positive*, *postulate*, *be self-assured*, *speculate*, *be suspicious*, *be unconvinced*, *be unsure*
- Imagine (1): *envisage*
- Regret (8): *admire*, *adore*, *bear*, *cherish*, *respect*, *stand*, *tolerate*, *value*
- Emotive adjectives (21): *be amused*, *be anguished*, *be apologetic*, *be befuddled*, *be delirious*, *be dissatisfied*, *be envious*, *be exultant*, *be fortunate*, *be giddy*, *be grateful*, *be incredulous*, *be lucky*, *be mystified*, *be remorseful*, *be sorrowful*, *be unabashed*, *be unconcerned*, *be ungrateful*, *be wistful*, *be wrathful*
- Fear (20): *be anxious*, *be apprehensive*, *be concerned*, *be despairing*, *be fearful*, *be fretful*, *be frightened*, *be hopeful*, *be leery*, *be nervous*, *be optimistic*, *be paranoid*, *be pessimistic*, *be petrified*, *be sanguine*, *be scared*, *be uneasy*, *be upbeat*, *be uptight*, *be wary*
- Say (20): *be adamant*, *call*, *cite*, *criticize*, *demur*, *be emphatic*, *be explicit*, *gesticulate*, *gesture*, *gripe*, *highlight*, *be insistent*, *kvetch*, *prognosticate*, *project*, *remonstrate*, *sign*, *be unanimous*, *be vehement*, *wave*
- Confess (3): *betray*, *illustrate*, *unveil*
- Manner of speaking (6): *frown*, *glare*, *grin*, *laugh*, *shrug*, *smirk*
- Tell (3): *apprise*, *teach*, *text*
- Want (2): *be impatient*, *be keen*
- Order (1): *beseech*
- Likely (1): *be incorrect*
- See (2): *glimpse*, *smell*

Left without one: *continue* (aspectual (continued to leave, There continued to be...); the scheme has no class for it. Its quotation use ("...," she continued) would be Say.); *clear* (no frame rated 5+; cleared him to leave would be Order); *implicate* (no frame rated 5+; takes no clause); *manifest* (no frame rated 5+; takes no clause); *be maniacal* (takes no clause); *be steadfast* (no frame rated 5+); *be resolute* (only who to is rated 5+; be resolved would be Want)

## A second class

- also Discover: *decide*, *see*, *establish*, *guess*, *note*, *spot*
- also Conjecture: *feel*, *imagine*, *find*, *hold*, *adjudge*
- also Regret: *appreciate*
- also Fear: *hope*
- also Amuse: *insult*, *reassure*, *gripe*
- also Surprising: *be sad*, *be fortunate*, *be lucky*, *be suspicious*
- also Say: *lament*, *observe*, *complain*, *decree*, *dictate*, *gloat*, *grumble*, *marvel*, *propose*, *recall*, *rule*, *stipulate*, *exult*, *bemoan*, *bewail*
- also Lie: *pretend*
- also Manner of speaking: *groan*, *moan*, *pout*, *sigh*, *wail*, *fume*, *seethe*
- also Tell: *show*, *answer*, *guarantee*, *inform*, *misinform*, *notify*, *satisfy*, *tweet*, *write*
- also Want: *expect*, *hate*, *like*, *love*, *will*, *be anxious*
- also Order: *tell*, *insist*, *suggest*, *advise*, *encourage*, *instruct*, *pray*, *specify*, *admonish*, *be adamant*, *be emphatic*, *be explicit*, *be insistent*, *be vehement*, *pester*
- also Seem: *prove*, *happen*
- also Likely: *be certain*, *be doubtful*, *be dubious*
- also Manage: *forget*, *remember*, *disdain*

The basis of each is in the CSV. The eleven of the first pass are among them, bar *implore*, whose home is now Order.

## Other columns

- `semantic_class` follows the home class: 65 values changed, 47 of them for predicates moved here and 18 that were already out of step (the twelve verbs moved from Say to Order in round 2, *disappoint*, *dissatisfy* and *relieve* marked communicative, *daydream*, *be puzzled*, *be unsurprised*).
- Three cells are n/a in the new class and so 0: extraposition for *dupe* and *enthuse*, the progressive for *be incorrect*.

## Frames

- *dupe* takes its person in every frame (`DACE_OBJECT_REQUIRED`); *beseech* is tested as a directive verb, like *beg* and *implore*; *anticipate* has the future clause (`DACE_FUTURE`); *be unanimous* has plural-subject items on the say table.
- 351 cards changed for 62 predicates, 13 came and 8 went (29,036 → 29,041; 28,068 for people). Most are the infinitive, the noun phrase, the quotation and the nominal of a predicate that had no class; *implore*, *beseech*, *enthuse*, *dupe*, *be incorrect*, *pray*, *glimpse*, *smell*, *anticipate* and *care* change table.

## For Thomas: factivity

63 predicates have a factivity coding that disagrees with their class, 42 of them through this pass. Either the coding or the class is wrong.

- Comprehend, coded non-factive: *recall*, *recollect*, *be clueless*, *be cognizant*
- Discover, coded non-factive: *ascertain* (before the pass), *check* (before the pass), *detect* (before the pass), *determine* (before the pass), *diagnose* (before the pass), *identify* (before the pass), *pinpoint*, *reason out*, *rediscover*, *uncover*, *verify* (before the pass), *make out*, *internalize*
- Conjecture, coded factive: *be certain*, *be convinced*, *be sure*
- Conjecture, coded semi-factive: *compute*
- Regret, coded non-factive: *disdain*
- Fear, coded factive: *panic*, *be concerned*, *be despairing*, *be frightened*, *be leery*, *be nervous*, *be scared*, *be uneasy*, *be uptight*
- Fear, coded semi-factive: *complain* (before the pass), *cringe* (before the pass)
- Amuse, coded non-factive: *disillusion* (before the pass), *encourage* (before the pass), *frighten* (before the pass), *nonplus* (before the pass), *scare* (before the pass)
- Say, coded factive: *detail*, *enthuse*, *depose*
- Confess, coded non-factive: *confess* (before the pass), *demonstrate*, *establish*, *expose*, *betray*, *illustrate*, *unveil*
- Lie, coded non-factive: *deceive*, *recant*, *fib* (before the pass), *simulate*
- Manner of speaking, coded factive: *gasp*, *weep*, *whine*
- Manner of speaking, coded semi-factive: *cackle* (before the pass), *cry* (before the pass), *howl* (before the pass)
- Tell, coded factive: *contact*
- Want, coded counter-factive: *wish* (before the pass)
- Want, coded factive: *be impatient*
- Want, coded semi-factive: *consent* (before the pass)
- Order, coded factive: *rouse*

Also: *fume* (Fear), *seethe* (Regret) and *rage* (Manner of speaking) are one kind of verb with three codings; *stress* is coded factive and in Confess while *emphasize*, *underline*, *underscore* and *highlight* are in Say; *document* is in Confess while *log*, *record* and *chronicle* are in Say.

## For Thomas: groups with no class

- Inquiry verbs, which take a question and no that-clause, and sit in Conjecture (whose definition excludes questions), Say and Order: *address*, *ask*, *assess*, *bring up*, *consider*, *consult*, *contemplate*, *debate*, *discuss*, *evaluate*, *gauge*, *investigate*, *ponder*, *question*, *reconsider*, *research*, *test*.
- Verbs of judging, which respond to a fact and take no that-clause, and sit in Confess, Say and Amuse: *apologize*, *approve*, *blame*, *bless*, *chastise*, *chide*, *congratulate*, *console*, *criticize*, *denounce*, *disapprove*, *forgive*, *insult*, *praise*, *tease*, *admonish*, *indict*.
- Fear would now bear a subclass of adjectives, as Regret has.

## Kept, with a note

- *accept*: coming to believe, with no presupposed fact, so close to Conjecture
- *conclude*: coming to believe by inference, close to Conjecture
- *diagnose*: no frame rated 5+
- *fathom*: only the noun phrase is rated 5+
- *ignore*: now with disregard and overlook
- *categorize*: no clause frame rated 5+
- *conceive*: no frame rated 5+
- *credit*: no frame rated 5+
- *derive*: no frame rated 5+
- *generalize*: no frame rated 5+
- *measure*: no frame rated 5+
- *dismiss*: reject is in Say: the two should go together
- *envy*: no frame rated 5+
- *bristle*: only the quotation is rated 5+
- *fuss*: only the quotation is rated 5+
- *cringe*: no frame rated 5+
- *entertain*: for the psych sense; entertain the idea that is Conjecture, and no frame is rated 5+
- *move*: move that the meeting be adjourned is Order, and would need a sense row
- *ensure*: for want of a class: to make sure, which is not a speech act
- *select*: for want of a class: a choice (selected who to invite), close to decide
- *signify*: the evidential use (This signifies that...) is like mean in Seem
- *read*: learning by reading, close to hear in See
- *videotape*: takes no clause; recording, close to See
- *intercept*: takes no clause
- *embellish*: no frame rated 5+
- *bicker*: no frame rated 5+
- *quarrel*: no frame rated 5+
- *ramble*: no frame rated 5+
- *preach*: no frame rated 5+
- *repress*: keeping a fact from oneself is not a speech act: close to ignore in Discover
- *consult*: asking a person, which is an inquiry and acknowledges nothing
- *confide*: a disclosure to a person, so close to Confess
- *negotiate*: not a directive; for-to and who rated 5+
- *ask*: asked whether is an inquiry, for which there is no class
- *try*: not strictly implicative
- *rage*: anger at what is said to be so, like fume (Fear) and seethe (Regret): the three should share an emotive class
- *warn*: warned him to leave is a directive use
- *caution*: cautioned him to leave is a directive use
- *remind*: reminded him to leave is a directive use
- *persuade*: persuaded him to leave brings about an action
- *convince*: convinced him to leave brings about an action
- *bet*: I bet that... is a belief
- *wager*: I'd wager that... is a belief
- *perceive*: perceived him to be... is an opinion (ECM rated 5+)
- *be possible*: kept
- *be frantic*: frantic to leave is a wish
