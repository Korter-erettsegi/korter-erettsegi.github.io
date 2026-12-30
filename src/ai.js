// MI- és kvízhívások közös segédfüggvényei
import { isPreview } from './previewFetch.js';
import { supabase } from './supabase.js';
import { getStudent } from './student.js';

// A szerveroldali MI-függvény hívása. A tanár bejelentkezése magától utazik, a diáknál a token.
export async function askAI(body) {
  if (!supabase) throw new Error('A tárhely nincs beállítva.');
  // előre elkészített leckeanyag (tools/lecke/build.py, most az Emelt szóbeli 2027 leckéi): MI nélkül, azonnal
  if (body?.action === 'chapter' && body.material_id && body.idx != null && !body.force) {
    const ready = await fetch(new URL(`data/lecke/${body.material_id}/${body.idx}.json`, document.baseURI), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (ready) return ready;
  }
  const st = getStudent();
  const { data, error } = await supabase.functions.invoke('kortar-ai', {
    body: { ...body, ...(st ? { token: st.token } : {}), ...(isPreview() ? { as_student: true } : {}) },
  });
  if (error) {
    let msg = '';
    try { msg = (await error.context.json()).error; } catch { /* nincs részletes hiba */ }
    if (!msg && /Failed to send|fetch/i.test(error.message || '')) {
      msg = 'Az MI-asszisztens még nincs bekapcsolva (a tanárnak telepítenie kell a kortar-ai függvényt).';
    }
    throw new Error(msg || error.message || 'Az MI most nem érhető el.');
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

// Diákoldali adatbázis-függvény hívása a belépési tokennel
export async function srpc(fn, args = {}) {
  const st = getStudent();
  if (!supabase || !st) throw new Error('Lépj be újra.');
  const { data, error } = await supabase.rpc(fn, { p_token: st.token, ...args });
  if (error) {
    if (/function .* does not exist|Could not find the function/i.test(error.message)) {
      throw new Error('Ez a funkció még nincs bekapcsolva (a tanárnak le kell futtatnia a 05_kviz_ai.sql fájlt).');
    }
    throw new Error(error.message);
  }
  return data;
}

// Nagyon egyszerű Markdown → React-barát HTML (félkövér, dőlt, felsorolás, bekezdés)
export function mdToHtml(md) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s) => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>');
  const out = [];
  let list = null;
  String(md || '').split(/\r?\n/).forEach((line) => {
    const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (li) {
      const tag = /^\s*\d/.test(line) ? 'ol' : 'ul';
      if (!list || list.tag !== tag) { if (list) out.push(`</${list.tag}>`); list = { tag }; out.push(`<${tag}>`); }
      out.push(`<li>${inline(li[1])}</li>`);
      return;
    }
    if (list) { out.push(`</${list.tag}>`); list = null; }
    const h = line.match(/^#{1,4}\s+(.*)$/);
    if (h) out.push(`<p><b>${inline(h[1])}</b></p>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  });
  if (list) out.push(`</${list.tag}>`);
  return out.join('');
}

// Kahoot-szerű válaszszínek és formák
export const ANSWER_STYLES = [
  { color: '#e21b3c', shape: '▲', name: 'piros háromszög' },
  { color: '#1368ce', shape: '◆', name: 'kék rombusz' },
  { color: '#d89e00', shape: '●', name: 'sárga kör' },
  { color: '#26890c', shape: '■', name: 'zöld négyzet' },
];
