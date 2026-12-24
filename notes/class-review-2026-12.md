# The classes against the ratings (24 Dec 2026)

A review of DACE's classes and codings against the three models' ratings, now complete on the current frames (29,036 cards; medians of Opus 5.6, Sonnet 5.6 and Haiku 5.5). Nothing here has been changed in the data: it is a list of what the ratings support, what they do not, and what could be done.

**Method.** Each predicate is its 26 main ratings (a card that is n/a counts as 1). A regularised classifier is trained to name the class from the ratings and tested on predicates it has not seen (five folds, five times). *Recall* is the share of a class's members it names correctly. "Yes" for a card means a median of 5 or more.

**Caveat.** Classes with a frame table of their own (Amuse, the adjective classes, Tell, Want, Order, Seem, See) are partly recognised by their frames, since their sentences differ. The comparison is fair among the classes that share the plain tables: Comprehend, Discover, Conjecture, Imagine, Regret, Fear, Say and its subclasses, Manage.

## 1. How well the ratings recover each class

Overall 75% with subclasses apart, 82% with them merged into their class.

| Class | n | Recall | Mostly taken for |
|---|---|---|---|
| Emotive adjectives (2.1.1) | 72 | 100% | |
| Surprising adjectives (3.2) | 11 | 100% | |
| Important adjectives (6.2) | 6 | 100% | |
| Amuse (3.1) | 162 | 98% | |
| Say (4.1) | 220 | 85% | Conjecture, Manner, Discover |
| Manner of speaking (4.1.3) | 65 | 83% | Say |
| Likely adjectives (7.2) | 10 | 80% | |
| Order (6.1) | 30 | 77% | Say |
| See (8.1) | 11 | 73% | Discover |
| Seem (7.1) | 7 | 71% | |
| Tell (4.2) | 24 | 67% | Say |
| Regret (2.1, verbs) | 37 | 65% | Say |
| Discover (1.2) | 36 | 61% | Say |
| Comprehend (1.1) | 12 | 50% | Discover, Emotive adjectives |
| Manage (9.1) | 6 | 50% | |
| Conjecture (1.3) | 50 | 46% | Say (21) |
| Want (5.1) | 11 | 36% | Order (4) |
| Imagine (1.4) | 5 | 20% | Say |
| Fear (2.2) | 19 | 11% | Say, Regret |
| Confess (4.1.1) | 47 | 9% | Say (30) |
| Lie (4.1.2) | 12 | 8% | Say (8) |

- **Manner of speaking holds up** as a subclass: every member takes the quotative, 83% a that-clause, 6% without *that*, 91% the progressive.
- **Confess and Lie do not separate from Say,** as before. They are classes of meaning (factive, counter-factive), which is why they are subclasses.
- **Fear is not a class the ratings can see.** Its 19 members share little: 13 take a that-clause, 8 a quotation, 4 a gerund.
- **Conjecture is a core and a periphery.** 17 of the 50 show any of the class's own constructions (ECM, neg-raising, *so*, the small clause, passive raising): *assume, believe, conjecture, consider, deem, expect, fancy, figure, gather, guess, judge, posit, reckon, suppose, surmise, suspect, think*. 18 others do not take a that-clause at 5 (*assess, categorize, contemplate, evaluate, gauge, investigate, measure, ponder, visualize*); most of those take questions or noun phrases.

## 2. Members that lack their class's own construction

- **Lie:** 10 of 12 do not take a that-clause at 5 (*fool, trick, manufacture* 2; *delude, fabricate, fake, mislead* 3; *lie, feign, retract* 4).
- **Say proper:** 59 of 220 take neither a that-clause nor a quotation at 5 (*describe, discuss, depict, debate, praise, publish, question, research, sketch, test*). They take noun phrases or questions.
- **Regret verbs:** 12 of 37 lack the that-clause (*enjoy* 2, *envy* 1, *abhor, despise, relish, savour, welcome* 3). The gerund, given as the class's defining property, is at 5 for 49%.
- **Seem:** raising for *seem, appear, turn out* (7); *transpire* 4, *emerge* 3, *follow, mean* 1.
- **See:** the bare infinitive for *see, hear, watch* (7), *notice, observe* (6), *witness* (5); not for *feel, overhear, sense* (4) or *perceive, spot* (3).
- **Want:** every member but *anticipate* takes the infinitive; five lack the that-clause (*want* 2, *consent, desire* 3).
- **Tell:** the person before the clause for 15 of 24; not for *confide, demonstrate, swear, vow* (2), *get across, get through* (1).
- **Manage:** no member takes a that-clause; *care* (3) and *bother* (4) are weak with the infinitive.

## 3. Predicates whose ratings fit another class

34 classified predicates are placed in another top-level class with confidence (0.6 or more, and 0.15 or less for their own). The ones that also make sense:

- ***expect* → Want** (infinitive, for-to). ***presume* → Conjecture.** ***imagine*** patterns with Conjecture.
- ***wail, groan*** (Regret) and ***sigh*** (Fear) → Manner of speaking. *grumble, complain* → Say.
- ***implore* → Order** (from Tell). ***notify* → Tell** (from Confess). ***insult* → Amuse.**
- ***spot* → Discover** (from See). *be conscious* patterns with the emotive adjectives.
- Conjecture members that pattern with Say: *reason, categorize, visualize, muse, dismiss, derive, ruminate*.

## 4. The unclassified

120 predicates have no class; 70 are adjectives. The classifier finds a confident home for 42. The adjectives fall into six groups by their ratings:

1. **Adjectives that take questions (22):** *anxious, apprehensive, concerned, nervous, uneasy, fretful; unsure, clueless, ignorant, oblivious, uninformed; mindful, cognizant, well aware*. *Who* 86%, *who to* 77%, *whether* 73%. No class has these.
2. **Emotive, with a that-clause (17):** *amused, grateful, dissatisfied, sorrowful, exultant, envious* (factive: Emotive Adjectives); *fearful, frightened, scared, petrified* (the adjectives of Fear); *hopeful, optimistic, positive, cocksure, unconvinced, incredulous* (belief).
3. **Insistence (4):** *adamant, emphatic, insistent, vehement*. That-clause, subjunctive and *had to* for all four: they pattern with *insist*.
4. **Wanting (2):** *keen, impatient*. Infinitive and for-to: Want.
5. **Impersonal uses (6):** *doubtful, dubious, fortunate, lucky, suspicious, incorrect* (*It was doubtful that…* for all).
6. **No clause at 5 (19):** *apologetic, remorseful, wary, wistful, resolute, sanguine, upbeat, pessimistic*. They take noun phrases and gerunds after a preposition.

Unclassified verbs with a confident home: *hypothesize, postulate, prognosticate, project, cite, unveil, call* → Say; *teach, text* → Tell; *catch, smell* → Discover; *envisage, speculate* → Conjecture; *adore* → Regret; *continue* → Manage.

## 5. Divisions inside a class that the ratings show

- **Amuse.** 149 of 162 take a that-clause after the participle, 111 the factive passive. 42 take *who*: the verbs of surprise and puzzlement (*amaze, astonish, baffle, bewilder, confuse, mystify, perplex, puzzle, shock, startle, surprise*). The verbs of pleasing and tiring do not (*bore, charm, entertain, soothe, tire*).
- **Order.** 15 of 30 take both the subjunctive and the infinitive (*order, demand, urge, request*). Nine take the subjunctive only, the verbs of laying down (*decree, dictate, ordain, stipulate, rule, recommend, advocate, mandate, prescribe*); five the infinitive only, the verbs with a person (*allow, authorize, exhort, force, permit*).
- **Say.** 104 take both the clause and the quotation, 37 the clause only, 20 the quotation only, 59 neither.

## 6. The summary table of class diagnostics

Where the table in `verb_classes.md` and the ratings differ:

| Class | The table says | The ratings |
|---|---|---|
| Regret | gerund: **yes** | 49% |
| Conjecture | pro-complement: **yes** | 24% |
| Seem | raising: **yes** | 3 of 7 |
| Say, Tell, Order, Regret, Discover | stative: yes | natural in the progressive for 62%, 83%, 67%, 54%, 47% |
| Comprehend | responsive: yes | *who* 75%, *whether* 33% |
| Discover | responsive: yes | *who* 64%, *whether* 33% |

## 7. Other codings

- **Semantic class.** 83% recoverable. Cognitive is the weakest (62%; 35 taken for communicative). In 27 predicates the semantic class and the Levin class differ in kind; 14 are Order members still labelled *communicative* (the verbs moved from Say).
- **Factivity.** Within the plain tables the ratings tell factive from non-factive at 81% (71% by always guessing non-factive). Factive predicates take *the fact that* (76% against 27%), the gerund (47% against 10%) and *who* (35% against 18%). Codings to look at: *be convinced* is coded factive and sits in Comprehend; *recall* and *be cognizant* are coded non-factive; *cry, cackle, howl* (manner verbs) and *restate, reiterate, compute* are coded semi-factive.
- **Ordering.** No predicate coded `preference` takes both *might* and *had to* (112 take *might* only, 120 neither); 162 uncoded ones take both. The coding and the modal ratings agree.
