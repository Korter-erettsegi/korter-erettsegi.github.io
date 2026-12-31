// Üzenőfal 2.0: tanári közlemények (tárgy, kategória, kiemelés, időzítés, archívum, olvasottság), osztályfalak,
// és diáküzenetek: hozzászólás a közleményekhez, valamint üzenet a tanárnak, amelyet az osztálytársak nem látnak.
// A szabályokat (ki mit lát, ki írhat) a szerver ellenőrzi: supabase/24_uzenofal.sql és 113_uzenofal2.sql.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';
import { kerdez } from '../kerdez.js';
import { seenKey, getSeen } from '../ChatBell.jsx';
import { KATEGORIAK, helyiIdo, kozlemenySzuro, olvasatlanok, ervenyes, cimE, rendez } from '../uzenofal.js';
import './uzenofal.css';

const POLL = 4000;
const fmtTime = (s) => {
  const d = new Date(s); const ma = new Date();
  const t = d.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === ma.toDateString()) return `ma ${t}`;
  return `${d.toLocaleDateString('hu-HU', { ...(d.getFullYear() === ma.getFullYear() ? {} : { year: 'numeric' }), month: 'short', day: 'numeric' })} ${t}`;
};
const setSeen = (k, v) => { try { if (v > getSeen(k)) localStorage.setItem(k, String(v)); window.dispatchEvent(new Event('korter-chat-seen')); } catch { /* nincs tárhely */ } };
const jelzes = () => window.dispatchEvent(new Event('korter-chat-seen'));
const utolso = (l) => l.reduce((m, x) => Math.max(m, x.id), 0);
const hivas = async (fn, args) => { const { data, error } = await supabase.rpc(fn, args); if (error) throw new Error(error.message || 'Nem sikerült.'); return data; };

function usePoll(fn, deps) {
  useEffect(() => {
    let alive = true;
    const run = () => { if (alive && document.visibilityState === 'visible') fn(); };
    run();
    const t = setInterval(run, POLL);
    document.addEventListener('visibilitychange', run);
    return () => { alive = false; clearInterval(t); document.removeEventListener('visibilitychange', run); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

// ---------------------------------------------------------------- közös elemek
function Fulek({ lista, val, setVal, cimke }) {
  return (
    <div className="uf-fulek" role="group" aria-label={cimke}>
      {lista.map(([k, l, n]) => (
        <button key={k} type="button" className={val === k ? 'on' : ''} aria-pressed={val === k} onClick={() => setVal(k)}>
          {l}{n > 0 && <span className="chat-badge" aria-label={`${n} új`}>{n > 99 ? '99+' : n}</span>}
        </button>
      ))}
    </div>
  );
}

function Beszelgetes({ list, onDelete, canDelete, empty }) {
  const ref = useRef(null);
  const last = utolso(list);
  useEffect(() => { const el = ref.current; if (el) el.scrollTop = el.scrollHeight; }, [last]);
  return (
    <div className="uf-besz" ref={ref} tabIndex={0} role="log" aria-label="Üzenetek">
      {!list.length && <p className="uf-ures">{empty}</p>}
      {list.map((m) => (
        <div key={m.id} className={`uf-bub${m.mine ? ' mine' : ''}${m.teacher ? ' teacher' : ''}${m.deleted ? ' deleted' : ''}`}>
          <div className="uf-bub-fej">
            <b>{m.mine ? 'Én' : m.author}</b>{m.teacher && <span className="uf-tanar">tanár</span>}<span>{fmtTime(m.at)}</span>
            {!m.deleted && canDelete(m) && <button type="button" className="uf-torol" onClick={() => onDelete(m)} aria-label={`Üzenet törlése: ${m.author}`}>Törlés</button>}
          </div>
          <div className="uf-szoveg">{m.deleted ? <i>törölt üzenet</i> : m.body}</div>
        </div>
      ))}
    </div>
  );
}

// egysoros üzenetíró: hiba esetén a beírt szöveg megmarad
function Iro({ onSend, placeholder, cimke, gomb = 'Küldés', rows = 2 }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const foglalt = useRef(false);
  const send = async () => {
    const b = text.trim(); if (!b || foglalt.current) return;
    foglalt.current = true; setBusy(true);
    try { await onSend(b); setText(''); } catch (e) { toast(e.message || 'Nem sikerült elküldeni.', 'bad'); }
    foglalt.current = false; setBusy(false);
  };
  return (
    <div className="uf-iro">
      <textarea value={text} maxLength={1000} rows={rows} placeholder={placeholder} aria-label={cimke || placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      <button type="button" className="uf-gomb fo" onClick={send} disabled={busy || !text.trim()}>{busy ? 'Küldés…' : gomb}</button>
      {text.length > 800 && <span className="uf-szamlalo">{text.length} / 1000</span>}
    </div>
  );
}

function Hozzaszolasok({ lista, nyitva, onNyit, onKuld, onTorol, torolheto, nevek, irhat, gyerek = null }) {
  const n = lista.length;
  if (!n && !irhat) return null;
  return (
    <div className="uf-hsz">
      <button type="button" className="uf-link" aria-expanded={nyitva} onClick={onNyit}>{n ? `${n} hozzászólás` : 'Hozzászólok'}{nyitva ? ', bezárás' : ''}</button>
      {nyitva && (
        <>
          {n > 0 && <ul>{lista.map((r) => (
            <li key={r.id} className={r.teacher ? 'teacher' : ''}>
              <div className="uf-bub-fej"><b>{r.mine ? 'Én' : r.author}</b>{r.teacher && <span className="uf-tanar">tanár</span>}
                {nevek && <span className="uf-oszt">{r.class_id ? nevek.get(r.class_id) || '?' : 'minden címzett'}</span>}<span>{fmtTime(r.at)}</span>
                {torolheto(r) && <button type="button" className="uf-torol" onClick={() => onTorol(r)} aria-label={`Hozzászólás törlése: ${r.author}`}>Törlés</button>}</div>
              <div className="uf-szoveg">{r.body}</div>
            </li>))}</ul>}
          {gyerek}
          {irhat && <Iro placeholder="Írd ide a hozzászólásodat…" onSend={onKuld} rows={1} />}
        </>
      )}
    </div>
  );
}

function Kartya({ m, olvasatlan = false, cimzett = null, allapot = null, muvelet = null, children = null }) {
  const kat = KATEGORIAK[m.category] || KATEGORIAK.general;
  return (
    <article className={`uf-kartya kat-${m.category || 'general'}${m.pinned ? ' kiemelt' : ''}${olvasatlan ? ' uj' : ''}`}>
      <div className="uf-kfej">
        <span className="uf-jel" aria-hidden="true">{kat.jel}</span>
        <div><b>{m.author}</b><span>{m.scheduled ? 'Megjelenik: ' : ''}{fmtTime(m.at)}{m.edited && !m.scheduled && m.version > 1 ? ', szerkesztve' : ''}</span></div>
        <div className="uf-cimkek">{m.pinned && <span className="uf-zaszlo">Kiemelt</span>}{m.scheduled && <span className="uf-zaszlo ido">Időzített</span>}{olvasatlan && <span className="uf-zaszlo ujj">Új</span>}</div>
      </div>
      <p className="uf-kat">{kat.nev}</p>
      <h3>{m.deleted ? 'Törölt üzenet' : cimE(m)}</h3>
      {!m.deleted && <div className="uf-szoveg">{m.body}</div>}
      <div className="uf-klab">{cimzett}{allapot}{muvelet}</div>
      {children}
    </article>
  );
}

// ---------------------------------------------------------------- diák
export function StudentChat({ student, compact = false }) {
  const [tab, setTab] = useState(null);
  const [feed, setFeed] = useState(null);
  const [err, setErr] = useState('');
  const [nyit, setNyit] = useState(null);
  const token = student.token;
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('chat_feed', { p_token: token, p_after_class: 0, p_after_ann: 0 });
    if (error) { setErr(error.message); return; }
    setErr(''); setFeed({ class: [], announce: [], replies: [], direct: [], read: [], ...(data || {}) });
  }, [token]);
  usePoll(load, [load]);
  const f = feed || { class: [], announce: [], replies: [], direct: [], read: [] };
  const olvasott = useMemo(() => new Set(f.read), [f.read]);
  const ujK = olvasatlanok(f.announce, olvasott);
  // első nyitáskor az új közlemények jönnek előre, különben az osztályfal
  useEffect(() => { if (feed && tab === null) setTab(ujK > 0 ? 'announce' : 'class'); }, [feed, tab, ujK]);
  const lastC = utolso(f.class); const lastD = utolso(f.direct); const lastR = utolso(f.replies);
  useEffect(() => {
    if (err || !tab) return;
    if (tab === 'class' && lastC) supabase.rpc('chat_mark_read', { p_token: token, p_class: lastC, p_announce: 0 }).then(jelzes);
    if ((tab === 'direct' && lastD) || (tab === 'announce' && lastR)) supabase.rpc('chat_mark_seen', { p_token: token, p_direct: tab === 'direct' ? lastD : 0, p_reply: tab === 'announce' ? lastR : 0 }).then(jelzes);
  }, [tab, lastC, lastD, lastR, err, token]);

  const torol = async (m) => {
    if (!(await kerdez('Törlöd az üzenetedet?', { igen: 'Törlöm' }))) return;
    try { await hivas('chat_delete_own', { p_token: token, p_id: m.id }); } catch (e) { toast(e.message, 'bad'); } load();
  };
  const olvastam = async (m) => { try { await hivas('chat_ann_read', { p_token: token, p_id: m.id }); await load(); jelzes(); } catch (e) { toast(e.message, 'bad'); } };

  if (err) return <div className="notice">{err}</div>;
  if (!feed || !tab) return <p className="muted">Betöltés…</p>;
  return (
    <div className={`uf${compact ? ' compact' : ''}`}>
      <Fulek cimke="Az üzenőfal részei" val={tab} setVal={setTab} lista={[['announce', 'Közlemények', ujK], ['class', `${student.className} fala`, 0], ['direct', 'Írok a tanárnak', 0]]} />
      {tab === 'announce' && (
        <section className="uf-lista" aria-label="Tanári közlemények">
          {!f.announce.length && <p className="uf-ures">Még nincs tanári közlemény.</p>}
          {rendez(f.announce).map((m) => {
            const uj = !m.deleted && !olvasott.has(m.id);
            return (
              <Kartya key={m.id} m={m} olvasatlan={uj}
                allapot={m.deleted ? null : uj ? null : <span className="uf-olvasva">✓ Elolvastad</span>}
                muvelet={uj ? <button type="button" className="uf-gomb" onClick={() => olvastam(m)}>Elolvastam</button> : null}>
                {!m.deleted && (
                  <Hozzaszolasok lista={f.replies.filter((r) => r.parent === m.id)} irhat={m.replies_on !== false} nyitva={nyit === m.id} onNyit={() => setNyit(nyit === m.id ? null : m.id)}
                    torolheto={(r) => r.mine} onTorol={torol} onKuld={async (b) => { await hivas('chat_reply', { p_token: token, p_parent: m.id, p_body: b }); load(); }} />
                )}
              </Kartya>
            );
          })}
          <p className="uf-megj">A hozzászólásodat az osztályod és a tanár látja.</p>
        </section>
      )}
      {tab === 'class' && (
        <section className="uf-panel" aria-label="Osztályfal">
          <Beszelgetes list={f.class} empty="Még nincs üzenet. Írd meg az elsőt!" canDelete={(m) => m.mine} onDelete={torol} />
          <Iro placeholder="Írj az osztálynak…" onSend={async (b) => { await hivas('chat_send', { p_token: token, p_body: b }); load(); }} />
          <p className="uf-megj">Az osztályod és a tanár látja. Légy kedves és segítőkész, a bántó üzeneteket a tanár törli.</p>
        </section>
      )}
      {tab === 'direct' && (
        <section className="uf-panel" aria-label="Üzenet a tanárnak">
          <Beszelgetes list={f.direct} empty="Kérdésed van? Írd meg a tanárodnak!" canDelete={(m) => m.mine} onDelete={torol} />
          <Iro placeholder="Írj a tanárnak…" onSend={async (b) => { await hivas('chat_direct', { p_token: token, p_body: b }); load(); }} />
          <p className="uf-megj">Az osztálytársaid nem látják, csak te és a KorTér tanárai.</p>
        </section>
      )}
      {!compact && <p className="uf-also"><Link to="/visszajelzes">Értékelés, javaslat a KorTérhez</Link></p>}
    </div>
  );
}

// ---------------------------------------------------------------- tanár: szerkesztő
const URES = { id: null, version: null, all: true, targets: [], subject: '', body: '', category: 'general', pinned: false, replies: true, ido: false, mikor: '' };

function Szerkeszto({ osztalyok, urlap, setUrlap, onKesz, onMegse }) {
  const [ker, setKer] = useState('');
  const [hiba, setHiba] = useState('');
  const [busy, setBusy] = useState(false);
  const foglalt = useRef(false);
  const kulcs = useRef(null); // ugyanaz a beküldés hiba utáni ismétléskor sem duplázódik
  const U = urlap; const mod = (p) => { setUrlap((u) => ({ ...u, ...p })); setHiba(''); kulcs.current = null; };
  const uj = U.id == null; const megjelent = !uj && !U.voltIdo;
  const lista = osztalyok.filter((c) => !ker || U.targets.includes(c.id) || c.name.toLocaleLowerCase('hu').includes(ker.trim().toLocaleLowerCase('hu')));
  const kapcsol = (id) => mod({ all: false, targets: U.targets.includes(id) ? U.targets.filter((x) => x !== id) : [...U.targets, id] });
  const kuld = async (e) => {
    e.preventDefault(); if (foglalt.current) return;
    const h = ervenyes(U); if (h) { setHiba(h); return; }
    foglalt.current = true; setBusy(true); kulcs.current ||= crypto.randomUUID();
    try {
      await hivas('chat_t_save', { p_id: U.id, p_version: U.version, p_all: U.all, p_targets: U.all ? [] : U.targets, p_subject: U.subject.trim(), p_body: U.body.trim(), p_category: U.category,
        p_pinned: U.pinned, p_publish_at: U.ido ? new Date(U.mikor).toISOString() : null, p_replies: U.replies, p_client: uj ? kulcs.current : null });
      kulcs.current = null; setKer(''); onKesz(uj ? (U.ido ? 'Közzététel időzítve.' : 'Közlemény közzétéve.') : 'Módosítás mentve.', U.ido);
    } catch (x) { setHiba(x.message || 'Nem sikerült menteni. A szöveg megmaradt, próbáld újra.'); }
    foglalt.current = false; setBusy(false);
  };
  return (
    <form className="uf-szerk" onSubmit={kuld} noValidate>
      <h2>{uj ? 'Új közlemény' : 'Közlemény szerkesztése'}</h2>
      <fieldset>
        <legend>Címzettek <small>{U.all ? 'mindenki' : `${U.targets.length} kiválasztva`}</small></legend>
        {osztalyok.length > 8 && <input className="uf-input" type="search" value={ker} onChange={(e) => setKer(e.target.value)} placeholder="Osztály vagy csoport keresése…" aria-label="Címzettek keresése" />}
        <div className="uf-chipek">
          <button type="button" aria-pressed={U.all} className={U.all ? 'on' : ''} onClick={() => mod({ all: true, targets: [] })}>Mindenki</button>
          {lista.map((c) => <button key={c.id} type="button" aria-pressed={U.targets.includes(c.id)} className={U.targets.includes(c.id) ? 'on' : ''} title={c.off ? 'Ebben az osztályban ki van kapcsolva az üzenőfal' : `${c.members} diák`} onClick={() => kapcsol(c.id)}>{c.name}{c.off ? ' (kikapcsolva)' : ''}</button>)}
        </div>
      </fieldset>
      <label>Tárgy<input className="uf-input" type="text" maxLength={120} value={U.subject} onChange={(e) => mod({ subject: e.target.value })} placeholder="Az üzenet rövid címe" /></label>
      <label><span className="uf-sor">Üzenet <small>{U.body.length} / 1500</small></span><textarea className="uf-input" rows={6} maxLength={1500} value={U.body} onChange={(e) => mod({ body: e.target.value })} placeholder="Írd ide az üzenetedet…" /></label>
      <label>Kategória<select className="uf-input" value={U.category} onChange={(e) => mod({ category: e.target.value })}>{Object.entries(KATEGORIAK).map(([k, v]) => <option key={k} value={k}>{v.nev}</option>)}</select></label>
      <label className="uf-pipa"><input type="checkbox" checked={U.pinned} onChange={(e) => mod({ pinned: e.target.checked })} /><span>Fontos közlemény<small>A lista elején jelenik meg.</small></span></label>
      <label className="uf-pipa"><input type="checkbox" checked={U.replies} onChange={(e) => mod({ replies: e.target.checked })} /><span>A diákok hozzászólhatnak<small>A hozzászólást a saját osztályuk és a tanár látja.</small></span></label>
      {!megjelent && <label className="uf-pipa"><input type="checkbox" checked={U.ido} onChange={(e) => mod({ ido: e.target.checked, mikor: U.mikor || helyiIdo(new Date(Date.now() + 3600000)) })} /><span>Időzített közzététel<small>A diákok csak a megadott időponttól látják.</small></span></label>}
      {U.ido && !megjelent && <label>A közzététel időpontja<input className="uf-input" type="datetime-local" min={helyiIdo(new Date(Date.now() + 60000))} value={U.mikor} onChange={(e) => mod({ mikor: e.target.value })} /></label>}
      {hiba && <p className="uf-hiba" role="alert">{hiba}</p>}
      <div className="uf-gombok"><button type="submit" className="uf-gomb fo" disabled={busy}>{busy ? 'Mentés…' : !uj ? 'Mentés' : U.ido ? 'Időzítés' : 'Közzététel'}</button>
        <button type="button" className={`uf-gomb${uj ? ' uf-csak-mobil' : ''}`} onClick={onMegse}>Mégse</button></div>
    </form>
  );
}

// ---------------------------------------------------------------- tanár
const MAPPAK = [['mind', 'Minden közlemény'], ['kiemelt', 'Kiemelt'], ['idozitett', 'Időzített'], ['archiv', 'Archívum']];

export function TeacherChat({ compact = false }) {
  const [tab, setTab] = useState('announce');
  const [osztalyok, setOsztalyok] = useState([]);
  const [board, setBoard] = useState(null);
  const [directs, setDirects] = useState([]);
  const [fal, setFal] = useState([]);
  const [sel, setSel] = useState(null); // osztályfal
  const [diak, setDiak] = useState(null); // beszélgetés
  const [mappa, setMappa] = useState('mind');
  const [ker, setKer] = useState(''); const [szCim, setSzCim] = useState(''); const [szKat, setSzKat] = useState('');
  const [nyit, setNyit] = useState(null); const [valaszO, setValaszO] = useState('');
  const [urlap, setUrlap] = useState(URES); const [ir, setIr] = useState(false);
  const [hiba, setHiba] = useState('');
  const [, force] = useState(0);
  const szerk = useRef(null);
  useEffect(() => { const f = () => force((x) => x + 1); window.addEventListener('korter-chat-seen', f); return () => window.removeEventListener('korter-chat-seen', f); }, []);

  const load = useCallback(async () => {
    const [o, b, d] = await Promise.all([supabase.rpc('chat_t_overview'), supabase.rpc('chat_t_board'), supabase.rpc('chat_t_directs')]);
    if (!o.error) setOsztalyok(o.data || []);
    if (b.error) setHiba(b.error.message); else { setHiba(''); setBoard(b.data || []); }
    if (!d.error) setDirects(d.data || []);
  }, []);
  usePoll(load, [load]);
  const falId = sel || osztalyok[0]?.id || null;
  const loadFal = useCallback(async () => {
    if (tab !== 'class' || !falId) return;
    const { data, error } = await supabase.rpc('chat_t_class', { p_class: falId, p_after: 0 });
    if (error) toast(error.message, 'bad'); else setFal({ id: falId, l: data || [] });
  }, [tab, falId]);
  usePoll(loadFal, [loadFal]);
  const falL = fal.id === falId ? fal.l : [];
  const lastF = utolso(falL); useEffect(() => { if (tab === 'class' && lastF) setSeen(seenKey(falId), lastF); }, [tab, falId, lastF]);

  const nevek = useMemo(() => new Map(osztalyok.map((c) => [c.id, c.name])), [osztalyok]);
  const cimzettek = (m) => <span className="uf-cimzett">{m.targets?.length ? m.targets.map((t) => <i key={t}>{nevek.get(t) || 'lezárt osztály'}</i>) : <i>Mindenki</i>}</span>;
  const lista = useMemo(() => kozlemenySzuro(board || [], { mappa, ker, cimzett: szCim, kat: szKat }), [board, mappa, ker, szCim, szKat]);
  const db = (k) => kozlemenySzuro(board || [], { mappa: k }).length;

  // olvasatlan-jelzés: a böngészőben tárolt utolsó látott diáküzenethez képest
  const hszUj = (m) => m.replies.filter((r) => !r.teacher && r.id > getSeen(`kortar-chat-hsz-${m.id}`)).length;
  const osszHsz = (board || []).reduce((s, m) => s + (m.archived ? 0 : hszUj(m)), 0);
  const beszUj = (d) => d.last_student && d.last_student > getSeen(`kortar-chat-dir-${d.member}`);
  const falUj = (c) => c.last_id && c.last_id > getSeen(seenKey(c.id));
  const kiv = directs.find((d) => d.member === diak) || (compact ? null : directs[0]) || null;
  useEffect(() => { if (tab === 'direct' && kiv?.last_student) setSeen(`kortar-chat-dir-${kiv.member}`, kiv.last_student); }, [tab, kiv?.member, kiv?.last_student]);
  const nyitott = (board || []).find((m) => m.id === nyit); const nyitLast = nyitott ? utolso(nyitott.replies) : 0;
  useEffect(() => { if (tab === 'announce' && nyit && nyitLast) setSeen(`kortar-chat-hsz-${nyit}`, nyitLast); }, [tab, nyit, nyitLast]);
  // a fejlécszámlálóhoz: ha minden fülön látott a tanár mindent, a közös jelző is nullázódik
  const dMax = directs.reduce((s, d) => Math.max(s, d.last_student || 0), 0); const dVan = directs.some(beszUj);
  const hMax = (board || []).reduce((s, m) => Math.max(s, utolso(m.replies.filter((r) => !r.teacher))), 0);
  useEffect(() => { if (dMax && !dVan) setSeen('kortar-chat-inbox-direct', dMax); }, [dMax, dVan]);
  useEffect(() => { if (hMax && !osszHsz) setSeen('kortar-chat-inbox-reply', hMax); }, [hMax, osszHsz]);

  const allit = async (m, p, szoveg) => { try { await hivas('chat_t_set', { p_id: m.id, p_pinned: null, p_archived: null, ...p }); toast(szoveg, 'ok'); load(); } catch (e) { toast(e.message, 'bad'); } };
  const szerkeszt = (m) => {
    setUrlap({ id: m.id, version: m.version, all: !m.targets?.length, targets: m.targets || [], subject: m.subject || '', body: m.body, category: m.category || 'general', pinned: m.pinned, replies: m.replies_on !== false,
      ido: m.scheduled, voltIdo: m.scheduled, mikor: m.scheduled ? helyiIdo(new Date(m.at)) : '' });
    setIr(true); setTimeout(() => { szerk.current?.scrollIntoView({ block: 'start' }); szerk.current?.querySelector('input[type=text]')?.focus(); }, 30);
  };
  const torol = async (m) => {
    if (!(await kerdez('Törlöd ezt az üzenetet?', { igen: 'Törlöm' }))) return;
    try { await hivas('chat_t_delete', { p_id: m.id }); } catch (e) { toast(e.message, 'bad'); } load(); loadFal();
  };

  return (
    <div className={`uf tanari${compact ? ' compact' : ''}`}>
      <Fulek cimke="Az üzenőfal részei" val={tab} setVal={setTab} lista={[['announce', 'Közlemények', osszHsz], ['class', 'Osztályfalak', osztalyok.filter(falUj).length], ['direct', 'Diákok üzenetei', directs.filter(beszUj).length]]} />
      {hiba && <div className="notice">{/function|schema cache/i.test(hiba) ? 'Az üzenőfal frissítéséhez még le kell futtatni a supabase/113_uzenofal2.sql fájlt.' : hiba}</div>}

      {tab === 'announce' && (
        <div className={`uf-ket${ir ? ' ir' : ''}`}>
          <section className="uf-lista" aria-label="Közlemények">
            <div className="uf-eszkoz">
              <div className="uf-mappak" role="group" aria-label="Mappák">{MAPPAK.map(([k, l]) => <button key={k} type="button" className={mappa === k ? 'on' : ''} aria-pressed={mappa === k} onClick={() => setMappa(k)}>{l} <small>{db(k)}</small></button>)}</div>
              <button type="button" className="uf-gomb fo uf-csak-mobil" onClick={() => { if (!ir) setUrlap((u) => (u.id ? URES : u)); setIr(true); setTimeout(() => szerk.current?.scrollIntoView({ block: 'start' }), 30); }}>Új közlemény</button>
            </div>
            <div className="uf-szurok">
              <input className="uf-input" type="search" value={ker} onChange={(e) => setKer(e.target.value)} placeholder="Keresés a közlemények között…" aria-label="Keresés a közlemények között" />
              <select className="uf-input" value={szCim} onChange={(e) => setSzCim(e.target.value)} aria-label="Szűrés címzett szerint"><option value="">Minden címzett</option>{osztalyok.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select className="uf-input" value={szKat} onChange={(e) => setSzKat(e.target.value)} aria-label="Szűrés kategória szerint"><option value="">Minden kategória</option>{Object.entries(KATEGORIAK).map(([k, v]) => <option key={k} value={k}>{v.nev}</option>)}</select>
            </div>
            {!board && !hiba && <p className="muted">Betöltés…</p>}
            {board && !lista.length && <p className="uf-ures">{ker || szCim || szKat ? 'Nincs a szűrésnek megfelelő közlemény.' : { mind: 'Még nem küldtél közleményt.', kiemelt: 'Nincs kiemelt közlemény.', idozitett: 'Nincs időzített közlemény.', archiv: 'Az archívum üres.' }[mappa]}</p>}
            {lista.map((m) => (
              <Kartya key={m.id} m={m} cimzett={cimzettek(m)}
                allapot={!m.scheduled && !m.archived ? <span className="uf-olvasva" title="Ennyi diák jelölte olvasottnak">Elolvasta: {m.read} / {m.audience}</span> : null}
                muvelet={<span className="uf-muv">{m.archived
                  ? <button type="button" className="uf-link" onClick={() => allit(m, { p_archived: false }, 'Közlemény visszaállítva.')}>Visszaállítás</button>
                  : <><button type="button" className="uf-link" onClick={() => allit(m, { p_pinned: !m.pinned }, m.pinned ? 'A kiemelés megszűnt.' : 'Közlemény kiemelve.')}>{m.pinned ? 'Kiemelés vége' : 'Kiemelés'}</button>
                    <button type="button" className="uf-link" onClick={() => szerkeszt(m)}>Szerkesztés</button>
                    <button type="button" className="uf-link" onClick={() => allit(m, { p_archived: true }, 'Közlemény archiválva.')}>Archiválás</button></>}</span>}>
                {!m.scheduled && (
                  <Hozzaszolasok lista={m.replies} irhat={!m.archived} nevek={nevek} nyitva={nyit === m.id} onNyit={() => { setNyit(nyit === m.id ? null : m.id); setValaszO(''); }} torolheto={() => true} onTorol={torol}
                    gyerek={!m.archived && (m.targets?.length || osztalyok.length) !== 1 && <label className="uf-kinek">Kinek szól a válaszod?<select className="uf-input" value={valaszO} onChange={(e) => setValaszO(e.target.value)}><option value="">Minden címzettnek</option>{osztalyok.filter((c) => !m.targets?.length || m.targets.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
                    onKuld={async (b) => { await hivas('chat_t_reply', { p_parent: m.id, p_class: valaszO || null, p_body: b }); load(); }} />
                )}
                {hszUj(m) > 0 && nyit !== m.id && <span className="uf-zaszlo ujj uf-hszuj">{hszUj(m)} új hozzászólás</span>}
              </Kartya>
            ))}
          </section>
          <aside className="uf-panel uf-szerkdoboz" ref={szerk}>
            <Szerkeszto osztalyok={osztalyok} urlap={urlap} setUrlap={setUrlap} onMegse={() => { setUrlap(URES); setIr(false); }}
              onKesz={(t, ido) => { toast(t, 'ok'); setUrlap(URES); setIr(false); setMappa(ido ? 'idozitett' : 'mind'); setKer(''); setSzCim(''); setSzKat(''); load(); }} />
          </aside>
        </div>
      )}

      {tab === 'class' && (
        <section className="uf-panel" aria-label="Osztályfal">
          <div className="uf-chipek uf-oszvalaszto" role="group" aria-label="Osztály">{osztalyok.map((c) => <button key={c.id} type="button" className={falId === c.id ? 'on' : ''} aria-pressed={falId === c.id} onClick={() => setSel(c.id)}>{c.name}{falUj(c) && falId !== c.id ? <span className="chat-dot" aria-label="új üzenet" /> : null}</button>)}</div>
          {osztalyok.find((c) => c.id === falId)?.off && <p className="uf-megj">Ebben az osztályban az üzenőfal ki van kapcsolva, a diákok nem látják. Bekapcsolás: <Link to="/tanar/osztalyok">Osztályok</Link>.</p>}
          <Beszelgetes key={falId} list={falL} empty="Még nincs üzenet ezen a falon." canDelete={() => true} onDelete={torol} />
          {falId && <Iro key={`i${falId}`} placeholder={`Írj ide: ${nevek.get(falId) || ''}`} onSend={async (b) => { await hivas('chat_t_send', { p_class: falId, p_body: b }); loadFal(); }} />}
        </section>
      )}

      {tab === 'direct' && (
        <div className={`uf-levelek${diak ? ' nyitva' : ''}`}>
          <nav className="uf-panel uf-nevsor" aria-label="Diákok üzenetei">
            {!directs.length && <p className="uf-ures">Még egy diák sem írt.</p>}
            {directs.map((d) => <button key={d.member} type="button" className={kiv?.member === d.member ? 'on' : ''} aria-pressed={kiv?.member === d.member} onClick={() => setDiak(d.member)}><b>{d.name}{beszUj(d) ? <span className="chat-dot" aria-label="új üzenet" /> : null}</b><small>{d.class}, {fmtTime(d.messages[d.messages.length - 1].at)}</small></button>)}
          </nav>
          {kiv && (
            <section className="uf-panel" aria-label={`Beszélgetés: ${kiv.name}`}>
              <button type="button" className="uf-link uf-csak-mobil" onClick={() => setDiak(null)}>← Vissza a listához</button>
              <h2 className="uf-cim">{kiv.name} <small>{kiv.class}</small></h2>
              <Beszelgetes key={kiv.member} list={kiv.messages} empty="" canDelete={() => true} onDelete={torol} />
              <Iro key={`d${kiv.member}`} placeholder={`Válasz neki: ${kiv.name}`} onSend={async (b) => { await hivas('chat_t_direct_send', { p_member: kiv.member, p_body: b }); load(); }} />
              <p className="uf-megj">Csak ez a diák és a KorTér tanárai látják.</p>
            </section>
          )}
        </div>
      )}
      {!compact && <p className="uf-also"><Link to="/visszajelzes">Visszajelzések a KorTérről</Link></p>}
    </div>
  );
}

export default function Uzenofal() {
  const { isTeacher, student, ready } = useAuth();
  return (
    <div className="container page uf-oldal">
      <header className="uf-hero"><h1>Üzenőfal</h1><p>Tanári közlemények és osztályüzenetek</p></header>
      {!supabase && <div className="notice">A tárhely nincs beállítva.</div>}
      {supabase && ready && isTeacher && <TeacherChat />}
      {supabase && !isTeacher && student && <StudentChat student={student} />}
      {supabase && ready && !isTeacher && !student && <div className="notice">Az üzenőfal használatához lépj be az osztálykóddal.</div>}
    </div>
  );
}
