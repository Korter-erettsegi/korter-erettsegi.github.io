// Villámküldetés: korszak és témakör választása, aztán nyolc kérdés három perc alatt. A választást az eszköz megjegyzi.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { loadLexikaAll, levelMatch, shuffle, SUBJECTS } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useAllowed, useSubject } from '../subject.jsx';
import { alapSzint } from '../games/ui.jsx';
import { makeQuestion } from '../games/pool.js';
import { MenetVege, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, sorsol } from '../games/tudas.js';
import { useFelulre } from '../games/felulre.js';
import { ajanlatok, ervenyes, felirat, KERDES, korszakok, MIN, PERC, szur, temak, TIPUSOK, URES } from '../games/villam.js';
import { KerdesKor } from './GyorsKor.jsx';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES, korJel, korJelbol } from '../kerdesKor.js';
import './villam.css';

const TAR = 'jatek-villam-v1:';
const olvas = (s) => { try { return JSON.parse(localStorage.getItem(TAR + s) || 'null') || URES; } catch { return URES; } };
const nevtelen = (tk) => String(tk).replace(/^\d+\.\s*/, '');

export default function Villam() {
  const evszamos = useLocation().pathname.endsWith('/idoutazo'); const [targy, setTargy] = useSubject(); const szabad = useAllowed(); const ki = useKi(); const menet = useMenet('villam');
  const lex = useAsync(loadLexikaAll, []);
  const bank = useMemo(() => (lex.data || []).filter((i) => i.s === targy && levelMatch(i, alapSzint())), [lex.data, targy]);
  const [nyers, setNyers] = useState(() => ({ ...olvas(targy), ...(evszamos ? { tipus: 'évszám' } : {}) }));
  const v = useMemo(() => (bank.length ? ervenyes(bank, nyers) : nyers), [bank, nyers]);
  const valt = (m) => { const uj = { ...v, ...m }; setNyers(uj); try { localStorage.setItem(TAR + targy, JSON.stringify(uj)); } catch { /* tárhely nélkül csak most él */ } };
  const targyValt = (s) => { setTargy(s); setNyers(olvas(s)); kv.setKor(korJelbol(olvas(s).kor)); };
  const [sp] = useSearchParams(); const kv = useKor(korJelbol(sp.get('kor') || olvas(targy).kor)); // témakör helyett lecke, érettségi vagy emelt szóbeli témakör is választható
  const korValt = (uj) => { kv.setKor(uj); valt({ kor: korJel(uj), ...(uj.mod !== 'tema' ? { korszak: '', tema: '' } : {}) }); };
  const szukebb = useMemo(() => (kv.mas ? bank.filter(kv.szuro) : bank), [bank, kv.mas, kv.szuro]); const cim = kv.mas ? [kv.cim, v.tipus && felirat({ ...URES, tipus: v.tipus })].filter(Boolean).join(' · ') : felirat(v);
  const lista = useMemo(() => szur(szukebb, kv.mas ? { ...URES, tipus: v.tipus } : v), [szukebb, v, kv.mas]); const eleg = lista.length >= MIN;
  const [kor, setKor] = useState(null); const [vege, setVege] = useState(''); const [most, setMost] = useState(0); const zar = useRef(false); const [hiba, setHiba] = useState(false);
  useFelulre(`${Boolean(kor)}${vege}`);

  const indit = () => {
    const k = sorsol(lista, KERDES + 6, betolt(ki), shuffle).map((i) => makeQuestion(i, bank)).filter(Boolean).slice(0, KERDES);
    if (k.length < Math.min(MIN, lista.length) || !k.length) { setHiba(true); setKor(null); return; }
    menet.uj(); zar.current = false; setHiba(false); setVege(''); setMost(Date.now()); setKor({ id: Date.now(), k, eddig: Date.now() + PERC * 60000, cim });
  };
  const lezar = (ok) => { if (zar.current) return; zar.current = true; setVege(ok); };
  useEffect(() => { if (!kor || vege) return undefined; const id = setInterval(() => { setMost(Date.now()); if (Date.now() >= kor.eddig) lezar('ido'); }, 500); return () => clearInterval(id); }, [kor, vege]);

  if (kor && vege) {
    const jo = menet.log.filter((x) => x.ok).length;
    return (
      <div className="container page narrow">
        <h1>{vege === 'ido' ? 'Letelt a három perc ⏱' : 'Küldetés teljesítve ⚡'}</h1>
        <p className="vk-ered"><b>{jo} / {vege === 'ido' ? menet.log.length : kor.k.length}</b> helyes · {kor.cim}</p>
        <MenetVege key={kor.id} menet={menet} onUj={indit} ujCim="⚡ Új küldetés ugyanebből"><button type="button" className="btn" onClick={() => setKor(null)}>Másik kör választása</button></MenetVege>
      </div>
    );
  }
  if (kor) {
    const mp = Math.max(0, Math.ceil((kor.eddig - most) / 1000));
    return (
      <div className="container page narrow">
        <div className="vk-ora"><span role="timer" aria-label={`Hátralévő idő: ${Math.floor(mp / 60)} perc ${mp % 60} másodperc`} className={mp <= 20 ? 'keves' : ''}>⏱ {Math.floor(mp / 60)}:{String(mp % 60).padStart(2, '0')}</span><span className="vk-kor">{kor.cim}</span></div>
        <KerdesKor key={kor.id} kerdesek={kor.k} menet={menet} onKesz={() => lezar('kesz')} fej="Villámküldetés" />
      </div>
    );
  }
  const aj = !eleg && !kv.mas && bank.length ? ajanlatok(bank, v) : [];
  return (
    <div className="container page narrow vk">
      <h1>⚡ Villámküldetés</h1>
      <p className="lead">{KERDES} kérdés, {PERC} perc. Válaszd ki, miből kérdezzen, vagy hagyd vegyesen.</p>
      <div className="panel">
        {szabad.length > 1 && <><span className="field-label">Tantárgy</span><div className="seg">{szabad.map((s) => <button type="button" key={s} className={targy === s ? 'on' : ''} aria-pressed={targy === s} onClick={() => targyValt(s)}>{SUBJECTS[s]}</button>)}</div></>}
        <KorValaszto k={{ ...kv, setKor: korValt }} targy={targy} elemek={bank} min={MIN} tema={<>
        <fieldset className="vk-korok"><legend className="field-label">Korszak</legend>
          {['', ...korszakok(bank)].map((k) => <button type="button" key={k} className={v.korszak === k ? 'on' : ''} aria-pressed={v.korszak === k} onClick={() => valt({ korszak: k })}><b>{k ? nevtelen(k) : 'Összes korszak'}</b><small>{szur(bank, { ...v, korszak: k }).length} kérdés</small></button>)}
        </fieldset>
        <label className="field-label" htmlFor="vk-tema">Témakör</label>
        <select id="vk-tema" className="input" value={v.tema} onChange={(e) => valt({ tema: e.target.value })}>
          <option value="">Vegyes, minden témakör</option>
          {temak(bank, v.korszak).map(([tk, l]) => <optgroup key={tk} label={nevtelen(tk)}>{l.map((t) => <option key={t} value={t}>{t}</option>)}</optgroup>)}
        </select></>} />
        <span className="field-label">Kérdéstípus</span>
        <div className="seg wrap">{TIPUSOK.map(([k, n]) => <button type="button" key={k} className={v.tipus === k ? 'on' : ''} aria-pressed={v.tipus === k} onClick={() => valt({ tipus: k })}>{n}</button>)}</div>
        <div className="vk-allapot" role="status">
          {lex.loading ? <p className="muted">Betöltés…</p> : lex.error ? <p className="notice error">Most nem tölthetők be a kérdések. Frissítsd az oldalt!</p> : eleg ? <p><b>{cim}</b>: {lista.length} kérdésből sorsolunk {Math.min(KERDES, lista.length)} darabot.</p> : kv.mas ? (kv.kor.v && v.tipus && szukebb.length >= MIN ? <div className="vk-keves"><p><b>Ebből a típusból itt csak {lista.length} kérdés van.</b></p><button type="button" className="btn btn-sm" onClick={() => valt({ tipus: '' })}>Minden kérdéstípus ({szukebb.length})</button></div> : null) : (
            <div className="vk-keves"><p><b>{lista.length ? `Ebben a párosításban csak ${lista.length} kérdés van.` : 'Ebben a párosításban nincs kérdés.'}</b> {v.korszak && v.tema && !szur(bank, { ...URES, korszak: v.korszak, tema: v.tema }).length ? 'A választott témakör másik korszakhoz tartozik.' : `Egy küldetéshez legalább ${MIN} kell.`} Bővítsd így:</p>
              <div className="row gap wrap">{aj.map((a) => <button type="button" className="btn btn-sm" key={a.cim} onClick={() => valt(a.v)}>{a.cim} ({a.n})</button>)}</div></div>)}
          {hiba && <p className="notice">Ezekből az elemekből most nem jött össze elég kérdés. Válassz tágabb kört!</p>}
        </div>
        <button type="button" className="btn btn-primary btn-lg vk-indit" disabled={!eleg} onClick={indit}>⚡ Küldetés indítása</button>
      </div>
    </div>
  );
}
