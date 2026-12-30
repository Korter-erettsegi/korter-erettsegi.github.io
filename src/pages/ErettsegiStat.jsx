// Tanári fül: milyen feladatok és esszék voltak a történelem érettségin 2017 óta, tavasszal, ősszel és együtt,
// és mi várható a korábbi gyakoriság alapján. Csak tanárnak jelenik meg.
import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { TOPICS } from '../graphics.js';
import { FORRAS_URL, VIZSGAFELADATOK as V } from '../data/erettsegiStat.js';
import { elorejelzes, eloszlas, lapKulcs, szur, visszameres } from '../erettsegiMotor.js';
import './erettsegi-stat.css';

const TORI = TOPICS.filter((t) => t.subject === 'tortenelem');
const PENZ = { num: 'P', title: 'Pénzügyi, gazdasági és munkaügyi ismeretek' };
const ALTEMA = Object.fromEntries([...TORI.flatMap((t) => t.subs), PENZ].map((s) => [s.num, s.title]));
const ALTEMAK = Object.keys(ALTEMA);
const temaOf = (al) => (al === 'P' ? 'P' : al.split('.')[0]);
const TEMAK = [...TORI.map((t) => [String(t.num), t.title]), ['P', PENZ.title]];
const alNev = (al) => (al === 'P' ? PENZ.title : `${al} ${ALTEMA[al]}`);
const pct = (x, t = 0) => `${(x * 100).toLocaleString('hu-HU', { minimumFractionDigits: t, maximumFractionDigits: t })}%`;
const IDO = { tavasz: 'tavasz', osz: 'ősz' };
const RESZ = { feladat: 'rövid feladat', rovid: 'rövid esszé', hosszu: 'hosszú esszé', komplex: 'komplex esszé' };
const utolso = V.reduce((a, x) => (lapKulcs(x) > lapKulcs(a) ? x : a));
const KOV = utolso.idoszak === 'osz' ? { ev: utolso.ev + 1, idoszak: 'tavasz' } : { ev: utolso.ev, idoszak: 'osz' };
const CELOK = [KOV, KOV.idoszak === 'tavasz' ? { ev: KOV.ev, idoszak: 'osz' } : { ev: KOV.ev + 1, idoszak: 'tavasz' }];

const Valaszto = ({ cimke, v, set, l }) => (
  <div className="es-valaszto"><span id={`es-${cimke}`}>{cimke}</span><div className="seg" role="group" aria-labelledby={`es-${cimke}`}>{l.map(([k, n]) => <button key={k} type="button" className={v === k ? 'on' : ''} aria-pressed={v === k} onClick={() => set(k)}>{n}</button>)}</div></div>
);

// vízszintes oszlopok; sorok: [{ nev, ertekek: [{ v, felirat, cim }] }], a sorozatok sorrendje rögzített
function Savok({ sorok, max, leiras }) {
  const m = max || Math.max(...sorok.flatMap((s) => s.ertekek.map((e) => e.v)), 0.0001);
  return (
    <ul className="es-savok" aria-label={leiras}>
      {sorok.map((s) => (
        <li key={s.nev}><span className="es-nev">{s.nev}</span>
          <span className="es-palyak">{s.ertekek.map((e) => (
            <span key={e.sor} className="es-palya" title={e.cim} tabIndex={0} aria-label={`${s.nev}: ${e.cim}`}>
              <i className={`es-sav s-${e.sor}`} style={{ width: `${(e.v / m) * 78}%` }} /><b>{e.felirat}</b>
            </span>
          ))}</span>
        </li>
      ))}
    </ul>
  );
}
const Jelmagyarazat = () => <p className="es-jel"><span><i className="es-sav s-tavasz" />tavasz</span><span><i className="es-sav s-osz" />ősz</span></p>;

export default function ErettsegiStat() {
  const { isTeacher, ready } = useAuth();
  if (!ready) return null;
  if (!isTeacher) return <Navigate to="/" replace />;
  return <Statisztika />;
}

function Statisztika() {
  const [ful, setFul] = useState('stat');
  const [szint, setSzint] = useState('kozep');
  const [idoszak, setIdoszak] = useState('egyben');
  const [resz, setResz] = useState('feladat');
  const [celI, setCelI] = useState(0);
  const [mind, setMind] = useState(false);
  const cel = CELOK[celI];
  const l = useMemo(() => szur(V, { szint, idoszak, resz }), [szint, idoszak, resz]);
  const sorozatok = idoszak === 'egyben' ? ['tavasz', 'osz'] : [idoszak];
  const reszenkent = useMemo(() => Object.fromEntries(sorozatok.map((i) => [i, szur(V, { szint, idoszak: i, resz })])), [szint, idoszak, resz]);
  const sav = (kulcs, k) => sorozatok.map((i) => {
    const d = reszenkent[i]; const db = d.filter((x) => kulcs(x) === k).length;
    return { sor: i, v: db / d.length, felirat: pct(db / d.length), cim: `${IDO[i]}: ${db} a ${d.length} feladatból (${pct(db / d.length, 1)})` };
  });
  const alt = useMemo(() => [...eloszlas(l, (x) => x.al)].sort((a, b) => b[1].db - a[1].db || ALTEMAK.indexOf(a[0]) - ALTEMAK.indexOf(b[0])), [l]);
  const lapok = useMemo(() => [...new Map(l.map((x) => [lapKulcs(x), x])).entries()].sort((a, b) => a[0] - b[0]).map(([k, x]) => ({ k, ev: x.ev, idoszak: x.idoszak })), [l]);
  const jos = useMemo(() => elorejelzes(V, ALTEMAK, { szint, resz, cel }), [szint, resz, celI]);
  const josT = useMemo(() => TEMAK.map(([k, n]) => ({ k, n, v: jos.filter((x) => temaOf(x.al) === k).reduce((s, x) => s + x.arany, 0) })), [jos]);
  const mer = useMemo(() => visszameres(V, ALTEMAK, { szint, resz }), [szint, resz]);
  const lapSzam = new Set(l.map(lapKulcs)).size;
  const reszNev = { feladat: 'a rövid feladatok', essze: 'az esszék', mind: 'minden feladat' }[resz];
  return (
    <div className="container page es">
      <h1>Érettségi statisztika, történelem</h1>
      <p className="muted">2017 és 2026 között 20 vizsgaidőszak, szintenként 20 feladatlap, összesen {V.length} rövid feladat és esszé.</p>
      <div className="seg es-fulek" role="tablist" aria-label="Statisztika fülei">
        {[['stat', 'Mi volt eddig'], ['jos', 'Előrejelzés'], ['lista', 'Feladatok és esszék listája']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={ful === k} className={ful === k ? 'on' : ''} onClick={() => setFul(k)}>{n}</button>)}
      </div>
      <div className="es-szurok">
        <Valaszto cimke="Szint" v={szint} set={setSzint} l={[['kozep', 'Közép'], ['emelt', 'Emelt']]} />
        {ful === 'jos' ? <Valaszto cimke="Vizsgaidőszak" v={celI} set={setCelI} l={CELOK.map((c, i) => [i, `${c.ev} ${IDO[c.idoszak]}`])} />
          : <Valaszto cimke="Vizsgaidőszak" v={idoszak} set={setIdoszak} l={[['egyben', 'Egyben'], ['tavasz', 'Tavasz'], ['osz', 'Ősz']]} />}
        <Valaszto cimke="Vizsgarész" v={resz} set={setResz} l={[['feladat', 'Rövid feladatok'], ['essze', 'Esszék'], ['mind', 'Összes']]} />
      </div>

      {ful === 'stat' && <>
        <section className="panel"><h2>Témakörök aránya</h2><p className="muted small">{lapSzam} feladatlap, {l.length} feladat. Az oszlop azt mutatja, hogy {reszNev} mekkora része tartozott a témakörhöz.</p>
          {sorozatok.length > 1 && <Jelmagyarazat />}
          <Savok leiras="Témakörök aránya" sorok={TEMAK.map(([k, n]) => ({ nev: n, ertekek: sav((x) => temaOf(x.al), k) }))} /></section>
        <section className="panel"><h2>Leggyakoribb altémák</h2>
          {sorozatok.length > 1 && <Jelmagyarazat />}
          <Savok leiras="Leggyakoribb altémák" sorok={alt.slice(0, mind ? 99 : 12).map(([k]) => ({ nev: alNev(k), ertekek: sav((x) => x.al, k) }))} />
          <button type="button" className="btn btn-sm" onClick={() => setMind(!mind)}>{mind ? 'Csak a 12 leggyakoribb' : `Mind a ${alt.length} előforduló altéma`}</button>
          {ALTEMAK.some((k) => !alt.some(([a]) => a === k)) && <p className="small">Ebben a szűrésben nem szerepelt: {ALTEMAK.filter((k) => !alt.some(([a]) => a === k)).map(alNev).join('; ')}.</p>}
        </section>
        <section className="panel"><h2>Melyik altéma mikor szerepelt</h2><p className="muted small">Minden oszlop egy vizsga (T: tavasz, Ő: ősz). A szám a feladatok száma, rámutatva a téma is látszik.</p>
          <div className="es-racs" tabIndex={0} role="region" aria-label="Altémák vizsgaidőszakonként"><table>
            <thead><tr><th scope="col">Altéma</th>{lapok.map((p) => <th key={p.k} scope="col"><abbr title={`${p.ev} ${IDO[p.idoszak]}`}>{String(p.ev).slice(2)}{p.idoszak === 'osz' ? 'Ő' : 'T'}</abbr></th>)}<th scope="col">Össz.</th></tr></thead>
            <tbody>{ALTEMAK.filter((k) => alt.some(([a]) => a === k)).map((k) => (
              <tr key={k}><th scope="row">{alNev(k)}</th>{lapok.map((p) => { const f = l.filter((x) => x.al === k && lapKulcs(x) === p.k); return <td key={p.k} className={f.length ? `c${Math.min(3, f.length)}` : ''} title={f.map((x) => x.tema).join('; ') || undefined}>{f.length || ''}</td>; })}<td className="es-ossz">{l.filter((x) => x.al === k).length}</td></tr>
            ))}</tbody></table></div>
        </section>
      </>}

      {ful === 'jos' && <>
        <section className="panel"><h2>Várható arányok, {cel.ev} {IDO[cel.idoszak]}, {szint === 'kozep' ? 'középszint' : 'emelt szint'}</h2>
          <p>Ez becslés a korábbi feladatsorok gyakoriságából, nem a következő feladatsor ismerete. Bármelyik követelmény szerepelhet a vizsgán, ezért kihagyni egyiket sem érdemes.</p>
          <p className="small muted">A motor a frissebb vizsgákat erősebben veszi figyelembe, és a {IDO[cel.idoszak]}i sorokat a másik időszaknál nagyobb súllyal számolja.</p>
          <h3>Témakörök várható aránya</h3>
          <Savok leiras="Témakörök várható aránya" sorok={josT.map((x) => ({ nev: x.n, ertekek: [{ sor: 'tavasz', v: x.v, felirat: pct(x.v), cim: `várható arány ${pct(x.v, 1)}` }] }))} /></section>
        <section className="panel"><h2>A legvalószínűbb altémák</h2>
          <div className="es-tabla"><table><thead><tr><th scope="col">Altéma</th><th scope="col">Esély, hogy szerepel</th><th scope="col">Várható arány</th><th scope="col">Legutóbb</th></tr></thead>
            <tbody>{jos.slice(0, mind ? 99 : 15).map((x) => { const u = szur(V, { szint, resz }).filter((y) => y.al === x.al && lapKulcs(y) < lapKulcs(cel)).sort((a, b) => lapKulcs(b) - lapKulcs(a))[0]; return (
              <tr key={x.al}><th scope="row">{alNev(x.al)}</th><td><span className="es-palya"><i className="es-sav s-tavasz" style={{ width: `${x.esely * 70}%` }} /><b>{pct(x.esely)}</b></span></td><td>{pct(x.arany, 1)}</td><td>{u ? `${u.ev} ${IDO[u.idoszak]}: ${u.tema}` : 'nem volt'}</td></tr>); })}</tbody></table></div>
          <button type="button" className="btn btn-sm" onClick={() => setMind(!mind)}>{mind ? 'Csak a 15 legvalószínűbb' : 'Mind a 44 csoport'}</button>
        </section>
        <section className="panel"><h2>Mennyire megbízható?</h2>
          <p>Visszamérve a 2021 óta tartott {mer.lapok} vizsgán, mindig csak az addigi sorokból számolva: a motor tíz legesélyesebb altémájára a feladatok {pct(mer.talalat)}-a esett. Véletlen választásnál ez {pct(mer.veletlen)} volna. A különbség {mer.talalat - mer.veletlen > 0.12 ? 'érezhető, de' : 'kicsi, és'} a feladatok nagyobb része így is a tíz altémán kívülről jött.</p></section>
      </>}

      {ful === 'lista' && <section className="panel"><h2>{resz === 'feladat' ? 'Rövid feladatok' : resz === 'essze' ? 'Esszék' : 'Feladatok és esszék'} vizsgaidőszakonként</h2>
        {[...lapok].reverse().map((p) => (
          <details key={p.k} open={resz === 'essze'}><summary>{p.ev} {IDO[p.idoszak]}</summary><ol className="es-lista">
            {l.filter((x) => lapKulcs(x) === p.k).map((x) => <li key={x.sor} value={x.sor}>{x.tema} <span className="muted small">{x.resz !== 'feladat' ? `${RESZ[x.resz]}, ` : ''}{alNev(x.al)}</span></li>)}
          </ol></details>
        ))}</section>}

      <p className="small muted">Forrás: az Oktatási Hivatal magyar nyelvű feladatlapjai, a <a href={FORRAS_URL} target="_blank" rel="noreferrer">Történelemtanárok gyűjteményéből</a>. Az altémába sorolást a KorTér végezte, több altémát érintő feladatnál a fő téma számít. 2024-től új követelményrendszer van érvényben, a régebbi feladatokat is ebbe soroltuk. Földrajzból ilyen statisztika egyelőre nincs.</p>
    </div>
  );
}
