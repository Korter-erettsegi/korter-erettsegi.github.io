import { useEffect, useMemo, useRef, useState } from 'react';
import { LexThumb } from '../LexVisual.jsx';
import { useLexImages } from '../lexImages.js';
import { loadLexikaAll, levelMatch, SUBJECTS, LEVELS, CATEGORIES, normalize, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useHero } from '../hero.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { ANIMS_BY_LEX } from '../animations.js';
import { useSubject, SubjectTabs, subjOf, setSubject as setGlobalSubject } from '../subject.jsx';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES } from '../kerdesKor.js';

const PAGE = 150;

export default function Lexikon() {
  const lex = useAsync(loadLexikaAll, []);
  const hero = useHero();
  const [sp] = useSearchParams();
  const [subject, setSubject] = useSubject();
  useEffect(() => { if (sp.get('s')) setGlobalSubject(sp.get('s')); }, []);
  const [level, setLevel] = useState(['kozep', 'emelt', 'alt'].includes(sp.get('l')) ? sp.get('l') : 'kozos');
  const [cat, setCat] = useState(sp.get('c') || 'fogalom');
  const [topic, setTopic] = useState(''); const k = useKor();
  const [q, setQ] = useState(sp.get('q') || '');
  const [limit, setLimit] = useState(PAGE);
  const [onlyImg, setOnlyImg] = useState(false);
  const imgs = useLexImages();

  const base = useMemo(
    () => (lex.data || []).filter((i) => i.s === subject && levelMatch(i, level)),
    [lex.data, subject, level]
  );
  const counts = useMemo(() => {
    const c = {};
    base.forEach((i) => (c[i.c] = (c[i.c] || 0) + 1));
    return c;
  }, [base]);
  const topics = useMemo(() => uniqueInOrder(base.map((i) => i.tk)), [base]);

  useEffect(() => { setTopic(''); }, [subject, level]);
  const elozo = useRef(subject); useEffect(() => { if (elozo.current !== subject || level === 'alt') { elozo.current = subject; k.setKor({ ...KOR_URES }); } }, [subject, level]);
  useEffect(() => { setLimit(PAGE); }, [subject, level, cat, topic, k.kor, q]);

  const items = useMemo(() => {
    const nq = normalize(q);
    return base.filter(
      (i) =>
        (nq ? true : i.c === cat) &&
        (nq || !k.mas || !k.kor.v || k.szuro(i)) &&
        (k.mas || !topic || i.tk === topic) &&
        (!nq || normalize(`${i.id} ${i.t} ${i.e || ''} ${i.x} ${i.tk || ''} ${i.tm || ''}`).includes(nq)) &&
        (!onlyImg || !!imgs.map?.get(i.id)?.i)
    );
  }, [base, cat, topic, k.mas, k.kor, k.szuro, q, onlyImg, imgs.map]);

  const shown = items.slice(0, limit);
  let lastTk = null;
  let lastTm = null;

  return (
    <div className="container page">
      <h1>{level === 'alt' ? 'Fogalomtár 5–8. évfolyam' : 'Érettségi követelmények magyarázatokkal'}</h1>
      {level === 'alt' ? <p className="lead">
        Az általános iskola 5–8. évfolyamának fogalmai, évszámai, személyei és topográfiai nevei a 2020-as kerettanterv szerint,
        évfolyamonként és témakörönként, egyszerű magyarázattal. A földrajz 5–6. évfolyamon a Természettudomány tantárgy földrajzi része.
        Az évfolyamot a témakörválasztóban szűkítheted.
      </p> : <p className="lead">
        A történelem- és a földrajzérettségi követelményrendszerének fogalmai, évszámai, személyei és topográfiai
        nevei rövid magyarázattal. Történelemből a középszint a kerettanterv témakörönkénti lexikáit, az emelt szint
        a vizsgakövetelmény többletelemeit jelenti.
      </p>}
      {level !== 'alt' && <p className="small">
        <a href="https://www.oktatas.hu/pub_bin/dload/kozoktatas/erettsegi/vizsgakovetelmenyek2024/tortenelem_2024_e.pdf" target="_blank" rel="noreferrer">Történelem részletes vizsgakövetelmény (OH)</a>
        {' · '}
        <a href="https://www.oktatas.hu/pub_bin/dload/kozoktatas/erettsegi/vizsgakovetelmenyek2024/foldrajz_2024_e.pdf" target="_blank" rel="noreferrer">Földrajz részletes vizsgakövetelmény (OH)</a>
      </p>}

      <div className="toolbar">
        <div className="seg">
          {Object.entries(SUBJECTS).map(([k, v]) => (
            <button key={k} className={subject === k ? 'on' : ''} onClick={() => setSubject(k)}>{v}</button>
          ))}
        </div>
        <div className="seg">
          {Object.entries(LEVELS).map(([k, v]) => (
            <button key={k} className={level === k ? 'on' : ''} onClick={() => setLevel(k)}>{v}</button>
          ))}
        </div>
      </div>
      <div className="toolbar">
        <div className="seg wrap">
          {CATEGORIES.map(([k, label]) => (
            <button key={k} className={cat === k && !q ? 'on' : ''} disabled={!counts[k]} onClick={() => { setCat(k); setQ(''); }}>
              {label} <span className="count">{counts[k] || 0}</span>
            </button>
          ))}
        </div>
      </div>
      <KorValaszto k={k} targy={subject} elemek={base} alt={level === 'alt'} felirat="Melyik kör fogalmai?" egyseg="elem" tema={<>
        <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">{level === 'alt' ? 'Minden évfolyam' : 'Minden témakör'}</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </>} />
      <div className="toolbar">
        <input className="input grow" placeholder="Keresés névre, fogalomra, korszakra, témára vagy azonosítóra (pl. t32)" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="small"><input type="checkbox" checked={onlyImg} onChange={(e) => setOnlyImg(e.target.checked)} /> csak képes tétel</label>
      </div>

      {lex.loading && <p className="muted">Betöltés…</p>}
      {lex.error && <div className="notice error">{lex.error.message}</div>}
      {lex.data && <p className="muted small">{items.length} elem</p>}

      <div className="lex-list">
        {shown.map((i) => {
          const headTk = i.tk !== lastTk ? i.tk : null;
          const headTm = i.tm !== lastTm || headTk ? i.tm : null;
          lastTk = i.tk;
          lastTm = i.tm;
          return (
            <div key={i.id}>
              {headTk && <h2 className="group-title">{i.tk}</h2>}
              {headTm && <div className="eyebrow">{i.tm}</div>}
              <div className="lex-item">
                <LexThumb item={i} />
                <div className="lex-term">
                  {i.t}
                  {i.e && <span className="lex-event"> – {i.e}</span>}
                  {q && <span className="badge badge-sm">{i.c}</span>}
                  {i.l === 'emelt' && level === 'kozos' && <span className="badge badge-sm">emelt</span>}
                </div>
                <div className="lex-desc">{i.x}</div>
                <button
                  className="lex-ask"
                  title="A Mentor másképp, példákkal is elmagyarázza"
                  onClick={() => { hero?.earn?.('fogalom', i.id, null, 'a kíváncsiságért 🦉'); window.dispatchEvent(new CustomEvent('kortar-ask', {
                    detail: { question: `Magyarázd el másképp, egy példával: „${i.t}${i.e ? ` – ${i.e}` : ''}”` },
                  })); }}
                >🦉 Magyarázd el</button>
                {ANIMS_BY_LEX.has(i.id) && <Link className="lex-ask" to={`/animaciok?fogalom=${i.id}`} title="Animáció ehhez a fogalomhoz">🎬 Animáció ({ANIMS_BY_LEX.get(i.id).length})</Link>}
              </div>
            </div>
          );
        })}
      </div>
      {items.length > limit && (
        <div className="center">
          <button className="btn" onClick={() => setLimit(limit + PAGE)}>Továbbiak ({items.length - limit})</button>
        </div>
      )}
    </div>
  );
}
