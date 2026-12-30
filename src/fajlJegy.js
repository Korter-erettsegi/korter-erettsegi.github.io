// A védett tananyagfájlok címe. A fájlokat a „fajl” szerverfüggvény adja ki, csak érvényes jeggyel. A jegy belépéskor készül, 12 óráig él.
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config.js';

const KULCS = 'korter-fajljegy';
const CIM = `${SUPABASE_URL}/functions/v1/fajl`;
export const VEDETT = /^([0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}|tetelek|diasor|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)\//i; // ugyanez a szabály a szerveren (supabase/functions/fajl)
export const vodor = (path) => (VEDETT.test(String(path || '')) ? 'tananyag-vedett' : 'tananyag');
const olvas = () => { try { return JSON.parse(localStorage.getItem(KULCS) || 'null'); } catch { return null; } };
const kodolt = (path) => String(path).split('/').map(encodeURIComponent).join('/');

export const vedettCim = (path) => `${CIM}/${kodolt(path)}?k=${olvas()?.jegy || ''}`;
// régi, teljes címként elmentett képek (például kvízkérdés ábrája): a védett fájlra mutató cím friss jegyet kap
export function frissCim(url) {
  const m = /\/(?:storage\/v1\/object\/public\/tananyag|functions\/v1\/fajl)\/([^?#]+)/.exec(String(url || ''));
  if (!m) return url;
  let ut; try { ut = decodeURIComponent(m[1]); } catch { return url; }
  return VEDETT.test(ut) ? vedettCim(ut) : url;
}
// tankönyvi oldal, atlaszlap, leckeszöveg: az adatokban relatív út („tortk/9/12.webp”) vagy teljes cím; más fájl címe változatlan
export const lapCim = (src) => (VEDETT.test(src) ? vedettCim(src) : frissCim(new URL(src, document.baseURI).href));
export const jegyTorles = () => { try { localStorage.removeItem(KULCS); } catch { /* nincs tárhely */ } };

// a költöztetés előtti fájlok még a régi tárhelyen lehetnek, ezért mindkét helyről töröl
export async function fajlokTorlese(supabase, utak) {
  if (!utak.length) return;
  await supabase.storage.from('tananyag').remove(utak);
  const v = utak.filter((p) => VEDETT.test(p)); if (v.length) await supabase.storage.from('tananyag-vedett').remove(v);
}

const ido = (ms) => new Promise((r) => { setTimeout(r, ms); });
export const jegyLegfeljebb = (kinek, ms = 3000) => Promise.race([jegyKell(kinek), ido(ms)]);

let fut = null;
// ki: a belépett személy azonosítója, így kilépés és új belépés után nem marad meg a régi jegy
export function jegyKell({ ki, token = null, jwt = null }) {
  if (!ki) { jegyTorles(); return Promise.resolve(); }
  const j = olvas();
  if (j?.ki === ki && j.lejar * 1000 - Date.now() > 2 * 3600000) return Promise.resolve();
  fut ||= fetch(CIM, { method: 'POST', headers: { 'content-type': 'application/json', apikey: SUPABASE_ANON_KEY, ...(jwt ? { authorization: `Bearer ${jwt}` } : {}) }, body: JSON.stringify({ action: 'jegy', token }) })
    .then(async (r) => { if (r.ok) localStorage.setItem(KULCS, JSON.stringify({ ...(await r.json()), ki })); else if (r.status === 401) jegyTorles(); })
    .catch(() => { /* nincs net: a következő ellenőrzés újra próbálja */ })
    .finally(() => { fut = null; });
  return fut;
}
