# PLAN.md — DACE

## Status

Production build of the Claude Design handoff (30 Sept 2026): Explorer + Judge, 946 predicates, documentation and an About page with citations. Live at https://dace.tstephen.com since 5 Oct 2026 (public repo, `live`-branch cron deploy — DEPLOY.md). The Judge is behind a login since 6 Oct 2026 (*Judge accounts* below).

## Launch

- [x] Public repo, DNS, clone on the VPS, Caddy block, `live`-branch cron (deploy/setup-server.sh).
- [ ] Private repo: run `deploy/deploy-key.sh` on the server, then change the visibility on GitHub (DEPLOY.md, *The server's key*).
- [ ] Link the DACE card on www.tstephen.com.
- [ ] Server housekeeping: hide `.git` on www/slides; complete `compose/deploy/Caddyfile` (DEPLOY.md).
- [ ] Read through `docs-src/about.md` (drafted, including the suggested citation).

## Data

- 245 predicates still have estimated features (·est). Copular predicates' factive-passive and ditransitive cells are fixed at 0 and not judged (Oct 2026), and `phrasal` / `be_copula` are never judged, so the judgeable grid is 22,400 cells.
- `obsess` is listed as a Say verb (4.1) in `docs-src/verb_classes.md` and `src/levin_classes.js` — probably a slip.
- Coverage tab (methodology Step 5): `data/sources.js` and `data/concordance.csv` are staged but not built.
- MegaAcceptability v2's full verb list and the MegaNegRaising data are still needed for the concordance (`notes/coverage_report.md`); `provenance/` is now gitignored, so they stay local.
- Audit leftovers (`notes/audit_2026-08-17.md`): C4 — registry/concordance mismatches. (C2, the MegaV scale question, is moot since the scores were removed.)

## Interface

- [x] Marginal judgements (5) have their own mark: a half-filled dot (*Judgement data* phase 5).
- Link each predicate to its line of `data/predicates.csv` on GitHub (the repo is public).
- Optional: self-host the fonts.
- Several annotators judging at once: see *Judge accounts* and *Judgement data* below.

## Licence

CC BY 4.0 for the data and the text (Thomas, 1 Jan 2027; `LICENSE.md`). Open: a licence for the software. DACE redistributes no third-party data since the MegaVeridicality scores were removed (6 Oct 2026; the join logic is in git history, commit before this one, if they ever come back under a licence decision). The `factivity`/`veridicality` columns are DACE's own coding.

## Judge accounts (October 2026)

Put `/judge/` behind a login and store each judge's progress on the server, so several people can judge independently and Thomas can pull a CSV per judge at any time.

**Decisions.** Same PocketBase instance and `users` table as COMPOSE; a `judge` boolean on `users`; DACE-specific invite codes (`invite_codes.judge = true`) entered on the Judge's own Register tab; a per-judge random queue order; one CSV per judge (consolidation later); everyone sees the same test sentences; existing localStorage judgements are abandoned (Thomas starts a fresh account); anonymous visitors see only the sign-in card.

### Backend — in `Vrier/compose`, `server/` (PocketBase loads hooks from one directory; deploys via COMPOSE's SSH workflow)

- Migration `1751700008_dace_judge.js`:
  - `users` += `judge` (bool), `dace_admin` (bool). Both set only in the admin dashboard or by the DACE register hook; `users_guard.pb.js` pins them like `role`.
  - `invite_codes` += `judge` (bool). A judge code works only on `/api/dace/register`; `/api/compose/register` rejects it.
  - New collection `dace_judgements`: `user` (relation → users, cascade), `verb` (text), `data` (json: `{ f: { <feature>: "0"|"1"|"5" }, flags: { <feature>: true }, t: { <feature>: <iso time> }, sentence, nominal }`), `updated` (autodate). Unique index `(user, verb)`. Rules: list/view/update/delete `user = @request.auth.id && @request.auth.judge = true`; create additionally `@request.body.user = @request.auth.id`. One record per (judge, predicate), so at most 946 records per judge and one small update per keypress.
  - Rate limits: add `POST /api/dace/register` 5/min (reassign the whole `rateLimits` object, keeping COMPOSE's rules).
- Hook `dace.pb.js`:
  - `POST /api/dace/register { email, password, inviteCode }` — like `signup.pb.js`, but requires a code with `judge = true`; creates the account `verified`, `role = student`, `judge = true`; increments `used_count`.
  - `GET /api/dace/judges` (requires `dace_admin`) — every account with `judge = true`: id, email, cells judged, flagged, last activity.
  - `GET /api/dace/judges/{id}/judgements.csv` (requires `dace_admin`) — long format: `verb,feature,judgement,flagged,judged_at`, rendered from the DB on request, so it is always current and partial files are visible as judging goes on.
  - `GET /api/dace/judges/{id}/annotations.json` (requires `dace_admin`) — that judge's sentences and nominals, in the existing sidecar format.
- `users_guard.pb.js`: also pin `judge` and `dace_admin`.

### Judge — in this repo

- `package.json` += `pocketbase` 0.27.0 (dev); the build copies `pocketbase.umd.js` to `site/assets/pocketbase.js`, loaded by `judge/index.html` only. API base `https://compose.tstephen.com` (overridable with `?pb=http://127.0.0.1:8090` for local testing against a dev PocketBase).
- `src/judge-sync.js` (plain, shared-scope rules apply): PocketBase client, sign-in/register/sign-out, load the user's `dace_judgements` into memory, write-through on each judgement/flag/sentence/nominal, a retry queue and an "unsaved" indicator when the server can't be reached. No localStorage for judgements any more — the server is the source of truth, so two devices or two accounts never mix.
- `src/judge-app.jsx`:
  - Sign-in card (port of COMPOSE `dash.jsx` AuthView into the Reading Room look): Log in / Register tabs, email, password, invite code, no-email note. Signed-in accounts without `judge` see a short "this account isn't a judge" card with a sign-out button.
  - Queue: the same 24,596 cells, shuffled with a seeded PRNG keyed on the user's id, so each judge's order is random but stable across devices and reloads.
  - Header shows judged / remaining, the signed-in email and Sign out. `‹ ›` and the coverage map navigate the judge's own order; `U` jumps to the next unjudged.
  - Export menu keeps only the judge's own CSV (handy for them); Import and Reset go (Reset would now mean deleting server records).
  - `dace_admin` accounts get a "Judges" panel: the list from `/api/dace/judges` with per-judge CSV / annotations downloads.
- Docs: `CLAUDE.md` (where the backend lives, how to make a judge code), `DEPLOY.md` (the Judge depends on COMPOSE's PocketBase).

### Status

- [x] COMPOSE backend (migration 1751700008, `dace.pb.js`, guard; suite 243) — deployed 6 Oct 2026; judge invite code created.
- [x] DACE: SDK in `site/assets/`, `src/judge-sync.js`, sign-in/register card, server-backed judgements, per-judge order, judged/remaining, Judges panel with per-judge downloads. Tested in headless Chrome against a throwaway PocketBase: register → judge → backtrack → reload (same order, same position) → outage (unsaved — retrying) → recovery → admin panel.
- [x] Phone layout for the Judge (6 Oct 2026).
- [ ] Thomas: register his judge account, tick `dace_admin` on it, judge a few cells on the live site.
- [ ] Consolidation: designed in *Judgement data* below (7 Oct 2026).
- [ ] Aktionsart as a feature? `stative` is binary now; a categorical column (state / activity / achievement / accomplishment) like `factivity` would replace it and explain which frames sound off in the present tense. Thomas raised it 6 Oct 2026; not decided.
- [ ] Inter-judge agreement in the Judges panel: moved to *Judgement data* phase 3.

## Judgement data (October 2026)

Separate what judges *said* from what the dictionary *says*. Three layers:

1. **Judgement log** — every act of judging, append-only, on the server. Raw sentence responses, never feature values.
2. **Consolidation** — `npm run consolidate` turns the log, the judge register and Thomas's adjudications into cell values by a fixed rule.
3. **Master** — `data/predicates.csv` stays the wide, hand-readable file the build reads; a generated `data/cells.csv` says where every cell's value came from.

Why: today each judge has one overwritten record per predicate (history is lost), the sentence judged isn't stored although the frames keep changing (commits dd7289a, bd0f658), `weak_island`/`stative` store the flipped value rather than the response, and provenance (*est.*) is per row, not per cell.

### Decisions (proposed — Thomas to confirm)

- **Scale.** *(Reversed 22 Dec 2026: see* The 1–7 scale *below.)* Keep Acceptable / Marginal / Unacceptable and add **Can't judge** (needs context, can't get a reading). Not a 7-point scale: 22,400 cells per judge and a categorical dictionary don't justify it.
- **Thresholds.** A cell is *consensus* with ≥ 3 judges and ≥ 75 % of usable responses (Can't judge excluded) on one value. Set in `data/consolidation.json`, so they can change without code.
- **Frame versions.** By default only responses to the current version of a feature's frame count; older ones are kept and reported but not used.
- **Thomas as judge.** Counted like any other judge, but marked `author` in the register; consolidation reports author-vs-others agreement and can exclude the author (`exclude_author`, default false).
- **Publication.** The raw log stays on the server and in a gitignored local snapshot; the public repo gets `cells.csv` and aggregate statistics only. Publishing pseudonymised raw judgements later needs each judge's consent (asked in the profile card, phase 3).
- **Ethics.** If judges other than Thomas and named collaborators take part, check whether TCD needs ethics approval for collecting their judgements and profile data.
- **Gold cells, not the minimal pairs, as attention checks.** The minimal pairs are shown under every question, so they can't test anyone. Thomas picks ~100 uncontroversial cells as gold instead.

### Formats

**Event (server collection `dace_events`, export `events.csv`):**

```
event_id, judge, verb, feature, kind, response, item, frame_v, sentence, gold, repeat, at
```

- `judge`: pseudonymous code (`J01`, `J02`, …) — never the email in any export.
- `kind`: `judge` · `flag` · `unflag` · `sentence` · `nominal` · `note`.
- `response` (kind `judge`): `acceptable` · `marginal` · `unacceptable` · `cant_judge` · `clear` (undo). For `sentence`/`nominal`/`note` it holds the text.
- `item`: frame id, `<feature>:<table>` (e.g. `weak_island:base`, `that_omission:psych`, `extraposition:copular`; a later second lexicalisation gets `…:b`). `frame_v`: that item's version from `data/frames.lock.json` (0 = before versioning). `sentence`: the plain text shown.
- `gold` / `repeat`: the event was a gold cell or a test–retest repeat (phase 3).
- `at`: the server's time when the event arrived (backfilled events keep their original judgement time).
- A judge's current answer for a cell is their latest `judge` event for it; `clear` withdraws it.

**Judge register (`judges.csv`):** `judge, variety, linguist, author, consent_publish, joined, anchor_accuracy, retest_agreement`.

**Adjudications (`data/adjudications.csv`, committed, hand-edited):** `verb, feature, value, rationale, date`. Every by-hand decision, including overriding the judges.

**Cell provenance (`data/cells.csv`, generated, committed):** `verb, feature, value, status, n, agreement, frame_v`.
`status` ∈ `coded` (Thomas's pre-Judge coding) · `estimated` (imported, best guess) · `provisional` (judged, fewer than the minimum judges, unanimous) · `consensus` · `contested` (split; keeps its old value until adjudicated) · `adjudicated` · `lexical` (`phrasal`, `be_copula`) · `na` (copular n/a cells).

### Phase 1 — Backend (in `Vrier/compose`, `server/`) — done 7 Oct 2026 (COMPOSE S79)

- [x] Migration `1751700009_dace_events.js`: `dace_events` (append-only: own list/view/create for judges, no update/delete rules; `at` stamped by the server), `users` += `judge_code` (unique when set, pinned by `users_guard.pb.js`), `variety`, `linguist`, `consent_publish`, `profile_done`; `dace_judgements` closed to API writes and moved to cache format v2 (`r` = current responses, `notes`).
- [x] Backfill: existing judgements → `judge` events (`<feature>:legacy`, `frame_v` 0, original times); flags, sentences, nominals → events; 0/1/5 → acceptable / unacceptable / marginal, with `weak_island`/`stative` un-flipped only after the polarity fix (bd0f658, 2026-10-06T15:16:32Z). Judges coded in sign-up order. Checked on a seeded pre-migration database.
- [x] `dace.pb.js` (+ `dace_lib.js`): event validation, server time, lazy code for accounts made judges in the dashboard; cache upkeep after each event (repeats skipped); `/api/dace/events.csv`, `/api/dace/judges.csv` (codes only, no emails); per-judge `judgements.csv` in the event format; `/api/dace/judges` with code, profile and event counts; agreement on responses, Can't judge left out.
- [x] COMPOSE suite 251 → 283 checks.

### Phase 2 — Items and frame versions (this repo) — done 7 Oct 2026

- [x] Versions are **per item** (`<feature>:<table>`, 132 items), not per feature, so editing the psych `that_omission` frame doesn't retire the judgements on the base one. Event field `frame_v` is that item's version.
- [x] `src/frames.js`: `daceFrameSource(fk, levinClass, display)` → `{ item, tmpl }` (the one lookup), `daceFrameTemplates()`, `daceTestSentence(…, opts)` with `judge` (unstarred, that-omission without "(that)") and `plain` (text; psych voice lines joined with " | ") modes, and `daceTestItem(fk, levinClass, display)` → `{ item, frame_v, text }`. The Judge renders with the same judge mode, so the logged sentence is what the judge saw. Explorer and Judge output unchanged (checked on all 52,976 Explorer and 24,596 Judge renderings).
- [x] `data/frames.lock.json` (all items at v1) + `npm run frames:lock` (`scripts/frames-lock.mjs`, `scripts/lib/frames.mjs`): new item → v1, changed template → next version, removed item → `retired` (kept, since logged judgements name it). Versions baked into `data.js` as `DACE_FRAME_VERSIONS`.
- [x] `npm test`: templates match the lock; every one of the 22,400 judgeable cells has an item, a version and a clean plain sentence.
- Not covered by the lock: conjugation (`DACE_IRREGULAR`, doubling) and nominal forms can still change a sentence's text. The logged `sentence` field records the actual text, so consolidation can detect those changes if needed.
- Judgements made before phase 3 ships have no item or version; the backfill gives them `frame_v` 0.

### Phase 3 — The Judge — done 7 Oct 2026

- [x] `src/judge-sync.js`: `record(event)` applies the change locally and queues the event (sent in order, retried with back-off; a 400 is counted as *refused* rather than retried for ever); loads the v2 cache; `saveProfile`, `myEvents`, admin downloads.
- [x] `src/judge-app.jsx`: raw responses; **Can't judge** (key 9; the flag button spans the phone grid); flag note; the card no longer shows the cell's current CSV value (anchoring); gold cells from `data/gold.csv` moved forward one every 25 items in random order (`gold` on their events); test–retest *check items* after ~1 % of judgements, cells judged ≥ 1 day earlier, earlier answer hidden (`repeat`); profile card on first sign-in and in the menu; *My judgements* exports the judge's own event log; *Merged predicates.csv* removed.
- [x] Judges panel: code, email, variety, linguist tag, cells, flags, events, last activity, per-judge `events.csv` / `annotations.json`, all-judge `events.csv` / `judges.csv` / agreement CSV, and an agreement summary with pairwise figures.
- [x] Tested end to end in headless Chromium against a local PocketBase with the new migration: register → profile → judge with every key → flag + note → reload (state restored from the cache) → events and CSVs checked → admin panel; retest checked with the thresholds lowered; phone layout checked.
- Gold accuracy and retest agreement are computed in phase 4 (they need `data/gold.csv` and the whole log), not in the panel.
- **Thomas:** pick the gold cells (`data/gold.csv`: `verb,feature,expected`). Avoid predicates used in the minimal pairs.

### Phase 4 — Consolidation (this repo) — done 7 Oct 2026

- [x] `judgements/` gitignored; `data/consolidation.json` (`min_judges` 3, `majority` 0.75, `current_frames_only`, `use_legacy` true, `min_gold_accuracy` 0.8 once `min_gold_seen` 10 gold cells are answered, `author` [], `exclude_author` false); `data/adjudications.csv` (empty).
- [x] `scripts/lib/consolidate.mjs` (pure; the rules) and `scripts/consolidate.mjs` (`npm run consolidate [-- --dry-run] [--events path]`): latest non-repeat response per judge and cell; Can't judge counts in `cant` only; superseded frame versions dropped, legacy items kept unless `use_legacy` is false; judges excluded as author (if set) or on gold accuracy; decides adjudicated › consensus › provisional › contested (keeps value) › estimated / coded; rewrites feature cells through `src/csv-export.js` (byte-identical otherwise; *features estimated* dropped once no cell of the row is estimated); writes `data/cells.csv` and `judgements/contested.md`; prints per-judge gold accuracy and retest agreement, ordinal α, pairwise and author-vs-others agreement, and every changed value.
- [x] `scripts/lib/agreement.mjs`: Krippendorff's α (nominal / ordinal / interval) and pairwise agreement; `npm test` checks α against Krippendorff (2011)'s worked example (0.743 / 0.815 / 0.849, as in the `krippendorff` Python package).
- [x] First run with no judgements: `data/cells.csv` = 16,752 coded, 5,648 estimated, 1,892 lexical, 304 n/a; `predicates.csv` unchanged.
- [x] `npm test`: the rules on a fixture log (consensus, contested, inverted provisional, clear, Can't judge only, superseded vs legacy frames, repeat ignored, adjudication, gold exclusion, author exclusion, estimated note dropped), plus with no judgements the output reproduces `predicates.csv` byte for byte. A deliberate rule change (majority 0.6) makes it fail.
- Checked on a real event log from the end-to-end test run.

### Phase 5 — Build and Explorer — done 7 Oct 2026

- [x] `scripts/lib/data.mjs` reads `data/cells.csv`: `p.st` (one letter per binary column: a k p x e c l n) and `p.jn` (`{ feature: [judges, agreement] }` for judged cells); counts and the thresholds become About-page placeholders. `/data/cells.csv` is published beside `predicates.csv`.
- [x] Explorer: a marginal value (5) is a half-filled dot (the open *Interface* item); provisional cells get a dotted ring, contested a red ring, adjudicated a thin ring; the dot's title (matrix) or the feature tooltip (reader) says where the value came from, with judges and agreement. Unjudged cells look as before, and the row-level *est.* marker stays.
- [x] `npm test`: `cells.csv` row-for-row against `predicates.csv`, lexical / n/a statuses, estimated only on *features estimated* rows; `adjudications.csv` names judged cells with 0/1/5 and a rationale.
- [x] `docs-src/about.md`: *How values are decided*, with the thresholds and counts filled from the data.

### Phase 6 — Docs — done 7 Oct 2026

- [x] `CLAUDE.md`: layout rows for `cells.csv`, `adjudications.csv`, `consolidation.json`, `gold.csv`, `judgements/`; the *Bring in judgements* task is now download → `npm run consolidate` → adjudicate → rebuild → commit; never edit a judged cell by hand.

### Order of work

All six phases are done (7 Oct 2026). What's left is Thomas's: pick the gold cells, set `author` in `data/consolidation.json` to his judge code, fix the frames below, and start judging.

### Derived nominal card (8 Oct 2026)

- [x] The `derived_nominal` question is a plain **Yes / No** (keys 1 / 0; Marginal, Can't judge and the example-sentence box are gone from that card). Yes and No are logged as `acceptable` / `unacceptable`, so the server and consolidation are unchanged (not inverted: Yes = 1). After Yes the card stays put and the judge types one or more nouns (one box each, *+ another form*; Enter or *Next ›* moves on), saved as one comma-separated `nominal` event; changing Yes to No withdraws them. The frame and the box no longer show DACE's own candidate nominal (`her ___ that he left`), which would give the answer away; the template is unchanged, so its version stays 1.

### Frame review (8 Oct 2026)

Every judged frame was rendered for one predicate of each class and checked for five problems. All fixed; changed templates got new versions (`npm run frames:lock`), so judgements on the old ones are kept but left out of consolidation.

- **Not an acceptability question.** `neg_raising` is now a *meaning* question: the two sentences one above the other, "can it mean", Yes / No / Can't tell (logged as acceptable / unacceptable / cant_judge, Yes = 1). The psych frame uses ≈ like the others; tell verbs get a recipient. `stative` for psych verbs is "She is being [VN] that he is there." (like the copular frame).
- **Answer given away.** `stative` for implicatives: "She is [VG] to escape." (no "progressive OK").
- **Finite and infinitival clauses (open, 23 Dec 2026).** `neg_raising`, `weak_island` and `npi_licenser` use a that-clause for every predicate, so the desideratives are tested on a clause they resist (*She didn't want that he'd come*). For `weak_island` a bad that-clause also looks like an island. Plan: infinitival sentences for the desid table (*She didn't want to leave*; *How did she want to fix it?*). `factivity` and `veridicality` hold one value per predicate although *remember that* and *remember to* differ; `extraposition` uses an infinitive in the desid, dir and impl tables.
- **Several sentences in one item.** `comp_interrog`: whether only (matches the 0s on emotive factives; *who* and *who to* have their own features, `comp_wh` and `comp_wh_inf`, since 23 Dec 2026, and *whether* is finite in every table); `pro_complement`: "She [VD] so."; `np_comp_alt` (say): "the decision"; `comp_bare_inf` (perception): "She [VD] [him cross the road]."; `raising` (raise class): the expletive sentence only; psych `that_omission` and `comp_inf` use the adjectival passive, `comp_gerund` the active (which matches the 0s); `derived_nominal` desiderative "her ___ to leave", directive "her ___ that he leave".
- **Two features, one sentence.** `comp_inf` is now a subject-control frame ("She [VD] [to lock the door]"; say verbs "to have seen him"); `ecm` uses an expletive object ("She [VD] [there to be a problem]": ECM vs object control), except desideratives, which take expletive objects too and get the passive ("He was [VN] [to leave]"); `ditransitive` for desiderative, directive and implicative verbs takes a recipient and a finite clause; perception `comp_small_clause` is a verbless AP ("She [VD] [him angry]"), so it no longer repeats the bare infinitive. The perception `comp_inf` override is retired (the base frame applies).
- **Acceptability can't show the feature.** `raising` is "There [VD] to be a problem." for every class ("There was [ADJ] to be a problem." for copular), so control verbs no longer pass. The psych `ditransitive` override is retired. `extraposition` was left as it is: "It V-ed her that S" is the subject-extraposition diagnostic of §13, and its badness for non-psych verbs is intended.
- Things the new frames will probably change once judged, worth knowing in advance: copular `comp_inf` (*be glad to…* reads fine, most are coded 0); perception `comp_inf` (overhear, perceive, witness are coded 1, the control frame will say 0) and `comp_small_clause` (hear, feel are coded 1; the doc's §5 counts perception bare infinitives as small clauses, the glossary definition says verbless); `stative` for *think* ("She is thinking that…" is fine).

### Object-taking verbs (8 Oct 2026)

- [x] Verbs that need a direct object before the clause got object-less frames wherever their class table had no recipient version, so the sentence failed for the wrong reason (*What did she fool that he bought?*, *She reminded that anyone left*). Found in the LLM pilot. Fixed in two parts: the tell table now covers `weak_island`, `npi_licenser`, `comp_exclamative`, `stative` and `content_noun_fact` with the object in place; and `DACE_OBJECT_REQUIRED` (18 verbs from Say, Confess and Lie) moves those verbs onto the tell table for every feature. New items at v1; 444 Judge cells changed sentence, and judgements on their old items drop out of consolidation as usual.
- Left alone on purpose: `ecm`, `comp_small_clause`, `comp_bare_inf` (the object slot is the construction), `raising` (expletive subject), `comp_for_to`, `comp_poss_ing`; Order-class *force* / *exhort* (the dir table's infinitival frames already have the object).
- [x] The converse: Tell-class verbs that take no bare object (*swear*, *vow*, *pledge*, *confide*, *demonstrate*, *get across*, *get through*) got one in every tell frame (*She swore him the meeting was cancelled*). `DACE_NO_BARE_OBJECT` moves them to the say table. Verbs with an optional object (*promise*, *signal*, *threaten*, *warn*, *advise*, *caution*) stay on tell.
- Prepositions are deliberately left out of the frames (*inform him the news*, not *of the news*): the test is the bare construction.
- [x] *disappoint*, *dissatisfy*, *relieve* moved from Confess (4.3) to Amuse (3.1): they are psych-causatives (*It relieved her that…*) and now get the psych frames.

### Psych verbs in the passive (8 Oct 2026)

- [x] Amuse-class (3.1) verbs have an experiencer object, but nine features fell back to the base frames and put the experiencer in subject position (*She depressed that anyone left*, *She awed that…*); the LLM judge flagged several. The psych table now covers every judged feature: a clause, question or quote goes with the adjectival passive, like the copular *be_* predicates (*She was depressed that anyone left*, *What was she depressed that he bought?*, *She wasn't depressed he'd come ≈ …*); the active stays only where the stimulus is the subject (*The news / The fact that he left / His leaving / Leaving early depressed her*), for subject extraposition (*It depressed her that…*) and for the ditransitive. The "It V-ed her whether / so / him leave …" frames moved to the passive too. Changed items have new versions, so judgements on the old sentences drop out of consolidation. The Explorer's test sentences follow automatically.
- Headwords stay as the verb (*depress*), not *be depressed*.

### LLM judge (8 Oct 2026)

- [x] In-chat pilot (26 cells, one context): useful for finding frame problems, not as data (answers drift once a pattern is spotted). Led to the object-taking-verb frame fixes above.
- [x] ~~API batch workflow~~ dropped (8 Oct 2026): Thomas won't pay for API usage. Replaced by a claude.ai artifact that asks Claude on his plan (`sample`, most capable tier): all cells, slowly; 10 unrelated cards per request; 3 passes per cell with different groupings; answers in the artifact's database, exported as events for judge `LLM01`. Card text moved to `src/judge-card.js` so the Judge and the prompt share it.
- [x] Consolidation leaves LLM judges out (register variety "LLM: …"; `include_llm`, `exclude` in `data/consolidation.json`) and reports their agreement with the human majority.
- [x] Page tested in headless Chromium against a stubbed runtime: run, unreadable answer, rate limit, resume, export; consolidation on the export (LLM excluded, retest reported, nothing changed). The Judge's cards render as before.
- [x] First 3 blocks (90 cells) run 7 Oct: all three passes agreed on 73; flags found the psych-frame problem above.
- [x] Page storage made independent of the build (8 Oct): answers keyed by verb|feature with the item and version they were given on, a per-feature index of finished cells, so a frame change re-asks only the changed cells. The first 90 answers were migrated (82 still current, 8 to be asked again).
- [x] 8 Oct: the page never requests the most capable (`complex`) tier any more; it uses `default`, as judge `LLM02`. The 90 complex-tier answers stay as `LLM01`.
- [ ] Thomas: carry on in blocks; read the flagged notes now and then.
- Pace: a request on the most capable tier takes up to a minute or two and judges ten cells once, so the whole grid (747 blocks × 9 requests) is a long, intermittent job bounded by plan limits.
- [ ] The `claude@dace.com` judge account made for the API plan is unused: delete it in the PocketBase dashboard.

## The 1–7 scale and the modal features (December 2026)

**Decided by Thomas, 22 Dec 2026.** (1) A 7-point scale. (2) Neg-raising is rated too; the derived nominal stays Yes / No. (3) The reference pair is on every card. (4) A *better on another reading* tick. (5) The LLM judge is three different models. (6) LLM values are the dictionary's first pass, to be replaced by people's. (7) Cut-offs wait for the data; his present view of a 5 is "acceptable, but maybe ?". (8) Middling gold cells as well as clear ones, to catch drift.

This reverses the October decision against seven points. Reasons: most of the interesting cells were landing in *marginal*, where three points can't separate them; his own judgement rounds already use 1–7; and no judged value was in the dictionary yet. Only the ends of the scale are labelled.

- [x] October's post-pilot frames, which had never reached GitHub, restored from the chat they were made in.
- [x] COMPOSE (S128): migration `1751700013`, responses 1–7, kinds `reading` / `unreading`, keys with a `.sense` suffix (`worry.oe`, refused until then), agreement within one point.
- [x] The Judge: scale, keys (1–7, 9, R, F, U), anchors, retest half on anchors, `harm_*` cards gated on the judge's own rating, coverage map shaded by rating.
- [x] Nine modal columns (§28), scope file, frames, glossary, the derived modal profile.
- [x] Consolidation: median, mean and sd in `cells.csv`; `cutoffs: null` keeps every value where it is.
- [x] The LLM judge's page for three models (run 3).
- [ ] Run 3: the anchors first, then compare the models before the full run.
- [ ] Thomas rates the anchors; `data/gold.csv` from his ratings.
- [ ] Cut-offs from the data; then `llm_first_pass`, and whether it may overwrite values he coded by hand.
- [x] A hand-coded column for ordering (`ordering`: preference / likelihood / none, §37), first pass; the modal profile is not the same property (§36).
- [x] `ordering` for the other emotive and psych-causative predicates: preference by default, after Uegaki & Sudo (2019), with exceptions.
- [ ] `ordering` for the cognitive, communicative, evidential, perception and imaginative predicates (*doubt*, *suspect*, *be likely* …).
- [ ] `degree_mod` (*very much*) was left out: *believe*, *suspect* and *doubt* all passed it in the pilot.
- [ ] Frame ideas from run 2 not acted on, e.g. extraposition n/a outside psych, stimulus and raising predicates.

## After the three-model run (December 2026)

Run 3 finished on 23 Dec 2026 (82,076 cells; analysis in `notes/llm-run3-2026-12.md`). The fixes it called for go in three rounds, so that every change to a card's wording lands before one re-run of the LLM judge and before people judge.

**Round 1 (mechanical).**

- [x] The run stored in `data/cells.csv` as each cell's model median. No value changed: the cut-offs are unset.
- [x] The that-clause gate: seven cards wait for `comp_that` (pass mark 3, as for the harmonic cards).
- [x] *sink in, get around, go around, get out, happen* to the raising table.
- [x] *be unanimous* with a plural subject.
- [x] Extraposition n/a outside the psych, stimulus and raising tables and the adjectives (613 cards), except eleven verbs with an experiencer object. Nine verbs coded for object extraposition (*stand it that…*) stay judged on the old frame: they need a frame of their own.
- [x] Deontic scope: 172 → 131 predicates.
- [x] The modal profile "unexpected" renamed "necessity only".

**Round 2 (lists to check, decisions, one re-run).**

Built on branch `round2-fixes` (23 Dec 2026). The lists are first passes for Thomas to check: `notes/round2-lists.md`.

- [x] Subclasses: a class in `src/levin_classes.js` may name a `parent`. Confess (4.1.1) and Lie (4.1.2) are subclasses of Say (they were 4.3 and 4.4); new subclasses Manner of Speaking (4.1.3, 65) and Emotive Adjectives (2.1.1, 68). A subclass takes its class's frame table, and its members count as members of the class in the Explorer's filter, counts and cards.
- [x] 59 unclassified communicative verbs classified: 30 to Manner of Speaking, 29 to Say; *fib* to Lie; *advocate* to Order.
- [x] 8 verbs that need a person before the clause to the tell table: *email, fax, josh, phone, radio, teach, telegraph, text*.
- [x] A future clause (`+fut` items) for 11 forward-looking verbs (`DACE_FUTURE`) and for the frames the desiderative table takes from the base table.
- [x] 12 mandative Say verbs to Order (*ensure* stays: it rates 6 with the indicative). The frames the directive table takes from the base table get the mandative clause (`+mand` items). Directive verbs with no addressee (`DACE_NO_ADDRESSEE`) have their infinitive tested without an object.
- [x] A frame for extraposition from object position (*She admired it that…*, *She couldn’t stand it that…*) for the nine verbs coded for it.
- [x] Adjectives: the gerund, noun phrase, possessive gerund and content noun are tested with the adjective's own preposition (`DACE_ADJ_PREP`, one item per preposition).
- [x] Psych verbs: the four column definitions say that the stimulus in subject position counts. Amuse is not divided: the factive passive column records whether the participle takes a clause.
- [x] 1,652 cards changed and 16 went (29,063 → 29,047). No value changed.
- [x] Pushed on 23 Dec 2026 (`b8ab4e2`) and the LLM page updated. The lists went live as first passes.
- [ ] Thomas checks the lists (`notes/round2-lists.md`).
- [ ] Open: four adjective anchors (*be sorry, be angry* + noun phrase, *be aware* + gerund, *be nervous* + possessive gerund) now test the preposition frame, so their October answer in `data/gold_candidates.csv` no longer describes the sentence.

**After round 2 (23 Dec 2026, Thomas's decisions and the simple recodes).**

- [x] *be angry, be furious, be mad, be jealous* are factive: recoded (factive, veridical) and moved from Fear to Emotive Adjectives (72).
- [x] *confess* and *concede* moved from Say to the Confess subclass (47). *confess* is still coded non-factive.
- [x] The raising column covers the passive (§14). Outside the raising and implicative tables the card is *There was [VN] to be a problem* (item `raising:passive`, 559 predicates); four verbs that raise in the active keep the active frame (`DACE_ACTIVE_RAISING`). 27 textbook passive raisers are coded 1 from the literature, before any rating.
- [x] *show* has its participle *shown*. Its factive passive was rated by the models as *was showed*; that one rating is stale.
- [x] The simple recodes: 194 values, each in `notes/recodes-2026-12.csv` with its basis. 158 are cells in thirteen short columns where all three models were at one end (6 or 7, or 1 or 2) and the coding at the other; five such cells are held back for Thomas (`notes/recodes-2026-12-held.csv`). The large columns wait for the cut-offs.

**Round 3 (values).**

- [x] Short hand recodes (above).
- [x] The second pass of run 3 (24 Dec 2026: 12,973 answers on the changed cards) is stored in `data/cells.csv` and written up in `notes/llm-run3b-2026-12.md`. Every card then had three ratings, bar the gated ones.
- [x] After it (24 Dec 2026), the frames it showed to be wrong:
  - Questions after an emotive adjective or a psych participle carry the preposition (*She was surprised at [who had left]*; Thomas: "surprise needs at"): *whether*, *who* and *who to*, 153 adjectives and 161 psych verbs. A psych participle takes its adjective's preposition, or *by* (126 of them).
  - *mandate* and *prescribe* have the infinitive with an object again; *expose* takes no person before its clause.
  - *exhort, force, permit, authorize* keep their person in every frame (`DACE_DIRECTIVE_OBJECT`); *authorize* moved from Say to Order. The other directive verbs take a bare that-clause at 5 or more and were left alone.
  - The infinitive is n/a for *sink in, get around, go around, get out, follow*.
  - Manner-of-speaking verbs take *the news* as their noun phrase.
  - 1,138 cards changed, 13 went and 2 came (29,047 → 29,036).
- [x] The third pass (24 Dec 2026, evening: 3,350 answers) is stored in `data/cells.csv` and written up in `notes/llm-run3c-2026-12.md`. With the preposition 65 adjectives and 42 psych participles take *who* (5 and 0 before). To do: the noun phrase and the gerunds of *exhort, force, permit, authorize* back to the directive table; 17 more strict recode candidates.
- [x] After the third pass: the noun phrase and the two gerunds of *exhort, force, permit, authorize* are back on the directive table (12 cards to ask again), and 16 more values on the strict rule (*whether* to yes for ten adjectives and psych verbs of uncertainty and worry). *permit* with the subjunctive is held back.
- [ ] A review of the classes against the ratings is in `notes/class-review-2026-12.md`: what holds up (Manner of speaking, the adjective classes, Amuse), what does not (Fear, Confess, Lie, the edge of Conjecture), 34 predicates that fit another class, six groups among the 70 unclassified adjectives. Nothing in it has been applied.
- [x] Thomas, 24 Dec 2026: derived nominals are not gradient and need not go to human judges. The nominal card is answered by the models only (`DACE_MODELS_ONLY`); people are asked 28,063 cards.
- [x] Thomas, 24 Dec 2026: a predicate may be in more than one class. Built as a home class plus `also` lists. A first pass of eleven: *wail, groan, sigh* also Manner of speaking; *grumble, complain* also Say; *expect* also Want; *imagine* also Conjecture; *implore* also Order; *notify* also Tell; *insult* also Amuse; *spot* also Discover. No card changes. Not done: plain moves (*presume* to Conjecture) and the groups among the unclassified adjectives (`notes/class-review-2026-12.md`).
- [x] 244 more values on the strict rule (`notes/recodes-2026-12.csv` now has 438), 196 of them cells of adjectives now tested with a preposition. *hope* as stative is held back.
- [x] A class pass over every predicate (24 Dec 2026; `notes/class-pass-2026-12.md`, one row a predicate in `notes/class-pass-2026-12.csv`). 64 moved to another home class, 113 of the 120 with no class were given one (7 are left), and 81 predicates are in a second class (11 before). `semantic_class` follows the home class (65 changed). 351 cards changed and 13 came (8 went): 29,036 → 29,041. Not done, for Thomas: 63 predicates whose factivity coding disagrees with their class (42 of them from this pass), and two groups the scheme has no class for (inquiry verbs, judging verbs).
- [x] Thomas, 24 Dec 2026: four new tests and two derived features. `infer_pos` and `infer_neg` (is the clause true if the sentence, or its negation, is?), `slifting`, `impersonal_passive`, `content_noun_claim`: 4,455 cards (29,041 → 33,496; 32,523 for people), all blank until judged. No existing card or prompt changed. The Explorer has a label for the clauses a predicate takes, with a filter, and the most similar predicates.
- [ ] Run 4 of the LLM judge: every card afresh (`LLM41`–`LLM43`; set up 24 Dec 2026 at Thomas's request). When it is done: store it, compare it with run 3 card by card, then the cut-offs.
- [ ] After the next run: compare `infer_pos` and `infer_neg` with the coded factivity and veridicality, first for the 63 predicates in `notes/class-pass-2026-12.csv`.
- [ ] Two cards on at-issueness (Jan 2027): `main_point` and `infer_question`, 990 cards (33,496 → 34,486; 33,513 for people), with the papers in §§7, 18 and 22. Run 4 was set up before them, so the LLM page has to be rebuilt and republished before it asks them.
- [x] Audit of all the tests for confounds (1 Jan 2027). Faulty sentences mended: exclamatives after emotives get their preposition (311 cards), 57 noun-phrase cards get a noun that suits the predicate, six gerunds lose the perfect, four adjectives take their questions bare (12 cards). The truth cards are n/a for the 32 directive verbs (34,486 → 34,422; 33,449 for people). The models' medians on the 386 changed cards were taken out of `data/cells.csv`, since they were for the old sentences. No prompt changed. Text corrected in §§1, 3, 4, 6, 7, 10, 11, 13, 15–24.
- [x] Review of the whole site (1 Jan 2027; Project doc `dace-site-review.md`) and the fixes that needed no decision: `verb_classes.md` (section numbers, false stars, Levin's numbers, class claims that were too strong), what was left in `alternations.md` (examples renumbered 1–96), two tooltips, made-up nominals, British spellings in search, an address for every predicate, Matrix and the list from the keyboard, the phone layout, contrast, CC BY 4.0. Thomas: the dots stay categorical, and nothing public mentions the models yet.
- [ ] From that review, for Thomas: factivity codings that contradict the definitions (33 semi-factives coded non-veridical; *be sure, be certain, be convinced, prove, turn out, emerge, transpire, follow* factive; *confess* non-factive); the consent text (still `draft-4`); a software licence; a page for mistyped addresses (needs the Caddyfile).
- [ ] From the same audit, for Thomas: the list of nouns (`DACE_NP_NOUN` in `src/frames.js`); two possible cards (*whether* under negation, a strong polarity item); *stative* for the communicative verbs; *anti-veridical* for *deny* and *doubt*; the exclamatives have *is* after a past verb (changing it would ask about 950 cards again).
- [ ] The semi-factive predicates want a check: of the 68, many are neither discovery nor perception predicates (*fax, praise, educate, cringe, consent*).
- [ ] Derived nominals (a list for Thomas to check); cut-offs; first pass; `ordering` for the *might*-only predicates.

## Two kinds of judge (December 2026)

Thomas, 28 Dec 2026: paid judges rate every card; others get a lighter login and cards at random, with their answers kept apart but usable in statistics; volunteers can be anonymous. How it works is in `CLAUDE.md`, *Volunteers*.

- **One log, two sets of files.** A tier on the account (`users.dace_tier`) decides which download, register and list a judge is in. A second collection would have doubled the validation.
- **Random, but the least answered first, from a pool.** Three ratings of all 32,523 cards (33,449 since Jan 2027) would take about 5,700 rounds; of the pool's 1,761 about 310, and more for the cards that wait for another.
- **Shared anchors** link people who have no other card in common.
- **The reward is a sentence that gains a clause** at milestones, and a bar for everyone together. Right / wrong marks, other people's ratings and rankings are left out: each would change the ratings.
- [x] DACE: rounds, plain cards, consolidation, pool, invites by QR code (28 Dec 2026).
- [x] COMPOSE: migration 1751700023 and `dace_volunteers.pb.js` (COMPOSE S225, 28 Dec 2026).
- [x] Ethics approval (Thomas, 28 Dec 2026).
- [ ] The consent text checked against the approved one (`CONSENT_VERSION` still says draft), then the record `VOLUNTEER` in `invite_codes`, which opens sign-up (volunteers type no code since 29 Dec 2026).
- [ ] Thomas rates the gold candidates: `data/gold.csv` is empty, so nobody, on the panel or not, is checked on attention yet.
- [x] The panel sees the plain card too (Thomas, 28 Dec 2026). The models do not yet: with the next prompt.
- [ ] After LLM run 4: `npm run volunteer-pool` again.

### Later

- Second lexicalisations (`…:b` items) for contested cells only.
- Context sentences before the test sentence for `factivity`- and `veridicality`-type diagnostics.
- A pseudonymised release of the event log, for judges who consented.
