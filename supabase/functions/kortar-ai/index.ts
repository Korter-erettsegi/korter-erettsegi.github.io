// KorTér MI-függvény (Supabase Edge Function, Deno)
// - explain: a „Mentor" asszisztens fogalmat magyaráz (diák vagy tanár hívhatja)
// - quiz:    kvízkérdések készítése egy tananyagból vagy beillesztett szövegből (csak tanár)
//
// Titkos beállítás (Edge Functions → Secrets): GEMINI_API_KEY, opcionálisan GEMINI_MODEL
// A SUPABASE_URL és a SUPABASE_SERVICE_ROLE_KEY a Supabase-ben magától elérhető.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { unzipSync, strFromU8 } from 'npm:fflate@0.8.2';

// Base64 kódolás darabokban (nagy PDF-nél is működik)
function encodeBase64(buf: Uint8Array): string {
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const fail = (msg: string, status = 400) => json({ error: msg }, status);

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
// Régi (service_role) vagy új (sb_secret_…) titkos kulcs – amelyiket a Supabase biztosítja
function secretKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    return keys.default || Object.values(keys)[0] as string || '';
  } catch {
    return '';
  }
}
const SERVICE_KEY = secretKey();
const GEMINI_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
// Ha egy modellt a Google kivezet, a következővel próbálkozik
const MODELS = [Deno.env.get('GEMINI_MODEL'), 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest', 'gemini-flash-latest']
  .filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);
const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

const LIMITS = { student: 60, teacher: 300 }; // kérés / nap

// ---------- Ki hív? ----------
async function whoIs(req: Request, body: any): Promise<{ kind: 'teacher' | 'student'; id: string } | null> {
  const auth = req.headers.get('Authorization') || '';
  const jwt = auth.replace(/^Bearer\s+/i, '');
  if (jwt) {
    const { data } = await admin.auth.getUser(jwt);
    if (data?.user) {
      const { data: t } = await admin.from('teachers').select('user_id').eq('user_id', data.user.id).maybeSingle();
      if (t) return { kind: 'teacher', id: data.user.id };
    }
  }
  if (body?.token) {
    const { data } = await admin.rpc('student_check', { p_token: body.token });
    if (data?.member_id) return { kind: 'student', id: data.member_id };
  }
  return null;
}

// ---------- Gemini ----------
async function gemini(system: string, contents: any[], opts: { json?: any; temperature?: number; maxTokens?: number } = {}) {
  if (!GEMINI_KEY) throw new Error('A GEMINI_API_KEY nincs beállítva a Supabase titkos beállításai között.');
  let data: any = {};
  let lastErr = '';
  for (const model of MODELS) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents,
        generationConfig: {
          temperature: opts.temperature ?? 0.4,
          maxOutputTokens: Math.max(opts.maxTokens ?? 1200, 2048),
          ...(opts.json ? { responseMimeType: 'application/json', responseSchema: opts.json } : {}),
        },
      }),
    });
    data = await res.json().catch(() => ({}));
    if (res.ok) break;
    const msg = data?.error?.message || res.statusText;
    console.error('Gemini hiba', model, res.status, msg);
    if (res.status === 429) throw new Error('Az MI most túlterhelt vagy elfogyott a napi keret. Próbáld újra pár perc múlva.');
    lastErr = msg;
    // kivezetett / ismeretlen modell → próbáljuk a következőt
    if (res.status === 404 || /no longer available|not found|not supported/i.test(msg)) { data = null; continue; }
    throw new Error(`MI-hiba: ${msg}`);
  }
  if (!data) throw new Error(`MI-hiba: ${lastErr}`);
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
  if (!text) throw new Error('Az MI nem adott választ. Fogalmazd meg másképp a kérdést.');
  return text;
}

// ---------- Fogalommagyarázat ----------
const MENTOR = `Te vagy a „Mentor", a KorTér érettségi-felkészítő alkalmazás segítője. Magyarországi technikumi
diákoknak (14–19 évesek) segítesz történelemből és földrajzból, a magyar érettségi követelményei szerint.
Szabályok:
- Mindig magyarul, közérthetően, tegezve válaszolj. Rövid legyél: általában 80–180 szó, hacsak nem kérnek többet.
- Fogalomnál: 1) egymondatos meghatározás, 2) magyarázat egyszerű szavakkal, 3) egy konkrét példa vagy összefüggés
  (évszám, hely, személy), 4) ha hasznos, egy emlékeztető trükk. Használhatsz rövid felsorolást és **félkövért**.
- Ha a kérdéshez a KorTér Követelmények (lexikon) szócikkei is meg vannak adva, azokra építs, és ne mondj nekik ellent.
- Ha nem vagy biztos egy adatban, mondd meg őszintén. Ne találj ki forrást vagy évszámot.
- Segíts megérteni a tananyagot, de dolgozatot, esszét vagy házi feladatot ne írj meg a diák helyett: adj vázlatot,
  szempontokat, kérdéseket.
- Csak a tanuláshoz kapcsolódó kérdésekre válaszolj; más témánál kedvesen tereld vissza a beszélgetést.
- A válasz végén feltehetsz egy rövid ellenőrző kérdést, hogy a diák kipróbálhassa, érti-e.`;

async function explain(body: any) {
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  if (!msgs.length) throw new Error('Üres kérdés.');
  const ctx = typeof body.context === 'string' ? body.context.slice(0, 6000) : '';
  const contents = msgs.map((m: any, i: number) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: (i === msgs.length - 1 && ctx ? `Kapcsolódó szócikkek a KorTér Követelményekből:\n${ctx}\n\nKérdés: ` : '') + String(m.content || '').slice(0, 2000) }],
  }));
  return { answer: await gemini(MENTOR, contents, { temperature: 0.5, maxTokens: 900 }) };
}

// ---------- Tananyag szövegének és fájljainak összegyűjtése ----------
const INLINE = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];

function officeText(buf: Uint8Array, mime: string, name: string): string {
  try {
    const files = unzipSync(buf);
    const pick = Object.keys(files).filter((k) =>
      /word\/document\.xml$/.test(k) || /ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a, b) =>
      (parseInt(a.replace(/\D/g, '')) || 0) - (parseInt(b.replace(/\D/g, '')) || 0));
    return pick.map((k) => strFromU8(files[k])
      .replace(/<\/w:p>|<\/a:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")).join('\n').trim();
  } catch {
    return '';
  }
}

async function materialParts(materialId: string) {
  const { data: m } = await admin.from('materials').select('id,title,subject,topic,body').eq('id', materialId).maybeSingle();
  if (!m) throw new Error('Nincs ilyen tananyag.');
  const { data: files } = await admin.from('material_files').select('path,name,mime,size').eq('material_id', materialId).order('sort');
  const parts: any[] = [];
  let text = `Tananyag címe: ${m.title}\nTémakör: ${m.topic || '–'}\n\n${m.body || ''}`;
  let budget = 18 * 1024 * 1024;
  for (const f of files || []) {
    const mime = (f.mime || '').toLowerCase();
    const isOffice = /officedocument\.(wordprocessingml|presentationml)/.test(mime) || /\.(docx|pptx)$/i.test(f.name || '');
    const isText = mime.startsWith('text/') || /\.(md|txt)$/i.test(f.name || '');
    if (!INLINE.includes(mime) && !isOffice && !isText) continue;
    if ((f.size || 0) > budget) continue;
    const url = `${SUPABASE_URL}/storage/v1/object/public/tananyag/${f.path.split('/').map(encodeURIComponent).join('/')}`;
    const r = await fetch(url);
    if (!r.ok) continue;
    const buf = new Uint8Array(await r.arrayBuffer());
    budget -= buf.length;
    if (isOffice) text += `\n\n--- ${f.name} ---\n${officeText(buf, mime, f.name)}`;
    else if (isText) text += `\n\n--- ${f.name} ---\n${new TextDecoder().decode(buf)}`;
    else parts.push({ inline_data: { mime_type: mime, data: encodeBase64(buf) } });
  }
  return { meta: m, parts, text: text.slice(0, 60000) };
}

// ---------- Kvízkészítés ----------
const QUIZ_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          q: { type: 'STRING' },
          o: { type: 'ARRAY', items: { type: 'STRING' } },
          c: { type: 'INTEGER' },
          e: { type: 'STRING' },
        },
        required: ['q', 'o', 'c', 'e'],
      },
    },
  },
  required: ['title', 'questions'],
};

async function quiz(body: any) {
  const count = Math.max(3, Math.min(30, Number(body.count) || 10));
  const level = body.level === 'emelt' ? 'emelt szintű' : 'középszintű';
  const focus = typeof body.focus === 'string' && body.focus.trim() ? `\nKülön figyelj erre: ${body.focus.trim().slice(0, 300)}` : '';
  let parts: any[] = [];
  let text = '';
  let title = 'Kvíz';
  if (body.material_id) {
    const mp = await materialParts(body.material_id);
    parts = mp.parts; text = mp.text; title = mp.meta.title;
  }
  if (typeof body.text === 'string' && body.text.trim()) text += `\n\n${body.text.slice(0, 40000)}`;
  if (!parts.length && text.replace(/\s/g, '').length < 80) {
    throw new Error('A tananyagban nincs elég feldolgozható szöveg vagy fájl (PDF, kép, Word, PowerPoint). Illessz be szöveget is.');
  }
  const system = `Magyar érettségire felkészítő tanár vagy. A megadott tananyagból feleletválasztós kvízt készítesz
technikumi diákoknak, ${level} nehézségben. Szabályok:
- Pontosan ${count} kérdés, mindegyikhez pontosan 4 válaszlehetőség, ebből pontosan egy helyes (c = a helyes 0-tól számozott sorszáma).
- Csak olyat kérdezz, ami a tananyagból egyértelműen kiderül; ne találj ki adatot.
- Vegyes kérdéstípusok: fogalom, évszám és sorrend, ok–okozat, személy, helyszín, (ha van) ábra vagy kép értelmezése.
- A rossz válaszok legyenek hihetőek, de egyértelműen rosszak. A helyes válasz helye változzon kérdésről kérdésre.
- Kérdés legfeljebb 120, válasz legfeljebb 60 karakter (élő játékban telefonon olvassák).
- e: egy-két mondatos magyarázat, miért az a helyes válasz.
- title: rövid, beszédes cím a kvíznek.${focus}`;
  const contents = [{ role: 'user', parts: [...parts, { text: `TANANYAG:\n${text}\n\nKészítsd el a kvízt.` }] }];
  const raw = await gemini(system, contents, { json: QUIZ_SCHEMA, temperature: 0.6, maxTokens: 8000 });
  let out: any;
  try { out = JSON.parse(raw); } catch { throw new Error('Az MI válasza nem volt értelmezhető. Próbáld újra.'); }
  const questions = (out.questions || [])
    .filter((q: any) => q && q.q && Array.isArray(q.o) && q.o.length >= 2)
    .map((q: any) => {
      const o = q.o.slice(0, 4).map((x: any) => String(x).trim());
      const c = Math.max(0, Math.min(o.length - 1, Number(q.c) || 0));
      return { q: String(q.q).trim(), o, c, e: String(q.e || '').trim(), t: 20 };
    });
  if (!questions.length) throw new Error('Nem sikerült kérdéseket készíteni. Próbáld újra.');
  return { title: out.title || title, questions };
}

// ---------- Belépési pont ----------
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fail('Csak POST kérés.', 405);
  let body: any;
  try { body = await req.json(); } catch { return fail('Hibás kérés.'); }
  try {
    const who = await whoIs(req, body);
    if (!who) {
      console.warn('401: ismeretlen hívó', { hasAuth: Boolean(req.headers.get('Authorization')), hasToken: Boolean(body?.token) });
      return fail('Lépj be újra.', 401);
    }
    if (body.action === 'quiz' && who.kind !== 'teacher') return fail('Kvízt csak tanár készíthet.', 403);
    const { data: ok } = await admin.rpc('ai_bump', { p_who: `${who.kind}:${who.id}`, p_limit: LIMITS[who.kind] });
    if (ok === false) return fail('Mára elérted az MI-kérdések napi keretét. Holnap újra kérdezhetsz!', 429);
    if (body.action === 'explain') return json(await explain(body));
    if (body.action === 'quiz') return json(await quiz(body));
    return fail('Ismeretlen művelet.');
  } catch (e) {
    console.error('500:', body?.action, e instanceof Error ? e.message : e);
    return fail(e instanceof Error ? e.message : 'Ismeretlen hiba.', 500);
  }
});
