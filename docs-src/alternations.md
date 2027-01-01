# DACE — Complement-Embedding Alternations

*Dictionary of Alternations in Clause Embedding*

This document describes the syntactic alternations, semantic properties, and morphosyntactic features used to classify English clause-embedding predicates in `predicates.csv`. Every column in the database has a corresponding section here describing its empirical tests, what the property reveals about predicate class, and the relevant literature. Sections are organised into six Parts:

- **Part A** (§§1–12): Complement-type selection
- **Part B** (§§13–18): Matrix structural alternations
- **Part C** (§§19–20): Complement–matrix interface phenomena
- **Part D** (§§21–24): Semantic and inferential properties
- **Part E** (§§25–27): Morpholexical classification
- **Part F** (§§28–37): Modals and ordering

Within each Part, sections follow the column order in `predicates.csv` so that the database and documentation are directly cross-referenceable. Alternation sections follow the organisation of Levin (1993), with each alternation characterised by the syntactic frames a participating predicate may appear in, illustrated with numbered examples.

---

# Part A — Complement-type selection

*What morphosyntactic form can the complement take? These sections cover C-selection properties — the syntactic category and form of the embedded clause — including finite types (declarative, interrogative, mandative subjunctive, wh-exclamative), non-finite and reduced types (infinitival, for-to, bare infinitive, gerund, poss-ing/acc-ing, small clause), nominal complements, and quotative/direct-speech frames.*

---

## 1. The Declarative (That-Clause) Complement

All predicates in this inventory take a finite declarative complement introduced
by the complementiser *that*. Because this property defines the collection, it
does not constitute an alternation in the usual sense; it is rather the baseline
construction against which the other alternations are defined.

The complementiser may be optionally omitted with the majority of these
predicates:

> (1)  a.  She believed [that he was innocent].  
>      b.  She believed he was innocent.
>
> (2)  a.  He said (that) the proposal had been rejected.  
>      b.  She knew (that) it was hopeless.  
>      c.  He regretted (that) she had left.  
>      d.  It surprised me (that) she had called.

A small number of predicates disfavour or resist deletion, particularly in formal
registers or when the embedded proposition is contrastively focused:

> (3)  a.  The court ruled that the evidence was inadmissible.  
>      b.  ??The court ruled the evidence was inadmissible.

**What omission shows.** Among the communicative verbs omission goes with slifting (§7): a verb
that is fine without *that* is often one that can also follow the clause as a comment (*He had
left, she said*). Over all predicates the connection is weak. Dor (2005) argues that *that* can be dropped under predicates whose meaning
entails that somebody, usually the subject, has made a claim about whether the clause is
true. The test shares its sentence with the that-clause, so it is asked only if that was
rated 3 or more.

The that-clause complement is presupposed to be true by factive predicates
(*know*, *regret*, *discover*). Non-factive predicates (*believe*, *think*, *say*) carry no
such presupposition, which does not make their clause an assertion of the speaker's: in
*She believed that he had left* the speaker puts forward her belief and may or may not put
forward what she believed (§7). Factivity is treated in §22.

**Participating classes:** all classes in this inventory — by definition. Since
October 2026 the property is nevertheless judged rather than assumed: the
`comp_that` column records whether the bare declarative frame is acceptable
(*She [VERB]-ed [that he had left]*; for psych verbs, whose clausal argument is
the stimulus, *[That he had left] [VERB]-ed her*; for stimulus adjectives,
*[That he had left] was [ADJ]*). The LLM-judge pilot found that a number of the
inventory's manner-of-speaking and action verbs (*yodel*, *envy*, *indict*,
*videotape*) take no finite complement at all, so that every finite-complement
test fails for the same reason.

For psych verbs and stimulus adjectives the clause is the subject, and that position asks
something of the context. In a large corpus Miller (2001) found that a clause stays in
subject position only if its content is already known or can be inferred; new content has to
be extraposed. The test sentence has no context, so a low rating for *[That he had left]
depressed her* can be due to this. Whether such a predicate takes a clause is better read
from extraposition (§13) and, for psych verbs, from the personal passive (§16).

A predicate with `comp_that` = 0 should have its
finite-complement features — that-omission, mandative subjunctive, extraposition,
personal passive, neg-raising, weak island, NPI licensing, the stative test and
the content noun — read as *not testable* rather than as negative evidence.

**Literature.** Dor (2005, "Toward a semantic account of *that*-deletion in English",
*Linguistics* 43:2, 345–382); Miller (2001, "Discourse constraints on (non)extraposition from
subject in English", *Linguistics* 39:4, 683–701).

---

## 2. The Infinitival Complement Alternation

A substantial subclass of clause-embedding predicates allows alternation between a
finite that-clause and an infinitival (to-VP) complement. The alternation takes
two main forms depending on whether the infinitival complement is controlled by
the matrix subject (subject-control) or requires an overt NP argument (ECM,
raising-to-object, or object-control):

> (4)  a.  She wanted [that she would leave].  *(finite)*  
>      b.  She wanted [to leave].  *(subject-control infinitive)*
>
> (5)  a.  She believed [that he was innocent].  *(finite)*  
>      b.  She believed [him to be innocent].  *(ECM infinitive)*
>
> (6)  a.  She persuaded him [that he should leave].  *(finite)*  
>      b.  She persuaded him [to leave].  *(object-control infinitive)*

The ECM infinitive (5b), in which the matrix object is the surface subject of the
embedded predicate, is characteristic of cognitive and communicative predicates
that take an object NP argument (*believe*, *consider*, *show*, *tell*). The
object-control infinitive (6b) is characteristic of directive and communicative
predicates that transfer a directive to a recipient (*persuade*, *warn*, *order*,
*urge*). Subject-control infinitives (4b) are characteristic of desiderative
predicates (*want*, *wish*, *hope*, *intend*, *decide*).

The infinitival complement does not alternate with the that-clause complement in
psych-causative predicates (*surprise*, *annoy*, *amuse*) or in raising-evidential
predicates (*seem*, *appear*), which take an expletive *it* subject in their
finite construction and a raised NP subject in their infinitival construction
(see §13 below).

**Participating classes:** desiderative (§5.1), directive (§6.1), report-to
(§4.2), assertive report (§4.1, partial), conjecture (§1.3, marginal ECM),
comprehend (§1.1, ECM subset).

---

## 3. The Interrogative Complement Alternation

A subclass of clause-embedding predicates, termed *responsive* predicates, alternates
between a declarative that-clause and an indirect interrogative complement
introduced by a wh-word or by *whether*:

> (7)  a.  She knew [that he was there].  *(declarative)*  
>      b.  She knew [whether he was there].  *(polar interrogative)*  
>      c.  She knew [where he was].  *(constituent interrogative)*
>
> (8)  a.  She discovered [that the keys were missing].  *(declarative)*  
>      b.  She discovered [who had taken the keys].  *(constituent interrogative)*

Predicates that lack the interrogative alternation are termed *anti-responsive*.
These predicates embed only declarative complements:

> (9)  a.  She believed [that he was innocent].  
>      b.  \*She believed [whether he was innocent].  
>      c.  \*She believed [who was innocent].

DACE tests three kinds of question separately, because some predicates accept one and not
another: a finite polar question with *whether*, a finite constituent question with *who*,
and an infinitival question with *who to*. The division between finite and infinitival
questions matches the one between that-clauses (§1) and infinitives (§2).

### Whether-questions

The `comp_interrog` column records the polar question: *She [VERB]-ed [whether he had
left].* This is the narrower of the two tests. A predicate that accepts *whether* asks
about, or settles, which of two answers is true.

The responsive/anti-responsive distinction is strongly correlated with factivity
and semantic class. Factive and semi-factive cognitive predicates (*know*,
*discover*, *realise*, *notice*) are typically responsive. Non-factive doxastic
predicates (*believe*, *think*, *suppose*, *reckon*) are uniformly anti-responsive.
Among communicative predicates, informational ones (*show*, *explain*, *tell*,
*demonstrate*) are responsive, and *claim* and *assert* are anti-responsive. *Say* is in
between, for the reason that follows.

**Polarity.** Some predicates take *whether* more easily under negation than in a positive
sentence:

> ??She was certain whether he had left.  
> She wasn't certain whether he had left.

> ??She said whether he had left.  
> She didn't say whether he had left.

Mayr (2017) derives this from the meaning of the predicates: with *be certain*, *say* and *be
clear* the positive sentence comes out trivial and the negated one does not, while with
neg-raising predicates such as *believe* (§17) both do, so that negation does not help. He
compares the environments that allow *whether* with those that license negative polarity items
(§20). Van Gessel, Cremers & Roelofsen (2018) confirmed in experiments that *be certain
whether* is sensitive to polarity. Their participants' judgements did not correlate with
judgements on polarity items, which suggests a different mechanism. DACE tests the positive
sentence only. A low rating for a predicate of this kind therefore means that it does not
take *whether* in a positive sentence, and *be certain* should not be put with *believe* on
the strength of it.

**Tests.** *She [VERB]-ed [whether he had left].* The question is always finite, and it is
modelled on the that-clause used for the same class: *She asked [whether he should leave]*
beside *She asked [that he should leave]*.

*Whether* does not occur with psych-causative predicates (*surprise*, *annoy*),
emotive predicates (*regret*, *love*), most desiderative predicates (*want*, *wish*),
or most directive predicates (*order*, *demand*).

### Who-questions

The `comp_wh` column records the finite constituent question, tested with *who*:

> She was surprised at [who had left].  
> \*She was surprised at [whether he had left].

> She knew [who had left].  
> She knew [whether he had left].

Predicates like *be surprised* are the reason for the second column. They reject
*whether* but accept *who* and *what*, so a test with *whether* alone would class them
with *believe*, which rejects both.

**Tests.** *She [VERB]-ed [who had left].* In every class the sentence is the one used
for *whether* with only the question changed, so the two ratings can be compared
directly.

The *who*-clause has to be read as a question. *She liked who he had brought* is fine if it
means that she liked the person he had brought; that is a free relative, not a question,
and it does not count. A question can be paraphrased with an answer: *She was surprised
at who had left* means that, for the people who had left, it surprised her that it was them.

**What it shows.** Uegaki & Sudo (2019) argue that emotive predicates which take their
complement as fact should accept constituent questions, whereas *hope* and *fear* should
reject all questions; §37 sets out the claim. They leave the ban on *whether* under *be
surprised* to other accounts, such as Romero (2015).

### Infinitival questions

The `comp_wh_inf` column records the question whose verb is an infinitive:

> She knew [who had left].  
> She knew [who to invite].

> She was surprised at [who had left].  
> \*She was surprised at [who to invite].

An infinitival question always has a modal meaning, although it contains no modal verb
(Bhatt 1999). *She knew who to invite* means that she knew who she should, or could,
invite. A finite question need not have such a meaning, so a predicate that accepts one
kind may reject the other.

**Tests.** *She [VERB]-ed [who to invite]*, with an object for predicates that take one
(*She told him [who to invite]*). DACE tests only *who to* and not *whether to*, on the
assumption that a predicate which accepts one accepts the other.

**What it shows.** Whether a predicate can take a question about what to do. It separates
*decide* and *know* from *be surprised*, and it can be set beside the infinitival
complement (§2): *want* takes *to leave* but not *who to invite*.

### Which clauses a predicate takes

The Explorer sums up §§1 and 3 in a label for each predicate:

| Label | that-clause | *whether*, *who* or *who to* | Also called |
|---|---|---|---|
| that-clause only | yes | none of them | anti-rogative |
| that-clause and question | yes | at least one | responsive |
| question only | no | at least one | rogative |
| neither | no | none of them | |

The label is worked out from the ratings and is not a column in `predicates.csv`. A
median of 5 or more of 7 counts as yes: the judges' median where people have rated the
card, and otherwise the median of the language models. For a psych-causative verb the
that-clause is the one after the participle (*She was surprised [that he had left]*). No
label is shown while a question that could change it is still unrated.

Because it follows the ratings, the label can disagree with the *whether* column, which
still holds the older coding for many predicates.

**Tested on:** the complement position. After an emotive adjective or the participle of
a psych-causative verb a question needs a preposition (\**She was surprised who had left*;
*She was surprised at [who had left]*), so for adjectives and psych-causative predicates
all three questions are tested with the predicate's own preposition (*glad about*,
*aware of*; *by* for a participle that has none of its own). *Certain*, *sure*, *uncertain*
and *unsure* are tested without one (*She was unsure [who had left]*), and the stimulus
adjectives need none (*It was surprising [who had left]*).

**How the three are coded.** The *who* and infinitival columns are new and have no values
yet: they stay blank, and are not shown in the Explorer, until they have been judged.

**Literature.** Bhatt (1999, *Covert Modality in Non-finite Contexts*, PhD dissertation,
University of Pennsylvania) on infinitival questions; Romero (2015, *SALT* 25) on *surprise*, *disappoint* and *annoy*; Cremers &
Chemla (2017, *Natural Language Semantics* 25) for experiments on questions under emotive
factives; Uegaki & Sudo (2019, *Natural Language Semantics* 27) on *hope* and *fear*. On
polarity: Mayr (2017, "Predicting polar question embedding", *Sinn und Bedeutung* 21, 863–880;
2019, "Triviality and interrogative embedding: Context sensitivity, factivity,
and neg-raising", *Natural Language Semantics* 27:3, 227–278); van Gessel, Cremers & Roelofsen
(2018, "Polarity sensitivity of question embedding: Experimental evidence", *SALT* 28, 217–232).

**Participating classes (§3 as a whole):** comprehend (§1.1, responsive), discover
(§1.2, responsive), perception (§8.1), communicative responsive subsets of report-to
(§4.2) and assertive report (§4.1). Regret (§2.1), amuse (§3.1) and surprising (§3.2)
predicates may accept *who* but not *whether*.

---

## 4. The Gerund Complement Alternation

Several classes of clause-embedding predicates allow alternation between a finite
that-clause and a gerund (V-*ing*) complement:

> (10) a.  She regretted [that she had lied].  *(finite)*  
>      b.  She regretted [lying].  *(gerund)*
>
> (11) a.  He admitted [that he had taken the money].  *(finite)*  
>      b.  He admitted [taking the money].  *(gerund)*
>
> (12) a.  She suggested [that they should leave].  *(finite)*  
>      b.  She suggested [leaving].  *(gerund)*

The gerund does not itself say whether what it describes took place. That depends on the
predicate: *She regretted lying* implies that she lied, and *She suggested leaving* leaves
it open whether anybody left. The finite complement allows embedded tense and
polarity marking, which the gerund does not freely permit:

> (13) a.  She regretted [that she had **not** lied].  *(negation in finite)*  
>      b.  She regretted [**not** lying].  *(gerund with negation, marked but possible)*  
>      c.  She regretted [not **having** lied].  *(perfect gerund)*

The gerund alternation is characteristic of factive-emotive predicates (*regret*,
*resent*, *hate*, *enjoy*, *love*, *lament*), concessive communicative predicates
(*admit*, *acknowledge*, *confess*), and non-directive communicative predicates
(*suggest*, *recommend*, *propose*). It is absent with doxastic predicates
(*believe*, *think*), directive predicates (*order*, *demand*), and
raising-evidential predicates (*seem*, *appear*).

**Participating classes:** factive emotive (§2.1), concessive (§4.1.1), assertive
report (§4.1, partial).

**Tested on:** the position of the clause. For most predicates that is the
complement. For psych-causative predicates (§3.1) the stimulus is the subject, so
the gerund is tested there (*[Leaving early] depressed her*) and counts.
Adjectives are tested with their own preposition (*She was glad about [having
left]*), since no adjective takes a bare gerund or noun phrase.

**Tests.** *She [VERB]-ed [having left].* The perfect places the event in the past, which
does not suit a predicate that looks ahead. *Consider*, *contemplate*, *debate*, *envisage*,
*envision* and *suggest*, the desideratives, the directives and the verbs of prediction and
commitment are tested with *[leaving]*.

---

## 5. The Small Clause Complement

A restricted set of predicates allows a small clause — a predicative phrase
without an overt finite verb — as their complement:

> (14) a.  She considered [him a fool].  *(NP small clause)*  
>      b.  She found [the proposal unacceptable].  *(AP small clause)*  
>      c.  She wanted [him out of the house].  *(PP small clause)*

The small clause complement is most productive with cognitive predicates of
evaluation (*consider*, *find*, *deem*, *judge*), where it alternates with a
finite that-clause containing a copula:

> (15) a.  She considered [that he was a fool].  
>      b.  She considered [him a fool].

The small clause complement is also found with perception predicates in their
eventive reading (*see*, *hear*, *watch*, *feel*):

> (16) a.  She saw [him cross the road] / [him crossing the road].  
>      b.  She heard [the door slam].

The small clause complement is absent from communicative predicates (other than
the show/demonstrate subtype), psych-causative predicates, emotive predicates,
desiderative predicates, and raising-evidential predicates.

**Participating classes:** conjecture subset (§1.3: *consider*, *deem*, *judge*),
perception (§8.1), confess subset (§4.1.1: *show*, *demonstrate*).

---

## 6. The NP Complement Alternation

Several classes of clause-embedding predicates allow alternation between a finite
that-clause and a propositional NP complement:

> (17) a.  She claimed [that he had lied].  *(finite)*  
>      b.  She denied [the accusation].  *(propositional NP)*
>
> (18) a.  He admitted [that he had been there].  *(finite)*  
>      b.  He admitted [the error].  *(nominal)*
>
> (19) a.  She promised [that she would return].  *(finite)*  
>      b.  She promised [her return].  *(nominal)*

The propositional NP alternant is not fully synonymous with the finite clause:
the NP nominalization tends to be less specific and does not carry embedded tense
or polarity marking. Both constructions, however, encode a propositional attitude
of the matrix subject toward an embedded content. The alternation is available with
communicative predicates (*claim*, *deny*, *report*, *announce*, *admit*,
*promise*) and cognitive predicates (*know*, *believe*, *doubt*, *suspect*,
*expect*, *remember*).

It is absent from raising-evidential predicates, which require a full clausal
complement.

**Participating classes:** assertive report (§4.1, partial), tell verbs (§4.2,
partial), concessive (§4.1.1, partial), comprehend (§1.1, partial), conjecture
(§1.3, partial).

**Tests.** *She [VERB]-ed [the news]*, or *[the decision]* for the verbs of saying. The
column records whether the predicate takes a noun phrase at all, so the noun has to be
something that the predicate can apply to. *She proved the decision* is odd because a decision
is not the kind of thing one proves, and *She proved the point* is fine. Where the usual noun
does not suit, the predicate is tested with another:

| Noun | Examples |
|---|---|
| the truth | *realize*, *suspect*, *ascertain*, *be convinced of* |
| the error | *admit*, *detect*, *identify*, *be evident* |
| the point | *prove*, *concede*, *assert*, *be insistent on* |
| the outcome | *imagine*, *intend*, *be confident of*, *be likely* |
| the story, the news | *corroborate*, *relate*; *impart*, *volunteer* |
| the loss, the decision | *grieve*, *mind*; *respect*, *admire* |

A predicate that takes no noun phrase whatever the noun (*say*, *think*) keeps the usual one.

**Tested on:** the position of the clause, as for the gerund (§4): the subject for
psych-causative predicates (*[The news] depressed her*), and after the
adjective's own preposition for adjectives (*She was glad about [the news]*).

---

## 7. The Quotative (Direct Speech) Alternation

A large subclass of communicative predicates allows alternation between the
indirect speech construction with a finite that-clause and a quotative
construction with a directly quoted string:

> (33) a.  She said [that he was late].  *(indirect speech)*  
>      b.  She said ['He is late.'].  *(direct speech / quotative)*
>
> (34) a.  He whispered [that she should leave].  *(indirect)*  
>      b.  He whispered ['You should leave.'].  *(direct)*
>
> (35) a.  She admitted [that she had been wrong].  *(indirect)*  
>      b.  She admitted ['I was wrong.'].  *(direct)*

The quotative construction is at home with predicates that can denote an act
of speaking or vocalization. A quotation can also give a thought in the words in which
it was thought, and some cognitive predicates allow this (*"He's late," she thought*;
also *conclude*, *decide* and *realize*). The construction is absent from other cognitive
predicates (*believe*, *know*), emotive predicates (*regret*, *fear*, *love*),
psych-causative predicates (*surprise*, *amuse*), desiderative predicates
(*want*, *wish*), and raising-evidential predicates (*seem*, *appear*).

Among communicative predicates, manner-of-speaking verbs (*whisper*, *mutter*,
*shout*, *growl*, *bark*) take the quotative alternation freely, as do assertion
verbs (*claim*, *assert*, *declare*, *state*) and response verbs (*reply*,
*retort*, *answer*). Stative cognitive predicates such as *understand* do not take it.

**Participating classes:** assertive report (§4.1), tell verbs (§4.2), concessive
(§4.1.1, partial).

**Test frame.** The Judge uses quotative inversion — *"He was late," she
[VERB]-ed* — rather than a colon frame (*She [VERB]-ed: "He was late."*): with a
colon, a quote after a non-speech predicate (*She was pleased: "He was late."*)
is read as an explanation of the state rather than as its complement, and the
pilot judges marked such sentences marginal rather than out.

### Slifting

A clause can also come first without being a quotation:

> He had left, she thought.  
> He had left, she said.  
> \*He had left, she regretted.  
> \*He had left, she denied.

The construction is called *slifting* (Ross 1973). The clause has no complementiser, and
the predicate follows it as a comment. The `slifting` column records it.

**Tests.** *He had left, she [VERB]-ed.* The part before the comma has to be what the
predicate is about. If the sentence is only fine as two statements side by side (*He had
left; she was upset*), or as a report of someone's words, it does not count.

**What it shows.** In slifting the clause carries the main point of the sentence, and the
predicate says on what authority it is put forward. Hooper (1975) used this to separate
assertive predicates (*think*, *say*, *suppose*) from the rest. It is not the same test as
quotation: *think* and *seem* take slifting (*He was ill, it seemed*), although *seem*
reports nobody's words. Nor is it a test for factivity. Emotive factives fail it
(*regret*), but predicates of discovery and disclosure, whose clause is also true, can
pass it (*He had left, she noticed*; *He had left, she revealed*).

A low rating does not show that the clause can never be the main point, because slifting
has conditions of its own. Koev (2019) argues that the parenthetical has to be upward
entailing, which excludes *deny* and *doubt* but not *don't doubt*; he leaves open why
*regret* is out. Simons (2007) observes that *email* can report a clause which is the main
point (*She emailed me that he had left*) and still does not slift (\**He had left, she
emailed*). The main point therefore has a test to itself, which follows.

**Literature.** Ross (1973, "Slifting", in Gross, Halle & Schützenberger, eds., *The Formal
Analysis of Natural Languages*, Mouton); Hooper (1975, "On Assertive Predicates", in
*Syntax and Semantics* 4); Simons (2007, "Observations on embedding verbs, evidentiality,
and presupposition", *Lingua* 117:6, 1034–1056); Koev (2019, "Parentheticality, assertion
strength, and polarity", *Linguistics and Philosophy* 44:1, 113–140, in print 2021).

### Can the clause be the main point?

A sentence with an embedded clause can be used to put forward the clause:

> Why wasn't he at dinner? — She heard that he had left.

The reply answers the question with *he had left*, and *she heard* gives the source. The
`main_point` column records how well each predicate allows this.

**Tests.** A question and a reply, in which the reply is the predicate with its plain
*that*-clause and the clause is what the question asks for. The rating says how well the
reply answers the question, from 1 (it does not) to 7 (directly). The question changes
with the clause that a class takes: *Was he coming to dinner? — She hoped that he would
come*; *Why was the room empty? — She told him that the meeting was cancelled*. The card is
asked only if the plain clause was rated 3 or more. It is not asked of the directive verbs,
whose clause says what should happen, or of the implicatives, whose clause is an infinitive.

**What it shows.** The test is Simons's (2007): the main point of a reply is the proposition
that answers the question. The same sentence can have a different main point after another
question (*What was bothering her? — She thought that he had left*), so being at issue
belongs to a use of a sentence. What the column records about the predicate is that it
permits such a use. Simons finds that factives permit it as well as non-factives
(*discover*, *learn*, *find out*, *realize*), that *know* is a poor reply unless something
is added (*I know from Henry that …*), and that *hope*, *wish* and *dream* are doubtful.
She concludes that whether the clause is presupposed depends on how the sentence is used.

Djärv, Heycock & Rohde (2018) asked 47 speakers how directly such replies answered a
question. Replies with emotive factives (*be happy*, *be relieved*) were not rated
differently from the bare clause, and were rated higher than replies hedged with *it seemed
to me*. Emotive factives may therefore do well here although they do not slift. In their
second experiment, on Swedish, the choice of predicate affected how acceptable verb-second
order was in the embedded clause, and whether the clause was the main point did not.

**How to read it.** Beside slifting, the column gives these patterns. The examples are what
the literature leads one to expect, not ratings.

| Main point | Slifting | Pattern |
|---|---|---|
| high | high | the clause can be put forward either way: *say*, *think* |
| high | low | slifting is excluded for a reason of its own: *email*, perhaps *regret* |
| low | low | the clause is not put forward: *deny* |

Some replies inform because of the main clause: *She ensured that he had left* explains his
absence by what she did. A high rating there says nothing about the clause.

**Literature.** Simons (2007); Djärv, Heycock & Rohde (2018, "Assertion and factivity:
Towards explaining restrictions on embedded V2 in Scandinavian", in Bailey & Sheehan, eds.,
*Order and Structure in Syntax I*, Language Science Press, 3–28). On the discourse moves
that embedded main-clause syntax can make, see Djärv (2022, "On the interpretation and
distribution of embedded main clause syntax: new perspectives on complex discourse moves",
*Glossa* 7:1).

---

## 8. The Mandative Subjunctive Complement

A subclass of communicative and directive predicates selects a complement clause
containing a bare infinitival verbal form in the mandative subjunctive:

> (36) a.  She insisted [that he leave].  *(mandative subjunctive)*  
>      b.  She insisted [that he was leaving].  *(indicative — different reading)*
>
> (37) a.  They demanded [that the report be released immediately].  *(mandative)*  
>      b.  They demanded [that the report was released immediately].  *(indicative — factual)*

The mandative subjunctive complement encodes a directive content: the subject
of the embedded clause is directed to bring about the embedded eventuality. This
contrasts with the indicative, which encodes a factual or epistemic claim. The
mandative subjunctive is therefore a diagnostic for directive and
directive-communicative predicates:

> (38) a.  She ordered [that he leave at once].  *(mandative: directive)*  
>      b.  She reported [that he left at once].  *(indicative only: factual)*

The mandative subjunctive may be replaced by *should* in informal registers:

> (39)  She insisted that he leave / that he should leave.

Purely factual reporting predicates (*say*, *claim*, *believe*, *know*) do not
take the mandative subjunctive, nor do emotive or psych-causative predicates.

**Participating classes:** directive (§6.1), partial in assertive report
(§4.1) and report-to (§4.2) (*insist*, *stipulate*, *decree*, *mandate*,
*recommend*, *propose*).

---

## 9. The For-To Infinitival Complement

A subset of clause-embedding predicates permits an infinitival complement in
which an overt NP subject appears inside the complement and is introduced by
the complementiser *for*:

> (67)  a.  She arranged **for him to attend**.  
>       b.  She hoped **for the proposal to be accepted**.  
>       c.  She waited **for the package to arrive**.  
>       d.  She would prefer **for him to handle it**.

This construction is structurally distinct from ECM (§2), in which no *for*
complementiser is present and the embedded subject bears matrix case (*She
believed **him** to be innocent*), and from object-control infinitives, in which
the overt NP is the theta-role-bearing object of the matrix predicate (*She
persuaded **him** to leave*). In the for-to construction, the embedded subject
receives no theta-role from the matrix predicate:

> (68)  a.  She believed [him to be innocent].  *(ECM: no for; him bears matrix case)*  
>       b.  She persuaded [him to leave].  *(object-control: him is matrix object)*  
>       c.  She arranged [for him to attend].  *(for-to: him inside for-CP)*  
>       d.  She hoped [for it to rain].  *(for-to: expletive it possible — rules out control)*

The for-to construction is licensed by desiderative predicates (*hope*, *wish*,
*long*, *prefer*), arrangement predicates (*arrange*, *plan*), and some causatives.
It is excluded with purely doxastic predicates:

> (69)  a.  \*She believed for him to be innocent.  
>       b.  \*She knew for the result to be final.

**Tests.** (a) Insert *for* before the embedded subject; (b) replace the
embedded subject with the expletive *it* or *there* to verify the embedded
subject is not a matrix theta-role-bearer.

**What it shows.** For-to licensing indicates that the predicate selects a
complement expressing a non-actual (desiderative, prospective, or
arrangement) event, where the embedded subject has no theta-role assignment
from the matrix predicate and no matrix case transfer.

**Literature.** Koster & May (1982) discuss the structural properties of the
for-complementiser. Pesetsky (1991) distinguishes for-to from ECM in terms
of case. Wurmbrand & Lohninger (2023, *An Implicational Universal in
Complementation*) situate the for-to type within a typology of complement
clause sizes.

---

## 10. The Bare Infinitive vs. Participial (Progressive) Complement

Perception predicates allow alternation between a bare infinitive complement
and a progressive (participial) complement, with a systematic aspectual
difference:

> (70)  a.  She saw [him **cross** the road].  *(bare infinitive: complete event)*  
>       b.  She saw [him **crossing** the road].  *(progressive: event in progress)*
>
> (71)  a.  She heard [the door **slam**].  *(complete, punctual event)*  
>       b.  She heard [someone **slamming** the door].  *(ongoing action)*
>
> (72)  a.  She felt [the ground **shake**].  *(complete tremor)*  
>       b.  She felt [the ground **shaking**].  *(ongoing shaking)*

The bare infinitive form reports that the perceiver witnessed the event in its
entirety from initiation to completion. The progressive form reports that the
perceiver observed the event in progress, without necessarily witnessing its
completion or onset. For durative events the distinction is semantically
robust; for punctual events it may collapse.

The alternation is restricted to direct perception predicates (*see*, *hear*,
*watch*, *feel*, *notice*). It is unavailable with cognitive evaluative
predicates that take small clauses:

> (73)  a.  She considered [him a fool].  *(NP small clause)*  
>       b.  \*She considered [him being a fool].  *(ungrammatical in this sense)*

**Tests.** (a) Can the predicate take both a bare infinitive and a progressive
complement with a durative verb? (b) Is there an aspectual contrast (complete
vs. ongoing)? (c) Does the progressive form allow cancellation of event
completion (*I saw him leaving but he turned back* ✓ vs *\*I saw him leave but
he turned back*)?

**What it shows.** The alternation is diagnostic for the direct perception class,
separating it from cognitive evaluative predicates (NP/AP small clauses) and
from purely indirect perception predicates (finite complements only).

**Literature.** Higginbotham (1983, "The logic of perceptual reports: An extensional
alternative to situation semantics", *Journal of Philosophy* 80) provides an early
formal analysis. Huddleston & Pullum (2002, *Cambridge Grammar of the English Language*,
Ch. 14) provide a thorough descriptive account of perception verb complementation.

---

## 11. The Embedded Wh-Exclamative Complement

A subclass of clause-embedding predicates admits a wh-exclamative complement —
a complement introduced by a wh-word and expressing an extreme or notable
degree — while the majority of predicates reject such complements.

> (74)  a.  I know [what a linguist she is]! ✓  
>       b.  I realize [how talented he is]! ✓  
>       c.  I noticed [what a mess the room was in]. ✓  
>       d.  \*I believe [what a linguist she is].  
>       e.  \*I think [how talented he is].  
>       f.  She said [what a mess the room was in]. ✓  
>       g.  It surprised me [what a brilliant result she achieved]. ✓

The wh-exclamative complement is distinct from the wh-interrogative complement
(§3). Interrogative complements include polar (*whether*) and constituent
(*who*, *what*) questions and are admitted by both factive and some non-factive
predicates. Exclamative complements involve a degree-evaluative reading (*what
a great X*; *how Adj*). They are found mainly with predicates that take the degree as
settled, factive ones above all:

> (75)  a.  She knows [what he bought].  *(wh-interrogative: responsive)*  
>       b.  She knows [what a brilliant thing he bought]! *(wh-exclamative: factive)*  
>       c.  She wonders [what he bought].  *(wh-interrogative: wonder is non-factive)*  
>       d.  \*She wonders [what a brilliant thing he bought].  *(exclamative: unavailable)*

**Tests.** *She [VERB]-ed [what a linguist he is]*, read as expressing a high degree. *What
a* plus a noun cannot introduce a question or a free relative, so the clause has no other
reading. After an emotive adjective or the participle of a psych-causative verb the
exclamative needs a preposition, as a question does (§3): \**She was amazed what a linguist
he is*, *She was amazed at [what a linguist he is]*. Until January 2027 these predicates were
tested without one.

**What it shows.** Exclamative embedding is evidence that a predicate takes the content of its
clause as settled. It is not a test for factivity, in either direction. *Say* and *tell*,
which are not factive, allow it when the speaker of the whole sentence agrees: *She said what a
mess the room was in* suggests that it was in a mess. Nor does it separate factives
from semi-factives, since *realize* and *notice* take exclamatives as readily as *know*.

**Participating classes.** Comprehend verbs (*know*, *understand*, *appreciate*),
discover verbs (*realize*, *notice*), psych-causative and emotive predicates (*be amazed
at*), and some communicative verbs (*say*, *tell*). Not available with doxastic (*believe*,
*think*) or raising predicates.

**Literature.** Zanuttini & Portner (2003, *Language* 79:1) is the foundational
formal analysis of exclamative clauses; they argue that exclamatives contain an
abstract factive morpheme, and explain the preference for factive predicates by it.
Lahiri (2002, *Questions and Answers in Embedded Contexts*, Oxford University Press) treats
the semantics of embedded questions. On German, see d'Avis (2002, "On the interpretation of
*wh*-clauses in exclamative environments", *Theoretical Linguistics* 28:1, 5–31).

---

## 12. The Possessive vs. Accusative Gerund (Poss-ing / Acc-ing)

Section §4 treats the gerund complement as a single type. A further alternation
exists within gerund complements between the possessive gerund (*poss-ing*,
in which the gerund subject bears genitive/possessive case) and the accusative
gerund (*acc-ing*, in which the gerund subject bears accusative case):

> (76)  a.  She resented [**his** leaving]. *(poss-ing: genitive subject)*  
>       b.  She resented [**him** leaving]. *(acc-ing: accusative subject)*
>
> (77)  a.  She remembered [**his** calling late at night].  
>       b.  She remembered [**him** calling late at night].
>
> (78)  a.  She disapproved of [**his** taking so long].  
>       b.  She disapproved of [**him** taking so long].

The poss-ing construction treats the gerund phrase as more nominal: the *-ing*
form heads a noun phrase modified by a possessive, and the predicate expresses
an attitude toward the fact or state of affairs described. The acc-ing
construction treats the gerund phrase as more clausal: the *-ing* form heads
a participial clause with an accusative subject, and the predicate expresses
an attitude toward the event itself.

The two constructions are not interchangeable for all predicates. Predicates
of evaluation and disapproval favour poss-ing; predicates of perception and
memory allow both but with aspectual differences (see §10). With non-human
or non-referential subjects, acc-ing is typically required:

> (79)  a.  She resented [**the train** arriving late]. *(acc-ing: natural)*  
>       b.  ??She resented [**the train's** arriving late]. *(poss-ing with inanimate: marked)*

**Tests.** (a) Does the predicate accept both genitive and accusative case on
the gerund subject? (b) Is there a meaning difference between the two forms?
(c) Does replacement by an expletive subject reveal which form is genuinely
clausal?

**What it shows.** The alternation tracks the degree to which the predicate
nominalises its complement. Predicates that fully nominalise the complement
(treating it as an abstract propositional object) favour poss-ing; predicates
that retain the clausal structure (treating it as an event or process) favour
acc-ing. The distribution correlates with the verb's position on the
nominal–verbal spectrum of its complement selection.

**Literature.** Pullum & Huddleston (2002, *Cambridge Grammar of the English
Language*, Ch. 13) provide a detailed descriptive account. Reuland (1983,
*Governing -ing*, *Linguistic Inquiry* 14:1) analyses the structural differences
in terms of phrase-level category membership. Abney (1987, *The English Noun
Phrase in its Sentential Aspect*, MIT dissertation) situates the contrast within
DP-structure theory.

**Tested on:** the position of the clause, as for the gerund (§4): the subject for
psych-causative predicates (*[His leaving] depressed her*), and after the
adjective's own preposition for adjectives (*She was proud of [his leaving]*).

---

# Part B — Matrix structural alternations

*Levin-style structural rearrangements at the matrix clause level that clause-embedding predicates participate in. These change the surface form without altering the basic predicate-complement relationship. Weak island effects are semantically conditioned but represent overt syntactic behaviour and are grouped here.*

---

## 13. The Extraposition Alternation

Many clause-embedding predicates allow alternation between a construction in
which the embedded clause appears in canonical subject or object position and a
construction in which the clause is rightward-extraposed and replaced by a
dummy *it*:

> (20) a.  [That she left] surprised him.  *(canonical subject)*  
>      b.  It surprised him [that she left].  *(extraposed subject)*
>
> (21) a.  He found [that she had been lying] troubling.  
>      b.  He found it troubling [that she had been lying].  *(with *it* placeholder)*

For psych-causative predicates (*surprise*, *annoy*, *amuse*, *shock*), the
extraposed construction is the neutral active-voice frame; the pre-verbal clausal
subject is syntactically possible but stylistically marked:

> (22) a.  It annoyed her [that he was late].  *(neutral)*  
>      b.  ?[That he was late] annoyed her.  *(marked)*

For raising-evidential predicates (*seem*, *appear*, *turn_out*), the expletive
*it* subject is obligatory in the finite construction; these predicates do not
allow a referential clausal subject:

> (23) a.  It seems [that she has resigned].  *(grammatical)*  
>      b.  \*She seems [that she has resigned].  *(ungrammatical)*

For most non-psych, non-raising predicates, extraposition is optional and
stylistically determined:

> (24) a.  She regretted [that she had left].  *(fine)*  
>      b.  ??It regretted her [that she had left].  *(generally ungrammatical with experiencer subject)*

Obligatory extraposition serves as a diagnostic for raising-evidential predicates.

**Which form is chosen.** With a psych-causative verb or a stimulus adjective both forms are
grammatical, and the context chooses between them. Miller (2001) found in a large corpus that
the clause stays in subject position only if its content is already known to the hearer or can
be inferred, and that new content is extraposed. This is why (22b) sounds marked when it is
given without a context. The difference between the two ratings in DACE therefore reflects
information structure, and the extraposed form is the better guide to whether the predicate
takes a clause.

**Participating classes:** psych causative (§3.1, preferred in the active),
raising evidential (§7.1, obligatory); marginally available elsewhere.

**Tested on:** the psych-causative, stimulus-adjective and raising frames, the
adjectives (*It was clear that…*), and a few verbs with an experiencer object
(*worry*, *reassure*). Nine verbs coded for extraposition from object position
are tested on that (*She admired it [that he had left]*; with *stand* and *bear*,
*She couldn’t stand it [that he had left]*). Elsewhere the cell is not applicable.

**Literature.** Miller (2001, "Discourse constraints on (non)extraposition from subject in
English", *Linguistics* 39:4, 683–701).

---

## 14. The Raising Alternation

The raising-evidential predicates allow alternation between an impersonal
*it*-subject construction with a finite complement and a raising construction
in which the subject of the embedded complement is raised to matrix subject
position:

> (25) a.  It seems [that he is ill].  *(expletive subject)*  
>      b.  He seems [to be ill].  *(raised subject)*
>
> (26) a.  It turned out [that she was wrong].  *(expletive subject)*  
>      b.  She turned out [to be wrong].  *(raised subject)*

In the raising construction, the surface matrix subject bears no theta role with
respect to the matrix predicate; the theta role is discharged by the embedded
predicate. This is evidenced by the availability of expletive and idiom-chunk
subjects, which lack independent reference:

> (27) a.  It seems that there is a problem.  →  There seems to be a problem.  
>      b.  It seems that the cat is out of the bag.  →  The cat seems to be out of the bag.

Predicates with an agent or experiencer subject of their own do not raise in the
active:

> (28) a.  She knew that he was ill.  
>      b.  \*He knew to be ill.  *(ungrammatical as raising)*
>
> (29) a.  She regretted that he was late.  
>      b.  \*He regretted to be late.  *(ungrammatical as raising)*

Many of them raise in the passive, where no such subject is left (Postal 1974,
*On Raising*, MIT Press):

> (29′) a.  It is said [that he is ill].  →  He is said [to be ill].  
>       b.  There was believed to be a problem.  
>       c.  \*There was regretted to be a problem.

The column covers both since December 2026. Passive raising is the passive of
the ECM frame (§2: *They believed him to be ill*), and it reaches further: *say*,
*allege* and *think* raise in the passive though they are poor in the active ECM
frame (\**They said him to be ill*).

**Participating classes:** raising evidential (§7.1) in the active, with *prove*
and *continue*; *be_certain*, *be_sure* and *be_likely* (*She is certain to win*);
in the passive, the conjecture verbs (§1.3) and many say verbs (§4.1).

**Tested on:** *There [VERB]-ed to be a problem* for the raising and implicative
tables and four verbs that raise in the active (*prove, continue, fail, figure*);
*There was [VERB]-ed to be a problem* for every other verb; *There was [ADJ] to be a
problem* for adjectives. Not applicable to the psych-causative and tell tables.

---

## 15. The Recipient (Ditransitive) Alternation

Many communicative predicates allow an optional or obligatory recipient NP
argument between the verb and the embedded complement:

> (30) a.  The sign warned [that the bridge was unsafe].  *(no recipient)*  
>      b.  The sign warned drivers [that the bridge was unsafe].  *(with recipient)*
>
> (31) a.  She told [that the project was cancelled].  *(marginal without recipient)*  
>      b.  She told him [that the project was cancelled].  *(with recipient)*

For some predicates the recipient argument is obligatory:

> (32) a.  \*She informed that the meeting was postponed.  *(recipient required)*  
>      b.  She informed us that the meeting was postponed.

The recipient here is a bare noun phrase. Many verbs of communication name the addressee with
*to* (*She explained to him that the meeting was cancelled*; also *mention*, *admit*,
*suggest*), and do not take a bare one (\**She explained him that the meeting was cancelled*).
The column records the bare recipient only, so a 0 does not mean that the predicate has no
addressee.

The recipient argument is typically animate and denotes the addressee of the
communicated information. The ditransitive frame creates an oriented
communication: the matrix subject communicates the propositional content to the
recipient.

The recipient alternation is absent from purely predicational constructions
(*seem*, *appear*), emotive predicates (*regret*, *fear*), psych-causative
predicates (*surprise*, *amuse*) in their basic active transitive frame, and
doxastic predicates (*believe*, *think*).

**Participating classes:** report-to (§4.2, defining alternation), partial
in assertive report (§4.1), concessive (§4.1.1), and directive (§6.1).

The alternation is not applicable to copular predicates (*be glad*, *be aware*;
§27): an adjective takes no recipient object, so their `ditransitive` cells are
fixed at 0 and are not judged.

---

## 16. The Personal Passive

Several classes of clause-embedding predicates allow a passive construction in
which a person becomes the subject and the clausal complement is retained after the
passivized verb. The column is still called `factive_passive`, the name that this
section had until January 2027. The construction has nothing to do with factivity. *He was told that the
meeting was cancelled* does not presuppose that it was.

> (40) a.  It surprised me [that she had left].  *(active, psych-causative)*  
>      b.  I was surprised [that she had left].  *(personal passive)*
>
> (41) a.  She told him [that the meeting was cancelled].  *(active, ditransitive)*  
>      b.  He was told [that the meeting was cancelled].  *(passive, recipient promoted)*
>
> (42) a.  She informed us [that the bridge was unsafe].  *(active)*  
>      b.  We were informed [that the bridge was unsafe].  *(passive)*

For psych-causative predicates (40), the passive promotes the experiencer object
to subject. For ditransitive communicative predicates (41–42), the passive
promotes the recipient object to subject. In both cases the complement clause is
retained in postverbal position.

The personal passive is not available to cognitive predicates (*know*, *believe*,
*comprehend*), which have no object that denotes a person. Their passive is the impersonal
one described below:

> (43) a.  She knew that he was guilty.  
>      b.  \*He was known that he was guilty.  *(ungrammatical as experiencer passive)*

Nor is it available to emotive predicates with a subject experiencer (*regret*,
*fear*, *love*):

> (44) a.  She regretted that she had lied.  
>      b.  \*She was regretted that she had lied.

**Participating classes:** psych causative (§3.1), report-to (§4.2, partial:
verbs with overt recipient *tell*, *inform*, *warn*, *advise*, *remind*, *assure*).

**Test frame.** *She was [VERB]-ed [that he had left]* for most classes (*He was
[VERB]-ed [that the meeting was cancelled]* for tell verbs): the object promoted
to subject with the clause retained, as in (40b)–(42b). The impersonal passive
(*It is known that he left*) is a different construction and has a column of its
own, described below.

The personal passive is not applicable to copular predicates (§27). An adjective
does not passivize, and the participial ones — *be surprised*, *be amazed*,
*be appalled* — already *are* the personal passive of the corresponding verb,
which is coded on that verb's row (*surprise*, *amaze*, *appal*). Their
`factive_passive` cells are therefore fixed at 0 and are not judged.

### The impersonal passive

A verb whose only object is the clause has nobody to promote. Its passive has empty *it*
as subject, and the clause stays where it is:

> It was known [that he had left].  
> It was believed [that he had left].  
> \*It was cared [that he had left].

The `impersonal_passive` column records it.

**Tests.** *It was [VERB]-ed [that he had left]*, with the clause that the class takes
elsewhere (*It was hoped [that he would come]*, *It was demanded [that he should leave]*).
*It* must be empty and not refer to something.

**What it shows.** Whether the clause behaves as the verb's object. It is also the control
for the passive raising test (§14): *There was said to be a problem* needs a verb that can
be passivised with a clause in the first place, so a verb that passes here and fails there
lacks raising itself.

The column does not apply to verbs whose passive promotes a person (psych-causative verbs
and the verbs with a recipient), to the raising and implicative predicates, or to
adjectives.

---

## 17. Negative Raising

Negative raising (NR) is the phenomenon by which negation placed in the matrix
clause of a clause-embedding predicate is interpreted as taking scope within the
embedded clause. A predicate licences NR if the surface parse *S neg V that p*
has a prominent reading equivalent to *S V that neg p*.

> (50)  a.  I don't think he'll come.  *(surface: neg in matrix)*  
>       b.  ≈ I think he won't come.  *(reading: neg in embedded)*
>
> (51)  a.  She doesn't believe it's raining.  
>       b.  ≈ She believes it isn't raining.
>
> (52)  a.  He doesn't want her to leave.  
>       b.  ≈ He wants her not to leave.

The NR reading is unavailable with factive predicates, emotive predicates, and
predicates whose complements are presupposed:

> (53)  a.  She doesn't know that he's here.  (≠ She knows that he isn't here)  
>       b.  She doesn't regret that she left.  (≠ She regrets that she didn't leave)  
>       c.  It doesn't surprise me that she called.  (≠ It surprises me that she didn't call)

**Test frame.** *She didn't [VERB] that he'd come ≈ She [VERB]-ed that he
wouldn't come*, with the complementiser kept: the pilot frame dropped it, so a
predicate that resists that-omission failed for the wrong reason. The Judge asks
a meaning question (can the first sentence mean the second?); if the first
sentence is not acceptable at all, the answer is *Can't tell*, not *No*.

**Tests.**

*(a) No opinion.* If the negated sentence is understood as in (50b), it cannot be followed by
a denial that there is any opinion: ??*I don't think he'll come; I have no view on it.* With a
predicate that is not neg-raising the continuation is fine: *I'm not certain he'll come; I
have no view on it.*

*(b) Strict polarity items.* An item such as *until Friday* (with *leave*) or *in weeks* needs
a negation in its own clause. It is also allowed when the negation stands on a neg-raising
predicate: *I don't think he'll leave until Friday*, but \**I don't claim he'll leave until
Friday*, in the sense that he will leave on Friday and no earlier.

**What it shows.** NR goes with non-factivity. On one widespread account a neg-raising
predicate comes with an *excluded middle* assumption (Bartsch 1973; Gajewski 2007): in the
normal case the subject either thinks that *p* or thinks that not *p*. To deny the first is
then to convey the second. Neg-raising predicates are also among those that reject
*whether*-questions (§3).

**How to read it.** DACE tests the third person and the past tense (*She didn't think that
he'd come*), and a few predicates are usually cited in the first person present. An & White
(2020) collected ratings with first- and third-person subjects in both tenses, and conclude
that the inference depends partly on the predicate and partly on the structure around it.

**Participating classes.** Doxastic and conjecture predicates (*think*, *believe*,
*suppose*, *expect*, *reckon*) and *want*; not available with
factives (*know*, *realize*, *regret*), psych-causatives (*surprise*, *annoy*),
or communicative predicates.

**Literature.** Horn (1978, "Remarks on neg-raising", in Cole, ed., *Syntax and Semantics* 9)
is the classic survey. Bartsch (1973) and Gajewski (2007, "Neg-raising and polarity",
*Linguistics and Philosophy* 30:3) give the account from excluded middle. Collins & Postal
(2014, *Classical NEG Raising*, MIT Press) argue for a syntactic movement analysis. Homer
(2015, "Neg-raising and positive polarity: The view from modals", *Semantics & Pragmatics* 8:4)
extends NR to modals. An & White (2020, "The lexical and grammatical sources of neg-raising
inferences", *Proceedings of the Society for Computation in Linguistics* 3).

---

## 18. Weak Island Sensitivity and Bridge Effects

Clause-embedding predicates divide into bridge verbs, which permit long-distance
wh-extraction from their complement clause, and non-bridge (weak island)
predicates, which resist such extraction. The `weak_island` column codes this:
1 = the predicate resists extraction (is a weak island); 0 = extraction is
permitted (acts as a bridge verb).

> (63)  a.  What did she say [that he bought ___]? ✓  *(say: bridge verb)*  
>       b.  What did she think [that he bought ___]? ✓  *(think: bridge verb)*  
>       c.  ?What did she know [that he bought ___]?  *(know: degraded, weak island)*  
>       d.  \*What did she regret [that he bought ___]?  *(regret: strong island)*

**Tests.**

*(a) Wh-extraction test.* Form a wh-question in which the wh-item originates
inside the embedded clause. Degradation indicates weak island status. The Judge
extracts an *adjunct* — *How did she [VERB] [that he fixed it ___]?*, with the
gap marked inside the bracket so that *how* is read as asking about the fixing
— since adjunct extraction is blocked more sharply by weak islands than argument
extraction (*What did she [VERB] that he bought ___?*), which the pilot judges
found gradient. Huang, Almeida & Sprouse (2025) tested the extraction of arguments, so the
ratings in DACE are not directly comparable with theirs.

*(b) Topicalisation test.* Topicalise an element from the embedded clause:
*Beans, she said / \*regretted that he likes.*

*(c) Relative clause test.* Form a relative clause: *the beans that she said /
\*regretted he liked.*

**What it shows.** Extraction goes with the discourse status of the complement.
The complement of a bridge verb can be asserted, and its internal constituents
are accessible to focus-sensitive operations. The complement of a weak-island
predicate is typically backgrounded, presupposed, or irrealis, and its internal
constituents are not accessible. This is a tendency and does not make extraction
a test for at-issue status, which depends on how a sentence is used and has a
test of its own (*Can the clause be the main point?*, §7). Factivity is a strong
predictor of weak island status, but the two properties dissociate: some
non-factive predicates are also islands (*wonder*, *doubt*).

**Literature.** Erteschik-Shir (1973, *On the Nature of Island Constraints*,
MIT dissertation) is the foundational observation. Ross (1984, "Inner islands", *BLS* 10) showed that
negation creates an island of a similar kind. Huang, Almeida & Sprouse (2025, "A nearly
exhaustive experimental investigation of bridge effects in English", *Language* 101:1, 72–108)
tested a large part of the English verbs that take a finite clause. They find that verbs do
differ in how well they allow extraction, and that the differences remain when frequency is
taken into account. Of the single explanations they compare, information structure does best.
None explains much by itself, and the best model adds a syntactic factor to it: whether the verb
also takes a non-finite complement.

---

# Part C — Complement-matrix interface phenomena

*Operations at the boundary between the embedded clause and the matrix involving substitution or polarity licensing that crosses the clause boundary, where the trigger originates in the matrix (negation scope, polarity operators).*

---

## 19. The Pro-Complement (So/Not) Alternation

A restricted subclass of clause-embedding predicates allows the proform *so*
or the negated proform *not* to substitute for the finite complement clause:

> (45) a.  She believed [that he would return].  →  She believed so.  
>      b.  She did not believe [that he would return].  →  She believed not. / She didn't think so.
>
> (46) a.  He supposed [that the train was late].  →  He supposed so.  
>      b.  I reckon [that she'll come].  →  I reckon so.

The proform *so* picks up a propositional antecedent from the preceding discourse.
The alternation is found above all with non-factive doxastic predicates (*believe*,
*think*, *suppose*, *assume*, *reckon*, *guess*, *suspect*, *expect*), which
express a degree of epistemic commitment without presupposing the truth of the
complement. It also occurs with *hope*, *fear* and *be afraid*, with *say* and *tell* (*She
told me so*), and with the raising predicates *seem* and *appear*:

> (47) a.  I think so / I believe so / I suppose so / I expect so / I guess so / I reckon so.  
>      b.  \*I know so / \*I realise so.  *(factive: complement presupposed)*  
>      c.  I hope so / I'm afraid so / It seems so / She said so.  
>      d.  \*I regret so.  *(emotive factive)*  
>      e.  \*It surprised me so.  *(psych causative: no pro-complement)*

What these predicates share is that none of them is factive. The proform stands for a
proposition that is open in the context, usually because it has just been asked about, and a
factive predicate would take its truth for granted.

**Participating classes:** conjecture / doxastic (§1.3); *hope*, *fear* and *be afraid* among
the emotives and desideratives; *say* and *tell*; *seem* and *appear*.

**Test frame.** *Had he left? — She [VERB]-ed so.* The lead-in question supplies
the proposition *so* stands for; without it (*She fretted so*, *She was hurt so*)
*so* is read as a degree or manner adverb and the construction is not tested.

---

## 20. NPI Licensing

Certain clause-embedding predicates license negative polarity items (NPIs) in
their complement clauses, while others do not. Classic English NPIs include
*any*, *ever*, *at all*, *yet*, *lift a finger*, and *budge an inch*.

> (61)  a.  She doubts [that anyone left]. ✓  *(doubt: NPI licenser)*  
>       b.  She denied [that anyone was there]. ✓  *(deny: NPI licenser)*  
>       c.  \*She believes [that anyone left].  *(believe: not a licenser)*  
>       d.  \*She said [that anyone had left].  *(say: not a licenser)*  
>       e.  \*She knows [that anyone left].  *(know: not a licenser)*  
>       f.  She was surprised [that anyone left]. ✓  *(emotive factive)*

Licensing follows from the downward-entailing (DE) semantics of the complement
position: a predicate creates a DE environment for its complement if replacing
the complement proposition with a stronger one preserves the truth of the matrix
clause.

Emotive factives such as *be surprised* and *be sorry* are not downward entailing in this
sense, since *She was sorry that he left* does not entail *She was sorry that he left early*:
he may not have left early. Von Fintel (1999) proposes that the inference be checked only where
the presuppositions of the conclusion hold. If he did leave early, and she was sorry that he
left at all, then she was sorry that he left early. On this weaker notion, *Strawson
entailment*, emotive factives do license NPIs.

**Weak and strong NPIs.** The weaker notion is enough for *any* and *ever*. Strong NPIs (*in
weeks*, additive *either*, punctual *until*) are more demanding, and Gajewski (2011) shows that
emotive factives do not license them: *She is sorry that she talked to anyone* is fine, and
\**She is sorry that she has talked to him in weeks* is not. He attributes the difference to
presuppositions, which strong NPIs are sensitive to and weak ones are not.

**Tests.** *She [VERB]-ed [that anyone left].* Since *anyone* is a weak NPI, the column does not
separate *doubt* from *be surprised*. The same can be tried with other items:

> (62)  a.  She doubts that he has **ever** been there. ✓  
>       b.  \*She thinks that he has **ever** been there.  
>       c.  She denies having done **anything** wrong. ✓  
>       d.  \*She claims to have done **anything** wrong.

**What it shows.** Two groups of predicates license *anyone*: those of denial and doubt, and
emotive factives. Most of the predicates that the language models accept in this test belong
to the second group. A high rating therefore does not show that a predicate is negative in
meaning.

**Participating classes.** Denial and doubt predicates (*doubt*, *deny*,
*dispute*); emotive factives and psych-causatives (*regret*, *be surprised*, *be sorry*).
Not available with cognitive factives (*know*, *realize*), doxastic (*think*, *believe*),
or positive communicative predicates (*say*, *claim*).

**Literature.** Von Fintel (1999, "NPI licensing, Strawson entailment, and context
dependency", *Journal of Semantics* 16:2, 97–148); Gajewski (2011, "Licensing strong NPIs",
*Natural Language Semantics* 19:2, 109–148). Giannakidou (1998, *Polarity Sensitivity as
(Non)veridicality*, Benjamins) explains licensing by non-veridicality. Zwarts (1995) provides
the formal characterisation of that notion.

---

# Part D — Semantic and inferential properties

*Meaning-level properties that classify predicates by the inferences they license with respect to the truth and type of their complements. These are diagnostics rather than syntactic alternations in the Levin sense.*

---

## 21. The Stative/Achievement Distinction

This is a lexical-aspectual property rather than a syntactic alternation, but it
divides clause-embedding predicates into two groups with systematic syntactic and
semantic consequences.

*Stative* clause-embedding predicates denote a state holding over an interval.
They are typically incompatible with the progressive:

> (48) a.  \*She is knowing that he is guilty.  *(progressive ungrammatical)*  
>      b.  \*She is believing that he is guilty.  *(progressive ungrammatical)*

*Achievement* clause-embedding predicates denote a change of state with a telic
endpoint. They are compatible with the progressive (on the verge of / coming to
read), with *in X time* frame adverbials, and with the punctual adverb *suddenly*:

> (49) a.  She is realising that the plan won't work.  *(progressive: imminence reading)*  
>      b.  She realised in an instant that she had been deceived.  *(telic frame)*  
>      c.  She suddenly realised that he was lying.  *(punctual achievement)*

The progressive does not exclude every state. It also describes a state as temporary, so that
*She is hoping that he will come* is fine although *hope* is stative.

The stative/achievement distinction corresponds primarily to the contrast between
the comprehend class (§1.1, stative factive awareness) and the discover class
(§1.2, achievement semi-factive). Doxastic predicates (*believe*, *think*) are
stative despite their non-factivity. Psych-causative predicates (*surprise*,
*amuse*) are stative in their experiencer-passive reading (*I was surprised that…*)
but may be eventive in active usage (*Her announcement surprised him* —
achievement).

**Stative classes:** comprehend (§1.1), conjecture/doxastic (§1.3), factive
emotive (§2.1), non-factive emotive (§2.2), psych causative (§3.1), desiderative (§5.1),
raising evidential (§7.1).  
**Achievement classes:** discover (§1.2), perception (§8.1, partial),
implicative (§9.1).  
**Neither:** the communicative classes (§§4.1, 4.1.1, 4.2). Saying, telling and admitting are
events, and they take the progressive freely (*She is saying that he is there*). The coded
value of the `stative` column follows an older classification and counts most of them as
stative; the ratings do not.

**Why it matters for projection.** Roberts & Simons (2024) use this distinction to explain why
*know* and *discover* behave differently in conditionals and questions (§22): a state has to
hold at the time in question, and an event can lie ahead.

**Test frame.** *She is [VERB]-ing that he is there* (the progressive is out if
the predicate is stative). Psych verbs are tested in the active, *It is
[VERB]-ing her that he is there*: the passive progressive (*She is being
surprised that…*) gets an agentive "behaving" reading that says nothing about
the verb's aspect. Stimulus adjectives (§3.2 of the verb classes) are not
tested — an adjective is stative.

---

## 22. Factivity

A predicate is factive if it presupposes the truth of its complement clause.
Factivity is a semantic property and goes with several of the alternations documented here,
among them §3 (questions), §11 (exclamatives), §18 (bridge effects) and §20 (polarity items).
It does not determine any of them.

The coded value is for the predicate with a finite clause. With another complement the same
verb can behave differently: *She forgot that she had locked the door* presupposes that she
locked it, and *She forgot to lock the door* entails that she did not.

**Tests.**

*(a) Persistence under negation and questioning.* The complement of a factive
predicate projects its truth even when the matrix is negated or questioned:

> (54)  a.  She knows that he left. → He left.  
>       b.  She doesn't know that he left. → He left.  *(presupposition survives)*  
>       c.  Does she know that he left? → He left.  *(presupposed)*

For non-factive predicates the inference fails under negation:

> (55)  a.  She believes that he left. → possibly he left.  
>       b.  She doesn't believe that he left. → (no inference about whether he left)

*(b) The "the fact that" substitution.* Kiparsky & Kiparsky (1970) observe that factive
predicates accept the paraphrase with *the fact that*:

> (56)  a.  She regrets **the fact that** she lied. ✓  
>       b.  She knows **the fact that** he is here. ✓  
>       c.  ??She believes **the fact that** he is here.  
>       d.  ??She said **the fact that** the train was late.

This is not a clean test. *Accept*, *mention* and *stress* take *the fact that* as easily as
*regret* does, although what somebody accepts or stresses need not be true, and the language
models rate *know the fact that* lower than these three. The noun presents the content as a fact whatever
the verb, so the test shows whether the verb combines with a noun phrase of this kind (§24).

*(c) Conditional preservation.* The clause of an emotive factive keeps its truth
inside *if*. The clause of a predicate of discovery need not, and a question can
lose the inference in the same way (Karttunen 1971):

> (57)  a.  If she regrets that he lied, she hides it well. → He lied.  
>       b.  If she discovers that he lied, she will be upset. → He may or may not have lied.  
>       c.  If she believes that he lied, she will be upset. → He may or may not have lied.

### Does it survive negation?

The `factivity` value is DACE's own coding. The `infer_neg` column measures the first of
these tests, by asking about one sentence and its negation:

> She didn't know that he had left. → He had left.

**Tests.** *She didn't [VERB] that he had left.* Suppose that this is true, and that the
person who says it knows the facts. Did he leave? 1 means certainly not, 4 means that it
could be either, and 7 means certainly. The negation is read as ordinary and unstressed.
The card is asked only if the plain clause was rated 3 or more. It is not asked of the directive
verbs: *that he should leave* says what ought to happen, so there is no fact for the sentence to
take for granted.

**How to read it.** The rating is for everything that one would conclude, including what is only
likely, so it is wider than presupposition or entailment. A factive predicate should be rated high here and in the positive
sentence (§23). A rating near 4 means that the negated sentence leaves the matter open. A
low rating does not by itself show that a predicate is counter-factive: with a neg-raising
predicate (§17), *She didn't think that he had left* suggests that he had not.

The ratings are not expected to fall into two groups. Degen & Tonhauser (2022) found in a
series of experiments that the predicates usually called factive differ a good deal from
one another, with no clear gap between them and the rest. The coded value and the ratings
are therefore kept apart, so that they can be compared.

### Does it survive a question?

Negation does not separate *discover* from *regret*, since the clause survives under both.
Questions are said to separate them (Karttunen 1971). The `infer_question` column measures
this:

> Did she regret that he had left? → He had left.  
> Did she discover that he had left? → *(less certain)*

**Tests.** *Did she [VERB] that he had left?* Suppose that somebody asks this in earnest.
How certain do they seem to be that he had left? 1 means that they are certain he had not, 4
that it could be either, and 7 that they are certain he had. The rating is about the
speaker, because a question is not itself true or false.

The card is asked of 53 predicates: nineteen of the twenty in Degen & Tonhauser (2022, 2025),
who used questions of this form, so that the ratings can be set beside theirs (the
twentieth, *be right*, is not in DACE); the predicates of discovery and perception; and
emotive, doxastic and reportative predicates for comparison. For the rest the column does
not apply.

**How to read it.** *Regret* should be high here and under negation, *discover* high under
negation and lower here, and *believe* near the middle in both. These are expectations from
the literature, which the ratings may not bear out.

### Projection and at-issueness

Simons, Tonhauser, Beaver & Roberts (2010) equated the content that projects with the
content that is not at issue. The clause of *discover* would then project when the question under
discussion concerns her discovery, and fail to project when it concerns whether he left.
Later work keeps the connection and loosens it:

- **Degrees.** Tonhauser, Beaver & Degen (2018) put the principle in gradient terms: the
  less a content is at issue, the more strongly it projects.
- **Preconditions.** For Roberts & Simons (2024) the truth of the clause is a precondition
  of the kind of event that a factive describes. Somebody who raises the event is taken by
  default to assume that its preconditions hold, and this is why the clause projects. The
  default gives way when the clause is evidently false or controversial, when the speaker is
  evidently not committed to it, or when it is at issue. They need no class of
  semi-factives. *Know* is a state and has to hold at the time of speech, so that *if I know
  that …* is odd for a speaker who is unsure; *discover* is an event which can lie ahead.
- **Differences between predicates.** Degen & Tonhauser (2025) tested twenty predicates in
  two experiments. For fourteen of them the clause projected more the less it was at issue.
  For *suggest* the effect went the other way, and for *think*, *pretend*, *establish*,
  *say* and *prove* there was no consistent effect. They know of no analysis that predicts
  the whole pattern.

**In DACE.** The cards give a sentence without a context, so `infer_neg` and
`infer_question` measure projection with the question under discussion left open.
`slifting` and `main_point` (§7) measure whether a predicate lets its clause be put
forward. The four are kept apart and no value for at-issueness is derived from them, since
that is a property of uses. A predicate can be high on both sides: the clause of *reveal*
survives negation (*She didn't reveal that he had left*), and *reveal* slifts (*He had left,
she revealed*).

**Values.** The database codes factivity as: *factive*, *semi-factive*,
*non-factive*, *counter-factive*. Semi-factive is Karttunen's (1971) term for predicates
(*discover*, *realize*, *notice*) whose clause is true if the sentence is and survives
negation, but is easily lost in questions and conditionals, most clearly in the first person
(*If I realize later that I was wrong, I will say so*).

**Literature.** Kiparsky & Kiparsky (1970, in *Progress in Linguistics*, Mouton)
is the foundational paper and motivates the *the-fact-that* test. Karttunen
(1971, "Some observations on factivity", *Papers in Linguistics* 4:1, 55–69) refines
the classification. Simons, Tonhauser, Beaver & Roberts (2010, "What projects and why",
SALT 20) develop *at-issueness* to explain projection variability. Tonhauser, Beaver &
Degen (2018, "How projective is projective content?", *Journal of Semantics* 35:3, 495–542)
test it on a large scale. Degen & Tonhauser (2022, *Language* 98:3) ask whether factive
predicates form a class at all, and Degen & Tonhauser (2025, "Projection inferences",
*Glossa Psycholinguistics* 4:1, article 19) how prior beliefs, at-issueness and lexical
meaning combine. Roberts & Simons (2024, "Preconditions and projection: Explaining
non-anaphoric presupposition", *Linguistics and Philosophy* 47:4, 703–748) derive the
projection of factives from preconditions.

---

## 23. Veridicality

A predicate is veridical if the truth of the matrix clause entails the truth of
the embedded complement. Factivity asks for more: the truth of the clause has to survive
negation as well (§22). On the usual view the factive predicates are therefore a subset of the
veridical ones, and the implicatives (*manage*) and *prove* are veridical without being factive.

> (58)  a.  She knows that p. → p.  *(factive and veridical)*  
>       b.  She doesn't know that p. → p.  *(presupposition persists under negation)*

> (59)  a.  She managed to leave. → She left.  *(veridical under positive: implicative)*  
>       b.  She didn't manage to leave. → She didn't leave.  *(under negation the opposite follows)*

Anti-veridical predicates present the complement as false. Most do so from the subject's point of
view:

> (60)  a.  She doubts that he will come.  *(positive commits to unlikelihood / falsity)*  
>       b.  She denied that he had been there.  *(active non-acceptance of the complement)*

Neither sentence entails that the clause is false: she may be wrong, and he may have been there.
*Deny* and *doubt* are coded *anti-veridical* in this weaker sense. In the stronger sense, in
which the falsity of the clause follows, the value fits *pretend* and the negated implicatives.

Non-veridical predicates (*believe*, *think*, *suppose*) are compatible with
both the truth and falsity of the complement.

**Tests.**

*(a) Entailment under positive.* Does *S V that p* entail *p*?

*(b) Entailment under negative.* Does *S doesn't V that p* entail *p* (factive)
or entail *not-p* (anti-veridical)?

*(c) Contradiction test.* For veridical predicates, *S V that p, but p is false*
is contradictory.

### Does the truth of the clause follow?

The `veridicality` value is DACE's own coding. The `infer_pos` column measures test (a):

> She knew that he had left. → He had left.  
> She believed that he had left. → *(open)*

**Tests.** *She [VERB]-ed that he had left.* Suppose that this is true, and that the person
who says it knows the facts. Did he leave? 1 means certainly not, 4 means that it could be
either, and 7 means certainly. The clause is the one the class takes elsewhere (*She hoped
that he would come → He came*), and for the implicative verbs it is the infinitive (*She
managed to escape → She escaped*). The card is asked only if the plain clause was rated 3
or more.

Like `infer_neg`, it is not asked of the directive verbs.

**How to read it.** The rating covers likely conclusions as well as entailments: *She reported
that he had left* may be rated above 4 because people who report things are usually right. With
the negated sentence (§22) it gives four patterns:

| Positive | Negated | Pattern |
|---|---|---|
| high | high | factive: *know*, *regret* |
| high | open or low | veridical but not factive: *prove*, *manage* |
| open | open | non-veridical: *say*, *hope* |
| low | any | counter-factive or anti-veridical: *pretend* |

White & Rawlins (2018) collected judgements of the same kind for the English verbs that
take a finite clause, with sentences of the form *Someone knew that a particular thing
happened*.

**Values.** The database codes veridicality as: *veridical*, *non-veridical*,
*anti-veridical*.

**Literature.** Zwarts (1995, *Nonveridical Contexts*, in *Linguistic Analysis*
25) introduces the formal distinction. Giannakidou (1998, *Polarity Sensitivity
as (Non)veridicality*, Benjamins; 1999, *Linguistics & Philosophy* 22:2)
develops the comprehensive account. Egré (2008, "Question-embedding and factivity", *Grazer
Philosophische Studien* 77:1, 85–125) connects veridicality with question embedding. White & Rawlins (2018, "The role of veridicality and factivity in clause
selection", *NELS* 48) measure both.

---

## 24. Content Noun Compatibility

A predicate is content-noun-compatible if it is grammatical in a construction of
the form *S V the NP that p*, where NP is a content noun such as *fact*, *claim*,
*idea*, *report*, or *news*. This tests the predicate's ability to take a
propositional NP argument headed by a content noun rather than a bare clausal
complement.

> (64)  a.  She knows **the fact** that he left. ✓  
>       b.  She regrets **the fact** that she lied. ✓  
>       c.  ??She believes **the fact** that he left.  
>       d.  ??She thinks **the claim** that the earth is flat.  
>       e.  She heard **the news** that the proposal had been accepted. ✓  
>       f.  She denied **the claim** that he had been there. ✓

**Tests.** Insert a content noun between the verb and the complement clause:
*She Vs the [fact / claim / report / news] that p*. Grammaticality indicates
content-noun compatibility. DACE tests two nouns, *fact* (`content_noun_fact`) and
*claim* (`content_noun_claim`), in two sentences that differ only in the noun.

**What it shows.** Content noun compatibility tracks two related properties.
First, it is sensitive to factivity: *regret / discover the fact that p* are fine and
*?believe / think the fact that p* are not (Kiparsky & Kiparsky 1970). The match is loose, since
*accept*, *mention* and *stress* also take *the fact that* (§22). Second,
it indicates that the predicate can construe its embedded content as a nominal
propositional object as well as a bare clause — relevant for the NP complement
alternation (§6).

A content noun can also change what the verb means. Djärv (2023) observes that *She believes the
rumour that Lisa won* entails that she believes that Lisa won, whereas *She knows the rumour that
Lisa won* only says that she is acquainted with the rumour. Many factive verbs go with
*know* here.

**Literature.** Djärv (2023, "Knowing and believing things: What DP-complementation can tell us
about the meaning and composition of (factive) attitudes", *Journal of Semantics* 40:2–3,
179–233). Kiparsky & Kiparsky (1970) use the *the-fact-that* test as a
diagnostic for factivity. Vendler (1972, *Res Cogitans*, Cornell UP)
investigates the range of content nouns and their semantic constraints. Asher
(1993, *Reference to Abstract Objects in Discourse*, Kluwer) provides a formal
treatment of fact-NPs.

### The claim that

*Fact* and *claim* ask different things of the predicate. *The fact that he left* takes it
for granted that he left, and *the claim that he left* leaves it open and implies that
somebody said so:

> She regretted [the fact that he left].  
> She denied [the claim that he left].

With one noun, a predicate that fails may fail because of what the noun means. With two,
a predicate that rejects both does not take a noun phrase of this kind at all (*think*).
Factive predicates such as *regret* are expected to prefer *fact*, and predicates about
what somebody has put forward, such as *believe* and *deny*, to accept *claim*.

**Tests.** *She [VERB]-ed [the claim that he left].* The card is asked only if the plain
noun phrase (§6, *She [VERB]-ed the news*) was rated 3 or more. *She regretted the claim
that he left* is fine if she had made the claim herself and wished that she had not; that
reading is about the act of claiming and does not count.

**Tested on:** the position of the clause, as for the gerund (§4): the subject for
psych-causative predicates (*[The fact that he left] depressed her*), and after
the adjective's own preposition for adjectives (*She was glad about [the fact
that he left]*).

---

# Part E — Morpholexical classification

*Properties of the predicate's own lexical and morphological form, independent of its complement-taking behaviour.*

---

## 25. Derived Nominals

A clause-embedding predicate may have a corresponding derived nominal — a
deverbal noun formed by affixation (*-tion*, *-ment*, *-al*, *-ure*, *-ance*,
*-ing*) — that preserves the argument structure of the verb and can take a
clausal or nominal complement of the same kind.

> (65)  a.  She believes that p. → her **belief** that p.  
>       b.  She knows that p. → her **knowledge** that p.  
>       c.  She claims that p. → her **claim** that p.  
>       d.  She regrets that p. → her **regret** that p.  
>       e.  She expects that p. → her **expectation** that p.

Not all clause-embedding predicates have productive derived nominals with
clausal complements:

> (66)  a.  It turned out that p. → \*her **turn-out** that p.  
>       b.  It seemed that p. → ??her **seeming** that p.  *(no propositional reading)*  
>       c.  It surprised her that p. → her **surprise** that p. ✓  *(stative nominal only)*

**Tests.** (a) Does the predicate have a morphologically derived nominal?
(b) Does that nominal accept a *that*-clause complement? (c) Does the nominal
preserve the argument structure of the verb (including experiencer, agent, or
recipient)?

**What it shows.** Derived nominals indicate that the predicate encodes a
propositional attitude that can be reified as a nominal concept. Raising
predicates and expletive-subject predicates typically lack them, reflecting
their non-propositional, structural character. The presence of a derived
nominal correlates with the predicate expressing a genuine attitude toward a
propositional content.

**Literature.** Grimshaw (1990, *Argument Structure*, MIT Press) distinguishes
argument-structure nominals from result and event nominals, showing that only
argument-structure nominals inherit the argument structure of the base verb.
Zucchi (1993, *The Language of Propositions and Events*, Kluwer) analyses
nominalized propositional complements.

---

## 26. Phrasal Verb Status

Some clause-embedding predicates are phrasal verbs — multi-word forms consisting
of a base verb and a particle or preposition, whose combined meaning is not
transparently compositional. Examples in the database include *find_out*,
*turn_out*, *make_out*, *rule_out*, *point_out*, *come_to*.

> (80)  a.  She **found out** [that he had left].  
>       b.  It **turned out** [that the bridge was unsafe].  
>       c.  She **made out** [that everything was fine].  
>       d.  He **pointed out** [that the figures were incorrect].

**Tests.** (a) Can the particle be separated from the base verb by an intervening
NP (*find it out*)? (b) Is the combined meaning non-compositional relative to its
parts? (c) Does the predicate passivise as a unit?

**What it shows.** Phrasal status is primarily a morphosyntactic annotation
flagging multi-word lexical entries. In terms of complement-taking behaviour,
phrasal verbs generally pattern with their non-phrasal near-synonyms: *find_out*
(semi-factive, responsive) patterns with *discover*; *turn_out* (raising-evidential)
patterns with *emerge*; *make_out* (non-factive communicative) patterns with
*claim*. The annotation is therefore useful for identifying multi-word entries
and for avoiding spurious comparisons of phrasal and simplex forms in corpus
work.

**Literature.** Jackendoff (2002, *Foundations of Language*, Oxford UP) discusses
the lexical status of phrasal verbs and their argument-structure properties.
Fraser (1976, *The Verb-Particle Combination in English*, Academic Press) provides
a systematic description. The `phrasal` column codes 1 for phrasal verbs,
0 for simplex verbs.

---

## 27. Copular (Be + Adjective/Noun) Constructions

Several clause-embedding predicates in the database are copular predicates —
predicative phrases consisting of the copula *be* and an adjective or nominal:
*be_certain*, *be_sure*, *be_aware*, *be_convinced*, *be_unaware*,
*be_conscious*. These are listed as single lexical items (with underscore
notation) because their complement-taking properties are associated with the
adjectival head, not with the copula.

> (81)  a.  She **is certain** [that he will come].  
>       b.  She **is sure** [that the proposal was correct].  
>       c.  She **is aware** [that the situation has changed].  
>       d.  She **is unaware** [that the meeting was cancelled].

**Tests.** (a) Does the predicate consist of copula + adjective/noun? (b) Does it
take a finite clausal complement in the same way as a comparable verbal predicate?
(c) Does it participate in the raising alternation (*She is certain to come* —
raising; *She is certain that she will come* — propositional attitude)?

**What it shows.** Several copular predicates in the comprehend class (§1.1 of
`verb_classes.md`) participate marginally in the raising alternation (*She is
certain / sure to win*), distinguishing them from the corresponding verbal
predicates. The annotation flags this morphosyntactic difference and signals
that complement-selection properties are associated with the adjectival
rather than the verbal component of the predicate.

**Literature.** Noonan (1985, *Complementation*, in Shopen ed., *Language
Typology and Syntactic Description*, Cambridge UP) discusses adjectival and
nominal predicates as complement-takers. Moltmann (2003, *Propositional Attitudes
without Propositions*, *Synthese* 135:1) analyses attitudinal adjectives.
The `be_copula` column codes 1 for copular predicates, 0 for simplex verbals.

---

# Part F — Modals and ordering

*Which modals does the embedded clause accept, do they add anything to the attitude, and does the attitude rank possibilities or only describe them? The eight modal columns are asked only of the predicates in `data/modal_scope.csv` and are not applicable elsewhere.*

Anand & Hacquard (2013) show that attitude predicates differ in the epistemic
modals they allow in their complement. The first four sections cover those
modals (*might*, *had to*); the next four cover deontic *must* and *should*. Each
modal has two columns, because two things have to be kept apart: whether the
modal is **acceptable** in the clause, and whether it is **harmonic**, that is,
whether the sentence says much the same without it. The last two sections cover
what the modals are evidence for: the *modal profile* and the *ordering*.

---

## 28. Epistemic Might

Some predicates accept a modal of epistemic possibility in their *that*-clause.
*Might* is read as about how likely it is that the clause is true, not as about
what is permitted:

> (82)  a.  She concluded [that he **might** be left-handed].  
>       b.  She hoped [that he **might** be left-handed].  
>       c.  \*She demanded [that he **might** be left-handed].

Predicates of acceptance (*believe*, *conclude*) take it freely. So do *hope*,
*fear* and *doubt*, which reject the corresponding necessity modal (§30).
Directives reject both.

**Tests.** *She [VERB]-ed [that he might be left-handed].* The complement
describes a lasting state, so there is no reading about permission or ability,
and *left-handed* is neither good nor bad, so it suits *hope* and *fear* alike.
The same sentence with *was* in place of *might be* is rated too (`epi_base`, a
control that the Explorer does not show). If the plain sentence is already bad,
the modal has not been tested.

**What it shows.** An epistemic modal needs a body of information to quantify
over, and under an attitude it takes the one the attitude supplies. A predicate
that accepts *might* therefore has a component that describes how the subject
takes the world to be. For *hope* and *fear* this is the evidence that they are
not purely about preference.

**Participating classes:** expected of conjecture (§1.3), comprehend (§1.1),
discover (§1.2) and say (§4.1) predicates, and of fear predicates (§2.2) and
*hope*; not of order predicates (§6.1).

**Literature.** Anand & Hacquard (2013, *Semantics and Pragmatics* 6:8) is the
source of the diagnostic; they build on the treatments of embedded
epistemics in Hacquard (2006, 2010) and Yalcin (2007).

---

## 29. Harmonic Might

A modal is *harmonic* when it matches the attitude and adds little of its own.
*Might* is harmonic under a predicate that already leaves the matter open:

> (83)  a.  She feared that he **might** be left-handed.  
>       b.  ≈ She feared that he was left-handed.
>
> (84)  a.  She believed that he **might** be left-handed.  
>       b.  ≠ She believed that he was left-handed.

In (83) both sentences report the same fear. In (84) they do not report the same
belief: (84a) says only that she did not rule it out.

**Tests.** *She [VERB]-ed that he might be left-handed ≈ She [VERB]-ed that he
was left-handed.* The judge rates how close the first sentence is to saying what
the second says. The question is asked only if the same judge rated the sentence
with *might* 3 or more out of 7. The two need not be exact paraphrases: Anand &
Hacquard report that *might* makes the feared possibility sound more remote under
*be worried*, and less so under *hope*.

**What it shows.** A sentence with *might* can be acceptable for two reasons:
because the modal is harmonic, or because it is read with its full force. This
column separates them. A high rating shows that a harmonic reading exists, not
that it is the only one.

**Participating classes:** expected of fear predicates (§2.2) and *hope*; not of
*believe* or *know*.

**Literature.** Anand & Hacquard (2013, §5.3) relate the pattern to modal
concord. Portner (1997, *Natural Language Semantics* 5) discusses *may* under
*hope* and *pray*, where it seems to mark mood. Moltmann (2018) discusses harmonic
modals in complement clauses, and credits the term in this use to Kratzer.

---

## 30. Epistemic Had To

Other predicates also accept a modal of epistemic necessity. *Had to* is read as
a conclusion (it was certain, or nearly so), not as an obligation:

> (85)  a.  She concluded [that he **had to** be left-handed].  
>       b.  ??She hoped [that he **had to** be left-handed].  
>       c.  \*She demanded [that he **had to** be left-handed].

The contrast between (85a) and (85b) is the one that matters. *Conclude* and
*hope* both accept *might* (§28), and only *conclude* accepts *had to*.

**Tests.** *She [VERB]-ed [that he had to be left-handed].* The cost of the modal
is the rating of the plain sentence minus the rating of this one. *Had to* is
used, not *must*, because *must* is excluded under desideratives and directives
on syntactic grounds, whatever its meaning (Anand & Hacquard 2013, fn. 1). Its
drawback is that a reading about obligation is never far away, so the card asks
the judge to set that reading aside.

**What it shows.** A predicate that accepts necessity describes a settled state
of information. One that accepts possibility but not necessity needs the matter
to be open, as *hope*, *fear* and *doubt* do. Rejecting *had to* does not by itself
show that a predicate expresses a preference: Anand & Hacquard's survey found
necessity dispreferred under emotive factives as well.

**Participating classes:** expected of conjecture (§1.3), comprehend (§1.1),
discover (§1.2) and say (§4.1) predicates; resisted by emotive predicates (§§2.1,
2.2, 3.1), desideratives (§5.1) and order predicates (§6.1).

**Literature.** Anand & Hacquard (2013). They note that some speakers accept
necessity under *doubt*, but only with contrastive focus on the modal, in reply to
something already said or asked (fn. 24).

---

## 31. Harmonic Had To

*Had to* is harmonic under a predicate that already presents its complement as
settled:

> (86)  a.  She concluded that he **had to** be left-handed.  
>       b.  ≈ She concluded that he was left-handed.
>
> (87)  a.  She doubted that he **had to** be left-handed.  
>       b.  ≠ She doubted that he was left-handed.

In (87a) the doubt is about whether the matter is settled; in (87b) it is about
whether he is left-handed.

**Tests.** *She [VERB]-ed that he had to be left-handed ≈ She [VERB]-ed that he was
left-handed*, asked only if the same judge rated the sentence with *had to* 3 or
more out of 7.

**What it shows.** If belief is truth in every world compatible with what the
subject takes to be the case, then adding a necessity modal over the same worlds
should change nothing, and *had to* should be harmonic. If it is not, the modal
contributes something else, most plausibly that the subject got there by
inference. The column therefore bears on whether necessity modals carry evidential
meaning, as well as on the attitude.

**Participating classes:** expected of conjecture (§1.3) and discover (§1.2)
predicates.

**Literature.** Anand & Hacquard (2013, §5.3). Zeijlstra (2007, *SALT* 17) treats
modal concord in general as syntactic agreement.

---

## 32. Deontic Must

Predicates that take the mandative subjunctive (§8) may also take a finite clause
with *must*, read as an obligation:

> (88)  a.  She insisted [that he **must** leave].  
>       b.  She insisted [that he leave].

*Must* has no past form, so it stays the same under a past-tense predicate.

**Tests.** *She [VERB]-ed [that he must leave].* The card asks the judge to read
*must* as about what he is obliged to do. The column is asked only of predicates
that take, or may take, the subjunctive.

**What it shows.** Verbs of saying pass this test easily, but for a different
reason: *She said that he must leave* reports a claim about an obligation. So
accepting *must* does not make a predicate directive. The companion column (§33)
draws that line.

**Participating classes:** order predicates (§6.1), important predicates (§6.2)
and those say predicates (§4.1) that have a directive use (*insist*, *rule*,
*decree*).

**Literature.** See §8 on the mandative subjunctive.

---

## 33. Harmonic Must

Deontic *must* is harmonic when the predicate itself imposes the obligation, so
that the sentence says what the subjunctive says:

> (89)  a.  She decreed that he **must** leave.  
>       b.  ≈ She decreed that he leave.
>
> (90)  a.  She was concerned that he **must** leave.  
>       b.  ≠ She was concerned that he leave.

In (89a) there is one obligation, and the decree creates it. In (90a) the
obligation exists independently, and she is concerned about it.

**Tests.** *She [VERB]-ed that he must leave ≈ She [VERB]-ed that he leave*, asked
only if the same judge rated the sentence with *must* 3 or more out of 7.

**What it shows.** This is a positive test for directive meaning. The epistemic
columns can only show that directives reject epistemic modals. This one shows that
the predicate has a deontic force of its own for the modal to match. *Insist* has
both uses: with *must* it can impose an obligation or assert that there is one.

**Participating classes:** order (§6.1) and important (§6.2) predicates, and
*decree*, *rule* and *insist* among say predicates (§4.1).

**Literature.** Moltmann (2018) on harmonic modals; Zeijlstra (2007) on modal
concord.

---

## 34. Deontic Should

*Should* is the other modal that competes with the mandative subjunctive, above
all in British and Irish English:

> (91)  a.  She recommended [that he **should** leave].  
>       b.  She recommended [that he leave].

**Tests.** *She [VERB]-ed [that he should leave]*, with *should* read as about what
he is supposed to do. *Must* and *should* have separate columns because predicates
differ in the strength of modal they go with: *recommend* and *advise* suit
*should* better than *must*.

**What it shows.** *Should* has a second use that this column does not test. In
British and Irish English it appears after evaluative predicates with no sense of
obligation (*It was surprising that he should be so late*), where it is often
called *putative*. The frame uses an action, *leave*, and asks for the reading
about obligation, to keep that use out.

**Participating classes:** as for §32, and more readily the weaker directives
(*recommend*, *suggest*, *advise*, *urge*).

**Literature.** See §8 on the mandative subjunctive.

---

## 35. Harmonic Should

*Should* is harmonic when the sentence says what the subjunctive says:

> (92)  a.  She urged that he **should** leave.  
>       b.  ≈ She urged that he leave.
>
> (93)  a.  She mentioned that he **should** leave.  
>       b.  ≠ She mentioned that he leave.

**Tests.** *She [VERB]-ed that he should leave ≈ She [VERB]-ed that he leave*, asked
only if the same judge rated the sentence with *should* 3 or more out of 7.

**What it shows.** As in §33, a harmonic modal is one that the predicate's own
meaning already supplies. For many British and Irish speakers *should* here simply
is the mandative form, so this column is expected to follow `subjunctive_comp`
more closely than §33 does.

**Participating classes:** order (§6.1) and important (§6.2) predicates, and the
directive uses of say (§4.1) and tell (§4.2) predicates.

**Literature.** As for §33.

---

## 36. The Modal Profile

The two epistemic columns (§§28, 30) give each predicate a *modal profile*. The
Explorer works it out; it is not a column in `predicates.csv`.

| Profile | *might* | *had to* | Expected of |
|---|---|---|---|
| representational | yes | yes | *believe*, *conclude* |
| mixed | yes | no | *hope*, *fear* |
| non-representational | no | no | *wish* |
| necessity only | no | yes | perhaps *be certain*, *be sure* |

No profile is shown if the plain clause is itself unacceptable, or if either modal
is marginal or not yet judged.

**What it shows.** The terms go back to Bolinger's (1968) division between
attitudes that represent the world and attitudes that do not. Anand & Hacquard
analyse the mixed predicates as hybrids: a part that describes the subject's
information, which admits *might*, and a part that ranks possibilities, by
preference for *hope* and *fear* and by likelihood for *doubt*.

**What it does not show.** A mixed profile is not proof of an ordering. Factive
predicates can resist necessity too: if the truth of the clause is taken for
granted, it is odd to present it as an inference. That is why ordering is coded
separately (§37). Nor does the profile test for *preferential* predicates in the
sense of Uegaki & Sudo (2019), who define them by sensitivity to focus.

**Literature.** Bolinger (1968, *Canadian Journal of Linguistics* 14:1); Anand &
Hacquard (2013); Uegaki & Sudo (2019, *Natural Language Semantics* 27).

---

## 37. Ordering

Some attitudes describe how the subject takes the world to be. Others rank
possibilities, and in the usual terms need an *ordering source*: something that
says which worlds are better, or likelier, than which. The `ordering` column
records which kind of ranking, if any, the predicate expresses with a finite
clause.

> (94)  a.  She hoped [that he had won].  *(preference)*  
>       b.  She doubted [that he had won].  *(likelihood)*  
>       c.  She believed [that he had won].  *(none)*

| Value | Meaning |
|---|---|
| `preference` | ranks possibilities by someone's wishes, aims or rules, by how good or bad they are, or against what was expected |
| `likelihood` | ranks possibilities by how likely they are, without presenting the clause as settled |
| `none` | describes what the subject takes, says or finds to be so, with no ranking |
| *(blank)* | not coded yet; this does not mean *none* |

*Preference* is meant broadly. It covers wishes (*want*), fears (*fear*), plans
(*intend*), commands and permissions (*order*, *permit*), what a goal or a rule
requires (*be necessary*), and the evaluations that emotive and psych-causative
predicates express (*be glad*, *annoy*, *surprise*).

**Emotive and psych-causative predicates.** These are coded `preference` by default,
following Uegaki & Sudo (2019). They call an attitude predicate *preferential* if its
meaning compares the clause with its alternatives, so that moving the focus can change
whether the sentence is true. Suppose she wanted him to teach logic rather than syntax,
and did not mind which day:

> (95)  a.  She was glad [that he taught LOGIC on Monday].  *(true)*  
>       b.  She was glad [that he taught logic on MONDAY].  *(false)*

On this definition being glad that something is so and hoping that it is so belong
together, although only the first takes it as fact. Uegaki & Sudo list *be surprised*,
*be annoyed*, *be glad*, *be happy*, *like*, *love* and *hate* as veridical preferential
predicates, beside non-veridical *hope*, *wish*, *want*, *fear*, *prefer*, *desire* and
*expect*. For *surprise* they use an example from Romero (2015).

DACE goes further than they do in two ways:

- **It extends the value to the whole class.** Uegaki & Sudo do not claim that every
  emotive predicate is preferential, and most of those coded here have not been tested
  for focus.
- **It includes *regret*.** They leave it out: it resists questions, as *hope* does, and
  they say that this needs another explanation. Here it is coded from its meaning, which
  ranks the outcome as bad.

Surprise needs a comment. It compares what happened with what was expected, not with what
was wanted. It is coded `preference`, in line with their list, and not `likelihood`,
because the clause is presented as settled.

The exceptions are coded `none`: predicates that report attention (*interest*,
*fascinate*), a strong effect with no evaluation (*overwhelm*), conviction (*be
resolute*), or a manner of speaking (*sigh*, *scoff*).

**Tests.**

*(a) Settled belief.* A preference can survive certainty that things are
otherwise: *She wishes he had won, though she knows he didn't*. *Hope* and *fear*
cannot, since they also need the matter to be open.

*(b) Comparison.* A preference compares the clause with its alternatives: *She'd
rather he won than drew*. A ranking by likelihood compares how probable they are.

*(c) Focus.* With preferential predicates, moving the focus in the clause can
change whether the sentence is true, as in (95) (Uegaki & Sudo 2019; Villalta 2008).
*Decide* fails this test: focus can make it odd but not false, so Uegaki & Sudo set it
aside, and it is coded `none` here.

**How it is coded.** By hand, from the meaning of the predicate, and not from the
modal columns, so that the two can be compared. So far it covers the desiderative,
directive, emotive and psych-causative predicates, with *expect* and *anticipate*;
other cognitive, communicative, evidential, perception and imaginative predicates are
still blank. These are first-pass values that have not been checked by the editor. The reason for each is in `data/ordering_basis.csv` and is shown with the
value in the Explorer.

**What it shows.** Uegaki & Sudo use the class to explain which predicates embed
questions. A preferential predicate that is not veridical should reject them (*\*She
hoped who had won*), and one that is veridical may accept them (*She was surprised at who
had won*). It is disputed: White (2021) presents evidence that *hope* and *fear* do take
questions. The column to test it with is `comp_wh` (§3), which uses a finite question with
*who* (*She hoped who would come*) and has still to be judged. `comp_interrog` will not do for the veridical predicates: it uses *whether*,
which predicates like *be surprised* resist even though they accept *who* or *what*
(Romero 2015).

**Participating classes:** *preference* — regret (§2.1), fear (§2.2), amuse (§3.1),
surprising (§3.2), want (§5.1), order (§6.1) and important (§6.2) predicates.

**Literature.** Heim (1992, *Journal of Semantics* 9:3) analyses desire as a
comparison between the worlds where the complement is true and those where it is
not. Von Fintel (1999, *Journal of Semantics* 16:2) gives *want* a preference ordering
over the worlds the subject believes possible. Villalta (2008, *Linguistics and Philosophy* 31:4) derives the
Spanish subjunctive from comparison with alternatives, and Romero (2015, *SALT* 25)
gives *surprise* and *disappoint* a semantics that is sensitive to focus. Uegaki & Sudo
(2019, *The \*hope-wh puzzle*, *Natural Language Semantics* 27) build on both, and are the
source of the class of preferential predicates. White (2021, *Semantics and Pragmatics*
14:6) argues against their generalisation.
