# LLM-judge pilot (7–15 Oct 2026) — what it showed and what changed

The pilot ran the *DACE LLM judge* artifact over all 22,400 judgeable cells with
prompt `chat-1` on the default tier (judge `LLM02`; `LLM01` was the 90-cell
complex-tier trial): 67,200 judgements in 6,843 requests of ten cards, three
passes per cell. Its export is `judgements/llm-events-pilot.csv` (gitignored).
This note records what the run showed and the changes made in response
(commits on branch `llm-pilot-fixes`, 15–16 Oct 2026).

## What the pilot showed

**The judge is competent; the frames and the harness were the problem.** The
predicates it accepted in the restrictive frames are the textbook sets (raising:
*seem, appear, happen, turn out, prove, promise, threaten*; neg-raising: *think,
believe, suppose, expect, imagine, want, wish, reckon, figure*; NPI licensing:
*doubt, deny, dispute, disbelieve, regret, be surprised, be amazed, be
skeptical …*; small clauses: *consider, find, deem, judge, declare, call,
pronounce*; infinitival say-verbs: *claim, allege, assert, profess, swear*).
No drift over the eight days, no position-in-batch effect.

**Stability.** 82% of cells unanimous over three passes, 17.5% two-to-one, 0.5%
three-way. Hard acceptable↔unacceptable flips: 1.1%. The instability is almost
all *marginal*: marginal↔unacceptable 10.6% of cells, acceptable↔marginal 5.6%.
Unanimity is 90% when the majority is *unacceptable* but 67% when it is
acceptable or marginal — the informative cells are the unstable ones. On 300
cells that were judged twice, majority-of-three agreed with majority-of-three
93% of the time (single judgements 88%).

**The flag notes (1,876, 2.7% of judgements) diagnosed the frames.** Recurring
reasons, in order: the frame is wrong for this predicate's class (~1,000); the
predicate takes no finite complement at all (~700); the frame forces the wrong
sense (~600: *stand* = posture, *clear* = remove, *call*, *face*, *sign*); the
predicate needs an object the frame omits (~550); a missing preposition (~530,
despite the instruction); the psych passive is "not the verb" (~440); the
predicate needs an expletive subject (~390).

**Specific frame failures.**
- `direct_speech:psych` was 57% marginal: *She was pleased: "He was late."*
  reads as an explanation after a colon, so the judge hedged.
- `comp_exclamative`: the matrix "!" invited a direct-quote reading.
- `pro_complement`: *She fretted so* / *She was hurt so* — *so* read as a
  degree or manner adverb.
- `neg_raising` dropped *that*, confounding it with that-omission; 51 of the
  103 `cant_judge` answers were here.
- `weak_island` (argument extraction) was 44% marginal; twelve notes parsed
  *that he bought* as a relative on *what*.
- `stative:psych` (*She is being embarrassed that…*) was 53% marginal: *being*
  + participle reads as agentive.
- `factive_passive:base` used the impersonal passive (*It is V-ed that…*),
  which is not the construction §16 defines (object promoted, clause retained);
  the class variants (*He was told that…*) were the right ones.
- Structurally dead items (≥99.6% unacceptable, ~6,500 judgements, 10% of the
  run): psych ECM, bare infinitive, small clause, raising, pro-complement and
  neg-raising; copular ECM; raise-class quotative; and the raise and tell
  classes falling back to "She"-subject base frames (*She seemed him leave*).
- `extraposition:base` (97.5% unacceptable) usefully picked out misclassified
  psych verbs: *worry, console, grieve, panic, puzzled, show, sink in*.
- Lemma bugs: *puzzled, mystified* stored as participles (*puzzleded*);
  *recaped, abhored*; *wellaware, selfassured, selfaware*; *tipped off him*;
  *It is V-ed that he had left* (tense clash).
- Archaic entries the judge could not judge stably: *wot, trow, ween,
  animadvert*.

**Harness bugs.** `repeat` was exported as a boolean, so every cell's answers
were labelled 0, 1, 1; the nominal forms were only exported from the first
pass (650 of 976 "yes" answers had no noun in the export — the page had stored
them); 300 cells were judged six times because a second open copy of the page
built its block from stale progress; the export recorded neither the model
tier nor the prompt version.

## What changed (Oct 2026)

**New feature `comp_that`** (§1): the declarative that-clause is judged rather
than assumed; its cells come first in the LLM page's order. Initialised to 1 for
every existing row. A predicate judged 0 here should have its finite-complement
features read as *not testable*.

**Frames** (`src/frames.js`, every changed item bumped in `frames.lock.json`):
quotative inversion for direct speech (*"He was late," she V-ed*; no addressee
for directives); no matrix "!" on exclamatives; *Had he left? — She V-ed so*;
*that* restored in neg-raising; adjunct extraction *How did she V [that he fixed
it ___]?*; psych progressive in the active (*It is V-ing her that…*); the
factive passive as §16 defines it (*She was V-ed that he had left*; tell *He was
told that…*; desid/dir/impl with the finite clause); the raise table completed
with expletive-subject frames (NPI, weak island, subjunctive) and the tell
table with a poss-ing frame. Null templates mark n/a for a table: psych ECM,
bare infinitive, small clause, raising, pro-complement; copular ECM; raise
quotative, exclamative, gerunds, for-to, NP, small clause, bare infinitive,
factive passive; tell for-to and raising. `daceInapplicable(verb, fk, levin,
display)` is now the one rule for n/a cells; `npm test` checks they are 0.

**Stimulus adjectives**: a `stim` frame table (clause as subject or extraposed)
and three Levin-style classes — 3.2 Surprising (*be_surprising, be_annoying,
be_amazing, be_shocking, be_upsetting, be_disappointing, be_embarrassing,
be_frustrating, be_odd, be_strange*, and *be_depressing*, moved from the
experiencer adjectives), 6.2 Important (*be_important, be_essential,
be_necessary, be_vital, be_imperative, be_crucial*), 7.2 Likely (*be_clear,
be_obvious, be_evident, be_apparent, be_plausible, be_likely, be_probable,
be_possible, be_true, be_false*). All 27 new rows are marked "features
estimated" and need judging.

**Reclassification.**
- Object required (tell table): *apprise, beseech, bring_home, console, consult,
  contact, expose, implicate, update* added to `DACE_OBJECT_REQUIRED`.
- Dual-sense rows (`.sense` key suffix; second row with its own frames):
  `worry.oe`, `grieve.oe`, `console.oe`, `freak_out.oe` (object-experiencer,
  psych class) and `bother.impl` (implicative), with `bother` itself moved to the
  psych class, where its semantic class already put it.
- Renamed: `puzzled` → `be_puzzled`, `mystified` → `be_mystified` (copular),
  `be_wellaware` → `be_well_aware`, `be_selfassured` → `be_self-assured`,
  `be_selfaware` → `be_self-aware`.
- Dropped: *wot, trow, ween, animadvert*.
- 13 psych small-clause cells coded 1 (resultatives: *scared him stiff*) are now
  n/a = 0; the DACE frame never tested that construction.
- Still to decide (the judge's notes suggest them, not yet acted on): expletive
  or raising-like senses of *sink_in, get_around, get_out, leak, happen, prove,
  promise, threaten*; *panic* as object-experiencer; whether *contact* (no
  acceptable cell at all) belongs in the inventory; whether *aver, asseverate,
  enthuse, carol* are rare enough to drop.

**Glosses** (`data/glosses.csv`, 137 entries): a one-line clause-embedding sense
for the predicates whose sense the pilot judge misread, shown on Judge and LLM
cards as "— sense: …". Extend freely; `npm test` checks the keys.

**Judge card wording**: derived nominals ask for every fitting noun; weak island
explains the *how* reading; pro-complement explains *so*; neg-raising says to
answer *Can't tell* when the first sentence is out.

**LLM page** (`tools/llm-judge/page.html`): prompt `chat-2` (prepositions,
flag criterion, the psych design, *so*, *how*, nominals, neg-raising); a new
prompt is a new judge (`LLM11/12/13`); the done index is per tier and prompt;
state and progress are re-read before every block and a block number is never
reused; `repeat` is the pass index and the nominals of every pass are exported;
a *carry* checkbox counts unchanged chat-1 cells as done; 40-block runs.
Republished to the same artifact (snapshot `19411e44`).

**Consolidation**: any non-zero `repeat` is a repeat.

## Next steps

1. Re-export the pilot from the republished page (the new export recovers the
   second- and third-pass nominals and labels repeats 1 and 2). Add
   `LLM02,"LLM: claude.ai default tier, prompt chat-1",…` and
   `LLM12,"LLM: claude.ai default tier, prompt chat-2",…` to `judgements/judges.csv`.
2. Run chat-2. The *carry* box skips the cells whose sentence did not change
   (roughly half); unticked, everything is re-asked under the new prompt, which
   is cleaner for comparing the two prompts.
3. After the run: compare LLM12 with LLM02 on the unchanged cells (prompt effect)
   and look at the `comp_that` = 0 predicates before reading their other
   finite-complement cells.
4. Consider a 1–7 scale for the LLM judge if *marginal* instability remains the
   main noise source; with three passes it would average out.
