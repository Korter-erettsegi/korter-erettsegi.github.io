import { supabase } from './supabase.js';
import { loadLexika } from './data.js';
import { toast } from './hero.jsx';

// A kérdésbank (lexikon) feltöltése az adatbázisba – tanárként egyszer magától lefut
function lexYear(t) {
  const m = /(Kr\.\s*e\.\s*)?(\d{1,4})(\.\s*(?:sz\.|század))?/.exec(t || '');
  if (!m) return /fordul/.test(t || '') ? 0 : null;
  let y = parseInt(m[2], 10);
  if (m[3]) y = (y - 1) * 100 + 50;
  return m[1] ? -y : y;
}
export async function ensureLexikon(onMsg) {
  const { data: n, error } = await supabase.rpc('lexikon_count');
  if (error) return;
  const lex = await loadLexika();
  if (n >= lex.length) return;
  onMsg?.('Az Aréna kérdésbankjának feltöltése…');
  const rows = lex.map((x) => ({ id: x.id, s: x.s, c: x.c, l: x.l, tk: x.tk, t: x.t, e: x.e || null, x: x.x || null, y: x.c === 'évszám' ? lexYear(x.t) : null }));
  for (let i = 0; i < rows.length; i += 400) {
    const { error: e2 } = await supabase.rpc('lexikon_import', { p_rows: rows.slice(i, i + 400) });
    if (e2) { onMsg?.(`A kérdésbank feltöltése nem sikerült: ${e2.message}`); return; }
  }
  onMsg?.('');
  toast('Az Aréna kérdésbankja feltöltve ✓', 'ok');
}

