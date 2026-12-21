// Korszakok összefoglalása és összehasonlítása – a 2024-es érettségi követelmények 7 témakörére építve.
// Az összefoglalók szabadon elérhetők, az összehasonlító nézet a prémium jogosultsághoz kötött.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useFeatures } from '../features.js';

const GOLD = 'var(--gold)';

function EraCard({ era, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(era.id)}
      aria-pressed={active}
      style={{
        textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', borderRadius: 14, padding: '14px 16px',
        border: active ? `2px solid ${GOLD}` : '2px solid var(--border)',
        background: active ? 'var(--accent)' : 'var(--card)',
        color: active ? 'var(--accent-fg)' : 'var(--fg)',
      }}
    >
      <div style={{ fontSize: '.78rem', letterSpacing: '.06em', textTransform: 'uppercase', opacity: .8 }}>{era.num}. témakör</div>
      <div style={{ fontWeight: 700, fontSize: '1.05rem', margin: '2px 0' }}>{era.name}</div>
      <div style={{ fontSize: '.85rem', opacity: .85 }}>{era.period}</div>
    </button>
  );
}

function EraSummary({ era }) {
  return (
    <section className="panel" style={{ padding: 20, marginTop: 18 }} aria-label={`${era.name} összefoglalója`}>
      <h2 style={{ marginTop: 0 }}>{era.num}. {era.name} <span className="muted" style={{ fontSize: '.95rem' }}>({era.period})</span></h2>
      <p><b>Időszakhatárok:</b> {era.bounds}</p>
      <p>{era.summary}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 12, margin: '14px 0' }}>
        <div><h3 style={{ margin: '0 0 4px' }}>Politika, állam</h3><p style={{ margin: 0 }}>{era.traits.politika}</p></div>
        <div><h3 style={{ margin: '0 0 4px' }}>Társadalom</h3><p style={{ margin: 0 }}>{era.traits.tarsadalom}</p></div>
        <div><h3 style={{ margin: '0 0 4px' }}>Gazdaság</h3><p style={{ margin: 0 }}>{era.traits.gazdasag}</p></div>
        <div><h3 style={{ margin: '0 0 4px' }}>Kultúra, vallás</h3><p style={{ margin: 0 }}>{era.traits.kultura}</p></div>
      </div>
      <h3>Kulcsfogalmak</h3>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {era.concepts.map((c) => (
          <span key={c} style={{ border: `1px solid ${GOLD}`, borderRadius: 999, padding: '2px 10px', fontSize: '.85rem' }}>{c}</span>
        ))}
      </p>
      <h3>Kulcsévszámok</h3>
      <ul style={{ margin: '4px 0 12px', paddingLeft: 18 }}>
        {era.dates.map(([y, t]) => <li key={y + t}><b>{y}</b> – {t}</li>)}
      </ul>
      <h3>Érettségi témák és leckék</h3>
      {era.topics.map((t) => (
        <div key={t.code} style={{ marginBottom: 10 }}>
          <b>{t.code}</b> {t.title}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
            {t.lessons.map((l) => (
              l.url ? <Link key={l.url + l.num} className="study-chip" to={l.url}>{l.num} {l.title}</Link> : <span key={l.num} className="study-chip">{l.num} {l.title}</span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function CompareTable({ data, a, b }) {
  const ea = data.eras.find((e) => e.id === a);
  const eb = data.eras.find((e) => e.id === b);
  if (!ea || !eb) return null;
  return (
    <div style={{ overflowX: 'auto', marginTop: 14 }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 560 }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: `2px solid ${GOLD}` }}>Szempont</th>
            <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: `2px solid ${GOLD}` }}>{ea.name}<br /><span className="muted" style={{ fontWeight: 400, fontSize: '.82rem' }}>{ea.period}</span></th>
            <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: `2px solid ${GOLD}` }}>{eb.name}<br /><span className="muted" style={{ fontWeight: 400, fontSize: '.82rem' }}>{eb.period}</span></th>
          </tr>
        </thead>
        <tbody>
          {data.aspects.map((asp) => (
            <tr key={asp.id}>
              <th scope="row" style={{ textAlign: 'left', verticalAlign: 'top', padding: '8px 10px', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{asp.label}</th>
              <td style={{ verticalAlign: 'top', padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>{ea.compare[asp.id]}</td>
              <td style={{ verticalAlign: 'top', padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>{eb.compare[asp.id]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">Tipp esszéhez: minden szempontnál nevezd meg a hasonlóságot és a különbséget is, és támaszd alá egy-egy konkrét példával (évszám, fogalom, esemény) mindkét korszakból.</p>
    </div>
  );
}

export default function Korszakok() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [sp, setSp] = useSearchParams();
  const has = useFeatures();
  const entitled = has('korszakok');
  const [sel, setSel] = useState(sp.get('korszak') || 'okor');
  const [cmpA, setCmpA] = useState(sp.get('a') || 'okor');
  const [cmpB, setCmpB] = useState(sp.get('b') || 'kozepkor');

  useEffect(() => {
    let off = false;
    fetch(new URL('data/korszakok.json', document.baseURI), { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('betöltési hiba'))))
      .then((d) => { if (!off) setData(d); })
      .catch((e) => { if (!off) setErr(e.message); });
    return () => { off = true; };
  }, []);

  useEffect(() => {
    const p = new URLSearchParams();
    p.set('korszak', sel); p.set('a', cmpA); p.set('b', cmpB);
    setSp(p, { replace: true });
  }, [sel, cmpA, cmpB, setSp]);

  const era = useMemo(() => data?.eras.find((e) => e.id === sel) || data?.eras[0], [data, sel]);

  if (!entitled) return <div className="container page"><div className="panel"><h1>🏛️ Korszakok</h1><p>Ez a felület jelenleg nincs megnyitva az osztályodnak. A tanárod a Tanári felület → Osztályok részben tudja bekapcsolni.</p></div></div>;
  if (err) return <div className="container page"><div className="panel"><h1>Korszakok</h1><p className="error">A korszak-adatokat nem sikerült betölteni ({err}).</p></div></div>;
  if (!data) return <div className="container page"><p className="muted">Korszakok betöltése…</p></div>;

  return (
    <div className="container page">
      <h1>🏛️ Korszakok összefoglalása és összehasonlítása</h1>
      <p className="muted">
        A történelem érettségi hét témakörének tömör összefoglalói: időszakhatárok, fő jellemzők,
        kulcsfogalmak és évszámok, a témákhoz tartozó leckékkel. Az összehasonlító nézetben két korszakot
        tehetsz egymás mellé szempontonként – esszékhez és szóbeli felkészüléshez.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
        {data.eras.map((e) => <EraCard key={e.id} era={e} active={era?.id === e.id} onSelect={setSel} />)}
      </div>

      {era && <EraSummary era={era} />}

      <section className="panel" style={{ padding: 20, marginTop: 22 }} aria-label="Korszakok összehasonlítása">
        <h2 style={{ marginTop: 0 }}>Két korszak összehasonlítása</h2>
        {entitled ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <label>Első korszak:{' '}
                <select value={cmpA} onChange={(e) => setCmpA(e.target.value)}>
                  {data.eras.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </label>
              <label>Második korszak:{' '}
                <select value={cmpB} onChange={(e) => setCmpB(e.target.value)}>
                  {data.eras.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </label>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {data.presets.map((p) => (
                <button key={p.label} type="button" className="btn" title={p.note} onClick={() => { setCmpA(p.a); setCmpB(p.b); }}>{p.label}</button>
              ))}
            </div>
            {cmpA === cmpB
              ? <p className="muted" style={{ marginTop: 12 }}>Válassz két különböző korszakot az összehasonlításhoz.</p>
              : <CompareTable data={data} a={cmpA} b={cmpB} />}
          </>
        ) : (
          <p>🔒 Az összehasonlító nézet jelenleg nincs megnyitva az osztályodnak. A tanárod a Tanári felület → Osztályok részben tudja bekapcsolni a „Korszakok” kapcsolóval.</p>
        )}
      </section>
    </div>
  );
}
