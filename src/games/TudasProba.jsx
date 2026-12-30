import { useState } from 'react';
import { loadLexika, shuffle } from '../data.js';
import { makeQuestion } from './pool.js';
import { QCard } from './ui.jsx';
import { otElem, temaKorbol } from './tema.js';
import { MenetVege, useMenet } from './Menet.jsx';
import { kerdesBej } from './tudas.js';

// Tudáspróba a történetes játékok végén: öt kérdés a lexikonból a játék korszakáról (fogalom, évszám, személy, topográfia), pontokkal
export default function TudasProba({ kor, temak, jatek = 'tudasproba', azonnal = false, individual = true }) {
  const menet = useMenet(jatek);
  const [q, setQ] = useState(null); const [i, setI] = useState(0); const [jo, setJo] = useState(0); const [err, setErr] = useState('');
  const indul = async () => {
    setErr('');
    try {
      const { elemek, kor: pool } = otElem(await loadLexika(), temak || temaKorbol(kor), shuffle);
      const k = elemek.map((x) => makeQuestion(x, pool)).filter(Boolean);
      if (k.length < 3) throw new Error('kevés');
      menet.uj(); setQ(k); setI(0); setJo(0);
    } catch { setErr('A kérdések most nem tölthetők be. Próbáld újra kicsit később.'); }
  };
  const [kezdve, setKezdve] = useState(false);
  if (azonnal && !kezdve) { setKezdve(true); indul(); }
  const kesz = (ok, opt) => { if (individual) menet.valasz(ok, kerdesBej(q[i], opt)); /* csapatjátékban nem írható egyetlen tanuló javára */ if (ok) setJo(jo + 1); setI(i + 1); };
  return (
    <section className="panel mt tudasproba" aria-label="Tudáspróba">
      <h2 className="h3">🎯 Tudáspróba</h2>
      {!q && !azonnal && <><p>Öt kérdés a korszakról a KorTér lexikonjából: fogalom, évszám, személy és helyszín. A végén csak a hibáidat is gyakorolhatod.</p><button type="button" className="btn btn-primary" onClick={indul}>Kezdem a próbát</button></>}
      {err && <div className="notice error small">{err}</div>}
      {q && i < q.length && <><p className="small muted">{i + 1}. kérdés / {q.length} · {jo} helyes</p><QCard key={i} q={q[i]} onDone={kesz} doneLabel={i + 1 < q.length ? 'Következő' : 'Eredmény'} /></>}
      {q && i >= q.length && <div role="status"><p className="lead"><b>{jo} / {q.length} helyes.</b> {jo === q.length ? 'Hibátlan! 🌟' : jo >= 3 ? 'Szép munka! 👏' : 'Gyakorold a hibáidat, és próbáld újra! 📚'}</p><MenetVege key={q[0].item.id + q[0].prompt} menet={menet} onUj={indul} ujCim="↻ Új kérdések" /></div>}
    </section>
  );
}
