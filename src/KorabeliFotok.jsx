// „Korabeli fotók” sáv a lecke alján: Fortepan-képek képelemző kérdéssel, forrással; a tanár itt hagyja jóvá őket.
import { useEffect, useState } from 'react';
import PageZoom from './PageZoom.jsx';
import { useAuth } from './App.jsx';
import { supabase } from './supabase.js';
import { useExamLevel } from './reqHighlight.js';
import { LICENC_URL, fotoUrl, fotoLap, jelzet, leckeFotoi, reviewId } from './fortepan.js';

let adatok = null;
const betolt = () => {
  if (!adatok) {
    adatok = fetch(new URL('./data/fortepan.json', document.baseURI), { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(`fortepan.json: ${r.status}`); return r.json(); })
      .catch((e) => { adatok = null; throw e; });
  }
  return adatok;
};
async function statuszok() {
  if (!supabase) return new Map();
  const { data } = await supabase.from('lex_kep_review').select('id,status').like('id', 'fp:%');
  return new Map((data || []).map((r) => [r.id, r.status]));
}

export default function KorabeliFotok({ lessonKey, szint: kapottSzint }) {
  const { isTeacher } = useAuth();
  const [valasztott] = useExamLevel();
  const szint = kapottSzint || valasztott;
  const [adat, setAdat] = useState(null);
  const [st, setSt] = useState(new Map());
  const [nagy, setNagy] = useState(null);
  const [hiba, setHiba] = useState('');
  useEffect(() => {
    let on = true;
    betolt().then(async (a) => {
      if (!a.leckek[lessonKey]) return on && setAdat(a);
      const s = await statuszok();
      if (on) { setSt(s); setAdat(a); }
    }).catch(() => {}); // fotók nélkül is teljes a lecke
    return () => { on = false; };
  }, [lessonKey]);

  const fotok = leckeFotoi(adat, lessonKey, st, isTeacher, szint);
  if (!fotok.length) return null;
  const jelol = async (id, status) => {
    setHiba('');
    const { error } = await supabase.rpc('lex_kep_review_set', { p_id: reviewId(id), p_status: status, p_note: null });
    if (error) return setHiba(error.message);
    setSt(await statuszok());
  };

  return (
    <section className="kfoto">
      <h3>Korabeli fotók</h3>
      {isTeacher && <p className="small muted">A diákok csak a jóváhagyott képeket látják.</p>}
      {hiba && <p className="error">{hiba}</p>}
      <div className="kfoto-grid">
        {fotok.map((f, k) => (
          <figure key={f.id} className="kfoto-card">
            <button type="button" onClick={() => setNagy(k)} aria-label={`Nagyítás: ${f.leiras}`}>
              <img src={fotoUrl(f.id)} alt={f.leiras} loading="lazy" />
            </button>
            <figcaption>
              <p><b>{f.ev}, {f.hely}.</b> {f.leiras}</p>
              <p className="small muted">Fotó: <a href={fotoLap(f.id)} target="_blank" rel="noreferrer">{jelzet(f)}</a>, <a href={LICENC_URL} target="_blank" rel="noreferrer">{adat.licenc}</a></p>
              <p>{f.kerdes}</p>
              <details><summary>Mintaválasz</summary><p>{f.valasz}</p></details>
              {isTeacher && (
                <p className="row gap wrap">{f.szint === 'emelt' && <span className="small">Csak emelt szinten látszik.</span>}
                  {f.statusz === 'jovahagyva'
                    ? <><span className="small">Jóváhagyva</span><button type="button" className="btn btn-sm" onClick={() => jelol(f.id, '')}>Elrejtés a diákok elől</button></>
                    : <button type="button" className="btn btn-sm btn-primary" onClick={() => jelol(f.id, 'jovahagyva')}>Jóváhagyás</button>}
                </p>)}
            </figcaption>
          </figure>))}
      </div>
      {nagy != null && <PageZoom srcs={fotok.map((f) => fotoUrl(f.id, 1600))} start={nagy} captions={fotok.map((f) => `${f.ev}, ${f.hely} · ${jelzet(f)} · ${adat.licenc}`)} onClose={() => setNagy(null)} />}
    </section>
  );
}
