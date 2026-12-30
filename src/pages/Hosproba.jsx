// A nagy hőspróba – Az időkapuk őre.
// Több alkalommal folytatható érettségi tudásverseny a meglévő lexikon rekordjaira. A kérdést és a helyes választ a szerver
// kezeli (egyesével, egyszer használható azonosítóval, szerveroldali határidővel) – a kliens időzítője csak kijelzés.
import { kerdez } from '../kerdez.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { srpc } from '../ai.js';
import { supabase } from '../supabase.js';
import { useHero, toast } from '../hero.jsx';
import { useSubject, SubjectTabs } from '../subject.jsx';
import { loadLexika } from '../data.js';
import { Indul, MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { elemBej, szovegBej } from '../games/tudas.js';
import { loadHp, GATES, GEO, IMG, TARGETS, CAT, QTYPE, stageName, stageOrder, backdropOf, need } from '../hosproba/data.js';
import { LexThumb, LexVisual } from '../LexVisual.jsx';
import './hosproba.css';

const reduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const pct = (a, b) => (b ? Math.floor((1000 * a) / b) / 10 : 0);
const SUBJ = { tortenelem: 'Történelem', foldrajz: 'Földrajz' };

function useHpData() {
  const [d, setD] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { loadHp().then(setD).catch((e) => setErr(e.message)); }, []);
  return [d, err];
}

function Shell({ children, crumbs = [], wide }) {
  return (
    <div className={`hp-page${wide ? ' wide' : ''}`}>
      <nav className="hp-crumbs" aria-label="Útvonal">
        <Link to="/hosproba">A nagy hőspróba</Link>
        {crumbs.map(([to, l]) => <span key={l}> › {to ? <Link to={to}>{l}</Link> : <b>{l}</b>}</span>)}
      </nav>
      {children}
    </div>
  );
}

function NeedLogin() {
  return <Shell><div className="hp-panel"><p>A hőspróba diákbelépéssel működik: az eredményt és a kérdéseket a szerver tartja nyilván.</p><Link className="btn btn-primary" to="/">Belépés</Link></div></Shell>;
}

function HeroMark({ size = 46 }) {
  const h = useHero();
  const arc = h?.avatar?.look2?.arc;
  return arc ? <img className="hp-heromark" src={`./assets/korter/jatek/arc/${arc}.webp`} alt="" width={size} height={size} />
    : <span className="hp-heromark hp-heromark-none" aria-hidden>🧭</span>;
}

// ---------- Kezdőlap: verseny/kísérlet indítása ----------
export function HosprobaHome() {
  const { student, isTeacher } = useAuth();
  const [subject] = useSubject();
  const [hp, err] = useHpData();
  const [ov, setOv] = useState(null);
  const [course, setCourse] = useState('kozep');
  const [target, setTarget] = useState(80);
  const [mode, setMode] = useState('verseny');
  const [scope, setScope] = useState('teljes');
  const [stage, setStage] = useState('');
  const [topic, setTopic] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const load = useCallback(() => { if (student) srpc('hp_overview', { p_subject: subject }).then(setOv).catch((e) => toast(e.message, 'bad')); }, [student?.token, subject]);
  useEffect(load, [load]);
  useEffect(() => { setStage(''); setTopic(''); }, [subject]);

  const counts = useMemo(() => hp && hp.count(subject === 'foldrajz' ? hp.route.geography : hp.route.history, course), [hp, subject, course]);
  const order = stageOrder(subject);
  const totals = useMemo(() => {
    if (!counts) return null;
    const ids = scope === 'teljes' ? order : [stage].filter(Boolean);
    const all = ids.reduce((a, s) => a + (counts[s]?.all || 0), 0);
    const mem = ids.reduce((a, s) => a + (counts[s]?.mem || 0), 0);
    return { all, mem, comp: all - mem };
  }, [counts, scope, stage, order]);

  const [gyHiba, setGyHiba] = useState(false);
  const { indul, gyors } = useGyors(Boolean(student), () => gyorsSzakasz(subject).then((u) => nav(u, { replace: true })).catch((e) => { setGyHiba(true); toast(e.message, 'bad'); }), gyHiba || (isTeacher && !student));
  if (gyors && student && !gyHiba) return <Indul />;
  if (!student && !isTeacher) return <NeedLogin />;
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;

  const start = async (comp) => {
    setBusy(true);
    try {
      const r = await srpc('hp_start', comp ? { p_subject: subject, p_course: 'kozep', p_target: 80, p_mode: 'verseny', p_comp: comp }
        : { p_subject: subject, p_course: course, p_target: target, p_mode: mode,
            p_stage: scope !== 'teljes' ? stage || null : null, p_topic: scope === 'tema' ? topic || null : null });
      nav(`/hosproba/k/${r.campaign.id}`);
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
  const awards = ov?.awards || [];
  const best = awards.reduce((m, a) => Math.max(m, a.level), 0);

  return (
    <Shell>
      <header className="hp-hero">
        <img src={`${IMG}proba.webp`} alt="" aria-hidden />
        <div>
          <p className="hp-kicker">KorTér · érettségi tudásverseny</p>
          <h1>A nagy hőspróba – Az időkapuk őre</h1>
          <p>Több alkalommal folytatható út az érettségi lexikai követelményeken át: 10 kérdéses szakaszok, életek, cél százalék. A rangsort a lefedettség és az első válaszok pontossága adja, nem a gyorsaság.</p>
        </div>
      </header>
      <SubjectTabs className="hp-tabs" />
      {isTeacher && <p><Link className="btn" to="/hosproba/tanar">🧑‍🏫 Tanári verseny és ellenőrzés</Link></p>}
      {best > 0 && <div className={`hp-award lvl${best}`}><b>{TARGETS[best].name}</b> · {SUBJ[subject]} – teljesített kampány. <Link to={`/hosproba/oklevel/${subject}/${best}`}>Oklevél megnyitása</Link></div>}

      {ov?.comps?.length > 0 && (
        <section className="hp-panel">
          <h2>Tanári verseny az osztályodnak</h2>
          {ov.comps.map((c) => {
            const open = !c.paused && (!c.starts_at || new Date(c.starts_at) <= new Date()) && (!c.ends_at || new Date(c.ends_at) > new Date());
            return (
              <div key={c.id} className="hp-comp">
                <div><b>{c.title}</b> · {c.course === 'emelt' ? 'emelt' : 'közép'}szint · {c.target}% ({TARGETS[c.target].name})
                  {c.stages?.length ? ` · ${c.stages.map(stageName).join(', ')}` : ' · teljes út'}{c.minutes ? ` · ${c.minutes} perces tanórai szakasz` : ''}
                  <br /><small>{c.starts_at ? `Nyitás: ${new Date(c.starts_at).toLocaleString('hu-HU')}` : ''}{c.ends_at ? ` · zárás: ${new Date(c.ends_at).toLocaleString('hu-HU')}` : ''} · próbálkozás: {c.used}/{c.max_attempts}{Number(c.mult) !== 1 ? ` · időkeret ×${Number(c.mult)}` : ''}{c.paused ? ' · szünetel' : ''}</small>
                  {c.focus_note && <p className="hp-note small">Ebben a versenyben a tanár kérésére a rendszer megszámolja, hányszor hagyod el a lapot egy szakasz közben. Ez önmagában nem jelent csalást – a tanár emberként nézi meg.</p>}
                </div>
                <button className="btn btn-primary" disabled={busy || !open || c.used >= c.max_attempts} onClick={() => start(c.id)}>{open ? 'Indítom' : 'Most nincs nyitva'}</button>
              </div>
            );
          })}
        </section>
      )}

      {ov?.campaigns?.length > 0 && (
        <section className="hp-panel">
          <h2>Folytatható útjaid</h2>
          <div className="hp-list">
            {ov.campaigns.map((c) => (
              <Link key={c.id} to={`/hosproba/k/${c.id}`} className="hp-camp">
                <b>{c.stage ? stageName(c.stage) : 'Teljes út'}{c.topic ? ` · ${hp?.topics[c.topic]?.title || c.topic}` : ''}</b>
                <span>{c.course === 'emelt' ? 'Emelt' : 'Közép'} · {c.target}% · {c.mode === 'verseny' ? 'verseny' : 'gyakorlás'}{c.comp ? ' · tanári verseny' : ''}{c.status === 'lezart' ? ' · lezárva ✓' : ''}</span>
                <span className="hp-meter"><i style={{ width: `${pct(c.covered, c.items)}%` }} /></span>
                <small>Lefedettség {c.covered}/{c.items} · első válasz pontossága {c.covered ? pct(c.correct, c.covered) : 0}%</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="hp-panel">
        <h2>Új út indítása</h2>
        <div className="hp-setup">
          <fieldset><legend>Szint</legend>
            {['kozep', 'emelt'].map((k) => <label key={k} className={`hp-opt${course === k ? ' on' : ''}`}><input type="radio" name="course" checked={course === k} onChange={() => setCourse(k)} /> {k === 'kozep' ? 'Középszint' : 'Emelt szint (közép + emelt kiegészítés)'}</label>)}
          </fieldset>
          <fieldset><legend>Cél</legend>
            {[80, 90, 100].map((t) => <label key={t} className={`hp-opt${target === t ? ' on' : ''}`}><input type="radio" name="target" checked={target === t} onChange={() => setTarget(t)} /> <b>{t}% – {TARGETS[t].name}</b><small>{TARGETS[t].rule}</small></label>)}
          </fieldset>
          <fieldset><legend>Mód</legend>
            <label className={`hp-opt${mode === 'verseny' ? ' on' : ''}`}><input type="radio" name="mode" checked={mode === 'verseny'} onChange={() => setMode('verseny')} /> <b>Verseny</b><small>időlimit, életek, jutalom a teljes út végén</small></label>
            <label className={`hp-opt${mode === 'gyakorlas' ? ' on' : ''}`}><input type="radio" name="mode" checked={mode === 'gyakorlas'} onChange={() => setMode('gyakorlas')} /> <b>Gyakorlás</b><small>időnyomás és életvesztés nélkül, azonnali magyarázattal</small></label>
          </fieldset>
          <fieldset><legend>Útvonal</legend>
            {[['teljes', 'Teljes út – minden kapu'], ['kapu', 'Egy kapu (korszak / tematika)'], ...(subject === 'tortenelem' ? [['tema', 'Egy téma a csarnokokból']] : [])].map(([k, l]) => (
              <label key={k} className={`hp-opt${scope === k ? ' on' : ''}`}><input type="radio" name="scope" checked={scope === k} onChange={() => setScope(k)} /> {l}</label>))}
            {scope !== 'teljes' && (
              <select className="input" value={stage} onChange={(e) => { setStage(e.target.value); setTopic(''); }} aria-label="Kapu">
                <option value="">Válassz kaput…</option>
                {order.map((s) => <option key={s} value={s}>{stageName(s)} ({counts?.[s]?.all || 0} rekord)</option>)}
              </select>)}
            {scope === 'tema' && stage && (
              <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Téma">
                <option value="">Válassz témát…</option>
                {(counts?.[stage]?.topics || []).map((t) => <option key={t} value={t}>{hp?.topics[t]?.title || t}</option>)}
              </select>)}
          </fieldset>
        </div>
        {totals && (
          <p className="hp-note">
            {scope === 'teljes' ? 'A teljes út' : 'Ez a kapu'}: <b>{totals.all}</b> egyedi rekord. Ebből <b>{totals.comp}</b> versenytétel{totals.mem ? <> és <b>{totals.mem}</b> emlékezeti tudásállomás (verseny nélkül, külön tanulási feltétel)</> : ''}.
            {' '}Egy 10 kérdéses szakaszban legalább <b>{need(10, target)}/10</b> helyes kell; a rövidebb utolsó szakasznál a küszöb indulás előtt látszik.
            {scope !== 'teljes' && ' Korszak- vagy témaeredmény nem jelenti a teljes kampány teljesítését.'}
            {mode === 'verseny' && scope === 'teljes' && <> Egy tanórán ez nem fér bele: a szakaszok között bármikor megállhatsz, és később folytathatod.</>}
          </p>)}
        <button className="btn btn-primary" disabled={busy || !student || (scope !== 'teljes' && !stage) || (scope === 'tema' && !topic)} onClick={() => start(null)}>
          {busy ? 'Indítás…' : 'Indulás az időkapukhoz'}
        </button>
        {!student && <p className="small muted">Tanárként a diákoldali próbát előnézetben tudod kipróbálni.</p>}
      </section>
    </Shell>
  );
}

// ---------- Egy kampány: térkép, kapuk, szakaszok ----------
export function HosprobaCampaign() {
  const { cid } = useParams();
  const { student } = useAuth();
  const [hp, err] = useHpData();
  const [d, setD] = useState(null);
  const [sel, setSel] = useState('');
  const [topicF, setTopicF] = useState('');
  const [small, setSmall] = useState(false);
  const [claim, setClaim] = useState(null);
  const nav = useNavigate();
  const load = useCallback(() => srpc('hp_campaign_get', { p_campaign: cid }).then(setD).catch((e) => toast(e.message, 'bad')), [cid]);
  useEffect(() => { if (student) load(); }, [student?.token, load]);

  const c = d?.campaign;
  const order = c ? stageOrder(c.subject) : [];
  const stages = useMemo(() => {
    const m = Object.fromEntries((d?.stages || []).map((s) => [s.stage, s]));
    return order.filter((s) => m[s]).map((s) => {
      const x = m[s]; const blocks = x.blocks || [];
      const done = blocks.filter((b) => b.status === 'teljesitett').length;
      const state = blocks.length && done === blocks.length && x.memorial_done >= x.memorial ? 'kesz' : (x.covered > 0 || done > 0 ? 'folyamatban' : 'uj');
      return { ...x, done, state };
    });
  }, [d, order.join()]);
  const cur = stages.find((s) => s.state !== 'kesz') || stages[stages.length - 1];
  const shown = stages.find((s) => s.stage === sel) || cur;
  useEffect(() => { setTopicF(''); }, [sel]);

  // a hős rövid sétája az előző állomástól (csökkentett mozgásnál nincs animáció)
  const [heroAt, setHeroAt] = useState(null);
  useEffect(() => {
    if (!cur || c?.subject !== 'tortenelem') return;
    const key = `hp-hero-${cid}`; const prev = sessionStorage.getItem(key);
    const to = cur.stage;
    if (prev && prev !== to && !reduced()) { setHeroAt(prev); const t = setTimeout(() => setHeroAt(to), 60); sessionStorage.setItem(key, to); return () => clearTimeout(t); }
    setHeroAt(to); sessionStorage.setItem(key, to);
  }, [cur?.stage, c?.subject, cid]);

  if (!student) return <NeedLogin />;
  if (err) return <Shell><div className="notice error">{err}</div></Shell>;
  if (!d || !hp) return <Shell><p className="muted">Az út betöltése…</p></Shell>;

  const tot = stages.reduce((a, s) => ({ items: a.items + s.items, covered: a.covered + s.covered, correct: a.correct + s.correct, fix: a.fix + s.to_fix, mem: a.mem + s.memorial, memDone: a.memDone + s.memorial_done, blocks: a.blocks + (s.blocks?.length || 0), done: a.done + s.done }),
    { items: 0, covered: 0, correct: 0, fix: 0, mem: 0, memDone: 0, blocks: 0, done: 0 });

  const startBlock = async (stage, no) => {
    try {
      const r = await srpc('hp_block_start', { p_campaign: cid, p_stage: stage, p_block: no });
      if (r.busy) {
        const v = await kerdez(`${stageName(r.stage)}, ${r.block_no + 1}. szakasz. Ha feladod, az a szakasz nem teljesített marad.`, { cim: 'Van egy félbehagyott szakaszod', igen: 'Folytatom', nem: 'Feladom' });
        if (v === null) return undefined;
        if (v) return nav(`/hosproba/b/${r.busy}?c=${cid}`);
        await srpc('hp_block_quit', { p_block: r.busy });
        return startBlock(stage, no);
      }
      nav(`/hosproba/b/${r.block}?c=${cid}`);
    } catch (e) { toast(e.message, 'bad'); }
  };
  const doClaim = async () => { try { const r = await srpc('hp_claim', { p_campaign: cid }); setClaim(r); if (r.ok) load(); } catch (e) { toast(e.message, 'bad'); } };
  const restart = async () => {
    if (!(await kerdez('Új, teljes kísérletet indítasz ugyanezzel a beállítással. A mostani eredménye megmarad, de ez az út archiválódik. Mehet?'))) return;
    try { const r = await srpc('hp_start', { p_subject: c.subject, p_course: c.course, p_target: c.target, p_mode: c.mode, p_stage: c.scope_stage, p_topic: c.scope_topic, p_comp: c.comp_id }); nav(`/hosproba/k/${r.campaign.id}`); } catch (e) { toast(e.message, 'bad'); }
  };
  const blocks = (shown?.blocks || []).filter((b) => !topicF || (b.topics || []).includes(topicF));
  const topicsOf = shown ? [...new Set((shown.blocks || []).flatMap((b) => b.topics || []))] : [];

  return (
    <Shell wide crumbs={[[null, `${SUBJ[c.subject]} · ${c.scope_stage ? stageName(c.scope_stage) : 'teljes út'}`]]}>
      <div className="hp-head">
        <div>
          <h1 className="hp-title">{c.scope_stage ? stageName(c.scope_stage) : 'Az időkapuk útja'}{c.scope_topic ? ` · ${hp.topics[c.scope_topic]?.title || c.scope_topic}` : ''}</h1>
          <p className="muted">{c.course === 'emelt' ? 'Emelt szint' : 'Középszint'} · cél {c.target}% ({TARGETS[c.target].name}) · {c.mode === 'verseny' ? 'verseny' : 'gyakorlás'}{c.comp_id ? ' · tanári verseny' : ''} · feladatbank: {c.bank_version}{c.status === 'lezart' ? ' · lezárva' : ''}</p>
        </div>
        <HeroMark />
      </div>
      <div className="hp-stats" role="group" aria-label="Haladás">
        <div><b>{tot.covered}/{tot.items}</b><span>lefedettség (megkísérelt tétel)</span></div>
        <div><b>{tot.covered ? pct(tot.correct, tot.covered) : 0}%</b><span>első válasz pontossága (eddig)</span></div>
        <div><b>{pct(tot.correct, tot.items)}%</b><span>a kampány súlyozott eredménye most ({tot.correct}/{tot.items})</span></div>
        <div><b>{tot.done}/{tot.blocks}</b><span>teljesített szakasz</span></div>
        {tot.mem > 0 && <div><b>{tot.memDone}/{tot.mem}</b><span>emlékezeti tudásállomás</span></div>}
        {tot.fix > 0 && <div><b>{tot.fix}</b><span>javítandó tétel</span></div>}
      </div>

      {c.subject === 'tortenelem' && (
        <div className={`hp-mapwrap${small ? ' small' : ''}`}>
          <div className="hp-map">
            <img src={`${IMG}utvonal.webp`} alt="Időutazó terepasztal hét történelmi kapuval" />
            {stages.map((s) => {
              const g = GATES[s.stage]; if (!g) return null;
              return (
                <button key={s.stage} type="button" className={`hp-gate ${s.state}${shown?.stage === s.stage ? ' sel' : ''}`} style={{ left: `${g.x}%`, top: `${g.y}%` }}
                  onClick={() => setSel(s.stage)} aria-label={`${g.name}: ${s.state === 'kesz' ? 'teljesítve' : s.state === 'folyamatban' ? 'folyamatban' : 'még nincs teljesítve'}, ${s.done}/${s.blocks?.length || 0} szakasz`}>
                  {g.name}{s.state === 'kesz' ? ' ✓' : s.state === 'folyamatban' ? ' ◐' : ''}
                </button>
              );
            })}
            {heroAt && GATES[heroAt] && <span className="hp-walker" style={{ left: `${GATES[heroAt].x}%`, top: `${GATES[heroAt].y}%` }} aria-hidden><HeroMark size={40} /></span>}
          </div>
          <button className="btn btn-sm hp-mapsize" onClick={() => setSmall((v) => !v)}>{small ? 'Térkép nagyítása' : 'Térkép kicsinyítése'}</button>
          <p className="small muted">Jelmagyarázat: ✓ teljesítve · ◐ folyamatban · jel nélkül: még nincs teljesítve. Bármelyik kapura átugorhatsz.</p>
        </div>
      )}
      {c.subject === 'foldrajz' || stages.length > 1 ? (
        <div className="hp-stagegrid">
          {stages.map((s) => (
            <button key={s.stage} type="button" className={`hp-stage ${s.state}${shown?.stage === s.stage ? ' sel' : ''}`} onClick={() => setSel(s.stage)}>
              <b>{stageName(s.stage)}</b>
              <small>{s.items} versenytétel{s.memorial ? ` + ${s.memorial} emlékezeti` : ''} · {s.done}/{s.blocks?.length || 0} szakasz</small>
              <span className="hp-meter"><i style={{ width: `${pct(s.covered, s.items)}%` }} /></span>
            </button>
          ))}
        </div>) : null}

      {shown && (
        <section className="hp-panel">
          <div className="hp-head">
            <h2>{stageName(shown.stage)}</h2>
            {topicsOf.length > 1 && (
              <select className="input hp-topicsel" value={topicF} onChange={(e) => setTopicF(e.target.value)} aria-label="Téma szűrése">
                <option value="">Teljes korszak – minden téma</option>
                {topicsOf.map((t) => <option key={t} value={t}>{hp.topics[t]?.title || t}</option>)}
              </select>)}
          </div>
          {shown.memorial > 0 && (
            <div className="hp-memline">
              <span><b>Emlékezeti tudásállomások:</b> {shown.memorial_done}/{shown.memorial} – időkorlát, pont, élet és rangsor nélkül, forráskritikai felidézéssel.</span>
              <Link className="btn btn-sm" to={`/hosproba/k/${cid}/emlek/${shown.stage}`}>Megnyitom</Link>
            </div>)}
          <ol className="hp-blocks">
            {blocks.map((b) => (
              <li key={b.no} className={`hp-block ${b.status || 'uj'}`}>
                <div>
                  <b>{b.no + 1}. szakasz</b> · {b.total} kérdés · legalább <b>{b.need}/{b.total}</b> helyes
                  <br /><small>{(b.topics || []).map((t) => hp.topics[t]?.title || t).join(' · ') || stageName(shown.stage)}{b.attempts ? ` · ${b.attempts}. próbálkozás után: ${b.status === 'teljesitett' ? 'teljesítve' : b.status === 'fut' ? 'folyamatban' : b.status === 'megszakadt' ? 'megszakadt (elfogyott az élet)' : 'nem érte el a küszöböt'}, legjobb ${b.best}/${b.total}` : ''}</small>
                </div>
                {c.status === 'aktiv' && (b.status === 'teljesitett' && c.mode === 'verseny' ? <span className="hp-ok">✓</span>
                  : <button className="btn btn-sm btn-primary" onClick={() => startBlock(shown.stage, b.no)}>{b.status === 'fut' ? 'Folytatom' : b.attempts ? 'Újra' : 'Indítom'}</button>)}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="hp-panel">
        <h2>Lezárás</h2>
        <p className="small">A teljes kampányjutalom csak akkor jár, ha minden szükséges kapu minden szakasza teljesült, minden tételre volt válasz, az első válaszok súlyozott pontossága eléri a célt{c.target < 100 ? ', és a hibás tételeket később önállóan, helyesen megoldottad (az eredeti versenyeredmény ettől nem változik)' : ', és a próba végig hibátlan volt'}{tot.mem ? ', valamint az emlékezeti tudásállomásokat is végigvetted' : ''}.</p>
        <div className="hp-row">
          {tot.fix > 0 && <Link className="btn" to={`/hosproba/k/${cid}/javitas`}>Javító gyakorlás ({tot.fix})</Link>}
          {c.mode === 'verseny' && c.status === 'aktiv' && <button className="btn btn-primary" onClick={doClaim}>Lezárás ellenőrzése</button>}
          <button className="btn" onClick={restart}>Új teljes kísérlet</button>
        </div>
        {claim && (claim.ok
          ? <div className="hp-award lvl100" role="status"><b>{TARGETS[claim.level].name}</b> – a kampány lezárva ({claim.accuracy}%). <Link to={`/hosproba/oklevel/${c.subject}/${claim.level}`}>Oklevél</Link></div>
          : <ul className="hp-missing" role="status">{claim.missing.map((m) => <li key={m}>{m}</li>)}</ul>)}
      </section>
    </Shell>
  );
}

// ---------- Kérdésképernyő ----------
export function HosprobaPlay() { const { bid } = useParams(); return <Szakasz key={bid} bid={bid} />; }
function Szakasz({ bid }) {
  const [sp] = useSearchParams();
  const cid = sp.get('c');
  const { student } = useAuth();
  const [hp] = useHpData();
  const [cur, setCur] = useState(null);     // {q, payload, source, remaining_ms, block}
  const [fb, setFb] = useState(null);       // visszajelzés
  const [result, setResult] = useState(null);
  const [netErr, setNetErr] = useState(false);
  const [left, setLeft] = useState(null);
  const [pick, setPick] = useState(null);
  const [orderSel, setOrderSel] = useState([]);
  const [text, setText] = useState('');
  const [practice, setPractice] = useState(false);
  const [focusNote, setFocusNote] = useState(false);
  const sent = useRef(false);
  const deadline = useRef(0);
  const live = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    if (!student || !cid) return;
    srpc('hp_campaign_get', { p_campaign: cid }).then((d) => {
      setPractice(d.campaign.mode === 'gyakorlas');
      if (d.campaign.comp_id) srpc('hp_overview', { p_subject: d.campaign.subject }).then((o) => setFocusNote(!!o.comps.find((k) => k.id === d.campaign.comp_id)?.focus_note)).catch(() => {});
    }).catch(() => {});
  }, [student?.token, cid]);

  const showResult = useCallback(async () => {
    try { setResult(await srpc('hp_block_result', { p_block: bid })); } catch (e) { toast(e.message, 'bad'); }
  }, [bid]);

  const next = useCallback(async () => {
    setFb(null); setPick(null); setOrderSel([]); setText(''); setNetErr(false);
    try {
      const r = await srpc('hp_next', { p_block: bid });
      if (r.done) { setCur(null); return showResult(); }
      sent.current = false;
      deadline.current = r.remaining_ms == null ? 0 : Date.now() + r.remaining_ms;
      setCur(r);
    } catch (e) {
      if (/fetch|network|Failed/i.test(e.message)) setNetErr(true); else toast(e.message, 'bad');
    }
  }, [bid, showResult]);
  useEffect(() => { if (student) next(); }, [student?.token, next]);

  // ablakváltás: csak előre jelzett tanári versenyben, és csak számlálás
  useEffect(() => {
    if (!focusNote) return;
    const f = () => { if (document.hidden && cur) srpc('hp_focus', { p_block: bid }).catch(() => {}); };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [focusNote, cur, bid]);

  const submit = useCallback(async (ans) => {
    if (!cur || sent.current) return;
    sent.current = true;   // egyetlen beküldés kérdésenként (automatikus küldésnél is)
    let r = null;
    for (let i = 0; i < 3 && !r; i++) {
      try { r = await srpc('hp_answer', { p_q: cur.q, p_answer: ans }); }
      catch (e) { if (!/fetch|network|Failed/i.test(e.message)) { toast(e.message, 'bad'); break; } await new Promise((s) => setTimeout(s, 800)); }
    }
    if (!r) { setNetErr(true); return; }
    setFb(r);
    setCur((c) => (c ? { ...c, block: r.block || c.block } : c));
    if (live.current) live.current.textContent = r.correct ? 'Helyes.' : r.status === 'lejart' ? 'Lejárt az idő.' : 'Nem jó.';
    if (!practice && !r.explain) setTimeout(() => (r.block?.status && r.block.status !== 'fut' ? (setCur(null), showResult()) : next()), 1100);
  }, [cur, practice, next, showResult]);

  // kijelző időzítő; lejáratkor egyszeri automatikus küldés a pillanatnyi válasszal
  useEffect(() => {
    if (!cur || !deadline.current) { setLeft(null); return; }
    const tick = () => {
      const ms = deadline.current - Date.now();
      setLeft(Math.max(0, ms));
      if (ms <= 0 && !sent.current) {
        const p = cur.payload;
        submit(p.options ? (pick == null ? {} : { i: pick }) : p.order ? { order: orderSel } : { text });
      }
    };
    tick(); const t = setInterval(tick, 200);
    return () => clearInterval(t);
  }, [cur, submit, pick, orderSel, text]);

  // billentyűzet: 1–4 a válaszokhoz
  useEffect(() => {
    const k = (e) => {
      if (!cur?.payload?.options || fb || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const n = Number(e.key);
      if (n >= 1 && n <= cur.payload.options.length) { setPick(n - 1); submit({ i: n - 1 }); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cur, fb, submit]);

  const askNew = async () => {
    try {
      const r = cur ? await srpc('hp_net', { p_q: cur.q }) : { ok: true };
      if (!r.ok && r.reason) toast(r.reason, 'bad');
      next();
    } catch { setNetErr(true); }
  };

  if (!student) return <NeedLogin />;
  const back = cid ? `/hosproba/k/${cid}` : '/hosproba';

  if (result) return <BlockResult r={result} back={back} />;
  const b = cur?.block;
  const p = cur?.payload;
  const bg = cur ? backdropOf(hp, cur.source) : `${IMG}proba.webp`;
  const total = (b?.lives_init) || 0;
  return (
    <Shell wide crumbs={[[back, 'Útvonal'], [null, b ? `${stageName(b.stage)} · ${b.block_no + 1}. szakasz` : 'Szakasz']]}>
      <div className="hp-qshell" style={{ '--hp-bg': `url("${new URL(bg, document.baseURI).href}")` }}>
        <div className="hp-qbar">
          <span className="hp-lives" aria-label={practice ? 'Gyakorlás: nincs életvesztés' : `${b?.lives ?? '–'} élet maradt`}>
            {practice ? 'Gyakorlás' : total ? '♥'.repeat(Math.max(0, b.lives)) + '♡'.repeat(Math.max(0, total - b.lives)) : ''}
          </span>
          {b && <span>{Math.min(b.answered + (fb ? 0 : 1), b.total)} / {b.total} · legalább {b.need}/{b.total} · eddig {b.correct} helyes</span>}
          {b && !b.valid100 && <span className="hp-warn">A hibátlan minősítés erre a próbára már nem érvényes – gyakorlásként folytathatod.</span>}
          <span className={`hp-timer${left != null && left < 5000 ? ' danger' : ''}`} aria-label="Hátralévő idő">{left == null ? '∞' : `${Math.ceil(left / 1000)} mp`}</span>
        </div>
        {left != null && p && <div className="hp-timebar" aria-hidden><i style={{ width: `${Math.min(100, (100 * left) / (p.sec * 1000))}%` }} /></div>}

        {netErr && (
          <div className="hp-q" role="alert">
            <p><b>Hálózati hiba.</b> A válaszod nem ért el a szerverre. Életet emiatt nem veszítesz: kérhetsz új kérdést (szakaszonként legfeljebb háromszor, naplózva).</p>
            <button className="btn btn-primary" onClick={askNew}>Új kérdést kérek</button> <button className="btn" onClick={next}>Újrapróbálom</button>
          </div>)}

        {!netErr && p && (
          <div className="hp-q">
            <div className="hp-row"><span className="hp-pill">{CAT[p.cat] || p.cat}</span><span className="hp-pill quiet">{QTYPE[p.qtype]}</span></div>
            <h2 className="hp-prompt">{p.prompt}</h2>
            {p.options && (
              <div className="hp-opts">
                {p.options.map((o, i) => (
                  <button key={i} type="button" className={`hp-option${pick === i ? ' picked' : ''}${fb?.show != null && fb.show === o ? ' right' : ''}`} disabled={!!fb || sent.current}
                    onClick={() => { setPick(i); submit({ i }); }}><span className="hp-k">{i + 1}</span>{o}</button>
                ))}
              </div>)}
            {p.input && (
              <form onSubmit={(e) => { e.preventDefault(); submit({ text }); }} className="hp-input">
                <label htmlFor="hp-ans">Válaszod (a kis- és nagybetű, az ékezet és a felesleges szóköz nem számít)</label>
                <input id="hp-ans" className="input" autoComplete="off" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} disabled={!!fb} autoFocus />
                <button className="btn btn-primary" type="submit" disabled={!!fb || !text.trim()}>Beküldöm</button>
              </form>)}
            {p.order && (
              <div className="hp-order">
                <p className="small">Kattints az eseményekre a legkorábbitól kezdve. A „Vissza egyet” gombbal javíthatsz.</p>
                <ol className="hp-chosen">{orderSel.map((i) => <li key={i}>{p.order[i]}</li>)}</ol>
                <div className="hp-opts">{p.order.map((o, i) => (
                  <button key={i} type="button" className="hp-option" disabled={orderSel.includes(i) || !!fb} onClick={() => setOrderSel((s) => [...s, i])}>{o}</button>))}</div>
                <div className="hp-row">
                  <button className="btn" type="button" disabled={!orderSel.length || !!fb} onClick={() => setOrderSel((s) => s.slice(0, -1))}>Vissza egyet</button>
                  <button className="btn btn-primary" type="button" disabled={orderSel.length !== p.order.length || !!fb} onClick={() => submit({ order: orderSel })}>Beküldöm</button>
                </div>
              </div>)}
            <p ref={live} className={`hp-fb ${fb ? (fb.correct ? 'good' : 'bad') : ''}`} role="status" aria-live="polite">
              {fb ? (fb.correct ? '✓ Helyes.' : fb.status === 'lejart' ? '⏱ Lejárt az idő.' : '✗ Nem jó.') : ''}
            </p>
            {fb?.explain && (
              <div className="hp-explain">
                <p><b>{fb.explain.t}</b>{fb.explain.e ? ` – ${fb.explain.e}` : ''}</p>
                <p>{fb.explain.x}</p>
                <button className="btn btn-primary" onClick={() => (fb.block?.status && fb.block.status !== 'fut' ? (setCur(null), showResult()) : next())}>Következő</button>
              </div>)}
          </div>)}
        {!p && !netErr && <div className="hp-q"><p className="muted">Kérdés betöltése…</p></div>}
      </div>
      <p className="small muted">A kérdés futása alatt nincs szünet: a határidőt a szerver méri, frissítés vagy visszalépés nem állítja vissza. Két kérdés között nyugodtan kiléphetsz – <Link to={back}>vissza az útvonalra</Link>, a szakasz ugyanonnan folytatható.</p>
    </Shell>
  );
}

// egykoppintásos szakasz: a legutóbbi aktív saját út következő szakasza, vagy ha nincs, új középszintű út
async function gyorsSzakasz(subject) {
  const ov = await srpc('hp_overview', { p_subject: subject });
  let c = (ov?.campaigns || []).find((x) => x.status === 'aktiv' && !x.comp && x.mode === 'verseny');
  if (!c) c = (await srpc('hp_start', { p_subject: subject, p_course: 'kozep', p_target: 80, p_mode: 'verseny', p_stage: null, p_topic: null })).campaign;
  const d = await srpc('hp_campaign_get', { p_campaign: c.id }); const m = Object.fromEntries((d.stages || []).map((s) => [s.stage, s]));
  for (const s of stageOrder(subject)) { const b = (m[s]?.blocks || []).find((x) => x.status !== 'teljesitett'); if (!b) continue;
    const r = await srpc('hp_block_start', { p_campaign: c.id, p_stage: s, p_block: b.block_no ?? b.no }); return `/hosproba/b/${r.block || r.busy}?c=${c.id}`; }
  return `/hosproba/k/${c.id}`;
}

const olvasHelyi = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
// a szakasz sorai a közös menetnaplóba: hibalista, célzott ismétlés, tudáspont (az aranyat az út jutalma adja)
function SzakaszVege({ r }) {
  const menet = useMenet('hosproba'); const nav = useNavigate(); const [subject] = useSubject(); const [b, setB] = useState(false);
  useEffect(() => {
    // egy szakasz egyszer kerül a naplóba, az eredménylap újranyitása nem ad új pontot
    const kulcs = `tf-hp-naplo:${r.block.id}`; if (olvasHelyi(kulcs)) return undefined;
    let on = true;
    loadLexika().then((lex) => { if (!on) return; try { localStorage.setItem(kulcs, '1'); } catch { /* nincs tárhely */ } const L = new Map(lex.map((i) => [i.id, i])); r.rows.forEach((x) => {
      const adott = x.correct ? null : x.status === 'lejart' ? 'lejárt az idő' : x.given?.i != null && x.options ? x.options[x.given.i] : x.given?.text || null; const i = L.get(x.source);
      menet.jegyezd(x.correct, i ? { ...elemBej(i, '', x.prompt, adott), jo: x.qtype === 'order' ? '' : x.show } : szovegBej('hosproba', x.prompt, x.options, x.show, adott, `${x.t}: ${x.x}`));
    }); }).catch(() => {});
    return () => { on = false; };
  }, []);
  return <MenetVege menet={menet} ujCim={b ? 'Indul…' : '▶ Következő szakasz'} onUj={() => { if (b) return; setB(true); gyorsSzakasz(subject).then((u) => nav(u)).catch((e) => { setB(false); toast(e.message, 'bad'); }); }} />;
}

function BlockResult({ r, back }) {
  const b = r.block;
  const [hp] = useHpData();
  const ok = b.status === 'teljesitett';
  return (
    <Shell wide crumbs={[[back, 'Útvonal'], [null, `${stageName(b.stage)} · ${b.block_no + 1}. szakasz – eredmény`]]}>
      <section className="hp-panel">
        <h1 className="hp-title">{ok ? 'A szakasz teljesítve' : b.status === 'megszakadt' ? 'Elfogytak az életek – a szakasz megszakadt' : 'A szakasz most nem teljesült'}</h1>
        <div className="hp-stats">
          <div><b>{b.correct}/{b.total}</b><span>helyes (kellett: {b.need})</span></div>
          <div><b>{b.answered}/{b.total}</b><span>megválaszolt</span></div>
          {b.lives_init ? <div><b>{b.lives}</b><span>megmaradt élet</span></div> : null}
          <div><b>{b.attempt}.</b><span>próbálkozás</span></div>
        </div>
        <p className="hp-note">{ok ? 'Továbbmehetsz a következő szakaszra, vagy megállhatsz – az út innen folytatható.' : 'Csak ez a szakasz szakadt meg, a kampány nem. Az élet a következő próbálkozásnál újra teljes. A meg nem válaszolt tételeket a következő próbában is megkapod.'}
          {!b.valid100 && ' A hibátlan minősítés erre a kísérletre már nem érvényes. Új, teljes kísérlettel újra próbálkozhatsz.'}</p>
        <SzakaszVege r={r} />
        <p className="mt"><Link className="btn" to={back}>Vissza az útvonalra</Link></p>
      </section>
      <section className="hp-panel">
        <h2>Megoldások és magyarázatok</h2>
        {r.rows.map((x, i) => (
          <div key={i} className={`hp-res ${x.correct ? 'good' : 'bad'}`}>
            {/* a kép csak a lezárt szakasz megoldásainál látszik, kérdés közben nem */}
            <LexThumb item={{ id: x.source, t: x.t, e: x.e, lexCat: hp?.src?.[x.source]?.category }} />
            <p><b>{x.correct ? '✓' : x.status === 'lejart' ? '⏱' : '✗'} {x.prompt}</b></p>
            {x.qtype === 'order'
              ? <p>Helyes sorrend: {(x.key?.order || []).map((k) => x.order?.[k]).join(' → ')}</p>
              : <p>Helyes válasz: <b>{x.show}</b>{x.given && x.options && x.given.i != null && x.options[x.given.i] ? <> · a te válaszod: {x.options[x.given.i]}</> : x.given?.text ? <> · a te válaszod: {x.given.text}</> : null}</p>}
            <p className="small">{x.t}{x.e ? ` – ${x.e}` : ''}: {x.x}</p>
          </div>
        ))}
      </section>
    </Shell>
  );
}

// ---------- Javító gyakorlás ----------
export function HosprobaFix() {
  const { cid } = useParams();
  const { student } = useAuth();
  const [q, setQ] = useState(null); const [fb, setFb] = useState(null); const [text, setText] = useState(''); const [ord, setOrd] = useState([]);
  const next = useCallback(() => { setFb(null); setText(''); setOrd([]); srpc('hp_fix_next', { p_campaign: cid }).then(setQ).catch((e) => toast(e.message, 'bad')); }, [cid]);
  useEffect(() => { if (student) next(); }, [student?.token, next]);
  if (!student) return <NeedLogin />;
  const send = async (a) => { try { setFb(await srpc('hp_answer', { p_q: q.q, p_answer: a })); } catch (e) { toast(e.message, 'bad'); } };
  const p = q?.payload;
  return (
    <Shell crumbs={[[`/hosproba/k/${cid}`, 'Útvonal'], [null, 'Javító gyakorlás']]}>
      <h1 className="hp-title">Javító gyakorlás</h1>
      <p className="muted">Időkorlát és életvesztés nélkül. A már lezárt versenyeredmény nem változik – a helyes, önálló megoldás a tudásút lezárásához kell. {q?.left != null && `Hátravan: ${q.left}`}</p>
      {q?.done && <div className="hp-award lvl80">Minden hibás tételt kijavítottál. <Link to={`/hosproba/k/${cid}`}>Vissza az útvonalra</Link></div>}
      {p && (
        <div className="hp-q solo">
          <h2 className="hp-prompt">{p.prompt}</h2>
          {p.options && <div className="hp-opts">{p.options.map((o, i) => <button key={i} className={`hp-option${fb?.show === o ? ' right' : ''}`} disabled={!!fb} onClick={() => send({ i })}><span className="hp-k">{i + 1}</span>{o}</button>)}</div>}
          {p.input && <form className="hp-input" onSubmit={(e) => { e.preventDefault(); send({ text }); }}><label htmlFor="fx">Válaszod</label><input id="fx" className="input" value={text} onChange={(e) => setText(e.target.value)} disabled={!!fb} /><button className="btn btn-primary" disabled={!!fb}>Beküldöm</button></form>}
          {p.order && <div className="hp-order"><ol className="hp-chosen">{ord.map((i) => <li key={i}>{p.order[i]}</li>)}</ol><div className="hp-opts">{p.order.map((o, i) => <button key={i} className="hp-option" disabled={ord.includes(i) || !!fb} onClick={() => setOrd((s) => [...s, i])}>{o}</button>)}</div>
            <div className="hp-row"><button className="btn" onClick={() => setOrd((s) => s.slice(0, -1))} disabled={!ord.length || !!fb}>Vissza egyet</button><button className="btn btn-primary" disabled={ord.length !== p.order.length || !!fb} onClick={() => send({ order: ord })}>Beküldöm</button></div></div>}
          <p className={`hp-fb ${fb ? (fb.correct ? 'good' : 'bad') : ''}`} role="status">{fb ? (fb.correct ? '✓ Helyes – ez a tétel javítva.' : '✗ Még nem – később újra előkerül.') : ''}</p>
          {fb?.explain && <div className="hp-explain"><p><b>{fb.explain.t}</b>{fb.explain.e ? ` – ${fb.explain.e}` : ''}</p><p>{fb.explain.x}</p>{fb.years && <p className="small">Évszámok: {fb.years.join(' → ')}</p>}<button className="btn btn-primary" onClick={next}>Következő</button></div>}
        </div>)}
    </Shell>
  );
}

// ---------- Emlékezeti tudásállomások (nem verseny) ----------
export function HosprobaMemorial() {
  const { cid, stage } = useParams();
  const { student } = useAuth();
  const [d, setD] = useState(null); const [lex, setLex] = useState(null); const [st, setSt] = useState({});
  const [ok, setOk] = useState(() => { try { return sessionStorage.getItem('kortar-emlek-ok') === '1'; } catch { return false; } });
  const [open, setOpen] = useState({});
  useEffect(() => { if (!student) return; srpc('hp_campaign_get', { p_campaign: cid }).then(setD).catch((e) => toast(e.message, 'bad')); srpc('lex_state_get').then((x) => setSt(x || {})).catch(() => {}); loadLexika().then((l) => setLex(new Map(l.map((x) => [x.id, x])))).catch(() => {}); }, [student?.token, cid]);
  const [hp] = useHpData();
  if (!student) return <NeedLogin />;
  const ids = (d?.memorial_ids || []).filter((id) => !stage || hp?.src[id]?.stage === stage);
  const mark = async (id, res) => {
    try { const r = await srpc('lex_state_set', { p_item: id, p_result: res }); setSt((s) => ({ ...s, [id]: { s: r.s, st: r.st } })); } catch (e) { toast(e.message, 'bad'); }
  };
  const done = ids.filter((id) => (st[id]?.st || 0) >= 1).length;
  return (
    <Shell crumbs={[[`/hosproba/k/${cid}`, 'Útvonal'], [null, `Emlékezeti tudásállomások${stage ? ` · ${stageName(stage)}` : ''}`]]}>
      <h1 className="hp-title">Emlékezeti tudásállomások</h1>
      {!ok ? (
        <div className="hp-panel hp-gatewarn">
          <p>Ezek a tételek az üldöztetés, a népirtás és az elnyomás történetéhez kapcsolódnak (például holokauszt, nyilas rémuralom, vörös- és fehérterror, GULAG, 1956 megtorlása). Itt nincs verseny: nincs időmérő, élet, pont, arany, rangsor vagy győzelmi animáció. Az áldozatok emberi méltóságát tisztelve, forráskritikusan tanulunk.</p>
          <button className="btn btn-primary" onClick={() => { try { sessionStorage.setItem('kortar-emlek-ok', '1'); } catch { /* */ } setOk(true); }}>Megértettem, belépek</button>
        </div>
      ) : (
        <>
          <p className="muted">Ezek a rekordok a teljes tananyag-lefedettségbe beleszámítanak, a verseny pontosságába nem. Teljesítés: önellenőrző felidézés (és ha szeretnéd, saját reflexió). Haladás: {done}/{ids.length}.</p>
          <p className="small"><Link to="/csarnokok/emlekezet">A dokumentációs és emlékezeti szárny termei</Link> – a képek ott illusztrációk, nem korabeli források.</p>
          <div className="hp-memlist">
            {ids.map((id) => {
              const x = lex?.get(id); if (!x) return <div key={id} className="hp-memcard">{id}</div>;
              const s = st[id];
              return (
                <article key={id} className="hp-memcard">
                  <p className="small muted">{CAT[x.c] || x.c} · {x.tk}</p>
                  <h3>{x.c === 'évszám' ? x.e : x.t}</h3>
                  {!open[id] ? <button className="btn btn-sm" onClick={() => setOpen((o) => ({ ...o, [id]: true }))}>Felidéztem magamban – mutasd a kártyát</button> : (
                    <>
                      <LexVisual item={x} />
                      <p>{x.c === 'évszám' ? <><b>{x.t}</b> – </> : null}{x.x}</p>
                      <p className="small muted">Forráskritikai kérdés: honnan tudjuk ezt? Milyen forrás (visszaemlékezés, hivatalos irat, korabeli sajtó) mondhat róla mást, és miért?</p>
                      <label className="small" htmlFor={`rf-${id}`}>Saját reflexió (csak ezen a gépen marad, senki nem értékeli):</label>
                      <textarea id={`rf-${id}`} className="input" rows={2} defaultValue={(() => { try { return localStorage.getItem(`hp-reflex-${id}`) || ''; } catch { return ''; } })()}
                        onBlur={(e) => { try { localStorage.setItem(`hp-reflex-${id}`, e.target.value); } catch { /* */ } }} />
                      <div className="hp-row">
                        <button className="btn btn-sm" onClick={() => mark(id, 'jo')}>Sikerült felidézni</button>
                        <button className="btn btn-sm" onClick={() => mark(id, 'hiba')}>Még nem ment – később újra</button>
                      </div>
                    </>)}
                  {s && <p className="small">{(s.st || 0) >= 1 ? '✓ felidézve' : 'gyakorlom'}</p>}
                </article>
              );
            })}
          </div>
        </>)}
    </Shell>
  );
}

// ---------- Oklevél (kozmetikai, nem vásárolható előny) ----------
export function HosprobaCertificate() {
  const { subject, level } = useParams();
  const { student } = useAuth();
  const [ov, setOv] = useState(null);
  useEffect(() => { if (student) srpc('hp_overview', { p_subject: subject }).then(setOv).catch(() => {}); }, [student?.token, subject]);
  if (!student) return <NeedLogin />;
  const aw = ov?.awards?.find((a) => String(a.level) === String(level));
  if (ov && !aw) return <Shell><p>Ehhez a szinthez még nincs lezárt kampányod.</p></Shell>;
  if (!aw) return <Shell><p className="muted">Betöltés…</p></Shell>;
  const T = TARGETS[level];
  return (
    <Shell crumbs={[[null, 'Oklevél']]}>
      <div className={`hp-cert lvl${level}`}>
        <div className="hp-cert-frame"><HeroMark size={96} /></div>
        <p className="hp-kicker">KorTér · A nagy hőspróba</p>
        <h1>{T.name}</h1>
        <p className="hp-cert-name">{student.nickname}</p>
        <p>{SUBJ[subject]} · {aw.course === 'emelt' ? 'emelt' : 'közép'}szintű teljes út · cél: {level}%</p>
        <p>Jutalom: {T.reward}</p>
        <p className="small">Kelt: {new Date(aw.at).toLocaleDateString('hu-HU')}</p>
      </div>
      <button className="btn" onClick={() => window.print()}>Nyomtatás</button>
    </Shell>
  );
}

// ---------- Tanári oldal ----------
const QTYPES = Object.keys(QTYPE);
export function HosprobaTeacher() {
  const { isTeacher } = useAuth();
  const [cov, setCov] = useState(null);
  const [classes, setClasses] = useState([]);
  const [comps, setComps] = useState([]);
  const [form, setForm] = useState({ title: 'Hőspróba', subject: 'tortenelem', course: 'kozep', target: 80, stages: [], qtypes: [], minutes: 20, max_attempts: 1, time_mult: 1, focus_note: false, paused: true, extra: {} });
  const [members, setMembers] = useState([]);
  const [res, setRes] = useState(null); const [resFor, setResFor] = useState(null);
  const [pid, setPid] = useState(''); const [prev, setPrev] = useState(null); const [flags, setFlags] = useState([]);
  const loadComps = () => supabase.rpc('hp_comp_list').then(({ data }) => setComps(data || []));
  useEffect(() => {
    if (!isTeacher || !supabase) return;
    supabase.rpc('hp_coverage').then(({ data }) => setCov(data));
    supabase.from('classes').select('id,name').order('name').then(({ data }) => setClasses(data || []));
    supabase.rpc('hp_flag_list').then(({ data }) => setFlags(data || []));
    loadComps();
  }, [isTeacher]);
  useEffect(() => { if (form.class_id) supabase.from('class_members').select('id,nickname').eq('class_id', form.class_id).order('nickname').then(({ data }) => setMembers(data || [])); }, [form.class_id]);
  if (!isTeacher) return <Shell><p>Ez az oldal tanároknak szól.</p></Shell>;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const toggle = (k, v) => setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));
  const save = async () => {
    const p = { ...form, starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null, ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null };
    const { error } = await supabase.rpc('hp_comp_save', { p });
    if (error) return toast(error.message, 'bad');
    toast('Verseny elmentve.'); loadComps();
  };
  const patch = async (c, ch) => { const { error } = await supabase.rpc('hp_comp_save', { p: { id: c.id, ...ch } }); if (error) toast(error.message, 'bad'); loadComps(); };
  const results = async (c) => { setResFor(c); const { data, error } = await supabase.rpc('hp_results', { p_class: c.class_id, p_comp: c.id, p_subject: c.subject }); if (error) toast(error.message, 'bad'); setRes(data || []); };
  const csv = () => {
    const head = ['diák', 'szint', 'cél', 'mód', 'állapot', 'versenytétel', 'lefedett', 'első válasz helyes', 'pontosság %', 'javítandó', 'teljesített szakasz', 'összes szakasz', 'hálózati újrakérés', 'lapelhagyás (nem bizonyíték)', 'jutalom', 'feladatbank'];
    const rows = res.map((r) => [r.nickname, r.course, r.target, r.mode, r.status, r.items, r.covered, r.correct, r.items ? (100 * r.correct / r.items).toFixed(1) : 0, r.to_fix, r.blocks_ok, r.blocks, r.net_retries, r.focus_lost, r.awarded ? 'igen' : 'nem', r.bank_version]);
    const txt = [head, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv' })); a.download = `hosproba_${resFor?.title || 'eredmeny'}.csv`; a.click();
  };
  const order = stageOrder(form.subject);
  return (
    <Shell wide crumbs={[[null, 'Tanári oldal']]}>
      <h1 className="hp-title">Hőspróba – tanári oldal</h1>
      {cov && (
        <section className="hp-panel">
          <h2>Útvonal ↔ éles lexikon</h2>
          <p>Útvonal-rekord: <b>{cov.route}</b> (egyedi: {cov.unique}) · hiányzik a lexikonból: <b className={cov.missing.length ? 'bad' : 'good'}>{cov.missing.length || '0 ✓'}</b> · tantárgy-eltérés: {cov.subject_mismatch.length || '0 ✓'} · üres kártya: {cov.empty.length || '0 ✓'} · tanár által kizárt: {cov.disabled.length}</p>
          <p className="small">Megoszlás: {Object.entries(cov.by_subject).map(([k, v]) => `${k} ${v}`).join(' · ')} · emlékezeti (verseny nélküli) történelmi rekord: {cov.memorial_route} · feladatbank-verzió: {cov.bank}</p>
          <p className="small muted">A 100% az átadott Excel lefedettsége, nem független tartalmi audit. A kérdésformák automatikusan, a lexikai kártya saját szövegéből készülnek (a téves opciók más ellenőrzött kártyák) – tanári jóváhagyásra várnak: alább bármelyik ID kérdésváltozatai megnézhetők, és hibás kérdés kizárható.</p>
          <div className="hp-row">
            <input className="input" placeholder="pl. t32" value={pid} onChange={(e) => setPid(e.target.value.trim())} style={{ maxWidth: 140 }} />
            <button className="btn" onClick={async () => { const { data, error } = await supabase.rpc('hp_preview', { p_id: pid }); if (error) toast(error.message, 'bad'); setPrev(data); }}>Kérdésváltozatok</button>
            {prev && <button className="btn" onClick={async () => { const note = window.prompt('Miért zárod ki? (rövid megjegyzés)'); if (note == null) return; await supabase.rpc('hp_flag_set', { p_id: pid, p_disabled: true, p_note: note, p_variants: [] }); supabase.rpc('hp_flag_list').then(({ data }) => setFlags(data || [])); }}>Kizárom a versenyből</button>}
            {prev && <button className="btn" onClick={async () => { const v = window.prompt('Elfogadható névváltozatok vesszővel (rövid válaszos kérdéshez):'); if (v == null) return; await supabase.rpc('hp_flag_set', { p_id: pid, p_disabled: false, p_note: 'névváltozat', p_variants: v.split(',').map((x) => x.trim()).filter(Boolean) }); supabase.rpc('hp_flag_list').then(({ data }) => setFlags(data || [])); }}>Névváltozat</button>}
          </div>
          {prev && <div className="hp-prev">{prev.map((g, i) => <div key={i}><b>{QTYPE[g.qtype]}</b> · {g.sec} mp<p>{g.payload.prompt}</p>{g.payload.options && <ol>{g.payload.options.map((o, k) => <li key={k} className={k === g.key.i ? 'good' : ''}>{o}</li>)}</ol>}{g.payload.order && <p className="small">Helyes sorrend: {g.key.order.map((k) => g.payload.order[k]).join(' → ')}</p>}{g.key.accept && <p className="small">Elfogadott: {g.key.accept.join(' / ')}</p>}</div>)}</div>}
          {flags.length > 0 && <p className="small">Jelölt ID-k: {flags.map((f) => `${f.id}${f.disabled ? ' (kizárva)' : ''}${f.variants?.length ? ` [${f.variants.join(', ')}]` : ''}`).join(' · ')}</p>}
        </section>)}

      <section className="hp-panel">
        <h2>Új osztálytermi verseny</h2>
        <div className="hp-setup">
          <label>Osztály<select className="input" value={form.class_id || ''} onChange={(e) => set('class_id', e.target.value)}><option value="">Válassz…</option>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Cím<input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} /></label>
          <label>Tantárgy<select className="input" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value, stages: [] }))}><option value="tortenelem">Történelem</option><option value="foldrajz">Földrajz</option></select></label>
          <label>Szint<select className="input" value={form.course} onChange={(e) => set('course', e.target.value)}><option value="kozep">Közép</option><option value="emelt">Emelt</option></select></label>
          <label>Cél<select className="input" value={form.target} onChange={(e) => set('target', Number(e.target.value))}><option value={80}>80% Felfedező</option><option value={90}>90% Krónikás</option><option value={100}>100% Az időkapuk őre</option></select></label>
          <label>Tanórai szakasz<select className="input" value={form.minutes || ''} onChange={(e) => set('minutes', e.target.value ? Number(e.target.value) : null)}><option value={10}>10 perc</option><option value={20}>20 perc</option><option value={40}>40 perc</option><option value="">Többhetes út</option></select></label>
          <label>Nyitás<input className="input" type="datetime-local" value={form.starts_at || ''} onChange={(e) => set('starts_at', e.target.value)} /></label>
          <label>Zárás<input className="input" type="datetime-local" value={form.ends_at || ''} onChange={(e) => set('ends_at', e.target.value)} /></label>
          <label>Próbálkozások száma<input className="input" type="number" min={1} max={10} value={form.max_attempts} onChange={(e) => set('max_attempts', Number(e.target.value))} /></label>
          <label>Időkeret mindenkinek<select className="input" value={form.time_mult} onChange={(e) => set('time_mult', Number(e.target.value))}><option value={1}>alap</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option><option value={2}>2×</option></select></label>
        </div>
        <fieldset className="hp-chips"><legend>Kapuk / tematika (üres = mind)</legend>{order.map((s) => <label key={s}><input type="checkbox" checked={form.stages.includes(s)} onChange={() => toggle('stages', s)} /> {stageName(s)}</label>)}</fieldset>
        <fieldset className="hp-chips"><legend>Feladatformák (üres = mind; ha egy tételhez nincs engedett forma, az alapforma marad, hogy egy ID se essen ki)</legend>{QTYPES.map((q) => <label key={q}><input type="checkbox" checked={form.qtypes.includes(q)} onChange={() => toggle('qtypes', q)} /> {QTYPE[q]}</label>)}</fieldset>
        {members.length > 0 && (
          <fieldset className="hp-chips"><legend>Egyéni időhosszabbítás</legend>{members.map((m) => (
            <label key={m.id}>{m.nickname} <select value={form.extra[m.id] || 1} onChange={(e) => set('extra', { ...form.extra, [m.id]: Number(e.target.value) })}><option value={1}>–</option><option value={1.25}>1,25×</option><option value={1.5}>1,5×</option><option value={2}>2×</option></select></label>))}</fieldset>)}
        <label className="hp-opt"><input type="checkbox" checked={form.focus_note} onChange={(e) => set('focus_note', e.target.checked)} /> Lapelhagyás számlálása (a diákok előre látják; nem bizonyít csalást, csak emberi ellenőrzéshez)</label>
        <label className="hp-opt"><input type="checkbox" checked={form.paused} onChange={(e) => set('paused', e.target.checked)} /> Szünetel (az „Indítás” gombbal nyitod meg)</label>
        <button className="btn btn-primary" disabled={!form.class_id} onClick={save}>Verseny mentése</button>
        <p className="small muted">Kamerát, mikrofont, billentyűnaplót vagy vágólap-tiltást a KorTér nem használ. Egy webes felület nem tudja kizárni egy másik eszköz vagy MI használatát: osztálytermi versenynél a tanári felügyelet és a tanulónként eltérő kérdésváltozatok adják az erősebb kontrollt.</p>
      </section>

      <section className="hp-panel">
        <h2>Versenyek</h2>
        {comps.map((c) => (
          <div key={c.id} className="hp-comp">
            <div><b>{c.title}</b> · {c.class_name} · {c.subject === 'foldrajz' ? 'földrajz' : 'történelem'} · {c.course} · {c.target}%{c.stages?.length ? ` · ${c.stages.map(stageName).join(', ')}` : ''}{c.paused ? ' · szünetel' : ' · fut'}</div>
            <div className="hp-row">
              <button className="btn btn-sm" onClick={() => patch(c, { paused: !c.paused })}>{c.paused ? 'Indítás' : 'Szünet a szakaszok között'}</button>
              <button className="btn btn-sm" onClick={() => results(c)}>Eredmények</button>
              <button className="btn btn-sm" onClick={async () => { if ((await kerdez('Törlöd a versenyt? A diákok próbái megmaradnak.'))) { await supabase.rpc('hp_comp_delete', { p_id: c.id }); loadComps(); } }}>Törlés</button>
            </div>
          </div>))}
        {res && (
          <div className="hp-tablewrap">
            <h3>{resFor?.title} – eredmények <button className="btn btn-sm" onClick={csv}>Export (CSV)</button></h3>
            <table className="hp-table"><thead><tr><th>Diák</th><th>Lefedettség</th><th>Első válasz pontossága</th><th>Szakasz</th><th>Javítandó</th><th>Hálózati újrakérés</th><th>Lapelhagyás*</th><th>Jutalom</th></tr></thead>
              <tbody>{res.map((r) => <tr key={r.campaign}><td>{r.nickname}</td><td>{r.covered}/{r.items}</td><td>{r.items ? (100 * r.correct / r.items).toFixed(1) : 0}%</td><td>{r.blocks_ok}/{r.blocks}</td><td>{r.to_fix}</td><td>{r.net_retries}</td><td>{r.focus_lost}</td><td>{r.awarded ? '✓' : ''}</td></tr>)}</tbody></table>
            <p className="small muted">* A lapelhagyás csak jelzés, nem bizonyíték. A sorrend nem a gyorsaságon múlik.</p>
          </div>)}
      </section>
    </Shell>
  );
}

