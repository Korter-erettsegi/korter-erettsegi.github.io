// Visszajelzés: a diákok értékelhetik a KorTért, ötletet és hibát írhatnak.
// A többi diák nem látja, ki írta – a tanár igen (ezt a diákoknak is egyértelműen kiírjuk).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';
import Scroll from '../Scroll.jsx';

const KINDS = [
  ['ertekeles', '⭐ Értékelés', 'Mennyire tetszik a KorTér?'],
  ['otlet', '💡 Javaslat', 'Mi hiányzik, mit csinálnál másképp?'],
];
const KIND = { ...Object.fromEntries(KINDS.map(([k, l]) => [k, l])), hiba: '🐞 Hiba', egyeb: '✏️ Egyéb' };
const ABOUT = ['Az egész KorTér', 'Tanulás (idővonal, fejezetek)', 'Tananyagok', 'Szóbeli', 'Mentor (MI)', 'Játékok (Toronyostrom, Aréna, Pörgető…)', 'Hősöm, Birodalom', 'Labor (modellek, animációk)', 'Topográfia, térképek', 'Üzenőfal', 'Egyéb'];
const STATUS = { uj: '🆕 Új', olvasott: '👀 Olvasva', kesz: '✅ Megoldva / átvéve' };
const fmt = (s) => new Date(s).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const Stars = ({ n }) => <span className="fb-stars" aria-label={`${n} csillag`}>{'★'.repeat(n)}<span>{'★'.repeat(5 - n)}</span></span>;

function StudentFeedback({ student }) {
  const [kind, setKind] = useState('ertekeles');
  const [rating, setRating] = useState(0);
  const [about, setAbout] = useState(ABOUT[0]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState([]);
  const load = useCallback(async () => {
    const { data } = await supabase.rpc('fb_my', { p_token: student.token });
    setMine(data || []);
  }, [student.token]);
  useEffect(() => { load(); }, [load]);
  const send = async () => {
    setBusy(true);
    const { error } = await supabase.rpc('fb_send', { p_token: student.token, p_kind: kind, p_rating: kind === 'ertekeles' ? rating : null, p_about: about, p_body: body });
    setBusy(false);
    if (error) { toast(error.message, 'bad'); return; }
    toast('Köszönöm a visszajelzést! 💛', 'ok');
    setBody(''); setRating(0); load();
  };
  const can = kind === 'ertekeles' ? rating > 0 : body.trim().length > 0;
  return (
    <>
      <Scroll>
        <h2 className="scroll-title">Mondd el a véleményed!</h2>
        <div className="fb-kinds">
          {KINDS.map(([k, l, d]) => (
            <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}><b>{l}</b><small>{d}</small></button>
          ))}
        </div>
        {kind === 'ertekeles' && (
          <div className="fb-rate">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} className={i <= rating ? 'on' : ''} onClick={() => setRating(i)} aria-label={`${i} csillag`}>★</button>
            ))}
            <span>{['', 'Nem tetszik', 'Lehetne jobb', 'Rendben van', 'Tetszik', 'Nagyon tetszik!'][rating]}</span>
          </div>
        )}
        <label className="fb-label">Miről szól?
          <select value={about} onChange={(e) => setAbout(e.target.value)}>{ABOUT.map((a) => <option key={a}>{a}</option>)}</select>
        </label>
        <label className="fb-label">{kind === 'ertekeles' ? 'Indoklás (nem kötelező)' : 'Írd le részletesen'}
          <textarea value={body} maxLength={2000} rows={5} onChange={(e) => setBody(e.target.value)}
            placeholder={kind === 'otlet' ? 'Pl. jó lenne, ha…' : 'Mi tetszik, mi nem?'} />
        </label>
        <div className="fb-send-row">
          <small>{body.length}/2000</small>
          <button className="chat-send" disabled={!can || busy} onClick={send} title="Küldés"><span>✉</span><small>Küldés</small></button>
        </div>
      </Scroll>
      {mine.length > 0 && (
        <section className="mt">
          <h2 className="h3">Korábbi visszajelzéseid</h2>
          <div className="fb-list">
            {mine.map((f) => (
              <div key={f.id} className="card fb-item">
                <div className="fb-head"><b>{KIND[f.kind]}</b>{f.rating ? <Stars n={f.rating} /> : null}<span className="small muted">{f.about} · {fmt(f.at)}</span><span className={`fb-status s-${f.status}`}>{STATUS[f.status]}</span></div>
                {f.body && <p className="fb-body">{f.body}</p>}
                {f.reply && <div className="fb-reply"><b>🎓 Központ válasza</b> <span className="small muted">{f.replied_at && fmt(f.replied_at)}</span><p>{f.reply}</p></div>}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function TeacherFeedback() {
  const [list, setList] = useState(null);
  const [fk, setFk] = useState('');
  const [fs, setFs] = useState('');
  const [fc, setFc] = useState('');
  const [drafts, setDrafts] = useState({});
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('fb_t_list');
    if (error) { toast(error.message, 'bad'); return; }
    setList(data || []);
  }, []);
  useEffect(() => { load(); }, [load]);
  const upd = async (f, status, reply) => {
    const { error } = await supabase.rpc('fb_t_update', { p_id: f.id, p_status: status || null, p_reply: reply === undefined ? null : reply });
    if (error) { toast(error.message, 'bad'); return; }
    window.dispatchEvent(new Event('korter-fb-seen'));
    load();
  };
  const classes = useMemo(() => [...new Map((list || []).filter((f) => f.class_id).map((f) => [f.class_id, f.class_name])).entries()], [list]);
  const shown = (list || []).filter((f) => (!fk || f.kind === fk) && (!fs || f.status === fs) && (!fc || f.class_id === fc));
  const rated = (list || []).filter((f) => f.rating && (!fc || f.class_id === fc));
  const avg = rated.length ? rated.reduce((a, f) => a + f.rating, 0) / rated.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => [n, rated.filter((f) => f.rating === n).length]);
  if (!list) return <p className="muted">Betöltés…</p>;
  return (
    <>
      <p className="lead">A diákok értékelései és javaslatai. Minden visszajelzés mellett látod, ki írta; a diákok csak a sajátjukat látják.</p>
      <div className="fb-summary">
        <div className="card"><b className="fb-big">{list.length}</b><span>visszajelzés</span></div>
        <div className="card"><b className="fb-big">{list.filter((f) => f.status === 'uj').length}</b><span>új</span></div>
        <div className="card"><b className="fb-big">{rated.length ? avg.toFixed(1).replace('.', ',') : '–'}</b><span>átlagos értékelés ({rated.length} db)</span></div>
        <div className="card fb-dist">{dist.map(([n, c]) => <div key={n}><span>{n}★</span><i style={{ width: `${rated.length ? (c / rated.length) * 100 : 0}%` }} /><small>{c}</small></div>)}</div>
      </div>
      <div className="row gap wrap mt-s">
        <select className="input" value={fk} onChange={(e) => setFk(e.target.value)}><option value="">Értékelés és javaslat</option>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select className="input" value={fs} onChange={(e) => setFs(e.target.value)}><option value="">Minden állapot</option>{Object.entries(STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select className="input" value={fc} onChange={(e) => setFc(e.target.value)}><option value="">Minden osztály</option>{classes.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
      </div>
      {!shown.length && <p className="muted mt">Nincs ilyen visszajelzés.</p>}
      <div className="fb-list mt-s">
        {shown.map((f) => (
          <div key={f.id} className={`card fb-item ${f.status === 'uj' ? 'new' : ''}`}>
            <div className="fb-head">
              <b>{KIND[f.kind]}</b>{f.rating ? <Stars n={f.rating} /> : null}
              <span className="fb-who">👤 {f.nickname || '?'} · {f.class_name || '–'}</span>
              <span className="small muted">{f.about} · {fmt(f.at)}</span>
            </div>
            {f.body ? <p className="fb-body">{f.body}</p> : <p className="small muted">(szöveg nélkül)</p>}
            {f.reply && <div className="fb-reply"><b>Válaszod</b> <span className="small muted">{f.replied_at && fmt(f.replied_at)}</span><p>{f.reply}</p></div>}
            <div className="fb-actions">
              {Object.entries(STATUS).map(([k, l]) => <button key={k} className={`btn btn-sm ${f.status === k ? 'btn-primary' : ''}`} onClick={() => upd(f, k)}>{l}</button>)}
            </div>
            <div className="fb-reply-edit">
              <textarea className="input" rows={2} placeholder="Válasz a diáknak (csak ő látja)…" value={drafts[f.id] ?? ''} onChange={(e) => setDrafts((d) => ({ ...d, [f.id]: e.target.value }))} />
              <button className="btn btn-sm" disabled={!(drafts[f.id] || '').trim()} onClick={async () => { await upd(f, f.status === 'uj' ? 'olvasott' : null, drafts[f.id]); setDrafts((d) => ({ ...d, [f.id]: '' })); toast('Válasz elküldve.', 'ok'); }}>Válasz küldése</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function Visszajelzes() {
  const { isTeacher, student, ready } = useAuth();
  return (
    <div className="container page">
      <h1>💬 Visszajelzés</h1>
      {!supabase && <div className="notice">A tárhely nincs beállítva.</div>}
      {supabase && ready && isTeacher && <TeacherFeedback />}
      {supabase && !isTeacher && student && <StudentFeedback student={student} />}
      {supabase && ready && !isTeacher && !student && <div className="notice">A visszajelzéshez lépj be az osztálykóddal. <Link to="/">Belépés</Link></div>}
    </div>
  );
}
