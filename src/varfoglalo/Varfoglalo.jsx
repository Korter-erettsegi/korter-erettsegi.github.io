// Várfoglaló: egyéni hadjárat gépi birodalmak ellen, vagy több csapat egy gépnél. A szabályok a szabaly.js-ben, az osztálymód az Osztaly.jsx-ben van.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadLexika } from '../data.js';
import { useAsync } from '../useAsync.js';
import { alapSzint, QCard } from '../games/ui.jsx';
import { BOT_LEVELS, botHit } from '../games/bots.js';
import { Indul, MenetVege, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, kerdesBej } from '../games/tudas.js';
import { felulre } from '../games/felulre.js';
import { hosUzen } from '../games/hosJel.js';
import Terkep, { Allapot, Jel, TERKEPEK, useTerkep, VAN_VAR } from './Terkep.jsx';
import { keszlet, pakli } from './kerdes.js';
import { celok, el, eloszt, HAZAK, legjobb, letesz, ostrom, ove, rangsor, regiok, terulet, ujJatek, utanpotlas, vege } from './szabaly.js';
import { grafika } from '../grafika/index.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES, korJel, korJelbol } from '../kerdesKor.js';
import './varfoglalo.css';
import '../games/arculat/atlasz.css';
import kepMagyar from '../games/arculat/atlasz_kep_magyar.webp';
import kepEuropa from '../games/arculat/atlasz_kep_europa.webp';
import kepVilag from '../games/arculat/atlasz_kep_vilag.webp';

const KARTYA = { magyar: kepMagyar, europa: kepEuropa, vilag: kepVilag };

export const KORSZAKOK = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor'];
export const KOR_MIN = 8; // ennyi kérdés kell legalább egy választott körben
const HOSSZ = [[5, 'Gyors', 2, 'kb. 5 perc'], [8, 'Közepes', 3, 'kb. 12 perc'], [12, 'Hosszú', 3, 'kb. 20 perc']];
const olvas = () => { try { return JSON.parse(localStorage.getItem('tf-varfoglalo') || '{}'); } catch { return {}; } };
export const jatekosok = (en, gep, lv) => Array.from({ length: en + gep }, (_, p) => ({ nev: p === 0 && en === 1 ? 'Te' : HAZAK[p][0], jel: HAZAK[p][1], szin: HAZAK[p][2], tip: p < en ? (en === 1 ? 'en' : 'ember') : 'gep', lv }));

export default function Varfoglalo() {
  const [sp, setSp] = useSearchParams(); const gyors = sp.get('gyors') === '1'; const lex = useAsync(loadLexika, []); const ki = useKi();
  const [b, setB] = useState(() => ({ terkep: 'magyar', lv: 2, gep: 2, en: 1, hossz: 5, tk: '', ...olvas(), ...(gyors ? { gep: 2, en: 1, hossz: 5, tk: '' } : {}), ...(TERKEPEK.some(([t]) => t === sp.get('terkep')) ? { terkep: sp.get('terkep') } : {}) }));
  const M = useTerkep(b.terkep); const [g, setG] = useState(null); const mod = (x) => setB((r) => { const u = { ...r, ...x }; try { localStorage.setItem('tf-varfoglalo', JSON.stringify(u)); } catch { /* nincs tárhely */ } return u; });
  const k = useKor(sp.get('kor') || gyors ? undefined : korJelbol(b.kor)); const bank = useMemo(() => keszlet(lex.data || [], b.terkep, alapSzint(), '', () => true), [lex.data]); const el0 = useMemo(() => (k.mas ? bank.filter(k.szuro).length : 99), [bank, k.mas, k.szuro]);
  const indit = () => {
    const h = HOSSZ.find(([k]) => k === b.hossz) || HOSSZ[0]; const el_ = keszlet(lex.data, b.terkep, alapSzint(), b.tk, k.mas ? k.szuro : null);
    setG({ id: Date.now(), M, S: ujJatek(M, jatekosok(b.en, b.gep, b.lv), h[0]), pakli: pakli(el_, lex.data.filter((i) => i.s === 'tortenelem'), betolt(ki)), maxT: h[2] }); felulre();
  };
  useEffect(() => { if (gyors && !g && M && lex.data && !k.tolt) indit(); }, [gyors, M, lex.data, k.tolt]);
  useEffect(() => { if (!gyors) setG(null); }, [gyors]);
  if (g) return <Hadjarat key={g.id} {...g} ujra={indit} beallit={() => { setG(null); if (gyors) setSp({}, { replace: true }); }} />;
  if (gyors && !lex.error) return <Indul />;
  const emb = b.en + b.gep;
  return (
    <div className="container page vf">
      <Fejlec><div><h1>Várfoglaló</h1><p className="lead">Terjeszd ki a birodalmadat a térképen! Minden ostromot egy történelmi kérdés dönt el: nincs dobókocka, a tudásod a sereged.</p></div></Fejlec>
      <div className="atlasz-tarto"><div className="atlasz-ter"><h2 className="vf-h"><b>Várfoglaló</b><span>Válassz térképet!</span></h2>
      <div className="vf-terkepek" role="group" aria-label="Térkép">{TERKEPEK.map(([id, n, d]) => <button key={id} type="button" className={b.terkep === id ? 'on' : ''} aria-pressed={b.terkep === id} onClick={() => mod({ terkep: id })}><img className="atlasz-kep" src={KARTYA[id]} alt="" /><span className="atlasz-felir"><b>{n}</b><i aria-hidden="true" /><small>{d}</small></span></button>)}</div></div></div>
      <div className="row gap wrap mt"><button type="button" className="btn btn-primary btn-lg" disabled={!M || !lex.data || el0 < KOR_MIN} onClick={indit}>⚔️ Indul a hadjárat</button><Link className="btn btn-lg" to="/varfoglalo/osztaly">🏫 Osztálymód, QR-kóddal</Link></div>
      <details className="panel mt" open={!gyors}><summary><b>Beállítások</b> <span className="muted small">{HOSSZ.find(([k]) => k === b.hossz)?.[3]}, {b.gep} gépi birodalom</span></summary>
        <label className="field-label">Hány játékos ül a gépnél?</label><div className="seg wrap">{[1, 2, 3, 4].map((n) => <button key={n} type="button" className={b.en === n ? 'on' : ''} onClick={() => mod({ en: n, gep: n === 1 ? Math.max(1, b.gep) : Math.min(b.gep, 6 - n) })}>{n === 1 ? 'Egyedül' : `${n} csapat`}</button>)}</div>
        <label className="field-label">Gépi birodalmak</label><div className="seg">{[0, 1, 2, 3, 4].filter((n) => n + b.en >= 2 && n + b.en <= 6).map((n) => <button key={n} type="button" className={b.gep === n ? 'on' : ''} onClick={() => mod({ gep: n })}>{n}</button>)}</div>
        <label className="field-label">A gép tudása</label><div className="seg wrap">{BOT_LEVELS.map(([k, l, d]) => <button key={k} type="button" className={b.lv === k ? 'on' : ''} title={d} onClick={() => mod({ lv: k })}>{l}</button>)}</div>
        <label className="field-label">A hadjárat hossza</label><div className="seg wrap">{HOSSZ.map(([k, l, , p]) => <button key={k} type="button" className={b.hossz === k ? 'on' : ''} onClick={() => mod({ hossz: k })}>{l}: {k} kör, {p}</button>)}</div>
        <KorValaszto k={{ ...k, setKor: (x) => { k.setKor(x); mod({ kor: korJel(x), ...(x.mod !== 'tema' ? { tk: '' } : {}) }); } }} targy="tortenelem" elemek={bank} min={KOR_MIN} tema={<><label className="kv-cimke" htmlFor="vf-tk">Korszak</label><select id="vf-tk" className="input" value={b.tk} onChange={(e) => mod({ tk: e.target.value })}><option value="">A térképhez illő témák</option>{KORSZAKOK.map((t) => <option key={t} value={t}>{t}</option>)}</select></>} />
        {k.mas && el0 >= KOR_MIN && el0 < b.hossz * 3 && <p className="small muted">Ebben a körben kevés a kérdés ehhez a hosszhoz. Ha elfogynak, a hadjárat hamarabb véget ér, és a pontok döntenek.</p>}
      </details>
      <Szabalyok /><p className="small muted">{emb} birodalom indul. Az országhatárok a Natural Earth közkincs adatából egyszerűsítve készültek, a megyék forrása az OpenStreetMap.</p>
    </div>
  );
}
export const Szabalyok = () => (
  <details className="panel mt"><summary><b>Hogyan működik?</b></summary><ol className="vf-szab">
    <li><b>Erősíts!</b> Minden kör elején új katonákat kapsz: kettőt, minden négy területed után még egyet, és egy teljes régióért jutalmat.</li>
    <li><b>Ostromolj!</b> Válassz szomszédos területet. Jó válasznál a várad seregével győzöl: ha legalább annyian vagytok, mint a védők, tiéd a terület, különben a védők fogynak. Rossz válasznál a támadó sereged fele elvész.</li>
    <li><b>Védekezz!</b> Ha megtámadnak, a jó válaszod visszaveri az ostromot.</li>
    <li><b>Győzz!</b> A végén a legtöbb pont nyer: terület 10, teljes régió 20–40, elfoglalt főváros 20 pont. A térkép 60%-a azonnali győzelem. Az utolsó váradat nem vehetik el.</li></ol></details>);
// fejléc: ha a csomagban van táj és hős, azok előtt áll a cím
const TAJ = grafika('varfoglalo/fejlec'); const HOSKEP = grafika('varfoglalo/hos');
export const Fejlec = ({ children }) => <div className={`vf-cim${TAJ ? ' kepes' : ''}`} style={TAJ ? { backgroundImage: `linear-gradient(90deg, rgba(30,17,8,.86), rgba(30,17,8,.62) 55%, rgba(30,17,8,.12)), url(${TAJ})` } : undefined}><Cimer />{children}{TAJ && HOSKEP && <img className="vf-hoskep" src={HOSKEP} alt="" />}</div>;
const KORONA = grafika('varfoglalo/jel-korona');
const CIMERKEP = grafika('varfoglalo/cimer-varfoglalo');
export const Cimer = () => CIMERKEP ? <img className="vf-cimer" src={CIMERKEP} alt="" /> : <svg className="vf-cimer" viewBox="0 0 64 72" aria-hidden="true"><path d="M4 4h56v34q0 22-28 32Q4 60 4 38Z" fill="#6d2a22" stroke="#d9b25f" strokeWidth="4" /><path d="M16 50V26h6v5h5v-5h10v5h5v-5h6v24Z" fill="#f3e4bd" /><path d="M28 50V42q4-6 8 0v8Z" fill="#6d2a22" /><path d="M32 24V12l10 4-10 4" fill="#d9b25f" stroke="#d9b25f" strokeWidth="1.5" /></svg>;

export const Allas = ({ M, S, soron = null }) => <ul className="vf-allas">{rangsor(M, S).map((x, i, l) => <li key={x.p} className={`${x.p === soron ? 'on' : ''}${x.db ? '' : ' ki'}`} style={{ '--c': x.szin }}><span aria-hidden="true"><Jel j={x.jel} /></span><b>{x.nev}{KORONA && i === 0 && x.pont > (l[1]?.pont ?? 0) && <img className="vf-korona" src={KORONA} alt=" (vezet)" />}</b><em>{x.db} terület</em><strong>{x.pont}</strong></li>)}</ul>;
export function hir(M, S, h) {
  const n = terulet(M, h.cel)?.name; const k = S.jat[h.p].nev === 'Te' ? null : S.jat[h.p].nev;
  if (h.mi === 'foglalt') return k ? `${k}: elfoglalva ${n}!` : `Tiéd: ${n}! ${h.fovar ? 'Főváros, +20 pont. ' : ''}Helyőrség: ${h.marad}.`;
  if (h.mi === 'gyengult') return `${k ? `${k}: ` : ''}${n} védői megfogytak, maradt ${h.marad}.`;
  if (h.mi === 'utolso') return `${k ? `${k}: ` : ''}${n} az utolsó vár, tartja magát.`;
  if (h.mi === 'elmaradt') return `${k || 'Te'}: elmaradt az ostrom.`;
  return k ? `${k}: ${n} ellenállt.` : `${n} ellenállt, ${h.veszt} katonát vesztettél.`;
}

function Hadjarat({ M, S: S0, pakli: P, maxT, ujra, beallit }) {
  const [S, setS] = useState(S0); const [soron, setSoron] = useState(0); const [f, setF] = useState('erosit'); const [e, setE] = useState(() => utanpotlas(M, S0, 0)); const [tam, setTam] = useState(maxT);
  const [q, setQ] = useState(null); const [uz, setUz] = useState(null); const [nyil, setNyil] = useState(null); const [villan, setVillan] = useState(null); const [fok, setFok] = useState(() => ove(S0, 0)[0]); const [naplo, setNaplo] = useState([]);
  const menet = useMenet('varfoglalo'); const J = S.jat[soron]; const ember = J.tip !== 'gep'; const egy = S.jat.filter((j) => j.tip !== 'gep').length === 1; const R = useRef({ S: S0 });
  const l = useMemo(() => (f === 'tamad' ? celok(M, S, soron) : []), [f, S, soron]); const val = useMemo(() => new Set(f === 'erosit' && ember ? ove(S, soron) : l.map((x) => x.id)), [f, l, S, soron]);
  const fel = (s) => { R.current.S = s; setS(s); };
  const kovKerdes = () => P.kov();
  const veg = (v) => { setNyil(null); setQ(null); setF('vege'); R.current.v = v; felulre(); };
  // a következő birodalom jön, a kör végén nő a körszám
  const tovabb = (s = R.current.S, p = soron) => {
    let q2 = p; let u = s; do { q2 += 1; if (q2 >= u.jat.length) { q2 = 0; u = { ...u, kor: u.kor + 1 }; R.current.vedett = false; } } while (!el(u, q2) && q2 !== p);
    fel(u); setNyil(null); setVillan(null); const v = vege(M, u); if (v) { veg(v); return; }
    setSoron(q2); setTam(maxT); setE(utanpotlas(M, u, q2)); setF(u.jat[q2].tip === 'gep' ? 'gep' : 'erosit'); if (u.jat[q2].tip !== 'gep') { setUz(null); setFok([...ove(u, q2)].sort((a, b) => u.t[b][1] - u.t[a][1])[0]); felulre(); }
  };
  const esemeny = (tort, s) => { if (!tort) return; const t = hir(M, s, tort); setUz({ t, jo: tort.mi === 'foglalt' || tort.mi === 'gyengult', p: tort.p }); setNaplo((n) => [t, ...n].slice(0, 12)); setVillan(tort.mi === 'foglalt' ? tort.cel : null); setFok(tort.cel); };
  // a gépi birodalom köre: erősít, aztán addig támad, amíg jól válaszol
  useEffect(() => {
    if (f !== 'gep') return undefined; let on = true; const vari = (ms) => new Promise((r) => { setTimeout(r, ms); }); const p = soron; const lv = S.jat[p].lv;
    (async () => {
      let k = R.current.folyt ?? 0; R.current.folyt = null; if (!k) { fel(eloszt(M, R.current.S, p, utanpotlas(M, R.current.S, p))); await vari(350); }
      for (; k < maxT && on; k++) {
        const c = legjobb(M, R.current.S, p); if (!c || (k && !c.foglal)) break; setNyil({ ...c, szin: S.jat[p].szin }); setFok(c.id); const gazda = R.current.S.t[c.id][0];
        if (gazda >= 0 && R.current.S.jat[gazda].tip !== 'gep' && !R.current.vedett) { // körönként egy ostromnál a játékos maga védi a várát
          const u = kovKerdes(); if (u) { R.current.vedett = true; await vari(500); if (!on) return; R.current.tam = { p, c, k, gazda }; setQ({ u, mod: 'vedelem', cel: c.id, gazda }); setF('kerdes'); felulre(); return; }
        }
        await vari(520); if (!on) return; const jo = botHit(lv); const o = ostrom(M, R.current.S, p, c.id, jo); fel(o.S); esemeny(o.tort, o.S); setNyil(null); await vari(620); if (vege(M, o.S) || !jo) break;
      }
      if (on) tovabb(R.current.S, p);
    })(); return () => { on = false; };
  }, [f, soron]);
  const tamad = (id) => { const c = l.find((x) => x.id === id); const u = kovKerdes(); if (!c) return; if (!u) { veg('kerdes'); return; } setNyil({ ...c, honnan: c.honnan, cel: id, szin: J.szin }); setQ({ u, mod: 'ostrom', cel: id, c }); setF('kerdes'); felulre(); };
  const valasz = (jo, adott) => {
    const { u, mod, cel } = q; if (egy) menet.valasz(jo, kerdesBej(u, adott), 'jatek'); setQ(null);
    if (mod === 'vedelem') { const { p, c, k } = R.current.tam; const o = ostrom(M, R.current.S, p, c.id, !jo && botHit(S.jat[p].lv, -0.1)); fel(o.S); esemeny(o.tort, o.S); if (jo) { const t = `Megvédted: ${terulet(M, cel).name}! 🛡️`; setUz({ t, jo: true }); hosUzen(t); } setNyil(null); if (vege(M, o.S)) { veg(vege(M, o.S)); return; } R.current.folyt = o.tort?.mi === 'foglalt' ? k + 1 : maxT; setF('gep'); return; }
    const o = ostrom(M, R.current.S, soron, cel, jo); fel(o.S); esemeny(o.tort, o.S); setNyil(null); const v = vege(M, o.S); if (v) { veg(v); return; }
    if (egy && o.tort?.mi === 'foglalt') { const r = regiok(M, o.S, 0).filter((z) => !regiok(M, S, 0).includes(z))[0]; if (r) hosUzen(`Tiéd egy teljes régió: ${M.zones[r].name}! 👑`); }
    const marad = jo ? tam - 1 : 0; setTam(marad); setF(marad > 0 && celok(M, o.S, soron).length ? 'tamad' : 'zar');
  };
  const oszt = (n) => { if (n) { fel(letesz(R.current.S, n)); if (e - 1 <= 0) { setE(0); setF('tamad'); } else setE(e - 1); } else { fel(eloszt(M, R.current.S, soron, e)); setE(0); setF('tamad'); } };
  useEffect(() => { if (f === 'tamad' && !l.length) setF('zar'); }, [f, l.length]);
  const cimSor = <div className="vf-fej"><span className="vf-kor">{f === 'vege' ? 'Vége' : `${Math.min(S.kor, S.korok)}. kör / ${S.korok}`}</span><span className="vf-soron" style={{ '--c': J.szin }}><Jel j={J.jel} /> {J.nev === 'Te' ? 'Te jössz' : `${J.nev} ${ember ? 'jönnek' : 'lépnek'}`}</span></div>;

  if (f === 'vege') {
    const L = rangsor(M, S); const gy = L[0]; const en = L.find((x) => x.p === 0); const h = L.findIndex((x) => x.p === 0) + 1;
    return (
      <div className="container page vf vf-vege"><Allapot nagy mi={!egy || h === 1 ? 'gyozelem' : 'vereseg'} /><h1>{egy ? (h === 1 ? 'Győztél, tiéd a térkép! 👑' : `${h}. hely, ${en.db} terület`) : `${gy.jel} Győztek: ${gy.nev}!`}</h1>
        <p>{R.current.v === 'elsopro' ? `${gy.nev === 'Te' ? 'Meghódítottad' : `${gy.nev}: meghódították`} a térkép 60%-át, ezzel véget ért a hadjárat.` : R.current.v === 'kerdes' ? 'Elfogytak a kérdések, a pontok döntenek.' : 'Letelt az utolsó kör, a pontok döntenek.'}</p>
        <Allas M={M} S={S} />
        {egy ? <MenetVege menet={menet} onUj={ujra} ujCim="⚔️ Új hadjárat"><button type="button" className="btn" onClick={beallit}>Térkép és beállítások</button></MenetVege> : <div className="row gap wrap mt"><button type="button" className="btn btn-primary" onClick={ujra}>⚔️ Új hadjárat</button><button type="button" className="btn" onClick={beallit}>Térkép és beállítások</button></div>}
        <h2 className="mt">A végső térkép</h2><Terkep M={M} S={S} />
      </div>);
  }
  const c = q?.c; const nv = q && terulet(M, q.cel).name;
  return (
    <div className={`container page vf vf-jatek${f === 'kerdes' ? ' vf-kerdez' : ''}`}>
      {cimSor}
      <div className="vf-tabla">
        <Terkep M={M} S={S} nagyithato valaszthato={ember && f !== 'kerdes' ? val : null} onVal={f === 'erosit' ? oszt : tamad} nyil={nyil} villan={villan} fokusz={fok} nev={J.nev} />
        <div className="vf-also">
          {f !== 'kerdes' && <div className={`vf-uz${uz ? (uz.jo ? ' jo' : ' rossz') : ''}`} role="status">{uz ? uz.t : f === 'gep' ? `${J.nev} lépnek…` : `A ${VAN_VAR ? 'vár' : 'bástya'} a főváros, a szám a helyőrség. ${J.nev === 'Te' ? 'A te színed' : `${J.nev} színe`}: ${J.jel}`}</div>}
          {f === 'erosit' && <div className="vf-tennivalo"><p><b>Erősíts! {e} új katona.</b> Koppints egy saját területre, vagy bízd a hadvezéredre.</p><button type="button" className="btn btn-primary btn-lg" onClick={() => oszt()}>⚑ Automatikus elosztás</button></div>}
          {f === 'tamad' && <div className="vf-tennivalo"><p><b>Válassz célpontot!</b> Még {tam} ostrom ebben a körben, hibáig.</p>
            <div className="vf-celok">{l.slice(0, 6).map((x) => <button key={x.id} type="button" onClick={() => tamad(x.id)} onMouseEnter={() => setNyil({ honnan: x.honnan, cel: x.id, szin: J.szin })} onMouseLeave={() => setNyil(null)}><b>{terulet(M, x.id).name}</b><span>⚔ {x.A} : {x.D} 🛡</span><small>{x.foglal ? 'jó válasszal a tiéd' : 'jó válasszal gyengül'}</small></button>)}</div>
            <button type="button" className="btn btn-sm" onClick={() => tovabb()}>Kör befejezése</button></div>}
          {f === 'zar' && <div className="vf-tennivalo"><button type="button" className="btn btn-primary btn-lg" onClick={() => tovabb()} autoFocus>Kör vége, jöhetnek a többiek ▶</button></div>}
          {f === 'kerdes' && q && <div className="vf-kerdes"><p className="vf-harc" style={{ '--c': q.mod === 'vedelem' ? S.jat[R.current.tam.p].szin : J.szin }}>{q.mod === 'vedelem' ? <><Allapot mi="vedelem" pot="🛡️ " /><b>Védd meg: {nv}!</b> <Jel j={S.jat[R.current.tam.p].jel} /> {S.jat[R.current.tam.p].nev} támadnak.{!egy && ` Válaszolnak: ${S.jat[q.gazda].nev}`}</> : <><Allapot mi="ostrom" pot="⚔️ " /><b>{nv} ostroma</b> {c.A} : {c.D}. {c.foglal ? 'Jó válasszal a tiéd.' : 'Jó válasszal gyengül.'}</>}</p><QCard q={q.u} onDone={valasz} doneLabel={q.mod === 'vedelem' ? 'Vissza a falakra' : 'Lássuk a csatát'} /></div>}
          {f !== 'kerdes' && <><Allas M={M} S={S} soron={soron} />{naplo.length > 1 && <details className="vf-naplo"><summary>Krónika</summary><ul>{naplo.map((x, i) => <li key={naplo.length - i}>{x}</li>)}</ul></details>}</>}
        </div>
      </div>
    </div>
  );
}
