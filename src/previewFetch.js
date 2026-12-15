// A diáknézet jelzője és a Supabase-kérések szűrése (külön fájlban, hogy ne legyen körkörös import).
export const isPreview = () => { try { return Boolean(localStorage.getItem('kortar-diaknezet')); } catch { return false; } };

// diáknézetben a tanári jogosultság ellenére csak a diákoknak látható adatok jönnek le
const FILTERS = { materials: 'status=eq.published', sources: 'published=is.true', figures: 'hidden=is.false' };
export function previewFetch(input, init) {
  try {
    if (isPreview() && (!init?.method || init.method === 'GET')) {
      const url = String(typeof input === 'string' ? input : input.url);
      const m = url.match(/\/rest\/v1\/([a-z_]+)\?/);
      if (m && FILTERS[m[1]] && !url.includes(FILTERS[m[1]].split('=')[0] + '=')) return fetch(`${url}&${FILTERS[m[1]]}`, init);
    }
  } catch { /* marad az eredeti kérés */ }
  return fetch(input, init);
}
