// Toronyostrom: 15 emeletes vártorony, emeletenként egy kérdés a lektorált tananyagokból és a Követelmények lexikonból
import { useEffect, useMemo, useState } from 'react';
import { BotPicker } from '../games/ui.jsx';
import { botHit, botName } from '../games/bots.js';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { askAI, mdToHtml } from '../ai.js';
import { toast, useHero } from '../hero.jsx';
import { kerdez } from '../kerdez.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { korLeckek, korSzuro } from '../kerdesKor.js';
import { Indul, MenetVege, useGyors, useMenet } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import { felulre, useFelulre } from '../games/felulre.js';
import { olvasSzint } from '../vizsgaszint.js';
import Skyline from '../Skyline.jsx';
import { UNIVERSAL } from '../studyEras.js';
import { useSubject, SubjectTabs, subjOf, isDemikMat } from '../subject.jsx';
import { geoTitle } from './Study.jsx';
import { loadLexikaAll, uniqueInOrder } from '../data.js';
import '../games/arculat/vartorony.css';

const ERAS = UNIVERSAL.map((e, i) => [i + 1, e.name.replace(/ \(.*\)| „.*”/, '')]);
const GEO_CATS = ['fogalom', 'topografia', 'egyeb'];
const CATS = [['evszam', '📅 Évszámok'], ['fogalom', '💡 Fogalmak'], ['szemely', '👤 Személyek'], ['topografia', '📍 Topográfia'], ['kronologia', '🔢 Kronológia'], ['egyeb', '🧩 Egyéb']];
const LETTERS = ['A', 'B', 'C', 'D'];
const SAFE = [4, 9];

export default function Ladder() {
  const { isTeacher, student } = useAuth();
  const [sp] = useSearchParams();
  const [mats, setMats] = useState([]);
  const [rival, setRival] = useState(0);
  const [cfg, setCfg] = useState(() => ({
    materials: sp.get('anyag') ? [sp.get('anyag')] : [],
    chapters: sp.get('anyag') && sp.get('fejezet') != null ? [{ m: sp.get('anyag'), i: Number(sp.get('fejezet')) }] : [],
    eras: [], topics: sp.get('tema') ? sp.get('tema').split('|') : [], cats: [], lvl: 'vegyes', diff: 'kozepes', lex: true,
  }));
  const [game, setGame] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState([]);
  const [lexi, setLexi] = useState([]);
  useEffect(() => { loadLexikaAll().then((d) => setLexi(d.filter((i) => i.l !== 'alt'))).catch(() => {}); }, []);
  const [subject] = useSubject();
  const geo = subject === 'foldrajz';
  // tantárgyváltáskor a másik tantárgy kijelölései törlődnek
  useEffect(() => { setCfg((c) => ({ ...c, materials: c.materials.filter((id) => subjOf(mats.find((m) => m.id === id)) === subject), chapters: c.chapters.filter((x) => subjOf(mats.find((m) => m.id === x.m)) === subject), eras: geo ? [] : c.eras, cats: geo ? c.cats.filter((k) => GEO_CATS.includes(k)) : c.cats })); }, [subject, mats.length]);

  useEffect(() => {
    (async () => {
      const [{ data: m }, { data: d }] = await Promise.all([
        supabase.from('materials').select('id,title,subject,folder,level,material_files(count)').order('title'),
        supabase.from('material_digests').select('material_id,data'),
      ]);
      const dm = Object.fromEntries((d || []).map((x) => [x.material_id, x.data]));
      // a szóbeli tételek szép címe (a „Földrajz 3. tétel: …” bejegyzésekből)
      const nice = {};
      (m || []).forEach((x) => { const t = x.title.match(/^(Földrajz|Történelem) (\d+)\. tétel: (.+)$/); if (t) nice[`${x.subject}:${Number(t[2])}`] = `${Number(t[2])}. tétel: ${t[3]}`; });
      const label = (x) => {
        const t = x.title.match(/^(?:Földrajz|Történelem) – (\d{1,2}) /);
        return t && nice[`${x.subject}:${Number(t[1])}`] ? nice[`${x.subject}:${Number(t[1])}`] : x.title.replace(/ javitott.*$/i, '');
      };
      const num = (x) => parseInt((x.title.match(/(\d+)/) || [])[1], 10) || 99;
      // feldolgozott tananyagok + a fájllal feltöltött, még fel nem dolgozott anyagok (pl. szóbeli tételek); a diasorok és útmutatók nem
      setMats((m || []).filter((x) => !isDemikMat(x)).filter((x) => dm[x.id] || ((x.material_files?.[0]?.count || 0) > 0 && !/^Diasorok/.test(x.folder || '') && !/útmutató|utmutato|foldrajz 2024|vazlatok$/i.test(x.title)))
        .map((x) => ({ ...x, digest: dm[x.id] || null, label: (x.level === 'alt' ? '🎒 ' : '') + label(x), oral: /szóbeli/i.test(x.folder || ''), num: num(x) }))
        .sort((a, b) => Number(a.oral) - Number(b.oral) || a.num - b.num || a.title.localeCompare(b.title, 'hu')));
    })();
  }, []);
  useEffect(() => {
    if (student) supabase.rpc('ladder_my', { p_token: student.token }).then(({ data }) => setMine(data || []));
  }, [student?.token, game?.over]);

  const token = student?.token || null;
  const rpc = async (fn, args) => {
    const { data, error } = await supabase.rpc(fn, { p_token: isTeacher ? null : token, ...args });
    if (error) throw new Error(error.message);
    return data;
  };

  // lecke, érettségi vagy emelt szóbeli témakör: a hozzá tartozó, már feldolgozott leckék kérdései, mellettük a kör fogalmainak lexikontémái
  const kor = useKor(); const korLex = useMemo(() => lexi.filter((i) => i.s === subject && (cfg.lvl !== 'kozep' || i.l === 'kozep')), [lexi, subject, cfg.lvl]);
  const korCfg = async () => {
    if (!kor.mas) return {}; const l = korLeckek(kor.bes, kor.kor).map((k) => { const [m, i] = k.split(':'); return { m, i: Number(i), f: Math.floor((Number(i) - 1000) / 50) }; });
    const { data } = await supabase.from('material_chapters').select('material_id,idx').in('material_id', [...new Set(l.map((x) => x.m))]); const van = (m, i) => (data || []).some((d) => d.material_id === m && d.idx === i);
    const chapters = []; for (const x of l) { const i = van(x.m, x.i) ? x.i : van(x.m, x.f) ? x.f : null; if (i != null && !chapters.some((c) => c.m === x.m && c.i === i)) chapters.push({ m: x.m, i }); }
    const db = new Map(); const bent = korLex.filter(korSzuro(kor.bes, kor.kor)); for (const i of bent) db.set(i.tm, (db.get(i.tm) || 0) + 1); // a kör elemeinek legalább hatodát adó témák
    return { chapters, materials: [], eras: [], topics: [...db].sort((a, b) => b[1] - a[1]).filter(([, n], k) => k === 0 || n >= bent.length / 6).map(([t]) => t), lex: true };
  };
  const start = async (gyors = false) => {
    setBusy(true);
    try {
      // a kijelölt, még fel nem dolgozott tananyagokat (pl. szóbeli tételek) a Mentor előbb fejezetekre bontja és kidolgozza
      for (const id of cfg.materials) {
        const m = mats.find((x) => x.id === id);
        if (!m) continue;
        let dg = m.digest;
        if (!dg) { toast(`A Mentor feldolgozza: ${m.label}…`); dg = await askAI({ action: 'digest', material_id: id }); setMats((l) => l.map((x) => (x.id === id ? { ...x, digest: dg } : x))); }
        const { data: have } = await supabase.from('material_chapters').select('idx').eq('material_id', id);
        const got = new Set((have || []).map((r) => r.idx));
        for (const c of dg.chapters || []) {
          if (!got.has(c.idx)) { toast(`Kérdések készülnek: ${m.label} – ${c.title}`); await askAI({ action: 'chapter', material_id: id, idx: c.idx }); }
        }
      }
      // a kiválasztott, még fel nem dolgozott fejezeteket előbb a Mentor feldolgozza
      const K = gyors ? {} : await korCfg(); if (!K.chapters) for (const c of cfg.chapters) {
        const { data } = await supabase.from('material_chapters').select('idx').eq('material_id', c.m).eq('idx', c.i).maybeSingle();
        if (!data) { toast('A Mentor feldolgozza a fejezetet…'); await askAI({ action: 'chapter', material_id: c.m, idx: c.i }); }
      }
      const okT = new Set(lexi.filter((i) => i.s === subject).map((i) => i.tm));
      const topics = cfg.topics.filter((t) => okT.has(t));
      const d = await rpc('ladder_start', { p_cfg: { ...cfg, ...(gyors ? { diff: 'konnyu', lvl: olvasSzint() === 'emelt' ? 'vegyes' : 'kozep' } : {}), topics, lex: cfg.lex || topics.length > 0, subject, ...K } });
      setGame({ ...d, gyors, tovabb: false, k: 0, used: [], removed: [], votes: null, hint: '', pick: null, res: null, over: false, rival: rival && !gyors ? { lv: rival, k: 0, out: false } : null });
      felulre();
    } catch (e) { toast(e.message, 'bad'); setHiba(true); }
    finally { setBusy(false); }
  };

  const [hiba, setHiba] = useState(false);
  const { indul } = useGyors(Boolean(isTeacher || student) && !game, () => start(true), hiba);
  if (!isTeacher && !student) return <div className="container page"><h1>🏰 Toronyroham</h1><p>Lépj be a játékhoz.</p></div>;
  if (game) return <Play key={game.id} game={game} setGame={setGame} rpc={rpc} isTeacher={isTeacher} onUj={() => start(game.gyors)} />;
  if (!hiba && (indul || (busy && sp.get('gyors') === '1'))) return <Indul />;

  // a Követelmények témái (korszakonként), a kijelölt korszakokra szűkítve
  const themeGroups = (() => {
    const L = lexi.filter((i) => i.s === subject && (geo || !cfg.eras.length || cfg.eras.includes(parseInt(i.tk, 10))));
    return uniqueInOrder(L.map((i) => i.tk)).map((tk) => [tk, uniqueInOrder(L.filter((i) => i.tk === tk).map((i) => i.tm).filter(Boolean))]);
  })();
  const toggle = (key, v) => setCfg((c) => ({ ...c, [key]: c[key].includes(v) ? c[key].filter((x) => x !== v) : [...c[key], v] }));
  const toggleCh = (m, i) => setCfg((c) => {
    const has = c.chapters.some((x) => x.m === m && x.i === i);
    return { ...c, chapters: has ? c.chapters.filter((x) => !(x.m === m && x.i === i)) : [...c.chapters, { m, i }] };
  });

  return (
    <div className="container page ladder-page">
      <section className="ladder-hero">
        <Skyline />
        <p className="emp-kicker">🏰 Toronyroham</p>
        <h1>Vedd be a vártornyot!</h1>
        <p className="lead">A torony 15 emeletét kell egymás után elfoglalnod: minden emeleten egy egyre nehezebb kérdés vár a tananyagból. Az 5. és a 10. emelet megerősített őrhely – ha elbuksz, onnan nem dobnak vissza. Három segítséged van: felezés, a Mentor tippje és az osztály szavazata. {isTeacher && <b>Tanárként jutalom nélkül, kipróbálásra játszol.</b>}</p>
      </section>

      <SubjectTabs />
      <div className="ladder-setup">
        <div className="panel">
          <h3>1. Miből kérdezzen?</h3>
          <KorValaszto k={kor} targy={subject} elemek={korLex} felirat="Honnan jöjjenek a kérdések?" egyseg="lexikonelem" tema={<>
          <p className="small muted">Ha semmit nem jelölsz be, a kiválasztott tantárgy összes feldolgozott tananyagából és a Követelményekből kérdez. Bejelölhetsz témakört, szóbeli tételt vagy egyes fejezeteket is.</p>
          <div className="ladder-mats">
            {[[false, geo ? '📚 Témakörök' : '📚 Tananyagok'], [true, '🎓 Szóbeli tételek']].map(([oral, head]) => {
              const list = mats.filter((m) => subjOf(m) === subject && m.oral === oral);
              if (!list.length) return null;
              return (
                <div key={head} className="ladder-group">
                  <h4 className="ladder-gh">{head}</h4>
                  {list.map((m) => (
                    <details key={m.id} open={cfg.materials.includes(m.id)}>
                      <summary>
                        <label onClick={(e) => e.stopPropagation()}>
                          <input type="checkbox" checked={cfg.materials.includes(m.id)} onChange={() => toggle('materials', m.id)} /> {geo && !oral ? geoTitle(m) : m.label}
                          {!m.digest && <span className="small muted"> · indításkor a Mentor feldolgozza</span>}
                        </label>
                      </summary>
                      {m.digest ? (
                        <div className="study-chips">
                          {m.digest.chapters.map((c) => (
                            <button key={c.idx} type="button" className={`study-chip${cfg.chapters.some((x) => x.m === m.id && x.i === c.idx) ? ' active' : ''}`} onClick={() => toggleCh(m.id, c.idx)}>{c.idx + 1}. {c.title}</button>
                          ))}
                        </div>
                      ) : <p className="small muted">Jelöld be: indításkor a Mentor fejezetekre bontja és kérdéseket készít belőle (anyagonként kb. 1–2 perc, csak egyszer kell).</p>}
                    </details>
                  ))}
                </div>
              );
            })}
            {!mats.length && <p className="muted small">Még nincs feldolgozott tananyag – nyisd meg a <Link to="/tanulas">Tanulás</Link> fület, a Mentor ott elkészíti az adatbankot. Addig a Követelményekből kérdez.</p>}
          </div>
          </>} />
          {kor.mas && kor.kor.v && <p className="small muted">A torony a kör már feldolgozott leckéinek kérdéseiből épül, mellettük a kör fogalmainak lexikontémáiból. A szomszédos leckékből is jöhet kérdés.</p>}
        </div>
        <div className="panel">
          {!geo && !kor.mas && <><h3>2. Korszak</h3>
          <div className="study-chips">{ERAS.map(([n, l]) => <button key={n} type="button" className={`study-chip${cfg.eras.includes(n) ? ' active' : ''}`} onClick={() => toggle('eras', n)}>{l}</button>)}</div></>}
          {!kor.mas && <>
          <h3 className={geo ? '' : 'mt'}>{geo ? 'Témák' : 'Témák a korszakon belül'} <span className="small muted">(egy vagy több; üresen mindegyik)</span></h3>
          <div className="ladder-themes">
            {themeGroups.map(([tk, tms]) => (
              <details key={tk} open={tms.some((t) => cfg.topics.includes(t)) || themeGroups.length <= 2}>
                <summary>{tk}{tms.filter((t) => cfg.topics.includes(t)).length ? ` · ${tms.filter((t) => cfg.topics.includes(t)).length} kijelölve` : ''}</summary>
                <div className="study-chips">{tms.map((t) => <button key={t} type="button" className={`study-chip${cfg.topics.includes(t) ? ' active' : ''}`} onClick={() => toggle('topics', t)}>{t}</button>)}</div>
              </details>
            ))}
          </div>
          {cfg.topics.length > 0 && <p className="small muted">A kijelölt témák kérdései a Követelményekből jönnek{cfg.materials.length || cfg.chapters.length ? ', a bejelölt tananyagok kérdéseivel együtt' : ''}.</p>}
          </>}
          <h3 className="mt">{geo ? '2' : '3'}. Kérdéstípus</h3>
          <div className="study-chips">{CATS.filter(([k]) => !geo || GEO_CATS.includes(k)).map(([k, l]) => <button key={k} type="button" className={`study-chip${cfg.cats.includes(k) ? ' active' : ''}`} onClick={() => toggle('cats', k)}>{l}</button>)}</div>
          <p className="small muted">Semmi bejelölve = vegyes.</p>
          <h3 className="mt">{geo ? '3' : '4'}. Érettségi szint</h3>
          <div className="seg">{[['kozep', 'Közép'], ['emelt', 'Emelt'], ['vegyes', 'Vegyes']].map(([k, l]) => <button key={k} type="button" className={cfg.lvl === k ? 'on' : ''} onClick={() => setCfg({ ...cfg, lvl: k })}>{l}</button>)}</div>
          <h3 className="mt">{geo ? '4' : '5'}. Nehézség</h3>
          <div className="seg">{[['konnyu', '🙂 Könnyű'], ['kozepes', '😐 Közepes'], ['nehez', '😤 Nehéz']].map(([k, l]) => <button key={k} type="button" className={cfg.diff === k ? 'on' : ''} onClick={() => setCfg({ ...cfg, diff: k })}>{l}</button>)}</div>
          <label className="row gap center-v mt"><input type="checkbox" checked={cfg.lex} onChange={(e) => setCfg({ ...cfg, lex: e.target.checked })} /> Kérdések a Követelmények lexikonból is (ha kevés a tananyagkérdés)</label>
          <BotPicker lv={rival} setLv={setRival} label="🤖 Gépi kihívó (ugyanazt a tornyot ostromolja)" />
          <button className="btn btn-primary btn-lg mt" disabled={busy || (kor.mas && !kor.kor.v)} onClick={() => start()}>{busy ? 'Épül a torony…' : '🏰 Indulhat az ostrom!'}</button>
        </div>
      </div>

      {mine.length > 0 && (
        <div className="panel mt">
          <h3>Legutóbbi ostromaid</h3>
          <table className="table"><tbody>
            {mine.map((g, i) => <tr key={i}><td>{new Date(g.at).toLocaleString('hu-HU')}</td><td>{g.k}. emelet</td><td>{g.status === 'won' ? '🏰 Bevette a tornyot' : g.status === 'quit' ? '🏳️ Visszavonult' : '⚔️ Visszaverték'}</td><td>{g.prize} pont</td><td>{g.reward ? `+${g.reward} 🪙` : ''}</td></tr>)}
          </tbody></table>
        </div>
      )}
    </div>
  );
}

// a gépi kihívó egy emeletet próbál meg / a hátralévőket végigjátssza
const rivalStep = (x) => (botHit(x.lv, x.k * 0.018) ? { ...x, k: x.k + 1 } : { ...x, out: true });
const rivalRest = (x) => { let R = x; while (R && !R.out && R.k < 15) R = rivalStep(R); return R; };

const GYORS_EMELET = 5; // a gyors menet az első őrhelyig tart, onnan tovább lehet mászni
function Play({ game, setGame, rpc, isTeacher, onUj }) {
  const hero = useHero(); const menet = useMenet('toronyostrom');
  useFelulre(`${game.k}${game.over}`);
  const [lock, setLock] = useState(false);
  const q = game.questions[Math.min(game.k, 14)];
  const vals = game.values;
  const upd = (p) => setGame((g) => ({ ...g, ...p }));

  const answer = async (n) => {
    if (lock || game.over || game.removed.includes(n)) return;
    setLock(true); upd({ pick: n });
    try {
      const r = await rpc('ladder_answer', { p_id: game.id, p_pick: n });
      await new Promise((ok) => setTimeout(ok, 900));
      // a gépi kihívó is megpróbálja ezt az emeletet; ha a játéknak vége, a hátralévő emeleteket is
      setGame((g) => {
        let R = g.rival; if (!R || R.out) return { ...g, res: r };
        if (R.k <= g.k) R = rivalStep(R);
        if (r.status !== 'play') R = rivalRest(R);
        return { ...g, res: r, rival: R };
      });
      menet.valasz(!!r.ok, szovegBej('toronyostrom', q.q, q.o, q.o[r.c], q.o[n], r.e), 'toronyostrom', 'ismeret');
      if (r.status !== 'play') { upd({ over: true }); if (r.reward) { toast(`+${r.reward} 🪙 arany!`, 'ok'); hero?.refresh?.(); } }
    } catch (e) { toast(e.message, 'bad'); }
    finally { setLock(false); }
  };
  const next = () => upd({ k: game.res.k, pick: null, res: null, removed: [], votes: null, hint: '' });
  const life = async (kind) => {
    if (game.used.includes(kind) || game.res) return;
    try {
      const r = await rpc('ladder_life', { p_id: game.id, p_kind: kind });
      upd({ used: [...game.used, kind] });
      if (kind === 'half') upd({ removed: r.remove || [] });
      if (kind === 'vote') upd({ votes: r.votes });
      if (kind === 'hint') {
        upd({ hint: '🦉 gondolkodik…' });
        const opts = q.o.map((o, i) => `${LETTERS[i]}) ${o}`).filter((_, i) => !game.removed.includes(i)).join('\n');
        const { answer: a } = await askAI({ action: 'explain', messages: [{ role: 'user', content: `Kvízjátékban vagyok. Ne mondd meg egyenesen a helyes választ, csak adj egy rövid (2-3 mondatos) gondolkodtató tippet, ami segít kizárni a rossz válaszokat.\n\nKérdés: ${q.q}\n${opts}` }] });
        upd({ hint: a });
      }
    } catch (e) { toast(e.message, 'bad'); }
  };
  const quit = async (kesz = false) => {
    if (kesz !== true && !(await kerdez(`Visszavonulsz? Megtartod a ${game.k ? vals[game.k - 1] : 0} pontot.`))) return;
    try {
      const r = await rpc('ladder_quit', { p_id: game.id });
      setGame((g) => ({ ...g, res: { ...r, ...(kesz === true ? { c: g.res?.c, e: '' } : {}), ok: null }, over: true, rival: rivalRest(g.rival) }));
      if (r.reward) { toast(`+${r.reward} 🪙 arany!`, 'ok'); hero?.refresh?.(); }
    } catch (e) { toast(e.message, 'bad'); }
  };

  const hossz = Math.max(...q.o.map((o) => String(o).length)); // a hosszú válaszok kisebb betűt kapnak
  const res = game.res;
  const userK = res ? (res.status === 'won' ? 15 : res.ok ? (res.k ?? game.k + 1) : game.k) : game.k;
  return (
    <div className="container page ladder-page torony-lap">
      <div className="torony-tarto"><div className="ladder-play torony-ter">
        <div className="ladder-stage">
          <div className="row space center-v">
            <span className="ladder-step">{game.k + 1}. emelet{game.gyors && !game.tovabb ? ` / ${GYORS_EMELET}` : ''} · {vals[Math.min(game.k, 14)]} pont</span>
            <span className="small muted">{q.src}</span>
          </div>
          <div className="ladder-q" data-h={q.q.length > 330 ? 2 : q.q.length > 200 ? 1 : 0}><span>{q.q}</span></div>
          <div className="ladder-opts" data-h={hossz > 62 ? 2 : hossz > 34 ? 1 : 0}>
            {q.o.map((o, i) => {
              let cls = '';
              if (game.removed.includes(i)) cls = 'gone';
              else if (res && i === res.c) cls = 'ok';
              else if (res && i === game.pick && !res.ok) cls = 'bad';
              else if (game.pick === i) cls = 'pick';
              return (
                <button key={i} className={`ladder-opt ${cls}`} disabled={lock || !!res || game.removed.includes(i)} onClick={() => answer(i)}>
                  <span className="ladder-letter">{LETTERS[i]}</span>{game.removed.includes(i) ? '' : o}
                  {game.votes && !game.removed.includes(i) && <span className="ladder-vote" style={{ '--p': `${game.votes[i]}%` }}>{game.votes[i]}%</span>}
                </button>
              );
            })}
          </div>
          {game.hint && <div className="ladder-hint" dangerouslySetInnerHTML={{ __html: mdToHtml(game.hint) }} />}
          {res && (
            <div className={`ladder-res ${res.ok ? 'ok' : res.ok === false ? 'bad' : ''}`}>
              <b>{res.ok ? '✅ Helyes!' : res.ok === false ? '⚔️ Visszavertek.' : game.gyors ? '🏁 Bevetted az első őrhelyet!' : '🏳️ Visszavonultál.'}</b> {res.e}
              {game.over ? (
                <div className="mt">
                  <h2>{res.status === 'won' ? '🏰 Bevetted a tornyot! A zászlód a csúcson leng.' : `Eredmény: ${res.prize} pont`}</h2>
                  {game.rival && <p className="ladder-rival-res">{botName(0, game.rival.lv)}: {game.rival.k}. emeletig jutott. <b>{userK > game.rival.k ? '🏆 Magasabbra jutottál!' : userK === game.rival.k ? '🤝 Ugyanoda jutottatok.' : '🤖 A gép most magasabbra jutott.'}</b></p>}
                  {res.reward ? <p>Jutalom: <b>+{res.reward} 🪙</b></p> : isTeacher ? <p className="muted">Tanári próbajáték – jutalom nélkül.</p> : res.prize ? <p className="muted">Mára elérted az 5 jutalmazott játékot.</p> : null}
                  <MenetVege menet={menet} onUj={onUj} ujCim={game.gyors ? '▶ Új gyors menet' : 'Új játék ugyanezzel'}><button className="btn" onClick={() => setGame(null)}>Beállítások</button><Link className="btn" to="/tanulas">📚 Tanulás</Link></MenetVege>
                </div>
              ) : game.gyors && !game.tovabb && res.k >= GYORS_EMELET ? (
                <div className="row gap wrap mt"><button className="btn btn-primary" onClick={() => quit(true)}>🏁 Befejezem itt</button><button className="btn" onClick={() => { upd({ tovabb: true }); next(); }}>Mászom tovább →</button></div>
              ) : <button className="btn btn-primary mt" onClick={next}>Fel a következő emeletre →</button>}
            </div>
          )}
          {!game.over && !res && (
            <div className="ladder-lifes">
              <button disabled={game.used.includes('half')} onClick={() => life('half')} title="Két rossz válasz eltűnik">½ Felezés</button>
              <button disabled={game.used.includes('hint')} onClick={() => life('hint')} title="A Mentor tippet ad">🦉 Mentor</button>
              <button disabled={game.used.includes('vote')} onClick={() => life('vote')} title="Az osztály szavaz">🙋 Osztály</button>
              <button className="ladder-quit" disabled={lock} onClick={quit}>🏳️ Visszavonulok</button>
            </div>
          )}
        </div>
        <ol className="ladder-steps" reversed>
          {vals.map((v, i) => i).reverse().map((i) => (
            <li key={i} className={`${i === game.k && !game.over ? 'now' : ''} ${i < game.k ? 'done' : ''} ${SAFE.includes(i) ? 'safe' : ''}`}>
              <span>{i + 1}</span><b>{vals[i]}</b>{game.rival && Math.min(game.rival.k, 14) === i && <em className="ladder-bot" title={botName(0, game.rival.lv)}>🤖{game.rival.out ? '✖' : ''}</em>}
            </li>
          ))}
        </ol>
      </div></div>
    </div>
  );
}
