// Kétlépcsős tanári belépés: jelszó után hatjegyű kód egy hitelesítő alkalmazásból. A megjegyzett számítógépen 90 napig nem kér kódot.
// A szabályt a szerver tartatja be (is_teacher), itt csak a kód bekérése és a beállítás van.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const KULCS = 'tanari-eszkoz';
const jegy = { get: () => { try { return localStorage.getItem(KULCS); } catch { return null; } }, set: (v) => { try { if (v) localStorage.setItem(KULCS, v); else localStorage.removeItem(KULCS); } catch { /* nincs tárhely */ } } };
const nap = (s) => new Date(s).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' });
export const eszkozNev = (ua = navigator.userAgent) => {
  const b = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Böngésző';
  const g = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone vagy iPad' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'eszköz';
  return `${b}, ${g}`;
};
const hibaSzoveg = (e) => (/invalid.*(code|totp)|mfa_verification/i.test(`${e?.code} ${e?.message}`) ? 'Hibás vagy lejárt kód. Írd be az alkalmazásban most látható kódot.' : e?.message || 'Nem sikerült, próbáld újra.');

// Belépéskor: kell-e kód. A megjegyzett eszköz magától igazolja magát.
export async function kodKellE() {
  const { data } = await supabase.rpc('ketlepcso_allapot');
  if (!data?.tanar || !data.kod_kell) return false;
  const j = jegy.get();
  if (!j) return true;
  const { data: ok, error } = await supabase.rpc('eszkoz_igazol', { p_jegy: j });
  if (ok === true) return false;
  if (!error) jegy.set(null);
  return true;
}

async function kodEllenoriz(factorId, code) {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\s/g, '') });
  if (error) throw error;
}
async function megjegyez() {
  const { data, error } = await supabase.rpc('eszkoz_megjegyez', { p_nev: eszkozNev() });
  if (error) throw error;
  jegy.set(data);
}
const Kod = ({ id, value, onChange }) => <input id={id} className="input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required value={value} onChange={(e) => onChange(e.target.value)} />;

export function KodBekeres({ onKesz }) {
  const [kod, setKod] = useState(''); const [jegyezd, setJegyezd] = useState(true); const [busy, setBusy] = useState(false); const [hiba, setHiba] = useState('');
  const kuld = async (e) => {
    e.preventDefault(); setBusy(true); setHiba('');
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      const f = data.totp?.[0]; if (!f) throw new Error('Nincs beállított hitelesítő alkalmazás.');
      await kodEllenoriz(f.id, kod);
      if (jegyezd) await megjegyez().catch(() => {});
      await onKesz?.();
    } catch (x) { setHiba(hibaSzoveg(x)); setKod(''); }
    setBusy(false);
  };
  return (
    <div className="container page narrow">
      <h1>Add meg a kódot</h1>
      <form className="panel form" onSubmit={kuld}>
        <p>Nyisd meg a telefonodon a hitelesítő alkalmazást, és írd be a hatjegyű kódot.</p>
        <label className="field-label" htmlFor="kl-kod">Hatjegyű kód</label>
        <Kod id="kl-kod" value={kod} onChange={setKod} />
        <label className="row gap center-v mt"><input type="checkbox" checked={jegyezd} onChange={(e) => setJegyezd(e.target.checked)} /><span>Ez a saját gépem, 90 napig ne kérjen kódot</span></label>
        {hiba && <div className="notice error" role="alert">{hiba}</div>}
        <div className="row gap mt"><button className="btn btn-primary" disabled={busy}>{busy ? 'Ellenőrzés…' : 'Belépés'}</button><button type="button" className="btn btn-ghost" onClick={() => supabase.auth.signOut()}>Mégse, kilépek</button></div>
      </form>
      <p className="muted small">Iskolai vagy közös gépen ne jelöld be a megjegyzést.</p>
    </div>
  );
}

export function KetlepcsoBeallitas() {
  const [a, setA] = useState(null); const [uj, setUj] = useState(null); const [kod, setKod] = useState(''); const [busy, setBusy] = useState(false); const [hiba, setHiba] = useState(''); const [msg, setMsg] = useState(''); const [ki, setKi] = useState(false);
  const tolt = useCallback(async () => { const { data } = await supabase.rpc('ketlepcso_allapot'); if (data) setA(data); }, []);
  useEffect(() => { tolt(); }, [tolt]);
  const fut = async (fn) => { setBusy(true); setHiba(''); setMsg(''); try { await fn(); } catch (x) { setHiba(hibaSzoveg(x)); } await tolt(); setBusy(false); };
  const kezd = () => fut(async () => {
    const { data: l } = await supabase.auth.mfa.listFactors();
    for (const f of (l?.all || []).filter((x) => x.status !== 'verified')) await supabase.auth.mfa.unenroll({ factorId: f.id }); // félbehagyott beállítás
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Tanári belépés ${Date.now()}` });
    if (error) throw error; setKod(''); setUj(data);
  });
  const befejez = (e) => { e.preventDefault(); fut(async () => { await kodEllenoriz(uj.id, kod); await megjegyez().catch(() => {}); setUj(null); setKod(''); setMsg('Bekapcsolva. Ezt a gépet 90 napra megjegyeztük.'); }); };
  const kikapcsol = (e) => { e.preventDefault(); fut(async () => {
    const { data, error } = await supabase.auth.mfa.listFactors(); if (error) throw error;
    await kodEllenoriz(data.totp[0].id, kod);
    for (const f of data.totp) { const { error: e2 } = await supabase.auth.mfa.unenroll({ factorId: f.id }); if (e2) throw e2; }
    for (const g of a.eszkozok) await supabase.rpc('eszkoz_torol', { p_id: g.id });
    jegy.set(null); await supabase.auth.refreshSession(); setKi(false); setKod(''); setMsg('Kikapcsolva. Belépéskor csak a jelszó kell.');
  }); };
  if (!a?.tanar) return null;
  return (
    <details className="panel">
      <summary>Kétlépcsős belépés: {a.be ? 'bekapcsolva' : 'kikapcsolva'}</summary>
      {!a.be && !uj && <><p>Belépéskor a jelszó mellé egy hatjegyű kód is kell a telefonodról. Így a jelszavaddal más nem tud belépni. A saját gépedet 90 napra megjegyezheti.</p><p className="muted small">Kell hozzá egy hitelesítő alkalmazás, például a Google Authenticator.</p><button type="button" className="btn btn-primary" disabled={busy} onClick={kezd}>Bekapcsolás</button></>}
      {uj && <form onSubmit={befejez}>
        <ol><li>Nyisd meg a hitelesítő alkalmazást, és olvasd be ezt a kódot:<br /><img src={uj.totp.qr_code} alt="QR-kód a hitelesítő alkalmazáshoz" width="190" height="190" style={{ background: '#fff', padding: 8, margin: '8px 0' }} /></li>
          <li>Ha nem tudod beolvasni, írd be kézzel: <code style={{ overflowWrap: 'anywhere' }}>{uj.totp.secret}</code><br /><b>Ezt a kulcsot írd fel papírra is.</b> Ha elveszik a telefonod, ezzel tudod újra beállítani.</li>
          <li><label htmlFor="kl-uj">Írd be az alkalmazásban megjelenő hatjegyű kódot:</label><Kod id="kl-uj" value={kod} onChange={setKod} /></li></ol>
        <div className="row gap"><button className="btn btn-primary" disabled={busy}>Kész, bekapcsolom</button><button type="button" className="btn btn-ghost" onClick={() => setUj(null)}>Mégse</button></div>
      </form>}
      {a.be && <>
        <h3 className="h3">Megjegyzett eszközök</h3>
        {a.eszkozok.length ? <ul>{a.eszkozok.map((g) => <li key={g.id}><b>{g.nev}</b>, utoljára: {nap(g.utolso)}, érvényes: {nap(g.lejar)} <button type="button" className="btn btn-sm" disabled={busy} onClick={() => fut(async () => { const { error } = await supabase.rpc('eszkoz_torol', { p_id: g.id }); if (error) throw error; })}>Elfelejtés</button></li>)}</ul> : <p className="muted">Nincs megjegyzett eszköz.</p>}
        {!ki ? <button type="button" className="btn btn-ghost" onClick={() => { setKod(''); setKi(true); }}>Kikapcsolás</button> : <form onSubmit={kikapcsol}><label htmlFor="kl-ki">A kikapcsoláshoz írd be a hatjegyű kódot</label><Kod id="kl-ki" value={kod} onChange={setKod} /><div className="row gap mt"><button className="btn" disabled={busy}>Kikapcsolás</button><button type="button" className="btn btn-ghost" onClick={() => setKi(false)}>Mégse</button></div></form>}
      </>}
      {hiba && <div className="notice error" role="alert">{hiba}</div>}
      {msg && <div className="notice" role="status">{msg}</div>}
    </details>
  );
}
