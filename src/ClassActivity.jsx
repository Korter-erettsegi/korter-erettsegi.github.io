// Tanári áttekintés: mit csináltak egy osztály diákjai – mikor léptek be, mennyi ideig tanultak,
// mely oldalakat, leckéket, játékokat nyitották meg, és milyen eredményeket értek el.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';

const SRC = { jatek: 'Játék', porgeto: 'Korpörgető', toronyostrom: 'Toronyroham', arena: 'TérHarc', kozos_arena: 'TérHarc (közös)', szabaduloszoba: 'Szabadulószoba', tanulas: 'Tanulás', tanulas_fejezet: 'Lecke befejezése', vazlat: 'Vázlat', essze: 'Esszé', felfedezes: 'Felfedezés', kuldetes: 'Küldetés', belepes: 'Belépés', dicseret: 'Tanári dicséret' };
const ICON = { eredmeny: '🏅', toronyroham: '🏰', kviz: '🧩', szobeli: '🎓', forras: '📜', Tanulás: '📚', Játék: '🎮', Kezdőlap: '🏠' };
const mins = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} ó ${Math.round((s % 3600) / 60)} p` : `${Math.round((s || 0) / 60)} perc`);
const when = (t) => new Date(t).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const ago = (t) => { if (!t) return 'még nem lépett be'; const m = (Date.now() - new Date(t)) / 60000; return m < 2 ? 'éppen most' : m < 60 ? `${Math.round(m)} perce` : m < 1440 ? `${Math.round(m / 60)} órája` : `${Math.round(m / 1440)} napja`; };

function label(e) {
  if (e.k === 'eredmeny') return [ICON.eredmeny, SRC[e.t] || e.t, e.r];
  if (['toronyroham', 'kviz', 'szobeli', 'forras'].includes(e.k)) return [ICON[e.k], e.t, e.r];
  return [ICON[e.k] || '📄', e.t ? `${e.k}: ${e.t}` : e.k, null];
}

export default function ClassActivity({ cls }) {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [who, setWho] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!cls) return;
    setData(null); setErr('');
    supabase.rpc('class_activity', { p_class: cls.id, p_days: days }).then(({ data: d, error }) => (error ? setErr(error.message) : setData(d)));
  }, [cls?.id, days]);
  const byMember = useMemo(() => {
    const m = {}; (data?.events || []).forEach((e) => { (m[e.m] ||= []).push(e); }); return m;
  }, [data]);
  if (!cls) return null;
  const members = data?.members || [];
  const active = members.filter((m) => byMember[m.id]?.length);
  const shown = who ? members.filter((m) => m.id === who) : members;
  return (
    <section className="panel ca">
      <div className="row space center-v wrap gap">
        <h2 className="h3">👀 Mit csináltak a diákok? – {cls.name}</h2>
        <div className="seg">{[[1, 'Ma'], [7, '7 nap'], [30, '30 nap']].map(([d, l]) => <button key={d} type="button" className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{l}</button>)}</div>
      </div>
      {err && <p className="bad">{err}</p>}
      {!data && !err && <p className="muted">Betöltés…</p>}
      {data && (
        <>
          <p className="small muted">{members.length} diák · {active.length} diák volt aktív ebben az időszakban. Az oldalak naplózása mostantól működik; a korábbi időszakból a játékeredmények, kvízek, szóbeli és forráselemzések látszanak.</p>
          {members.length > 0 && (
            <div className="study-chips">
              <button type="button" className={`study-chip${!who ? ' active' : ''}`} onClick={() => setWho(null)}>Mindenki</button>
              {members.map((m) => <button key={m.id} type="button" className={`study-chip${who === m.id ? ' active' : ''}`} onClick={() => setWho(m.id)}>{m.nickname}{byMember[m.id]?.length ? ` (${byMember[m.id].length})` : ''}</button>)}
            </div>
          )}
          <div className="ca-list">
            {shown.map((m) => {
              const ev = byMember[m.id] || [];
              return (
                <details key={m.id} className="ca-st" open={!!who || (ev.length > 0 && shown.length <= 8)}>
                  <summary>
                    <b>{m.nickname}</b>
                    <span className="muted small"> · utoljára: {ago(m.last_seen)} · ma {mins(m.today_s)} · a héten {mins(m.week_s)} · összesen {mins(m.total_s)} · {m.visits || 0} belépés</span>
                    <span className="ca-n">{ev.length} tevékenység</span>
                  </summary>
                  {ev.length ? (
                    <ol className="ca-ev">
                      {ev.slice(0, 200).map((e, k) => {
                        const [ic, t, r] = label(e);
                        return <li key={k}><time>{when(e.at)}</time><span>{ic}</span><span>{e.p ? <Link to={e.p}>{t}</Link> : t}{r && <b> · {r}</b>}</span></li>;
                      })}
                    </ol>
                  ) : <p className="small muted">Ebben az időszakban nem volt tevékenysége.</p>}
                </details>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
