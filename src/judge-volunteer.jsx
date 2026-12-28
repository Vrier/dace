// judge-volunteer.jsx — the Judge for volunteers (PLAN.md, "Two kinds of judge"):
// joining with a link, the key that takes the place of an email and a password, and
// rounds of twenty plain cards. The panel's Judge is src/judge-app.jsx, which this file
// shares its helpers with (loaded before it, so nothing here runs at load but these).
//
// What a volunteer is never shown: whether an answer is "right", anyone else's rating,
// or a ranking of people. Each would pull later ratings or reward answering fast.
//
// The consent text (AboutTakingPart and the boxes in JoinCard) has to be the one the ethics
// committee approved: Thomas has approval (28 Dec 2026), and "draft-…" means that this wording
// has not been checked against it yet. A change to it needs a new CONSENT_VERSION, which is
// stored with each volunteer.
const CONSENT_VERSION = "draft-4";

// A volunteer's nickname is drawn here and never typed, so that nobody enters a name of
// their own: two words, about 4,000 pairs. It need not be unique (the code V001 … is).
const NICK_FIRST = "Amber Azure Bold Brave Breezy Bright Brisk Calm Candid Cheery Clever Copper Coral Cosy Crimson Crisp Curious Dapper Dusky Eager Early Frosty Gentle Golden Hazel Humble Indigo Ivory Jade Jolly Keen Kind Lilac Lively Lucky Mellow Merry Misty Modest Mossy Nimble Olive Patient Pearl Plucky Polite Quick Quiet Russet Rustic Saffron Sandy Scarlet Silver Snowy Spry Steady Sturdy Sunny Tawny Tidy Topaz Velvet Violet Witty Zesty".split(" ");
const NICK_SECOND = "Badger Bison Bunting Curlew Dormouse Dove Dunlin Egret Falcon Finch Fox Gannet Gecko Godwit Hare Heron Ibis Jackdaw Kestrel Kite Lapwing Lark Lemur Linnet Lynx Magpie Marten Moth Newt Nuthatch Osprey Otter Owl Panda Petrel Pipit Plover Puffin Quail Raven Rook Salmon Seal Shrew Siskin Skylark Sparrow Starling Tern Thrush Toad Vole Wagtail Walrus Warbler Whimbrel Wren Yak Zebra".split(" ");
function volunteerNickname(not) {
  for (;;) {
    const n = crypto.getRandomValues(new Uint32Array(2));
    const name = NICK_FIRST[n[0] % NICK_FIRST.length] + " " + NICK_SECOND[n[1] % NICK_SECOND.length];
    if (name !== not) return name;
  }
}

function VolunteerFrame({ children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-brand"><span className="brand-mark">DACE</span><span className="brand-sub">How does it sound?</span></div>
      {children}
    </div>
  );
}

function AboutTakingPart() {
  return (
    <div className="v-about">
      <p>You rate how natural English sentences sound, twenty at a time. A round takes about four minutes. Taking part is voluntary: do one round or many, and stop whenever you like. A few cards are only there to check that people are reading.</p>
      <p><b>Who runs it.</b> Thomas Stephen, a linguist at Trinity College Dublin, for research on English verbs and adjectives and for DACE, a free online dictionary of them. He is the data controller.</p>
      <p><b>What is kept, and why.</b> A made-up nickname, your variety of English, whether you are a linguist, and your ratings with their times. You are not asked for a name or an email address. They are used for this research only, and the legal basis is your consent (GDPR Article 6(1)(a)).</p>
      <p><b>Who sees it.</b> Only Thomas sees the nickname. Your ratings are published only if you agree to that separately, and then under a code such as V001. The data is stored in Germany, on a server rented from Hetzner Online GmbH. That server also logs the network (IP) address of each request for about five days, to find faults and abuse (<a href="https://compose.tstephen.com/privacy/" target="_blank" rel="noopener">details</a>).</p>
      <p><b>How long.</b> Until you withdraw, and otherwise for as long as DACE is maintained. <i>Withdraw</i> in the menu deletes your account and all your ratings from the site at once, and from its backups within two weeks. Ratings already published stay published.</p>
      <p><b>Your rights.</b> You can ask for a copy of your data, or to have it corrected, restricted or deleted. Write to <a href="mailto:tom.stephen64@gmail.com">tom.stephen64@gmail.com</a> with the first eight characters of your key, which show which account is yours and do not unlock it. You can also complain to the Data Protection Commission (<a href="https://www.dataprotection.ie" target="_blank" rel="noopener">dataprotection.ie</a>).</p>
    </div>
  );
}

function JoinCard({ onJoined, onBack }) {
  const [mode, setMode] = useState("join");
  const [f, setF] = useState(() => ({ code: linkCode("v") || OPEN_VOLUNTEER_CODE, nickname: volunteerNickname(), variety: "", other: "", linguist: "", adult: false, consent: false, publish: false }));
  const [key, setKey] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { const v = e.target.type === "checkbox" ? e.target.checked : e.target.value; setF((o) => ({ ...o, [k]: v })); };
  const variety = f.variety === "other" ? f.other.trim() : f.variety;
  async function submit(ev) {
    ev.preventDefault();
    setErr(null); setBusy(true);
    try {
      if (mode === "key") onJoined(await SYNC.loginWithKey(key), null);
      else {
        const r = await SYNC.join({ code: f.code.trim(), nickname: f.nickname.trim(), variety, linguist: f.linguist === "yes", adult: f.adult, consent: f.consent ? CONSENT_VERSION : "", consent_publish: f.publish });
        onJoined(r.user, r.key);
      }
    } catch (e) {
      setErr(mode === "key" && e && e.status === 400 ? "That key isn’t known. Check it against the one you saved." : SYNC.errorMessage(e));
      setBusy(false);
    }
  }
  const to = (m) => { setMode(m); setErr(null); };
  const [takes, setTakes] = useState(true); // false once the server has said that it takes no volunteers
  useEffect(() => { SYNC.takesVolunteers().then(setTakes); }, []);
  if (!takes) return (
    <VolunteerFrame>
      <div className="auth-card"><div className="auth-title">Not open yet</div>
        <div className="auth-note">DACE isn’t taking volunteers just yet. Keep your link and try again later, or write to <a href="mailto:tom.stephen64@gmail.com">tom.stephen64@gmail.com</a>.</div></div>
      <div className="auth-back"><button type="button" className="linkish" onClick={onBack}>Sign in as a judge</button> · <a href="../">dace.tstephen.com</a></div>
    </VolunteerFrame>
  );
  return (
    <VolunteerFrame>
      <div className="auth-card v-join">
        <div className="auth-tabs">
          <button type="button" className={"auth-tab" + (mode === "join" ? " on" : "")} onClick={() => to("join")}>I’m new</button>
          <button type="button" className={"auth-tab" + (mode === "key" ? " on" : "")} onClick={() => to("key")}>I have a key</button>
        </div>
        {mode === "join" && <AboutTakingPart />}
        <form onSubmit={submit}>
          {mode === "key" ? (
            <label className="auth-label">Your key
              <input className="auth-input mono" value={key} onChange={(e) => setKey(e.target.value)} required autoComplete="off" autoCapitalize="characters" spellCheck="false" placeholder="ABCDEFGH-JKLM-NPQR-STUV" />
            </label>
          ) : (
            <>
              <div className="auth-label">Your nickname <span className="auth-hint">(made up for you)</span>
                <div className="nick">
                  <output className="nick-name" aria-live="polite">{f.nickname}</output>
                  <button type="button" className="nick-again" onClick={() => setF((o) => ({ ...o, nickname: volunteerNickname(o.nickname) }))}>Another</button>
                </div>
              </div>
              <label className="auth-label">Your variety of English
                <select className="auth-input" value={f.variety} onChange={set("variety")} required>
                  <option value="" disabled>Choose…</option>
                  {VARIETIES.map((x) => <option key={x} value={x}>{x}</option>)}
                  <option value="other">Other…</option>
                </select>
              </label>
              {f.variety === "other" && (
                <label className="auth-label">Which?
                  <input className="auth-input" value={f.other} onChange={set("other")} required maxLength={80} />
                </label>
              )}
              <fieldset className="auth-label prof-radio">
                <legend>Do you study or work in linguistics?</legend>
                <label><input type="radio" name="v-ling" value="yes" checked={f.linguist === "yes"} onChange={set("linguist")} required /> Yes</label>
                <label><input type="radio" name="v-ling" value="no" checked={f.linguist === "no"} onChange={set("linguist")} /> No</label>
              </fieldset>
              <label className="prof-check"><input type="checkbox" checked={f.adult} onChange={set("adult")} required /><span>I am 18 or over.</span></label>
              <label className="prof-check"><input type="checkbox" checked={f.consent} onChange={set("consent")} required /><span>I have read the above, and I agree to take part and to my answers being kept as it says.</span></label>
              <label className="prof-check"><input type="checkbox" checked={f.publish} onChange={set("publish")} /><span>My ratings may be published in a dataset, under a code such as V001. (Optional.)</span></label>
            </>
          )}
          {err && <div className="auth-err" role="alert">{err}</div>}
          <button className="ta primary auth-submit" disabled={busy}>{busy ? "…" : mode === "key" ? "Carry on" : "Join"}</button>
        </form>
      </div>
      <div className="auth-back"><button type="button" className="linkish" onClick={onBack}>Sign in as a judge</button> · <a href="../">dace.tstephen.com</a></div>
    </VolunteerFrame>
  );
}

function KeyCard({ volunteerKey, first, onDone }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(volunteerKey).then(() => setCopied(true)).catch(() => setCopied(false)); };
  return (
    <VolunteerFrame>
      <div className="auth-card">
        <div className="auth-title">{first ? "You’re in. Keep this key." : "Your key"}</div>
        <div className="v-key" translate="no">{volunteerKey}</div>
        <div className="auth-note">This browser remembers you. The key brings you back on another device, or here if you sign out or clear your browser. It can’t be sent to you again.</div>
        <button type="button" className="ta auth-submit" onClick={copy}>{copied ? "Copied" : "Copy the key"}</button>
        <button type="button" className="ta primary auth-submit" onClick={onDone}>{first ? "I’ve kept it" : "Back"}</button>
      </div>
    </VolunteerFrame>
  );
}

// The reward: a sentence that grows by one clause at each milestone. Only everyday verbs.
const STORY = [[1, ""], [2, "Ada says that"], [4, "Ben thinks that"], [7, "Cleo knows that"], [11, "Dev heard that"], [16, "Esi told Finn that"],
  [22, "Gus is sure that"], [30, "Hana remembers that"], [40, "Ivo mentioned that"], [50, "Jun is glad that"]];
function storyAt(rounds) {
  const got = STORY.filter(([n]) => rounds >= n);
  if (!got.length) return { text: "", fresh: "", next: STORY[0][0], clauses: 0 };
  const last = got[got.length - 1], next = STORY.find(([n]) => n > rounds);
  const rest = got.slice(1, -1).reverse().map((x) => x[1]).concat("you finished a round.").join(" ");
  return { fresh: got.length > 1 ? last[1] : "", text: got.length > 1 ? rest : "You finished a round.", next: next ? next[0] : null, clauses: got.length, isNew: last[0] === rounds };
}
function Story({ rounds }) {
  const s = storyAt(rounds);
  if (!s.clauses) return null;
  return (
    <div className="v-story">
      <div className="v-label">Your sentence</div>
      <div className="v-story-text">{s.fresh && <mark>{s.fresh}</mark>} {s.text}</div>
      <div className="v-small">{s.next ? `It gains a clause after round ${s.next}.` : "It has every clause there is."}</div>
    </div>
  );
}

function Shared({ progress, people }) {
  if (!progress) return null;
  return (
    <div className="v-shared">
      <div className="v-label">Everyone together</div>
      <div className="prog-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress.share * 100)} aria-label="Shared progress"><div className="prog-fill" style={{ width: (progress.share * 100) + "%" }} /></div>
      <div className="v-small">{progress.got.toLocaleString()} of the {progress.wanted.toLocaleString()} ratings wanted for the first {progress.cards.toLocaleString()} sentences{people > 1 ? `, from ${people.toLocaleString()} people` : ""}.</div>
    </div>
  );
}

function PlainCard({ item, response, narrow, onRate }) {
  return (
    <div className="desk">
      <CardFace item={item} />
      <div className="rate">
        <Scale fk={item.check ? CHECK_AS : item.feature} shown={response} onJudge={onRate} />
        <div className="side"><CantJudge on={response === "cant_judge"} onJudge={onRate} narrow={narrow} /></div>
        <div className="told" role="status">{response === undefined ? "" : <>You {response === "cant_judge" ? "couldn’t judge this one" : <>gave this <b>{response}</b></>}. Choose again to change it.</>}</div>
      </div>
    </div>
  );
}

function Volunteer({ user, onSignOut }) {
  const narrow = useNarrow();
  const [judgements, setJudgements] = useState(() => flatten(SYNC.all()).judgements);
  const [saveSt, setSaveSt] = useState(SYNC.status());
  const [shared, setShared] = useState(null);      // { counts, people } or null while unknown
  const [view, setView] = useState("home");        // home | round | done | key | about | withdraw
  const [trail, setTrail] = useState([]);          // the cards of this sitting's round, in order
  const [at, setAt] = useState(0);
  useEffect(() => SYNC.onStatus(setSaveSt), []);

  const POOL = useMemo(() => new Set(window.DACE_POOL || []), []);
  const ROUNDS = useMemo(() => window.daceRounds({
    cells: QUEUE.map((it) => ({ key: jkey(it.verb, it.feature), verb: it.verb })), pool: POOL,
    anchors: window.daceAnchorOrder(ANCHORS.clear, ANCHORS.middling),
    depOf: (key) => { const it = QUEUE[QUEUE_INDEX[key]]; const d = it && gateDep(it.verb, it.feature); return d ? jkey(it.verb, d) : null; },
    gateMin: window.DACE_GATE_MIN,
  }), [user.id]);
  // the server counts answers by sentence version; only answers to the sentence in use now matter
  const loadCounts = useCallback(async () => {
    try {
      const r = await SYNC.counts(), counts = {};
      for (const it of QUEUE) {
        const ti = window.daceTestItem(it.feature, it.levin, it.display);
        const n = ti && r.cells[it.verb + "|" + ti.item + "@" + ti.frame_v];
        if (n) counts[jkey(it.verb, it.feature)] = n;
      }
      const s = { counts, people: r.people };
      setShared(s);
      return s;
    } catch (e) { return null; } // the round goes on without them
  }, []);
  useEffect(() => { loadCounts(); }, [loadCounts]);
  // after a round, once its last rating is on the server
  useEffect(() => { if (view === "done" && !saveSt.pending) loadCounts(); }, [view, saveSt.pending, loadCounts]);

  const done = Object.keys(judgements).length;
  const size = window.DACE_ROUND, rounds = Math.floor(done / size), into = done % size;
  const progress = shared && window.dacePoolProgress(POOL, shared.counts);

  const deal = useCallback((j, sofar) => {
    const key = ROUNDS.next(Object.keys(j).length, j, shared ? shared.counts : {});
    if (!key) { setView("done"); return; }
    setTrail(sofar.concat(key)); setAt(sofar.length);
  }, [ROUNDS, shared]);
  const start = () => {
    setView("round");
    // a card dealt and not yet rated is still waiting (the volunteer went to the menu)
    if (trail.length && judgements[trail[trail.length - 1]] === undefined) { setAt(trail.length - 1); return; }
    deal(judgements, []);
  };

  const key = trail[at], check = window.DACE_CHECKS[key];
  const item = check ? { verb: window.DACE_CHECK_VERB, feature: check.feature, check, p: {} } : key && QUEUE[QUEUE_INDEX[key]];
  const rate = useCallback((resp) => {
    if (!item) return;
    const ti = check ? { item: "attention:" + check.feature, frame_v: 1, text: check.html.replace(/<[^>]+>/g, "") } : window.daceTestItem(item.feature, item.levin, item.display);
    SYNC.record({ verb: item.verb, feature: item.feature, kind: "judge", response: resp, item: ti.item, frame_v: ti.frame_v,
      sentence: window.dacePlainSentence(ti.text), gold: !!check || ANCHOR_KEYS.has(key), repeat: false });
    const j = flatten(SYNC.all()).judgements, isNew = at === trail.length - 1;
    setJudgements(j);
    window.scrollTo(0, 0);
    if (!isNew) { setAt(at + 1); return; }
    if (Object.keys(j).length % size === 0) { setTrail([]); setAt(0); setView("done"); return; }
    deal(j, trail);
  }, [key, at, trail, deal, size]);

  useEffect(() => {
    if (view !== "round") return;
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (/^[1-7]$/.test(e.key)) { e.preventDefault(); rate(e.key); }
      else if (e.key === "9") rate("cant_judge");
      else if (e.key === "ArrowLeft") setAt((a) => Math.max(0, a - 1));
      else if (e.key === "ArrowRight") setAt((a) => Math.min(trail.length - 1, a + 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, rate, trail.length]);

  const [err, setErr] = useState(null);
  function leave() {
    const waiting = saveSt.pending ? saveSt.pending + " rating(s) haven’t reached the server yet and would be lost. " : "";
    if (confirm(waiting + "Sign out? You need your key to come back.")) onSignOut();
  }
  const withdraw = async () => { setErr(null); try { await SYNC.withdraw(); onSignOut(); } catch (e) { setErr(SYNC.errorMessage(e)); } };

  const menu = [
    ...(view === "home" ? [] : [{ label: "Stop for now", fn: () => setView("home") }]),
    ...(SYNC.savedKey() ? [{ label: "Your key", fn: () => setView("key") }] : []),
    { label: "About taking part", fn: () => setView("about") },
    { heading: user.code ? user.nickname + ", " + user.code : user.nickname },
    { label: "Withdraw…", fn: () => setView("withdraw") },
    { label: "Sign out", fn: leave },
  ];

  if (view === "key") return <KeyCard volunteerKey={SYNC.savedKey()} onDone={() => setView("home")} />;

  return (
    <div className={"app v-app" + (narrow ? " narrow" : "")}>
      <header className="top">
        <span className="brand-mark">DACE</span>
        <span className="top-say">{view === "round" ? <>Round {rounds + 1}, <b>{into}</b> of {size}</> : "How does it sound?"}</span>
        <SaveStatus st={saveSt} />
        <Menu label="Menu" items={menu} />
        <div className={"edge" + (view === "round" ? " parts" : "")} role="img" aria-label={`${into} of ${size} in this round`}>
          {view === "round" && Array.from({ length: size }, (_, i) => <span key={i} className={i < into ? "on" : ""} />)}
        </div>
      </header>

      <main className="stage">
          {view === "round" && item && <PlainCard key={key} item={item} response={judgements[key]} narrow={narrow} onRate={rate} />}
          {view === "home" && (
            <div className="v-panel">
              <div className="auth-title">{done ? `Hello again, ${user.nickname}` : `Hello, ${user.nickname}`}</div>
              {done ? <p>You have answered {done.toLocaleString()} cards in {rounds === 1 ? "one full round" : `${rounds} full rounds`}{into ? `, and are ${into} into the next` : ""}.</p> : (
                <ul className="v-how">
                  <li>You’ll see a sentence. Say how natural it sounds to you, from 1 to 7.</li>
                  <li>There are no right answers. Go by how you and the people around you speak, not by what you were taught.</li>
                  <li>Go with your first reaction. Many of the sentences are odd on purpose.</li>
                  <li>Now and then a card tells you which number to choose. Choose that one.</li>
                </ul>
              )}
              <button type="button" className="ta primary v-go" onClick={start}>{into ? `Carry on with round ${rounds + 1}` : `Start round ${rounds + 1}`}</button>
              <Story rounds={rounds} />
              <Shared progress={progress} people={shared && shared.people} />
            </div>
          )}
          {view === "done" && (
            <div className="v-panel">
              <div className="auth-title">{into === 0 ? `Round ${rounds} done` : "You’ve rated everything there is"}</div>
              <p>That makes {done.toLocaleString()} cards. Thank you.</p>
              <Story rounds={rounds} />
              <Shared progress={progress} people={shared && shared.people} />
              <div className="v-two">
                {into === 0 && <button type="button" className="ta primary v-go" onClick={start}>Another round</button>}
                <button type="button" className="ta v-go" onClick={() => setView("home")}>Stop here</button>
              </div>
            </div>
          )}
          {view === "about" && (
            <div className="v-panel"><div className="auth-title">About taking part</div><AboutTakingPart />
              <button type="button" className="ta v-go" onClick={() => setView("home")}>Back</button></div>
          )}
          {view === "withdraw" && (
            <div className="v-panel"><div className="auth-title">Withdraw?</div>
              <p>This deletes your account and {done === 1 ? "the one rating" : `all ${done.toLocaleString()} ratings`} you gave. It can’t be undone.</p>
              {err && <div className="auth-err" role="alert">{err}</div>}
              <div className="v-two"><button type="button" className="ta danger v-go" onClick={withdraw}>Delete everything</button>
                <button type="button" className="ta primary v-go" onClick={() => setView("home")}>Keep taking part</button></div></div>
          )}
      </main>
      {view === "round" && item && (
        <nav className="way" aria-label="Move through the round">
          <button type="button" disabled={at === 0} onClick={() => setAt(at - 1)}>{!narrow && <kbd>←</kbd>}Change the last one</button>
          {at < trail.length - 1 && <button type="button" onClick={() => setAt(trail.length - 1)}>Back to where you were</button>}
        </nav>
      )}
    </div>
  );
}

// the administrator's view of the volunteers, under the panel's in the Judges window
function VolunteersTable({ list, dl }) {
  const total = list.reduce((s, v) => s + v.cells, 0);
  return (
    <>
      <div className="jp-h">Volunteers</div>
      {list.length === 0 ? <div className="jp-empty">No volunteers yet. They join at /judge/?volunteer, which is open while the invite code <span className="mono">{OPEN_VOLUNTEER_CODE}</span> is active in the dashboard with <i>volunteer</i> ticked.</div> : (
        <>
          <div className="jp-agree">{list.length === 1 ? "1 volunteer" : `${list.length.toLocaleString()} volunteers`}, {total.toLocaleString()} ratings. They are kept apart from the judges above and never count towards a consensus.</div>
          <div className="jp-scroll"><table className="jp-table">
            <thead><tr><th>Code</th><th>Nickname</th><th>Variety</th><th>Rated</th><th>Rounds</th><th>Last activity</th></tr></thead>
            <tbody>{list.map((v) => (
              <tr key={v.id}><td className="mono">{v.judge_code}</td><td>{v.nickname}{v.linguist ? <span className="jp-tag" title="linguist">ling</span> : null}</td><td>{v.variety}</td>
                <td className="num">{v.cells.toLocaleString()}</td><td className="num">{Math.floor(v.cells / window.DACE_ROUND)}</td>
                <td>{v.last_activity ? v.last_activity.slice(0, 16).replace("T", " · ") : "—"}</td></tr>
            ))}</tbody>
          </table></div>
        </>
      )}
      <div className="jp-all">
        <button className="ta" onClick={() => dl("/api/dace/volunteer-events.csv", "dace_volunteer_events.csv")}>Volunteers’ events (.csv)</button>
        <button className="ta" onClick={() => dl("/api/dace/volunteers.csv", "dace_volunteers.csv")}>Volunteer register (.csv)</button>
      </div>
    </>
  );
}

// Invite by QR code, in the Judges window. The code itself is an invite_codes record that
// the administrator has made in the dashboard; this draws the link that fills it in. All of
// it happens in the page: neither the code nor the link is sent anywhere.
const INVITE_BASE = "https://dace.tstephen.com/judge/";
function qrPath({ size, on }) { // one square a module, with the quiet zone of four that scanners need
  let d = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (on(x, y)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return d;
}
function InviteByQR({ volunteers }) {
  const [kind, setKind] = useState("j");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const c = kind === "v" ? "" : code.trim(), link = INVITE_BASE + (kind === "v" ? "?volunteer" : "?j=" + encodeURIComponent(c));
  const qr = c || kind === "v" ? window.daceQR(link) : null;
  const name = kind === "v" ? "dace-volunteers" : "dace-judge-" + c.replace(/[^A-Za-z0-9-]+/g, "_");
  const set = (f) => (e) => { f(e.target.value); setCopied(false); };
  function png() {
    const px = 24, n = (qr.size + 8) * px, cv = document.createElement("canvas"), g = cv.getContext("2d");
    cv.width = cv.height = n; g.fillStyle = "#fff"; g.fillRect(0, 0, n, n); g.fillStyle = "#000";
    for (let y = 0; y < qr.size; y++) for (let x = 0; x < qr.size; x++) if (qr.on(x, y)) g.fillRect((x + 4) * px, (y + 4) * px, px, px);
    const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = name + ".png"; a.click();
  }
  return (
    <>
      <div className="jp-h">Invite by QR code</div>
      <div className="qr">
        <div className="qr-form">
          <fieldset className="auth-label prof-radio">
            <legend>Who is it for?</legend>
            <label><input type="radio" name="qr-kind" value="j" checked={kind === "j"} onChange={set(setKind)} /> Judges</label>
            <label><input type="radio" name="qr-kind" value="v" checked={kind === "v"} onChange={set(setKind)} disabled={!volunteers} /> Volunteers</label>
          </fieldset>
          {kind === "j" && <label className="auth-label">Invite code
            <input className="auth-input mono" value={code} onChange={set(setCode)} maxLength={60} autoComplete="off" spellCheck="false" />
          </label>}
          <div className="jp-foot">
            {kind === "j" ? "Whoever scans it can register as a judge. Set max_uses on the code to the number you are inviting. The code has to exist in the dashboard, under invite_codes."
              : <>Whoever scans it can join as a volunteer, with no code to type. Sign-up is open while <span className="mono">{OPEN_VOLUNTEER_CODE}</span> is active in the dashboard, under invite_codes, with <i>volunteer</i> ticked.</>}
            {!volunteers && " The server doesn’t take volunteers yet."}
          </div>
        </div>
        {qr && (
          <div className="qr-out">
            <svg viewBox={`0 0 ${qr.size + 8} ${qr.size + 8}`} role="img" aria-label={"QR code for " + link} shapeRendering="crispEdges"><rect width="100%" height="100%" fill="#fff" /><path d={qrPath(qr)} fill="#000" /></svg>
            <div className="qr-link">{link}</div>
            <div className="jp-all">
              <button className="ta primary" onClick={png}>Download picture</button>
              <button className="ta" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true)).catch(() => {})}>{copied ? "Copied" : "Copy link"}</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
