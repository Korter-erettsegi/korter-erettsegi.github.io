// „Miből kérdezzen?” választó: négy mód, közös minden kérdésválasztó felületen. A témakör szerinti rész (tema) az adott oldal saját, megszokott vezérlője.
import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsync } from './useAsync.js';
import { korBovites, korCim, korJelbol, korLista, korMas, korSzuro, MODOK } from './kerdesKor.js';
import './korvalaszto.css';

let toltes = null;
export const loadBesorolas = () => { toltes ||= fetch(new URL('data/besorolas.json', document.baseURI)).then((r) => { if (!r.ok) throw new Error('A besorolás most nem tölthető be.'); return r.json(); }).catch((e) => { toltes = null; throw e; }); return toltes; };

// a választott kör és a szűrője. A ?kor=lecke|… link előre beállítja.
export function useKor(kezdo) {
  const [sp] = useSearchParams(); const [kor, setKor] = useState(() => kezdo || korJelbol(sp.get('kor')));
  const bes = useAsync(loadBesorolas, []); const mas = korMas(kor);
  const szuro = useMemo(() => korSzuro(bes.data, kor), [bes.data, kor]);
  return { kor, setKor, bes: bes.data, hiba: bes.error, mas, szuro, cim: korCim(bes.data, kor), tolt: mas && bes.loading };
}

export default function KorValaszto({ k, targy, elemek, min = 1, tema = null, felirat = 'Miből kérdezzen?', egyseg = 'kérdés', alt = false, tabla = 'elemek', bovebb = null, sajat = null, szamNelkul = false }) {
  const id = useId(); const { kor, setKor, bes, hiba, mas } = k; const foldrajz = targy === 'foldrajz';
  const lista = useMemo(() => (mas ? korLista(bes, kor.mod, targy, elemek, tabla) : []), [bes, kor.mod, targy, elemek, tabla]);
  const n = useMemo(() => (mas && kor.v ? elemek.filter(korSzuro(bes, kor, tabla)).length : 0), [bes, kor, elemek, tabla]);
  const nev = MODOK.find(([m]) => m === kor.mod)?.[1] || ''; const db = sajat ?? n;
  return (
    <div className="kv">
      <span className="field-label" id={`${id}c`}>{felirat}</span>
      <div className="kv-modok" role="group" aria-labelledby={`${id}c`}>
        {MODOK.map(([m, l]) => { const ki = (alt && m !== 'tema') || (m === 'emelt' && foldrajz); return <button key={m} type="button" className={kor.mod === m ? 'on' : ''} aria-pressed={kor.mod === m} disabled={ki} onClick={() => m !== kor.mod && setKor({ mod: m, v: '' })}>{l}</button>; })}
      </div>
      {foldrajz && <p className="small muted kv-meg">Az emelt szóbeli témakörök csak a történelemhez készültek el.</p>}
      {alt && <p className="small muted kv-meg">Az 5–8. évfolyam anyaga témakör szerint választható.</p>}
      {!mas ? tema : hiba ? <p className="notice error">A választólista most nem tölthető be. Frissítsd az oldalt, vagy válassz témakört!</p> : (
        <>
          <label className="kv-cimke" htmlFor={`${id}s`}>{nev}</label>
          <select id={`${id}s`} className="input" value={kor.v} disabled={!bes} onChange={(e) => setKor({ mod: kor.mod, v: e.target.value })}>
            <option value="">{bes ? 'Válassz a listából…' : 'Betöltés…'}</option>
            {lista.map((g) => <optgroup key={g.cim} label={g.cim}>{g.l.map((x) => <option key={x.v} value={x.v}>{x.cim}{szamNelkul ? '' : ` (${x.n})`}</option>)}</optgroup>)}
          </select>
          <div className="kv-allapot" role="status">
            {!bes || (!elemek.length && sajat == null) ? <p className="muted">Betöltés…</p> : !kor.v ? <p className="muted">Válassz egyet, és csak abból kérdezünk.</p> : db >= min ? <p><b>{db} {egyseg}</b> ebben a körben.</p> : (
              <div className="kv-keves"><p><b>{db ? `Ebben a körben csak ${db} ${egyseg} van.` : `Ebben a körben nincs ${egyseg}.`}</b>{min > 1 ? ` Legalább ${min} kell.` : ''} Válassz bővebbet:</p>
                <div className="row gap wrap">{bovebb}{korBovites(bes, kor, elemek, min, tabla).map((b) => <button key={b.cim} type="button" className="btn btn-sm" onClick={() => setKor(b.kor)}>{b.cim}{szamNelkul ? '' : ` (${b.n})`}</button>)}</div></div>)}
          </div>
        </>
      )}
    </div>
  );
}
