// Közös élő csatorna az osztályjátékokhoz (Supabase Realtime). A kivetítő a „ki” ágon szól mindenkihez, a telefonok a „be” ágon csak hozzá.
import { supabase } from '../supabase.js';
export const olvas = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export const ir = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* nincs tárhely */ } };
export const csatorna = (jatek, kod, r) => supabase.channel(`${jatek}-${kod}-${r}`, { config: { broadcast: { self: false } } });
// csak küldünk ezen a csatornán, ezért nem iratkozunk fel rá: így a telefonok nem kapják meg egymás üzeneteit
export function kuldo(c) {
  let ws = false; const w = (e, p) => c.send({ type: 'broadcast', event: e, payload: p });
  return (e, p) => { if (ws) { w(e, p); return; } const vissza = () => { if (!ws) { ws = true; c.subscribe((x) => { if (x === 'SUBSCRIBED') w(e, p); }); } }; if (c.httpSend) c.httpSend(e, p).catch(vissza); else vissza(); };
}
// belépés: a kivetítő válaszol, hogy szabad-e a név
export function eloBelep(jatek, kod, nev, nincs) {
  if (!supabase) return Promise.reject(new Error('Nincs kapcsolat a szerverrel.'));
  const en = { kod, nev, id: crypto.randomUUID(), pid: crypto.randomUUID().slice(0, 13), mikor: Date.now() };
  return new Promise((jo, nem) => {
    const ki = csatorna(jatek, kod, 'ki'); const be = csatorna(jatek, kod, 'be'); const kuld = kuldo(be); let t; let lejar;
    const kesz = (f, x) => { clearInterval(t); clearTimeout(lejar); supabase.removeChannel(ki); supabase.removeChannel(be); f(x); };
    const kopog = () => kuld('me', { id: en.id, pid: en.pid, nev: en.nev, be: true, kerek: true });
    ki.on('broadcast', { event: 'valasz' }, ({ payload: v }) => { if (v?.pid !== en.pid) return; if (v.ok) kesz(jo, { ...en, nev: v.nev }); else kesz(nem, new Error(v.hiba || 'Nem sikerült belépni.')); })
      .subscribe((x) => { if (x === 'SUBSCRIBED' && !t) { kopog(); t = setInterval(kopog, 2500); } });
    lejar = setTimeout(() => kesz(nem, new Error(nincs)), 13000);
  });
}
