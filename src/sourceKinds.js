// Forrástípusok és közös lekérdezések (Források, Tanulás, Diasor-készítő, Óratervező)
import { supabase } from './supabase.js';

export const KIND = {
  szoveg: ['📜', 'Szöveges forrás'],
  kep: ['🖼️', 'Képi forrás'],
  abra: ['📊', 'Ábra, diagram, táblázat'],
};
// a forrás típusa: az importálók a bevezetőbe írják („Ábra / diagram · …”), különben a képek alapján
export function kindOf(s) {
  const i = String(s.intro || '');
  if (/^Ábra|diagram|grafikon|táblázat/i.test(i) || /\[Diagram|Adatok:/.test(String(s.body || '').slice(0, 4000))) return 'abra';
  if ((s.images || []).length) return 'kep';
  return 'szoveg';
}

// a szerver egyszerre legfeljebb 1000 sort ad vissza – lapozva töltjük be az összeset
export async function loadAll(query, page = 1000) {
  const out = [];
  for (let from = 0; ; from += page) {
    const { data, error } = await query().range(from, from + page - 1);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < page) break;
  }
  return out;
}

// egy témához (évszám-tartomány + egyetemes/magyar sáv) illő források
export async function sourcesFor({ from, to, scope }, { limit = 60, fields = 'id,title,intro,body,images,year_from,year_to,scope,topic,origin,questions' } = {}) {
  if (from == null) return [];
  let q = supabase.from('sources').select(fields).lte('year_from', to ?? from).gte('year_to', from).order('year_from').limit(limit);
  if (scope === 'magyar' || scope === 'egyetemes') q = q.or(`scope.eq.${scope},scope.is.null`);
  const { data, error } = await q;
  if (error) throw error;
  // a témához legközelebbi (legszűkebb évszám-tartományú) források előre
  return (data || []).sort((a, b) => ((a.year_to ?? a.year_from) - a.year_from) - ((b.year_to ?? b.year_from) - b.year_from)).slice(0, limit);
}
