// A diáknézet jelzője és a Supabase-kérések szűrése (külön fájlban, hogy ne legyen körkörös import).
export const isPreview = () => { try { return Boolean(localStorage.getItem('kortar-diaknezet')); } catch { return false; } };

// diáknézetben a tanári jogosultság ellenére csak a diákoknak látható adatok jönnek le
const FILTERS = { materials: 'status=eq.published', sources: 'published=is.true', figures: 'hidden=is.false' };
// a fájllistát az adatbázis csak belépett diáknak adja ki: a belépési azonosító fejlécben megy
const FEJLEC = /\/rest\/v1\/(materials|material_files)\?/;
function diakFejleccel(input, init) {
  try {
    const url = String(typeof input === 'string' ? input : input.url); if (!FEJLEC.test(url) || (init?.method && init.method !== 'GET')) return init;
    const t = JSON.parse(localStorage.getItem('kortar-student') || 'null')?.token; if (!t) return init;
    const h = new Headers(init?.headers); h.set('x-kt-token', t); return { ...init, headers: h };
  } catch { return init; }
}
export function previewFetch(input, eredeti) {
  const init = diakFejleccel(input, eredeti);
  try {
    if (isPreview() && (!init?.method || init.method === 'GET')) {
      const url = String(typeof input === 'string' ? input : input.url);
      const m = url.match(/\/rest\/v1\/([a-z_]+)\?/);
      if (m && FILTERS[m[1]] && !url.includes(FILTERS[m[1]].split('=')[0] + '=')) return fetch(`${url}&${FILTERS[m[1]]}`, init);
    }
  } catch { /* marad az eredeti kérés */ }
  return fetch(input, init);
}
