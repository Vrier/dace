// judge-app.jsx — the DACE judgement tool, behind a login.
// The judge rates the test SENTENCE from 1 to 7 (keys 1–7; 9 can't judge). R marks
// that it is better on another reading than the one asked about, F flags the cell for
// review (with an optional note). Ratings are logged raw, with the frame item and
// version and the exact sentence shown (daceTestItem, frames.js); turning them into
// feature values — cut-offs, inverting weak_island and stative — happens at
// consolidation (PLAN.md, "The 1–7 scale"). Three-point answers from before the scale
// stay on the server but no longer count as judged here.
// The derived nominal is not asked here (DACE_MODELS_ONLY). A judge can also write an
// example sentence of their own for each predicate.
// Every change is appended to the judge's event log on the server through
// judge-sync.js (window.DACE_SYNC); nothing is kept in this browser. Each judge
// works through the cells in their own fixed random order (seeded by account),
// with the anchor cells (data/gold.csv, data/gold_candidates.csv) spread through it,
// and about one judgement in RETEST_EVERY is followed by a test–retest repeat of an
// older cell. A harmonic-modal card (§§28–35) comes after the sentence with the modal, and
// only if this judge rated that sentence DACE_GATE_MIN or more.

const { useState, useEffect, useMemo, useRef, useCallback } = React;

const SYNC = window.DACE_SYNC;
const GOLD = window.DACE_GOLD || {};       // "verb|feature" -> expected response (data/gold.csv)
const ANCHORS = window.DACE_ANCHORS || { clear: [], middling: [] }; // cells every judge meets early (data/gold_candidates.csv)
const ANCHOR_KEYS = new Set([...Object.keys(GOLD), ...ANCHORS.clear, ...ANCHORS.middling]);
const CLEAR_KEYS = new Set([...Object.keys(GOLD).filter((k) => GOLD[k] !== "marginal"), ...ANCHORS.clear]);
const ANCHOR_START = 10;                    // the queue opens with this many clear cells: the ends of the scale
const ANCHOR_EVERY = 25;                    // then one anchor per this many items, until they run out
const RETEST_EVERY = 50;                    // about one repeat per this many judgements
const RETEST_MIN_AGE = 24 * 3600 * 1000;    // only cells judged at least a day ago
const FEATURES = window.DACE_BINARY_COLS;
const PREDS = window.DACE_PREDICATES;

function jkey(verb, feature) { return verb + "|" + feature; }

// phone layout below 700px: the scale and what is under it stand at the foot of the
// screen, in reach of the thumb (judge.css, @media (max-width: 700px))
const NARROW_MQ = "(max-width: 700px)";
function useNarrow() {
  const [n, setN] = useState(() => window.matchMedia(NARROW_MQ).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_MQ);
    const h = (e) => setN(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return n;
}

const QUEUE = (() => {
  const q = [];
  for (const p of PREDS) for (const fk of FEATURES) {
    if (window.DACE_UNJUDGED.includes(fk)) continue;       // lexical facts settled in the CSV (phrasal, be_copula)
    if (window.DACE_MODELS_ONLY.includes(fk)) continue;    // the derived nominal: the models answer it, people are not asked
    if (window.daceInapplicable(p.verb, fk)) continue; // verbal-only features on copular predicates
    q.push({ verb: p.verb, display: p.display, feature: fk, originalValue: p[fk], levin: p.levin_class, ahg: p.semantic_class, p });
  }
  return q;
})();
const TOTAL = QUEUE.length;
const QUEUE_INDEX = Object.fromEntries(QUEUE.map((it, i) => [jkey(it.verb, it.feature), i]));

// per-judge order: a Fisher–Yates shuffle of the queue indices driven by a small
// seeded PRNG (mulberry32) keyed on the account id — random, but the same on every
// device and visit, so "next unjudged" and ‹ › always mean the same thing.
// Queue order is a per-account preference kept in this browser (it isn't data):
// "random" (default) or "csv" — straight through predicates.csv, feature by feature.
function orderPrefKey(userId) { return "dace_judge_order_" + userId; }
function loadOrderPref(userId) { try { return localStorage.getItem(orderPrefKey(userId)) === "csv" ? "csv" : "random"; } catch (e) { return "random"; } }
function saveOrderPref(userId, mode) { try { localStorage.setItem(orderPrefKey(userId), mode); } catch (e) { /* ignore */ } }

function judgeOrder(seedText) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  const rnd = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const order = QUEUE.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}

// random order with the anchor cells moved forward: ANCHOR_START clear ones to open
// with, then one every ANCHOR_EVERY items
function withAnchors(order) {
  const keyOf = (qi) => jkey(QUEUE[qi].verb, QUEUE[qi].feature);
  const anchors = order.filter((qi) => ANCHOR_KEYS.has(keyOf(qi))), rest = order.filter((qi) => !ANCHOR_KEYS.has(keyOf(qi)));
  const out = anchors.filter((qi) => CLEAR_KEYS.has(keyOf(qi))).slice(0, ANCHOR_START);
  const later = anchors.filter((qi) => !out.includes(qi));
  let g = 0;
  for (const qi of rest) {
    out.push(qi);
    if (g < later.length && out.length % ANCHOR_EVERY === ANCHOR_EVERY - 1) out.push(later[g++]);
  }
  while (g < later.length) out.push(later[g++]);
  return out;
}
// The card a cell waits for (window.daceGate: a harmonic card waits for its sentence with
// the modal, a card built on the that-clause for the plain clause). Anchors never wait:
// every judge meets all of them.
const gateDep = (verb, fk) => (ANCHOR_KEYS.has(jkey(verb, fk)) ? null : window.daceGate(verb, fk));
// a gated card never comes before the card it depends on: swap the two
function gatesInOrder(order) {
  const pos = new Array(order.length);
  order.forEach((qi, i) => { pos[qi] = i; });
  for (const it of QUEUE) {
    const dep = gateDep(it.verb, it.feature);
    if (!dep) continue;
    const h = QUEUE_INDEX[jkey(it.verb, it.feature)], d = QUEUE_INDEX[jkey(it.verb, dep)];
    if (h === undefined || d === undefined || pos[h] > pos[d]) continue;
    [order[pos[h]], order[pos[d]]] = [d, h];
    [pos[h], pos[d]] = [pos[d], pos[h]];
  }
  return order;
}
function makeOrder(mode, userId) { return mode === "csv" ? QUEUE.map((_, i) => i) : gatesInOrder(withAnchors(judgeOrder(userId))); }

// a gated card's standing for this judge: "ask", "wait" (the card it depends on isn't
// rated yet) or "out" (that one was rated below DACE_GATE_MIN, or couldn't be judged)
function gateOf(verb, fk, judgements) {
  const dep = gateDep(verb, fk);
  if (!dep) return "ask";
  const r = judgements[jkey(verb, dep)];
  if (r === undefined) return "wait";
  return Number(r) >= window.DACE_GATE_MIN ? "ask" : "out"; // can't judge → NaN → out
}
const GATED = QUEUE.filter((it) => gateDep(it.verb, it.feature));

// the judge's cache (verb -> data, format v2) flattened to the maps the UI works with
function flatten(records) {
  const judgements = {}, times = {}, flags = {}, readings = {}, notes = {}, sentences = {}, nominals = {};
  for (const [verb, d] of Object.entries(records)) {
    for (const [fk, v] of Object.entries(d.r || {})) if (window.daceIsResponse(fk, v)) { judgements[jkey(verb, fk)] = v; times[jkey(verb, fk)] = (d.t || {})[fk]; }
    for (const fk of Object.keys(d.flags || {})) flags[jkey(verb, fk)] = true;
    for (const fk of Object.keys(d.alt || {})) readings[jkey(verb, fk)] = true;
    for (const [fk, n] of Object.entries(d.notes || {})) notes[jkey(verb, fk)] = n;
    if (d.sentence) sentences[verb] = d.sentence;
    if (d.nominal) nominals[verb] = d.nominal;
  }
  return { judgements, times, flags, readings, notes, sentences, nominals };
}

function downloadBlob(text, filename, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
function csvq(s) { s = String(s == null ? "" : s); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
// the judge's own event log, in the server's events.csv format
// (/api/dace/judges/{id}/judgements.csv)
async function exportOwnCSV(code) {
  try {
    const evs = await SYNC.myEvents();
    const rows = ["event_id,judge,verb,feature,kind,response,item,frame_v,sentence,gold,repeat,at"];
    for (const e of evs) rows.push([e.id, code, e.verb, e.feature, e.kind, e.response, e.item, e.frame_v, e.sentence,
      e.gold ? 1 : 0, e.repeat ? 1 : 0, String(e.at || "").replace(" ", "T")].map(csvq).join(","));
    downloadBlob(rows.join("\n") + "\n", "dace_events_" + (code || "mine") + ".csv", "text/csv");
  } catch (e) { alert(SYNC.errorMessage(e)); }
}
function exportOwnAnnotations(type, map) {
  const payload = { _dace: type, version: 1, exported: new Date().toISOString(), data: map };
  downloadBlob(JSON.stringify(payload, null, 2), "dace_" + type + ".json", "application/json");
}

// dropdown menu
function Menu({ label, primary, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="menu" ref={ref}>
      <button className={"ta" + (primary ? " primary" : "")} onClick={() => setOpen((o) => !o)} aria-expanded={open}>{label}</button>
      {open && <div className="menu-pop">{items.map((it, i) => it.heading
        ? <div key={i} className="menu-heading">{it.heading}</div>
        : <button key={i} className="menu-item" onClick={() => { it.fn(); setOpen(false); }}>{it.label}</button>)}</div>}
    </div>
  );
}

// The face of a card, the same for the panel and the volunteers: the question and the
// sentence, with none of the theory (the plain card, src/judge-card.js). The question is
// set against the foot of a space of fixed height, so that every sentence starts in the
// same place and the eye need not look for it.
const CHECK_AS = "comp_inf"; // the card whose question and reference pair an attention check borrows
function CardFace({ item }) {
  // an attention check (judge-rounds.js) looks like any card that asks how natural a sentence is
  const fk = item.check ? CHECK_AS : item.feature, type = window.daceQuestionType(fk);
  let html = item.check ? item.check.html : window.dacePlainSentence(window.daceTestSentence(fk, 1, item.levin, item.display, null, { judge: true }));
  // a card with two sentences shows them one above the other
  const two = window.DACE_TWO_SENTENCES.has(type);
  if (two) html = html.replace(window.DACE_JOIN, (m, at, all) => `${all[at - 1] === "?" ? "" : "."}</div><div class="test-mean">${{ same: "Compared with", meaning: "Can it mean", infer: "Is this then true?", ask: "Does the speaker take this to be true?" }[type]}</div><div class="test-line">`);
  // the question itself in ink, what else is said about it softer
  const q = window.dacePlainQuestion(fk, item.display).replace(/[^.?]*\?/, (m) => "<strong>" + m + "</strong>");
  return (
    <div className="face">
      <div className="face-q"><div dangerouslySetInnerHTML={{ __html: q }} /></div>
      <div className={"said" + (two ? " two" : "")}>
        <div dangerouslySetInnerHTML={{ __html: html }} />
        {item.p.gloss && <div className="said-gloss"><b>{item.display}</b> here: {item.p.gloss}</div>}
      </div>
    </div>
  );
}

// The scale: seven equal parts of one strip, none coloured, with what 1 and 7 mean and an
// example near each at its own end. The strip stands at the same height on every card.
function Scale({ fk, shown, onJudge }) {
  const s = window.daceCardScale(fk), pair = window.dacePlainPair(fk);
  return (
    <div className="scale" role="group" aria-label={`Rating from 1, ${s.lo}, to 7, ${s.hi}`}>
      <div className="ends">
        <div><b>1</b> {s.lo}{pair && <span className="eg"><i>near 1</i> {pair.bad}</span>}</div>
        <div><b>7</b> {s.hi}{pair && <span className="eg"><i>near 7</i> {pair.good}</span>}</div>
      </div>
      <div className="ruler">
        {["1", "2", "3", "4", "5", "6", "7"].map((r) => (
          <button key={r} type="button" className={"sb" + (shown === r ? " on" : "")} aria-pressed={shown === r}
            onClick={(e) => { e.currentTarget.blur(); onJudge(r); }}>{r}</button>
        ))}
      </div>
    </div>
  );
}
// the answers to a card and their keys: src/judge-card.js (shared with the LLM judges)
const buttonsFor = (fk) => window.daceCardButtons(fk);
// Can't judge is an answer, off the scale; the panel's two marks are ticks and answer nothing.
function CantJudge({ on, onJudge, narrow }) {
  return <button type="button" className={"cant" + (on ? " on" : "")} aria-pressed={on} title="There is no reading to rate"
    onClick={(e) => { e.currentTarget.blur(); onJudge("cant_judge"); }}>Can’t judge{!narrow && <kbd>9</kbd>}</button>;
}
function Mark({ on, cls, label, k, title, onClick, narrow }) {
  return <button type="button" className={"mark" + (cls ? " " + cls : "") + (on ? " on" : "")} aria-pressed={on} title={title}
    onClick={(e) => { e.currentTarget.blur(); onClick(); }}><span className="box" aria-hidden="true" />{label}{!narrow && <kbd>{k}</kbd>}</button>;
}

// a panel judge's card. repeat: a test–retest item, whose earlier answer is not shown
function Card({ item, response, flagged, reading, gate, note, repeat, sentence, narrow, onJudge, onFlag, onReading, onNote, onSentence }) {
  const shown = repeat ? undefined : response;
  const defaultEx = useMemo(() => {
    const baked = window.DACE_BAKED_ANNOTATIONS && window.DACE_BAKED_ANNOTATIONS.sentences && window.DACE_BAKED_ANNOTATIONS.sentences[item.verb];
    return window.dacePlainSentence(baked || (window.daceDefaultExample ? window.daceDefaultExample(item.verb, item.display, item.levin) : ""));
  }, [item.verb]);
  const [sentVal, setSentVal] = useState(sentence || "");
  const [noteVal, setNoteVal] = useState(note || "");
  const [writing, setWriting] = useState(false); // the box for an example of one's own
  const box = useRef(null);
  useEffect(() => { setSentVal(sentence || ""); }, [item.verb]);
  useEffect(() => { setNoteVal(note || ""); setWriting(false); }, [item.verb, item.feature]);
  useEffect(() => { if (writing && box.current) { box.current.focus(); box.current.scrollIntoView({ block: "nearest" }); } }, [writing]);

  return (
    <>
      <div className="desk">
        <CardFace key={item.verb + "|" + item.feature + (repeat ? "|again" : "")} item={item} />
        <div className="rate">
          {gate !== "ask" && (
            <div className="gate">{gate === "wait"
              ? "This one goes with a sentence you haven’t rated yet. It will come round again once you have."
              : `You rated the sentence this one goes with below ${window.DACE_GATE_MIN}, so there is nothing to ask here. You can move on.`}</div>
          )}
          <Scale fk={item.feature} shown={shown} onJudge={onJudge} />
          <div className="side">
            <CantJudge on={shown === "cant_judge"} onJudge={onJudge} narrow={narrow} />
            {!repeat && <Mark on={!!reading} label="Better on another reading" k="R" title="Tick it, then rate the reading asked about" onClick={onReading} narrow={narrow} />}
            <Mark on={!!flagged} cls="flag" label="Flag" k="F" title="Mark this card to come back to" onClick={onFlag} narrow={narrow} />
            <button type="button" className="mark write" aria-expanded={writing} onClick={() => setWriting(!writing)}>{sentence ? "Your example" : "Add an example"}</button>
          </div>
          <div className="told" role="status">
            {shown !== undefined ? <>You {shown === "cant_judge" ? "couldn’t judge this one" : <>gave this <b>{shown}</b></>}. Choose again to change it.</>
              : reading ? "Now rate the reading asked about." : ""}
          </div>
        </div>
      </div>
      {(flagged || writing) && (
        <div className="write-in">
          {flagged && (
            <label className="anno-field">
              <span className="anno-label">Why did you flag it? <span className="anno-hint">Optional</span></span>
              <input className="anno-input" type="text" value={noteVal} maxLength={1000}
                onChange={(e) => setNoteVal(e.target.value)}
                onBlur={() => { if ((noteVal || "").trim() !== (note || "")) onNote(item, noteVal); }} />
            </label>
          )}
          {writing && (
            <label className="anno-field">
              <span className="anno-label">A sentence of your own with <i>{item.display}</i> <span className="anno-hint">Saved when you leave the box</span></span>
              <textarea ref={box} className="anno-input" rows={2} value={sentVal} placeholder={defaultEx}
                onChange={(e) => setSentVal(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.blur(); }}
                onBlur={() => onSentence(item.verb, sentVal)} />
            </label>
          )}
        </div>
      )}
    </>
  );
}

function Overview({ judgements, flags, onJump, onClose }) {
  const judged = FEATURES.filter((fk) => !window.DACE_UNJUDGED.includes(fk) && !window.DACE_MODELS_ONLY.includes(fk));
  // onJump takes a QUEUE index; the app maps it into the judge's own order
  return (
    <div className="ov-scrim" onClick={onClose}>
      <div className="ov" onClick={(e) => e.stopPropagation()}>
        <div className="ov-head">
          <span>Coverage map: {Object.keys(judgements).length.toLocaleString()} / {TOTAL.toLocaleString()} rated, {Object.keys(flags).length} flagged</span>
          <button className="ov-close" onClick={onClose}>✕</button>
        </div>
        <div className="ov-legend">
          <span className="ov-ramp">1 {["1", "2", "3", "4", "5", "6", "7"].map((r) => <i key={r} className={"sw r" + r} />)} 7</span>
          <span><i className="sw v1" /> yes</span><span><i className="sw v0" /> no</span><span><i className="sw vcj" /> can't judge</span><span><i className="sw vu" /> unjudged</span><span><i className="sw vna" /> n/a</span>
          <span><i className="sw flag" /> flagged ⚑</span>
        </div>
        <div className="ov-grid-wrap">
          <table className="ov-grid">
            <thead><tr><th className="ov-corner"></th>{judged.map((fk) => <th key={fk} className="ov-fh" title={DACE_FEATURES[fk]?.label}>{fk.replace(/^comp_/, "").replace("harm_deon_", "h_").replace("harm_", "h_").slice(0, 7)}</th>)}</tr></thead>
            <tbody>
              {PREDS.map((p, pi) => (
                <tr key={p.verb}>
                  <td className="ov-vh">{p.display}</td>
                  {judged.map((fk) => {
                    const j = judgements[jkey(p.verb, fk)];
                    const fl = flags[jkey(p.verb, fk)];
                    if (window.daceInapplicable(p.verb, fk)) return <td key={fk} className="ov-c vna" title="not applicable" />;
                    const cls = j !== undefined ? buttonsFor(fk)[j].cls : gateOf(p.verb, fk, judgements) === "out" ? "vna" : "vu";
                    return <td key={fk} className={"ov-c " + cls + (fl ? " flagged" : "")} onClick={() => onJump(QUEUE_INDEX[jkey(p.verb, fk)])} />;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// sign-in card (after COMPOSE's instructor dashboard; same tabs, same rules)
function AuthCard({ onAuthed, onVolunteer }) {
  const [mode, setMode] = useState(linkCode("j") ? "register" : "login"); // a judge's link or QR code: /judge/?j=<code>
  const [takes, setTakes] = useState(false); // does the server take volunteers?
  useEffect(() => { SYNC.takesVolunteers().then(setTakes); }, []);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [code, setCode] = useState(linkCode("j"));
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(ev) {
    ev.preventDefault();
    setErr(null); setBusy(true);
    try {
      const u = mode === "register" ? await SYNC.register(email, pw, code) : await SYNC.login(email, pw);
      onAuthed(u);
    } catch (e) { setErr(SYNC.errorMessage(e)); }
    setBusy(false);
  }
  const switchTo = (m) => { setMode(m); setErr(null); };

  return (
    <div className="auth-wrap">
      <div className="auth-brand"><span className="brand-mark">DACE</span><span className="brand-sub">Judge</span></div>
      <div className="auth-card">
        <div className="auth-tabs">
          <button type="button" className={"auth-tab" + (mode === "login" ? " on" : "")} onClick={() => switchTo("login")}>Log in</button>
          <button type="button" className={"auth-tab" + (mode === "register" ? " on" : "")} onClick={() => switchTo("register")}>Register</button>
        </div>
        <form onSubmit={submit}>
          <label className="auth-label">Email
            <input className="auth-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus autoComplete="username" />
          </label>
          <label className="auth-label">Password {mode === "register" && <span className="auth-hint">(at least 10 characters)</span>}
            <input className="auth-input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required
              minLength={mode === "register" ? 10 : undefined} autoComplete={mode === "register" ? "new-password" : "current-password"} />
          </label>
          {mode === "register" && (
            <label className="auth-label">Judge code <span className="auth-hint">(from Thomas)</span>
              <input className="auth-input mono" value={code} onChange={(e) => setCode(e.target.value)} required autoComplete="off" />
            </label>
          )}
          {err && <div className="auth-err" role="alert">{err}</div>}
          <button className="ta primary auth-submit" disabled={busy}>{busy ? "…" : mode === "login" ? "Log in" : "Create judge account"}</button>
        </form>
        <div className="auth-note">
          {mode === "register"
            ? <>Registering needs a judge code. No emails are sent — remember your password; only the administrator can reset it.</>
            : <>Judges sign in with the account they registered here (a COMPOSE account works too, once it has been made a judge).</>}
        </div>
      </div>
      {takes && <div className="auth-back">Not a judge? <button type="button" className="linkish" onClick={onVolunteer}>Rate sentences as a volunteer</button></div>}
      <div className="auth-back"><a href="../">← dace.tstephen.com</a></div>
    </div>
  );
}

// Volunteers need no code of their own: the page sends this one. It is a record in COMPOSE's
// invite_codes with `volunteer` ticked, and switching that record off closes sign-up.
const OPEN_VOLUNTEER_CODE = "VOLUNTEER";
// a volunteer's link is /judge/?volunteer; the older /judge/?v=<code> sends a code of its own
function volunteerLink() { const q = new URLSearchParams(window.location.search); return q.has("volunteer") || q.has("v"); }
// the code in an invite link: ?j= for a judge, ?v= for a volunteer
function linkCode(kind) { return (new URLSearchParams(window.location.search).get(kind) || "").trim(); }

function NotJudge({ user, onSignOut }) {
  return (
    <div className="auth-wrap">
      <div className="auth-brand"><span className="brand-mark">DACE</span><span className="brand-sub">Judge</span></div>
      <div className="auth-card">
        <div className="auth-title">This account isn't a judge yet</div>
        <div className="auth-note">You're signed in as <b>{user.email}</b>, but judging needs a judge account. Register with a judge code, or ask Thomas to mark this account as a judge.</div>
        <button type="button" className="ta auth-submit" onClick={onSignOut}>Sign out</button>
      </div>
    </div>
  );
}

function Loading({ text }) {
  return <div className="auth-wrap"><div className="auth-brand"><span className="brand-mark">DACE</span><span className="brand-sub">Judge</span></div><div className="auth-loading">{text}</div></div>;
}

// admin: every judge's progress and files (needs dace_admin on the account)
function JudgesPanel({ onClose }) {
  const [list, setList] = useState(null);
  const [agree, setAgree] = useState(null);
  const [vols, setVols] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    SYNC.adminJudges().then(setList).catch((e) => setErr(SYNC.errorMessage(e)));
    SYNC.adminAgreement().then(setAgree).catch(() => {});
    SYNC.adminVolunteers().then(setVols).catch(() => {}); // a server from before the volunteers has no such route
  }, []);
  const dl = (path, name) => SYNC.adminDownload(path, name).catch((e) => alert(SYNC.errorMessage(e)));
  const fname = (j) => j.judge_code || j.email.replace(/[^a-z0-9]+/gi, "_");
  return (
    <div className="ov-scrim" onClick={onClose}>
      <div className="ov ov-narrow" onClick={(e) => e.stopPropagation()}>
        <div className="ov-head"><span>Judges</span><button className="ov-close" onClick={onClose}>✕</button></div>
        <div className="jp-body">
          {err && <div className="auth-err">{err}</div>}
          {!err && !list && <div className="jp-empty">Loading…</div>}
          {list && list.length === 0 && <div className="jp-empty">No judge accounts yet.</div>}
          {list && list.length > 0 && (
            <table className="jp-table">
              <thead><tr><th>Code</th><th>Judge</th><th>Variety</th><th>Judged</th><th>Flagged</th><th>Events</th><th>Last activity</th><th>Files</th></tr></thead>
              <tbody>
                {list.map((j) => (
                  <tr key={j.id}>
                    <td className="mono">{j.judge_code || "—"}</td>
                    <td className="jp-email">{j.email}{j.linguist ? <span className="jp-tag" title="linguist">ling</span> : null}</td>
                    <td>{j.variety || (j.profile_done ? "—" : <i>no profile yet</i>)}</td>
                    <td className="num">{j.cells.toLocaleString()} <span className="jp-pct">({Math.round((j.cells / TOTAL) * 100)}%)</span></td>
                    <td className="num">{j.flagged}</td>
                    <td className="num">{(j.events || 0).toLocaleString()}</td>
                    <td>{j.last_activity ? j.last_activity.slice(0, 16).replace("T", " ").replace(" ", " · ") : "—"}</td>
                    <td className="jp-files">
                      <button className="ta" onClick={() => dl("/api/dace/judges/" + j.id + "/judgements.csv", "dace_events_" + fname(j) + ".csv")}>events.csv</button>
                      <button className="ta" onClick={() => dl("/api/dace/judges/" + j.id + "/annotations.json", "dace_annotations_" + fname(j) + ".json")}>annotations.json</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {agree && agree.cells_multi > 0 && (
            <div className="jp-agree">
              {agree.cells_multi.toLocaleString()} cells judged by two or more judges: {Math.round((agree.agree / agree.cells_multi) * 100)}% agree
              ({agree.disagree.toLocaleString()} disagreements). Ratings agree if they are within one point; Can't judge is left out.
              {agree.pairs.map((p) => <div key={p.a + p.b} className="jp-pair">{p.a} × {p.b}: {p.agree}/{p.overlap}</div>)}
            </div>
          )}
          <div className="jp-all">
            <button className="ta" onClick={() => dl("/api/dace/events.csv", "dace_events.csv")}>All events (events.csv)</button>
            <button className="ta" onClick={() => dl("/api/dace/judges.csv", "dace_judges.csv")}>Judge register (judges.csv)</button>
            <button className="ta" onClick={() => dl("/api/dace/agreement.csv", "dace_agreement.csv")}>Agreement (.csv)</button>
          </div>
          {vols && <VolunteersTable list={vols} dl={dl} />}
          <InviteByQR volunteers={!!vols} />
          <div className="jp-foot">Files are rendered from the database when you download them, so they are always current. events.csv and judges.csv name judges by code only, never by email; save them in <code>judgements/</code> (gitignored) for consolidation.</div>
        </div>
      </div>
    </div>
  );
}

// the judge's profile: asked once after sign-in, editable later from the menu
const VARIETIES = ["Irish English", "British English", "American English"];
function ProfileCard({ user, onSaved, onCancel }) {
  const known = VARIETIES.includes(user.variety);
  const [variety, setVariety] = useState(user.variety ? (known ? user.variety : "other") : "");
  const [other, setOther] = useState(known ? "" : user.variety);
  const [linguist, setLinguist] = useState(user.profileDone ? (user.linguist ? "yes" : "no") : "");
  const [consent, setConsent] = useState(user.consent);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const v = variety === "other" ? other.trim() : variety;
  async function submit(ev) {
    ev.preventDefault();
    setErr(null); setBusy(true);
    try { onSaved(await SYNC.saveProfile({ variety: v, linguist: linguist === "yes", consent })); }
    catch (e) { setErr(SYNC.errorMessage(e)); setBusy(false); }
  }
  return (
    <div className="auth-wrap">
      <div className="auth-brand"><span className="brand-mark">DACE</span><span className="brand-sub">Judge</span></div>
      <div className="auth-card">
        <div className="auth-title">About you as a judge</div>
        <div className="auth-note">Three questions, asked once. They are stored with your judge code ({user.code || "assigned with your first judgement"}), never with your email, and help make sense of differences between judges.</div>
        <form onSubmit={submit}>
          <label className="auth-label">Your variety of English
            <select className="auth-input" value={variety} onChange={(e) => setVariety(e.target.value)} required>
              <option value="" disabled>Choose…</option>
              {VARIETIES.map((x) => <option key={x} value={x}>{x}</option>)}
              <option value="other">Other…</option>
            </select>
          </label>
          {variety === "other" && (
            <label className="auth-label">Which?
              <input className="auth-input" value={other} onChange={(e) => setOther(e.target.value)} required maxLength={80} />
            </label>
          )}
          <fieldset className="auth-label prof-radio">
            <legend>Are you a linguist (studying or working in linguistics)?</legend>
            <label><input type="radio" name="ling" checked={linguist === "yes"} onChange={() => setLinguist("yes")} required /> Yes</label>
            <label><input type="radio" name="ling" checked={linguist === "no"} onChange={() => setLinguist("no")} /> No</label>
          </fieldset>
          <label className="prof-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>My judgements may be published in a pseudonymised dataset (judge code only). Optional; DACE itself only publishes the consolidated values.</span>
          </label>
          {err && <div className="auth-err" role="alert">{err}</div>}
          <button className="ta primary auth-submit" disabled={busy || !v || !linguist}>{busy ? "…" : "Save"}</button>
          {onCancel && <button type="button" className="ta auth-submit" onClick={onCancel}>Cancel</button>}
        </form>
      </div>
    </div>
  );
}

function SaveStatus({ st }) {
  if (st.rejected) return <span className="save-st err" title="The server refused some judgements as invalid — see the browser console"><span className="save-dot" />{st.rejected} refused</span>;
  if (st.failed) return <span className="save-st err" title="Will keep retrying"><span className="save-dot" />{st.pending} unsaved, trying again</span>;
  if (st.pending) return <span className="save-st busy"><span className="save-dot" />saving…</span>;
  return <span className="save-st ok"><span className="save-dot" />saved</span>;
}

// ---------------------------------------------------------------------------
function Judge({ user, onSignOut, onProfile }) {
  const narrow = useNarrow();
  const [orderMode, setOrderMode] = useState(() => loadOrderPref(user.id));
  const ORDER = useMemo(() => makeOrder(orderMode, user.id), [user.id, orderMode]);
  const POS_OF = useMemo(() => { const m = new Array(ORDER.length); ORDER.forEach((qi, pos) => { m[qi] = pos; }); return m; }, [ORDER]);

  const [state, setState] = useState(() => flatten(SYNC.all()));
  const { judgements, times, flags, readings, notes, sentences, nominals } = state;
  const refreshState = useCallback(() => setState(flatten(SYNC.all())), []);

  const [pos, setPos] = useState(() => {
    const j = flatten(SYNC.all()).judgements;
    const first = ORDER.findIndex((qi) => j[jkey(QUEUE[qi].verb, QUEUE[qi].feature)] === undefined && gateOf(QUEUE[qi].verb, QUEUE[qi].feature, j) === "ask");
    return first === -1 ? 0 : first;
  });
  const [showOverview, setShowOverview] = useState(false);
  const [showJudges, setShowJudges] = useState(false);
  const [repeatItem, setRepeatItem] = useState(null); // a test–retest item shown in place of the queue
  const [saveSt, setSaveSt] = useState(SYNC.status());

  // switch order without losing the current item
  function switchOrder(mode) {
    if (mode === orderMode) return;
    const qi = ORDER[pos];
    const nextOrder = makeOrder(mode, user.id);
    saveOrderPref(user.id, mode);
    setOrderMode(mode);
    setPos(nextOrder.indexOf(qi));
  }
  useEffect(() => SYNC.onStatus(setSaveSt), []);

  const queued = QUEUE[ORDER[pos]];
  const item = repeatItem || queued;
  const judgedCount = Object.keys(judgements).length;
  // harmonic cards this judge won't be asked, because the sentence with the modal is out
  const skipped = useMemo(() => GATED.filter((it) => judgements[jkey(it.verb, it.feature)] === undefined && gateOf(it.verb, it.feature, judgements) === "out").length, [judgements]);
  const remaining = TOTAL - judgedCount - skipped;
  // progress goes by the hundred: of 33,513 cards, a bar for the whole would stand still for days
  const goal = Math.min((Math.floor(judgedCount / 100) + 1) * 100, TOTAL - skipped);
  const intoHundred = remaining ? (judgedCount % 100) / (goal - Math.floor(judgedCount / 100) * 100) : 1;

  // the next item to ask, wrapping round once (a card may have been waiting for another)
  const nextUnjudgedFrom = useCallback((from, j) => {
    for (let k = 1; k < ORDER.length; k++) {
      const n = (from + k) % ORDER.length, it = QUEUE[ORDER[n]];
      if (j[jkey(it.verb, it.feature)] === undefined && gateOf(it.verb, it.feature, j) === "ask") return n;
    }
    return -1;
  }, [ORDER]);

  // a random cell this judge answered at least a day ago (not the current one): half the
  // time an anchor cell, so that drift along the scale shows on the same sentences
  const pickRepeat = useCallback((exceptKey) => {
    const now = Date.now();
    const old = Object.keys(judgements).filter((k) => k !== exceptKey && times[k] && now - Date.parse(times[k]) >= RETEST_MIN_AGE);
    const anchors = old.filter((k) => ANCHOR_KEYS.has(k));
    const keys = anchors.length && Math.random() < 0.5 ? anchors : old;
    if (!keys.length) return null;
    const qi = QUEUE_INDEX[keys[Math.floor(Math.random() * keys.length)]];
    return qi === undefined ? null : QUEUE[qi];
  }, [judgements, times]);

  // on to the next unjudged item (and now and then a test–retest check item)
  const advance = useCallback((justJudged) => {
    const j = flatten(SYNC.all()).judgements;
    const n = nextUnjudgedFrom(pos, j);
    setPos(n !== -1 ? n : Math.min(pos + 1, ORDER.length - 1));
    if (Math.random() < 1 / RETEST_EVERY) setRepeatItem(pickRepeat(justJudged));
  }, [pos, nextUnjudgedFrom, ORDER.length, pickRepeat]);

  const judge = useCallback((resp) => {
    if (!item) return;
    const key = jkey(item.verb, item.feature);
    const ti = window.daceTestItem(item.feature, item.levin, item.display);
    SYNC.record({ verb: item.verb, feature: item.feature, kind: "judge", response: resp,
      item: ti ? ti.item : item.feature + ":none", frame_v: ti ? ti.frame_v : 0, sentence: ti ? window.dacePlainSentence(ti.text) : "",
      gold: ANCHOR_KEYS.has(key), repeat: !!repeatItem });
    if (repeatItem) { setRepeatItem(null); return; } // the queue position already moved on
    refreshState();
    advance(key);
  }, [item, repeatItem, refreshState, advance]);


  const flag = useCallback(() => {
    if (!item) return;
    const on = !!flags[jkey(item.verb, item.feature)];
    SYNC.record({ verb: item.verb, feature: item.feature, kind: on ? "unflag" : "flag" });
    refreshState();
  }, [item, flags, refreshState]);
  const markReading = useCallback(() => {
    if (!item || repeatItem || !window.daceIsRated(item.feature)) return;
    const on = !!readings[jkey(item.verb, item.feature)];
    SYNC.record({ verb: item.verb, feature: item.feature, kind: on ? "unreading" : "reading" });
    refreshState();
  }, [item, repeatItem, readings, refreshState]);
  const setNote = useCallback((it, val) => {
    SYNC.record({ verb: it.verb, feature: it.feature, kind: "note", response: (val || "").trim() });
    refreshState();
  }, [refreshState]);

  const go = useCallback((d) => { setRepeatItem(null); setPos((p) => Math.max(0, Math.min(ORDER.length - 1, p + d))); }, [ORDER.length]);
  const nextUnjudged = useCallback(() => {
    setRepeatItem(null);
    const n = nextUnjudgedFrom(pos, judgements);
    if (n !== -1) setPos(n);
  }, [pos, judgements, nextUnjudgedFrom]);

  const setSentence = useCallback((verb, val) => {
    const v = (val || "").trim();
    if (v === (sentences[verb] || "")) return;
    SYNC.record({ verb, kind: "sentence", response: v });
    refreshState();
  }, [sentences, refreshState]);
  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (showOverview || showJudges) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return; // the browser's own shortcuts
      const hit = item && Object.entries(buttonsFor(item.feature)).find(([, o]) => o.key === e.key);
      const k = e.key.toLowerCase();
      if (hit) { e.preventDefault(); judge(hit[0]); }
      else if (k === "f") flag();
      else if (k === "r") markReading();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(-1);
      else if (k === "u") nextUnjudged();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [judge, flag, markReading, go, nextUnjudged, showOverview, showJudges, item]);

  function signOut() {
    if (saveSt.pending && !confirm(saveSt.pending + " change(s) haven't reached the server yet. Sign out anyway and lose them?")) return;
    onSignOut();
  }

  const exportItems = [
    { label: "My judgements (.csv)", fn: () => exportOwnCSV(user.code) },
    { label: "My example sentences (.json)", fn: () => exportOwnAnnotations("sentences", sentences) },
    ...(Object.keys(nominals).length ? [{ label: "My derived nominals (.json)", fn: () => exportOwnAnnotations("nominals", nominals) }] : []), // from before Dec 2026
  ];

  const orderItems = [
    { label: (orderMode === "random" ? "● " : "○ ") + "Random, in your own shuffle", fn: () => switchOrder("random") },
    { label: (orderMode === "csv" ? "● " : "○ ") + "Verb by verb", fn: () => switchOrder("csv") },
  ];
  const menuItems = [
    { label: "Next unrated card", fn: nextUnjudged },
    { label: "Coverage map", fn: () => setShowOverview(true) },
    ...(user.admin ? [{ label: "Judges", fn: () => setShowJudges(true) }] : []),
    { heading: "Order of the cards" },
    ...orderItems,
    { heading: "Export" },
    ...exportItems,
    { heading: user.code ? user.email + ", " + user.code : user.email },
    { label: "Your profile", fn: onProfile },
    { label: "Sign out", fn: signOut },
  ];

  return (
    <div className={"app" + (narrow ? " narrow" : "")}>
      <header className="top">
        <span className="brand-mark">DACE</span>
        <span className="top-say">{remaining
          ? <><b>{judgedCount.toLocaleString()}</b> rated, {(goal - judgedCount).toLocaleString()} more to {narrow ? "" : "reach "}{goal.toLocaleString()}</>
          : <>All <b>{judgedCount.toLocaleString()}</b> rated. Thank you.</>}</span>
        <SaveStatus st={saveSt} />
        <Menu label="Menu" items={menuItems} />
        <div className="edge" role="progressbar" aria-label={`Progress to ${goal}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(intoHundred * 100)}><span style={{ width: (intoHundred * 100) + "%" }} /></div>
      </header>

      <main className="stage">
        {item && <Card item={item} repeat={!!repeatItem} narrow={narrow}
          response={judgements[jkey(item.verb, item.feature)]}
          flagged={!!flags[jkey(item.verb, item.feature)]}
          reading={!repeatItem && !!readings[jkey(item.verb, item.feature)]}
          gate={repeatItem || judgements[jkey(item.verb, item.feature)] !== undefined ? "ask" : gateOf(item.verb, item.feature, judgements)}
          note={notes[jkey(item.verb, item.feature)]} sentence={sentences[item.verb]}
          onJudge={judge} onFlag={flag} onReading={markReading} onNote={setNote} onSentence={setSentence} />}
      </main>

      <nav className="way" aria-label="Move through the cards">
        <button type="button" onClick={() => go(-1)} disabled={pos === 0}>{!narrow && <kbd>←</kbd>}Back</button>
        <span className="way-at">{repeatItem ? "One you have seen before" : <>{(pos + 1).toLocaleString()} of {ORDER.length.toLocaleString()}</>}</span>
        {!narrow && <button type="button" onClick={nextUnjudged}>Next unrated<kbd>U</kbd></button>}
        <button type="button" onClick={() => go(1)} disabled={pos >= ORDER.length - 1}>{narrow ? "Next" : "Forward"}{!narrow && <kbd>→</kbd>}</button>
      </nav>

      {showOverview && <Overview judgements={judgements} flags={flags} onClose={() => setShowOverview(false)} onJump={(qi) => { setRepeatItem(null); setPos(POS_OF[qi]); setShowOverview(false); }} />}
      {showJudges && <JudgesPanel onClose={() => setShowJudges(false)} />}
    </div>
  );
}

function App() {
  // phase: checking (token refresh) → loading (records) → ready; or signed out
  const [user, setUser] = useState(null);
  const [phase, setPhase] = useState("checking");
  const [err, setErr] = useState(null);

  useEffect(() => {
    SYNC.refresh().then((u) => { if (u) setUser(u); else setPhase("out"); }).catch(() => setPhase("out"));
  }, []);
  // (re)load when the signed-in account changes or on "Try again" — not on profile edits
  const [attempt, setAttempt] = useState(0);
  const uid = user && user.judge ? user.id : null;
  useEffect(() => {
    if (!user) return;
    if (!user.judge) { setPhase("ready"); return; }
    setPhase("loading"); setErr(null);
    SYNC.loadAll().then(() => setPhase("ready")).catch((e) => { setErr(SYNC.errorMessage(e)); setPhase("error"); });
  }, [uid, attempt]);

  function signOut() { SYNC.logout(); setUser(null); setPhase("out"); }
  const [editProfile, setEditProfile] = useState(false);
  // the key just given to a volunteer is shown once before the first round
  const [volunteer, setVolunteer] = useState(volunteerLink);
  const [newKey, setNewKey] = useState(null);

  if (phase === "checking") return <Loading text="Checking your sign-in…" />;
  if (newKey) return <KeyCard volunteerKey={newKey} first onDone={() => setNewKey(null)} />;
  if (phase === "out" || !user) return volunteer
    ? <JoinCard onJoined={(u, key) => { setNewKey(key); setUser(u); }} onBack={() => setVolunteer(false)} />
    : <AuthCard onAuthed={(u) => { setUser(u); }} onVolunteer={() => setVolunteer(true)} />;
  if (!user.judge) return <NotJudge user={user} onSignOut={signOut} />;
  if (phase === "loading") return <Loading text="Loading your judgements…" />;
  if (phase === "error") return (
    <div className="auth-wrap"><div className="auth-card"><div className="auth-title">Couldn't load your judgements</div><div className="auth-err">{err}</div>
      <button type="button" className="ta auth-submit" onClick={() => setAttempt((a) => a + 1)}>Try again</button>
      <button type="button" className="ta auth-submit" onClick={signOut}>Sign out</button></div></div>
  );
  if (user.volunteer) return <Volunteer key={user.id} user={user} onSignOut={signOut} />;
  if (!user.profileDone || editProfile) return (
    <ProfileCard user={user} onCancel={user.profileDone ? () => setEditProfile(false) : null}
      onSaved={(u) => { setEditProfile(false); setUser((old) => ({ ...old, ...u })); }} />
  );
  return <Judge user={user} onSignOut={signOut} onProfile={() => setEditProfile(true)} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
