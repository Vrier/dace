// detail.jsx — predicate detail (all flags grouped + Wiktionary) + Wiktionary fetch.
const { useState: useStateD, useEffect: useEffectD, useRef: useRefD } = React;

const WIKT_CACHE = {};
async function fetchWiktionary(lemma) {
  if (WIKT_CACHE[lemma]) return WIKT_CACHE[lemma];
  const url = "https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(lemma.replace(/ /g, "_"));
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const json = await res.json();
  const en = json.en || [];
  WIKT_CACHE[lemma] = en;
  return en;
}

function WiktionarySenses({ lemma, display }) {
  const [state, setState] = useStateD({ loading: true, error: null, data: null });
  useEffectD(() => {
    let live = true;
    setState({ loading: true, error: null, data: null });
    fetchWiktionary(lemma)
      .then((d) => { if (live) setState({ loading: false, error: null, data: d }); })
      .catch((e) => { if (live) setState({ loading: false, error: e.message, data: null }); });
    return () => { live = false; };
  }, [lemma]);

  const pageUrl = "https://en.wiktionary.org/wiki/" + encodeURIComponent(lemma.replace(/ /g, "_")) + "#English";
  // only verb part-of-speech entries
  const verbEntries = (state.data || []).filter((pos) => /verb/i.test(pos.partOfSpeech));

  return (
    <div className="wikt">
      <div className="sec-head">
        <h4>Wiktionary
          {lemma !== display && <span className="wikt-lemma"> · queried as <i>{lemma}</i></span>}
        </h4>
        <a className="wikt-out" href={pageUrl} target="_blank" rel="noopener">Open entry ↗</a>
      </div>
      {state.loading && <div className="wikt-status">Loading senses…</div>}
      {state.error && (
        <div className="wikt-status err">
          Couldn’t load live definitions ({state.error}). <a href={pageUrl} target="_blank" rel="noopener">View on Wiktionary ↗</a>
        </div>
      )}
      {state.data && verbEntries.length === 0 && (
        <div className="wikt-status">No English <i>verb</i> sense found. <a href={pageUrl} target="_blank" rel="noopener">View full entry ↗</a></div>
      )}
      {verbEntries.map((pos, i) => (
        <div className="wikt-pos" key={i}>
          <div className="wikt-pos-label">{pos.partOfSpeech}</div>
          <ol className="wikt-defs">
            {pos.definitions.slice(0, 6).map((d, j) => (
              <li key={j}>
                <span className="wikt-def" dangerouslySetInnerHTML={{ __html: d.definition }} />
                {d.examples && d.examples.length > 0 && (
                  <span className="wikt-ex" dangerouslySetInnerHTML={{ __html: "“" + d.examples[0].replace(/<[^>]*>/g, "") + "”" }} />
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function FlagRow({ fk, on, value, p, accent, verb, display, levinClass, onFeatureClick }) {
  const f = DACE_FEATURES[fk];
  const t = useTip();
  const na = window.daceInapplicable(verb, fk);
  const nomInfo = (fk === 'derived_nominal' && window.daceNominal) ? window.daceNominal(verb, display) : null;
  const nominal = nomInfo ? nomInfo.nom : null;
  const nomCandidate = nomInfo ? nomInfo.candidate : false;
  const testHtml = window.daceTestSentence ? window.daceTestSentence(fk, on, levinClass, display, nominal) : null;
  const tipContent = (
    <div className="ftip">
      <div className="ftip-head">
        <span className="ftip-name">{f.label}</span>
        <span className="ftip-sec">§{f.sec}</span>
      </div>
      <div className="ftip-def" dangerouslySetInnerHTML={{ __html: f.def }} />
      {testHtml && <div className="ftip-test" dangerouslySetInnerHTML={{ __html: testHtml }} />}
      {!na && <div className={"ftip-st st-" + cellStatus(p, fk)}>{cellTitle(p, fk, value)}</div>}
      <div className="ftip-link">↗ open §{f.sec} in alternations · click ▸ to filter</div>
    </div>
  );
  return (
    <div className={"flag" + (on ? " on" : " off") + (na ? " na" : "")}>
      <a className="flag-doc" href={f.url} target="_blank" rel="noopener"
         onMouseEnter={(e) => t && t.show(e, tipContent)}
         onMouseLeave={() => t && t.hide()}>
        <Dot on={on} value={value} status={cellStatus(p, fk)} accent={accent} na={na} />
        <span className="flag-label">
          {f.label}
          {nominal && <em className="flag-nominal"> → {nomCandidate ? <span className="nom-candidate" title="candidate form — not an established nominal">?{nominal}</span> : nominal}</em>}
        </span>
        <span className="flag-sec">§{f.sec}</span>
      </a>
      {onFeatureClick && (
        <button className="flag-filter" title="Filter list to predicates where this feature is present"
          onClick={() => onFeatureClick(fk, on ? 'on' : 'off')}>
          {on ? '▸' : '·'}
        </button>
      )}
    </div>
  );
}

// a property with a value in words (factivity, ordering …): the name opens its section
function CatRow({ fk, children }) {
  const f = DACE_FEATURES[fk];
  const t = useTip();
  return (
    <div className="flag cat-flag">
      <a className="flag-doc" href={f.url} target="_blank" rel="noopener"
         onMouseEnter={(e) => t && t.show(e, <FeatureTipCard fk={fk} />)} onMouseLeave={() => t && t.hide()}>
        <span className="flag-label">{f.label}</span>
      </a>
      {children}
    </div>
  );
}

// the predicates whose ratings are closest (window.daceSimilar), each opening its own card
function SimilarPredicates({ p, onOpen }) {
  const list = React.useMemo(() => window.daceSimilar(p, 8), [p]);
  if (!list.length) return null;
  return (
    <div className="similar">
      <div className="sec-head"><h4>Most similar predicates</h4></div>
      <div className="similar-list">
        {list.map(({ p: q, d }) => (
          <button key={q.verb} className="similar-item" onClick={() => onOpen(q)} title={`Ratings differ by ${d.toFixed(1)} points of 7 on average`}>
            <span className="cls-dot" style={{ background: DACE_LEVIN_COLORS[q.levin_class] || CLASS_COLORS[q.semantic_class] }} />
            {q.display}{q.sense && <span className="similar-d">{q.sense}</span>}
            <span className="similar-d">{d.toFixed(1)}</span>
          </button>
        ))}
      </div>
      <p className="similar-note">Closest in their ratings, whatever their class. The number is the average difference on the 1–7 scale, over the constructions that at least one of the two accepts to some degree. The ratings are a first pass by language models until people have judged the predicate.</p>
    </div>
  );
}

function DetailBody({ p, accent, onFeatureClick, onOpen }) {
  // group features by Part
  const groups = DACE_GROUPS.map((g) => ({
    g,
    keys: window.DACE_SHOWN_COLS.filter((k) => DACE_FEATURES[k] && DACE_FEATURES[k].group === g.key),
  })).filter((x) => x.keys.length || (x.g.key === "F" && p.ordering));
  const profile = window.daceModalProfile(p), clauseType = window.daceClauseType(p);
  const customEx = window.DACE_CUSTOM_SENTENCES && window.DACE_CUSTOM_SENTENCES[p.verb];
  const example = customEx || (window.daceDefaultExample ? window.daceDefaultExample(p.verb, p.display, p.levin_class) : "");
  return (
    <div className="detail">
      <div className="detail-top">
        <div className="detail-title">
          <h2>{p.display}</h2>
          {p.verb !== p.display && <code className="detail-key">{p.verb}</code>}
          {(p.gloss || p.sense) && <div className="detail-gloss">{p.gloss || window.DACE_SENSES[p.sense] || p.sense}</div>}
          {isEstimated(p) && <span className="detail-est" title="This predicate was imported from a source inventory (AHG 2017 appendix or a verb_classes.md members list). Its class follows the source; the syntactic feature values are best-guess estimates pending annotation.">imported · est. features</span>}
        </div>
        <div className="detail-meta">
          {p.ahg_class && <React.Fragment><span className="class-label-tag ahg">AHG</span><AhgChip p={p} /></React.Fragment>}
          <span className="class-label-tag sem">Sem</span><ClassChip cls={p.semantic_class} />
          {p.levin_class && <React.Fragment><span className="class-label-tag levin">Levin</span>{daceLevinOf(p.verb).map((c) => <LevinChip key={c} code={c} />)}</React.Fragment>}
          <CatTag kind="factivity" value={p.factivity} />
          <CatTag kind="veridicality" value={p.veridicality} />
        </div>
      </div>

      <WiktionarySenses lemma={p.lemma} display={p.display} />


      {example && <div className="detail-example"><span className={"ex-tag" + (customEx ? " custom" : "")}>{customEx ? "custom example" : "example"}</span><span className="ex-text">{example}</span></div>}

      {p.notesClean && <div className="detail-notes"><span className="notes-tag">note</span>{p.notesClean}</div>}

      <div className="flags-wrap">
        {groups.map(({ g, keys }) => (
          <div className="flag-group" key={g.key}>
            <div className="flag-group-head">
              <span className="fgh-key">{g.key}</span>
              <span className="fgh-label">{g.label}</span>
            </div>
            <div className="flag-grid">
              {keys.map((k) => <FlagRow key={k} fk={k} on={p[k] === 1} value={p[k]} p={p} accent={accent} verb={p.verb} display={p.display} levinClass={p.levin_class} onFeatureClick={onFeatureClick} />)}
              {g.key === "A" && clauseType && (
                <CatRow fk="clause_type"><span className="cat-tag neu" title={DACE_CLAUSE_TYPES[clauseType].def}>{DACE_CLAUSE_TYPES[clauseType].label}</span></CatRow>
              )}
              {g.key === "F" && profile && (
                <CatRow fk="modal_profile"><span className="cat-tag neu" title={DACE_MODAL_PROFILES[profile].def}>{DACE_MODAL_PROFILES[profile].label}</span></CatRow>
              )}
              {g.key === "F" && p.ordering && (
                <CatRow fk="ordering"><CatTag kind="ordering" value={p.ordering} /></CatRow>
              )}
              {g.key === "D" && (
                <React.Fragment>
                  <CatRow fk="factivity"><CatTag kind="factivity" value={p.factivity} /></CatRow>
                  <CatRow fk="veridicality"><CatTag kind="veridicality" value={p.veridicality} /></CatRow>
                </React.Fragment>
              )}
            </div>
            {g.key === "F" && p.ordering_basis && (
              <p className="flag-basis"><b>Why {p.ordering === "none" ? "no ordering" : p.ordering}:</b> {p.ordering_basis}{!p.ordering_checked && <span> First-pass value, not yet checked by the editor.</span>}</p>
            )}
          </div>
        ))}
      </div>

      {onOpen && <SimilarPredicates p={p} onOpen={onOpen} />}

      <div className="detail-foot">
        <a href={DACE_LINKS.csv} download>Download predicates.csv</a>
        <a href={DACE_CLASSES[p.semantic_class] ? DACE_CLASSES[p.semantic_class].url : DACE_LINKS.vc} target="_blank" rel="noopener">Class in Verb Classes ↗</a>
      </div>
    </div>
  );
}

// modal wrapper for table/cards
function DetailModal({ p, accent, onClose, onFeatureClick, onOpen }) {
  const cardRef = useRefD(null);
  useEffectD(() => { if (cardRef.current) cardRef.current.scrollTop = 0; }, [p]);
  useEffectD(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  if (!p) return null;
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal-card" ref={cardRef} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        <DetailBody p={p} accent={accent} onFeatureClick={onFeatureClick} onOpen={onOpen} />
      </div>
    </div>
  );
}

Object.assign(window, { DetailBody, DetailModal, WiktionarySenses });
