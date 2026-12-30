// KorTér MI-függvény (Supabase Edge Function, Deno)
// - explain: a „Mentor" asszisztens fogalmat magyaráz (diák vagy tanár hívhatja), a tananyagból keresve, forrásmegjelöléssel
// - mentor_index: a tananyag-keresés vektorainak elkészítése (csak tanár; 27_mentor_kereses.sql kell hozzá)
// - quiz:    kvízkérdések készítése egy tananyagból vagy beillesztett szövegből (csak tanár)
// - comic / image: képregény-forgatókönyv és rajzolt plakát / képregény (Gemini képmodell)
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
  // tanári diáknézet: a tanár a saját osztálytagjaként, diákként kér
  if (body?.as_student && body?.token) {
    const { data } = await admin.rpc('student_check', { p_token: body.token });
    if (data?.member_id) return { kind: 'student', id: data.member_id };
  }
  const auth = req.headers.get('Authorization') || '';
  const jwt = auth.replace(/^Bearer\s+/i, '');
  if (jwt) {
    const { data } = await admin.auth.getUser(jwt);
    if (data?.user) {
      const { data: t } = await admin.from('teachers').select('user_id').eq('user_id', data.user.id).maybeSingle();
      if (t) { // a kétlépcsős belépés itt is kell: a jogot az adatbázis mondja meg a hívó saját belépésével
        const sajat = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false }, global: { headers: { Authorization: auth } } });
        if ((await sajat.rpc('is_teacher')).data === true) return { kind: 'teacher', id: data.user.id };
      }
    }
  }
  if (body?.token) {
    const { data } = await admin.rpc('student_check', { p_token: body.token });
    if (data?.member_id) return { kind: 'student', id: data.member_id };
  }
  return null;
}

// ---------- Gemini ----------
async function gemini(system: string, contents: any[], opts: { json?: any; temperature?: number; maxTokens?: number; prefer?: string[]; search?: boolean; meta?: any; budgetMs?: number } = {}) {
  if (!GEMINI_KEY) throw new Error('A GEMINI_API_KEY nincs beállítva a Supabase titkos beállításai között.');
  let data: any = {};
  let lastErr = '';
  let busy = false;
  let quota = false;
  const models = [...(opts.prefer || []), ...MODELS].filter((m, i, a) => m && a.indexOf(m) === i);
  // időkeret: a függvény futásideje korlátos (különben a Supabase 546-tal megszakítja) – inkább érthető hibát adunk
  const t0 = Date.now();
  const left = () => (opts.budgetMs ? opts.budgetMs - (Date.now() - t0) : Infinity);
  outer: for (const model of models) {
    // túlterhelésnél (503, „high demand”) ugyanazt a modellt még kétszer, növekvő várakozással próbálja, utána a következő modellt
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (left() < 15000) { busy = true; data = null; break outer; }
      let res: Response;
      try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        ...(opts.budgetMs ? { signal: AbortSignal.timeout(Math.max(5000, left() - 3000)) } : {}),
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents,
          ...(opts.search ? { tools: [{ google_search: {} }] } : {}),
          generationConfig: {
            temperature: opts.temperature ?? 0.4,
            maxOutputTokens: Math.max(opts.maxTokens ?? 1200, 2048),
            ...(opts.json ? { responseMimeType: 'application/json', responseSchema: opts.json } : {}),
          },
        }),
      });
      } catch (e) {
        // időtúllépés: az MI nem végzett időben
        console.error('Gemini időtúllépés', model, String(e));
        busy = true; data = null; break outer;
      }
      data = await res.json().catch(() => ({}));
      if (res.ok) break outer;
      const msg = data?.error?.message || res.statusText;
      console.error('Gemini hiba', model, res.status, attempt, msg);
      lastErr = msg;
      // egy modell kerete elfogyott → a következő modellel próbálkozik (mindegyiknek külön kerete van)
      if (res.status === 429 && !/high demand|overloaded/i.test(msg)) { quota = true; data = null; continue outer; }
      // kivezetett / ismeretlen modell → a következő
      if (res.status === 404 || /no longer available|not found|not supported/i.test(msg)) { data = null; continue outer; }
      // ideiglenes túlterhelés vagy szerverhiba → várunk és újra
      if (res.status >= 500 || res.status === 429 || /high demand|overloaded|unavailable|try again/i.test(msg)) {
        busy = true; data = null;
        if (attempt < 2) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1) + Math.random() * 800));
        continue;
      }
      throw new Error(`MI-hiba: ${msg}`);
    }
  }
  if (!data && quota && !busy) throw new Error('Elfogyott az MI napi kerete. Próbáld újra később.');
  if (!data) throw new Error(busy ? 'Az MI (Google Gemini) most nagyon túlterhelt. Várj 1–2 percet, és próbáld újra – a már elkészült részek megmaradnak.' : `MI-hiba: ${lastErr}`);
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
  if (!text) throw new Error('Az MI nem adott választ. Fogalmazd meg másképp a kérdést.');
  if (opts.meta) opts.meta.grounding = data?.candidates?.[0]?.groundingMetadata || null;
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

// ---------- Tananyag-keresés (pgvector) ----------
// A feldolgozott tankönyvi fejezetek darabjaihoz „jelentés-vektort” készítünk (Gemini embedding),
// a Mentor a kérdéshez leginkább illő darabokat kapja meg, és sorszámmal hivatkozik rájuk.
const EMBED_MODEL = Deno.env.get('GEMINI_EMBED_MODEL') || 'gemini-embedding-001';
const EMBED_DIM = 768;
const RAG_MIN = 0.5; // ennél kevésbé hasonló darabot nem adunk a Mentornak

async function embed(texts: string[], task: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY', titles: string[] = []): Promise<number[][]> {
  if (!GEMINI_KEY) throw new Error('A GEMINI_API_KEY nincs beállítva a Supabase titkos beállításai között.');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${EMBED_MODEL}:batchEmbedContents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({
        requests: texts.map((t, i) => ({
          model: `models/${EMBED_MODEL}`,
          content: { parts: [{ text: t }] },
          taskType: task,
          outputDimensionality: EMBED_DIM,
          ...(task === 'RETRIEVAL_DOCUMENT' && titles[i] ? { title: titles[i] } : {}),
        })),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const out = (data?.embeddings || []).map((e: any) => e?.values || []);
      if (out.length !== texts.length || out.some((v: number[]) => v.length !== EMBED_DIM)) throw new Error('Az MI hiányos vektort adott vissza.');
      return out;
    }
    const msg = data?.error?.message || res.statusText;
    console.error('Embedding hiba', EMBED_MODEL, res.status, attempt, msg);
    if (res.status === 429 && !/high demand|overloaded/i.test(msg)) throw new Error('KERET: Elfogyott a keresővektorok percenkénti vagy napi kerete. Próbáld újra kicsit később.');
    if (res.status >= 500 || res.status === 429) { await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); continue; }
    throw new Error(`MI-hiba (vektor): ${msg}`);
  }
  throw new Error('Az MI most túlterhelt (vektor). Próbáld újra 1–2 perc múlva.');
}

const vecLit = (v: number[]) => `[${v.map((x) => (Number.isFinite(x) ? x : 0).toFixed(6)).join(',')}]`;
const stripMd = (t: string) => String(t || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

async function sha(text: string) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// A feldolgozott fejezetekből készülő keresődarabok: lépésenként egy, plusz egy a fogalmakkal, személyekkel, évszámokkal
async function ragChunks() {
  const { data: mats } = await admin.from('materials').select('id,title,subject,folder,status').eq('status', 'published');
  const ok = new Map((mats || []).filter((m: any) => !String(m.folder || '').startsWith('Szóbeli')).map((m: any) => [m.id, m]));
  const chunks: { id: string; material_id: string; chapter_idx: number; subject: string; szint: string; material_title: string; chapter_title: string; content: string }[] = [];
  const ids = [...ok.keys()];
  for (let i = 0; i < ids.length; i += 40) {
    const { data: chs, error } = await admin.from('material_chapters').select('material_id,idx,data').in('material_id', ids.slice(i, i + 40));
    if (error) throw new Error(error.message);
    for (const c of chs || []) {
      const m: any = ok.get(c.material_id);
      const d: any = c.data || {};
      if (!m || !Array.isArray(d.steps)) continue;
      const base = {
        material_id: c.material_id, chapter_idx: c.idx, subject: m.subject || '',
        szint: m.folder === 'Általános iskola' ? 'alt' : 'erettsegi',
        material_title: String(m.title || '').slice(0, 200), chapter_title: String(d.title || '').slice(0, 200),
      };
      d.steps.forEach((st: any, k: number) => {
        const t = stripMd(st?.text);
        if (t.length < 40) return;
        chunks.push({ ...base, id: `${c.material_id}:${c.idx}:s${k}`, content: `${stripMd(st?.title) ? `${stripMd(st.title)}. ` : ''}${t}`.slice(0, 2400) });
      });
      const facts = [
        d.concepts?.length ? `Fogalmak: ${d.concepts.map((x: any) => `${x.t} – ${x.x}`).join('; ')}` : '',
        d.people?.length ? `Személyek: ${d.people.map((x: any) => `${x.n} – ${x.x}`).join('; ')}` : '',
        d.dates?.length ? `Évszámok: ${d.dates.map((x: any) => `${x.when} – ${x.e}`).join('; ')}` : '',
        d.places?.length ? `Helyszínek: ${d.places.map((x: any) => (typeof x === 'string' ? x : `${x.n || x.t || ''}${x.x ? ` – ${x.x}` : ''}`)).join('; ')}` : '',
      ].filter(Boolean).join('\n');
      if (facts.length > 40) chunks.push({ ...base, id: `${c.material_id}:${c.idx}:f`, content: stripMd(facts).slice(0, 3000) });
    }
  }
  return chunks;
}

// Tanári művelet: a hiányzó vagy megváltozott darabok vektorainak elkészítése, kötegekben.
// Egy hívás legfeljebb ~150 darabot dolgoz fel; a felület addig hívja, amíg „hatra” 0 nem lesz.
async function mentorIndex() {
  const chunks = await ragChunks();
  const have = new Map<string, string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin.from('tananyag_darabok').select('id,hash,embedding').range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const r of data || []) if (r.embedding) have.set(r.id, r.hash);
    if (!data || data.length < 1000) break;
  }
  // a már nem létező fejezetdarabok törlése
  const live = new Set(chunks.map((c) => c.id));
  const gone = [...have.keys()].filter((id) => !live.has(id));
  for (let i = 0; i < gone.length; i += 200) await admin.from('tananyag_darabok').delete().in('id', gone.slice(i, i + 200));

  const todo: any[] = [];
  for (const c of chunks) {
    const h = await sha(`${EMBED_MODEL}|${c.material_title}|${c.chapter_title}|${c.content}`);
    if (have.get(c.id) !== h) todo.push({ ...c, hash: h });
  }
  const started = Date.now();
  let done = 0;
  let stop = '';
  for (let i = 0; i < todo.length && done < 150 && Date.now() - started < 90000; i += 50) {
    const batch = todo.slice(i, i + 50);
    let vecs: number[][];
    try {
      vecs = await embed(batch.map((c) => c.content), 'RETRIEVAL_DOCUMENT', batch.map((c) => `${c.material_title} – ${c.chapter_title}`));
    } catch (e) {
      stop = e instanceof Error ? e.message.replace(/^KERET: /, '') : String(e);
      break;
    }
    const rows = batch.map((c, k) => ({ ...c, embedding: vecLit(vecs[k]), updated_at: new Date().toISOString() }));
    const { error } = await admin.from('tananyag_darabok').upsert(rows);
    if (error) throw new Error(error.message);
    done += batch.length;
  }
  return { kesz: chunks.length - (todo.length - done), osszes: chunks.length, most: done, hatra: todo.length - done, torolve: gone.length, uzenet: stop || null };
}

// A kérdéshez illő tananyag-darabok; ha a keresés nem működik, a Mentor nélküle válaszol
async function ragFind(question: string, szint: string, subject: string | null) {
  try {
    const [v] = await embed([question.slice(0, 2000)], 'RETRIEVAL_QUERY');
    const { data, error } = await admin.rpc('mentor_kereses', { q: vecLit(v), p_szint: szint, p_subject: subject, p_k: 8 });
    if (error) { console.error('mentor_kereses', error.message); return []; }
    const hits = (data || []).filter((r: any) => r.hasonlosag >= RAG_MIN);
    // fejezetenként legfeljebb 2 darab, összesen 5
    const per = new Map<string, number>();
    const out: any[] = [];
    for (const r of hits) {
      const key = `${r.material_id}:${r.chapter_idx}`;
      if ((per.get(key) || 0) >= 2) continue;
      per.set(key, (per.get(key) || 0) + 1);
      out.push(r);
      if (out.length >= 5) break;
    }
    return out;
  } catch (e) {
    console.error('Tananyag-keresés kimaradt:', e instanceof Error ? e.message : e);
    return [];
  }
}

async function explain(body: any) {
  const msgs = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  if (!msgs.length) throw new Error('Üres kérdés.');
  const ctx = typeof body.context === 'string' ? body.context.slice(0, 14000) : '';

  // tananyag-keresés: az utolsó kérdés (rövid visszakérdezésnél az előző kérdéssel együtt)
  const users = msgs.filter((m: any) => m.role !== 'assistant').map((m: any) => String(m.content || ''));
  const last = users[users.length - 1] || '';
  const qText = last.length < 60 && users.length > 1 ? `${users[users.length - 2]}\n${last}` : last;
  const szint = body.szint === 'alt' ? 'alt' : 'erettsegi';
  const subject = body.subject === 'foldrajz' || body.subject === 'tortenelem' ? body.subject : null;
  const hits = body.rag === false ? [] : await ragFind(qText, szint, subject);
  const sources = hits.map((h: any, i: number) => ({
    n: i + 1, material_id: h.material_id, chapter_idx: h.chapter_idx, material_title: h.material_title, chapter_title: h.chapter_title,
  }));
  const ragCtx = hits.length
    ? `RÉSZLETEK A KORTÉR TANANYAGÁBÓL (a tankönyv feldolgozott fejezetei; ha a kérdéshez tartoznak, ezekre építs, és a felhasznált részletre a sorszámával hivatkozz, pl. [1]):\n${hits.map((h: any, i: number) => `[${i + 1}] ${h.material_title} – ${h.chapter_title}:\n${h.content}`).join('\n\n')}`
    : '';

  const contents = msgs.map((m: any, i: number) => {
    let pre = '';
    if (i === msgs.length - 1) {
      if (ragCtx) pre += `${ragCtx}\n\n`;
      if (ctx) pre += `${body.context_kind === 'chapter' ? 'A diák éppen ezt a (lektorált) tananyag-fejezetet tanulja – erre építs, és ha a kérdés erről szól, ne mondj neki ellent:' : 'Kapcsolódó szócikkek a KorTér Követelményekből:'}\n${ctx}\n\n`;
      if (pre) pre += 'Kérdés: ';
    }
    return { role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: pre + String(m.content || '').slice(0, 2000) }] };
  });
  const name = typeof body.mentor_name === 'string' ? body.mentor_name.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 24) : '';
  let system = name && name !== 'Mentor'
    ? MENTOR.replace('Te vagy a „Mentor"', `Te vagy „${name}" (a diák így nevezett el)`)
    : MENTOR;
  if (szint === 'alt') system += '\n- A diák általános iskolás (5–8. osztály, 10–14 éves): egyszerűbben, rövidebb mondatokkal magyarázz, az általános iskolai szintnél ne menj tovább.';
  if (hits.length) system += '\n- Ha „RÉSZLETEK A KORTÉR TANANYAGÁBÓL” is van, azok a tankönyvből valók: elsősorban ezekre építs, ne mondj nekik ellent, és a mondat végén szögletes zárójeles sorszámmal jelöld, melyikből vetted (pl. [2]). Csak a ténylegesen felhasznált részletre hivatkozz; ha egyik sem tartozik a kérdéshez, ne hivatkozz semmire. Más formában ne írj forráslistát.';
  const answer = await gemini(system, contents, { temperature: 0.5, maxTokens: 900 });
  const used = new Set([...answer.matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])));
  return { answer, sources: sources.filter((x: any) => used.has(x.n)) };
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

// a tananyagfájlok zárt tárhelyen vannak, a címüket a kliens látja el jeggyel (src/fajlJegy.js)
const VEDETT = /^([0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}|tetelek|diasor|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)\//i;
const publicUrl = (path: string) => `${SUPABASE_URL}/${VEDETT.test(path) ? 'functions/v1/fajl' : 'storage/v1/object/public/tananyag'}/${path.split('/').map(encodeURIComponent).join('/')}`;
async function fajlBajtok(path: string): Promise<Uint8Array | null> {
  for (const v of VEDETT.test(path) ? ['tananyag-vedett', 'tananyag'] : ['tananyag']) {
    const { data } = await admin.storage.from(v).download(path);
    if (data) return new Uint8Array(await data.arrayBuffer());
  }
  return null;
}

// Fájlok beolvasása: szöveg kinyerése (Word, PowerPoint, txt), a PDF és a kép közvetlenül megy az MI-nek.
// images: a képfájlok listája sorrendben (az ábraelemzéshez ezekre hivatkozik az MI a sorszámukkal)
async function collectFiles(files: { path: string; name?: string; mime?: string; size?: number }[], budgetStart = 18 * 1024 * 1024) {
  const parts: any[] = [];
  const images: { url: string; name: string }[] = [];
  let text = '';
  let budget = budgetStart;
  for (const f of files || []) {
    if (!f?.path || typeof f.path !== 'string' || f.path.includes('..')) continue;
    const mime = (f.mime || '').toLowerCase();
    const isOffice = /officedocument\.(wordprocessingml|presentationml)/.test(mime) || /\.(docx|pptx)$/i.test(f.name || f.path);
    const isText = mime.startsWith('text/') || /\.(md|txt)$/i.test(f.name || f.path);
    if (!INLINE.includes(mime) && !isOffice && !isText) continue;
    if ((f.size || 0) > budget) continue;
    const url = publicUrl(f.path);
    const buf = await fajlBajtok(f.path);
    if (!buf) continue;
    if (buf.length > budget) continue;
    budget -= buf.length;
    if (isOffice) text += `\n\n--- ${f.name || f.path} ---\n${officeText(buf, mime, f.name || '')}`;
    else if (isText) text += `\n\n--- ${f.name || f.path} ---\n${new TextDecoder().decode(buf)}`;
    else {
      if (mime.startsWith('image/')) {
        parts.push({ text: `[${images.length + 1}. kép: ${f.name || ''}]` });
        images.push({ url, name: f.name || '' });
      }
      parts.push({ inline_data: { mime_type: mime, data: encodeBase64(buf) } });
    }
  }
  return { parts, images, text };
}

async function materialParts(materialId: string) {
  const { data: m } = await admin.from('materials').select('id,title,subject,topic,body,level').eq('id', materialId).maybeSingle();
  if (!m) throw new Error('Nincs ilyen tananyag.');
  const { data: files } = await admin.from('material_files').select('path,name,mime,size').eq('material_id', materialId).order('sort');
  const got = await collectFiles(files || []);
  const text = `Tananyag címe: ${m.title}\nTémakör: ${m.topic || '–'}\n\n${m.body || ''}${got.text}`;
  return { meta: m, parts: got.parts, images: got.images, text: text.slice(0, 60000) };
}

async function gatherInput(body: any) {
  let parts: any[] = [];
  let images: { url: string; name: string }[] = [];
  let text = '';
  let title = '';
  if (body.material_id) {
    const mp = await materialParts(body.material_id);
    parts = mp.parts; images = mp.images; text = mp.text; title = mp.meta.title;
  }
  if (Array.isArray(body.files) && body.files.length) {
    const got = await collectFiles(body.files.slice(0, 10).map((f: any) => ({ path: String(f.path || ''), name: String(f.name || ''), mime: String(f.mime || ''), size: Number(f.size) || 0 })));
    // a képek sorszámozását folytatjuk
    let k = images.length;
    for (const p of got.parts) {
      if (p.text && /^\[\d+\. kép/.test(p.text)) { k += 1; parts.push({ text: p.text.replace(/^\[\d+\./, `[${k}.`) }); }
      else parts.push(p);
    }
    images = images.concat(got.images);
    text += got.text;
  }
  if (typeof body.text === 'string' && body.text.trim()) text += `\n\n${body.text.slice(0, 40000)}`;
  return { parts, images, text, title };
}

// Csonka JSON megmentése: ha a válasz a végén elvágódott, az utolsó teljes kérdésig olvassuk
function parseLoose(raw: string): any {
  try { return JSON.parse(raw); } catch { /* javítjuk */ }
  const cleaned = raw.replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(cleaned); } catch { /* tovább */ }
  const cut = cleaned.lastIndexOf('},');
  if (cut > 0) {
    for (const tail of [']}', ']}]}', '}]}']) {
      try { return JSON.parse(cleaned.slice(0, cut + 1) + tail); } catch { /* következő */ }
    }
  }
  throw new Error('Az MI válasza nem volt értelmezhető. Próbáld újra kevesebb kérdéssel.');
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
          img: { type: 'INTEGER' },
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
  const abra = body.mode === 'abra';
  const focus = typeof body.focus === 'string' && body.focus.trim() ? `\nKülön figyelj erre: ${body.focus.trim().slice(0, 300)}` : '';
  const inp = await gatherInput(body);
  if (!inp.parts.length && inp.text.replace(/\s/g, '').length < 80) {
    throw new Error('A tananyagban nincs elég feldolgozható szöveg vagy fájl (PDF, kép, Word, PowerPoint). Tölts fel fájlt, vagy illessz be szöveget.');
  }
  if (abra && !inp.images.length) {
    throw new Error('Ábraelemzéshez kép kell (JPG, PNG vagy WebP): tölts fel egy ábrát, térképet, képet vagy illusztrált tanulólapot. PDF oldalait nem tudom külön képként megmutatni.');
  }
  const system = `Magyar érettségire felkészítő tanár vagy. A megadott tananyagból feleletválasztós ${abra ? 'ÁBRAELEMZŐ ' : ''}kvízt készítesz
technikumi diákoknak, ${level} nehézségben. Szabályok:
- Pontosan ${count} kérdés, mindegyikhez pontosan 4 válaszlehetőség, ebből pontosan egy helyes (c = a helyes 0-tól számozott sorszáma).
- Csak olyat kérdezz, ami a tananyagból egyértelműen kiderül; ne találj ki adatot.
${abra
    ? `- MINDEN kérdés egy megadott képről/ábráról szóljon (térkép, grafikon, karikatúra, fotó, illusztráció): mit ábrázol, mit lehet leolvasni róla, milyen korhoz, eseményhez, folyamathoz köthető, mi a jelentése. Az img mezőbe írd a kép sorszámát (1-től: „[1. kép]”, „[2. kép]” …). A kérdés szövegében hivatkozz rá így: „Az ábra alapján…”.`
    : '- Vegyes kérdéstípusok: fogalom, évszám és sorrend, ok–okozat, személy, helyszín, (ha van) ábra vagy kép értelmezése. Ha egy kérdés egy képről szól, az img mezőbe írd a kép sorszámát (1-től), különben hagyd ki.'}
- A rossz válaszok legyenek hihetőek, de egyértelműen rosszak. A helyes válasz helye változzon kérdésről kérdésre.
- Kérdés legfeljebb 140, válasz legfeljebb 60 karakter (élő játékban telefonon olvassák).
- e: egy-két mondatos magyarázat, miért az a helyes válasz.
- title: rövid, beszédes cím a kvíznek.${focus}`;
  const contents = [{ role: 'user', parts: [...inp.parts, { text: `TANANYAG:\n${inp.text.slice(0, 60000)}\n\nKészítsd el a kvízt.` }] }];
  const raw = await gemini(system, contents, { json: QUIZ_SCHEMA, temperature: 0.6, maxTokens: 16000 });
  const out = parseLoose(raw);
  const questions = (out.questions || [])
    .filter((q: any) => q && q.q && Array.isArray(q.o) && q.o.length >= 2)
    .map((q: any) => {
      const o = q.o.slice(0, 4).map((x: any) => String(x).trim());
      const c = Math.max(0, Math.min(o.length - 1, Number(q.c) || 0));
      const ii = Number(q.img);
      const img = Number.isFinite(ii) && ii >= 1 && ii <= inp.images.length ? inp.images[ii - 1].url : (abra && inp.images.length === 1 ? inp.images[0].url : undefined);
      return { q: String(q.q).trim(), o, c, e: String(q.e || '').trim(), t: img ? 30 : 20, ...(img ? { img } : {}) };
    });
  if (!questions.length) throw new Error('Nem sikerült kérdéseket készíteni. Próbáld újra.');
  return { title: out.title || inp.title || 'Kvíz', questions };
}

// ---------- Forráselemzés: kérdések javítókulccsal ----------
const SRC_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    intro: { type: 'STRING' },
    body: { type: 'STRING' },
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: { q: { type: 'STRING' }, points: { type: 'INTEGER' }, key: { type: 'STRING' } },
        required: ['q', 'points', 'key'],
      },
    },
  },
  required: ['title', 'intro', 'questions'],
};

async function sourceQuestions(body: any) {
  const count = Math.max(2, Math.min(12, Number(body.count) || 5));
  const level = body.level === 'emelt' ? 'emelt szintű' : 'középszintű';
  const kind = body.kind === 'kerdessor' ? 'kerdessor' : 'forras';
  const inp = await gatherInput(body);
  if (typeof body.body === 'string' && body.body.trim()) inp.text = `FORRÁS SZÖVEGE:\n${body.body.slice(0, 20000)}\n\n${inp.text}`;
  if (!inp.parts.length && inp.text.replace(/\s/g, '').length < 60) throw new Error('Adj meg forrásszöveget, tölts fel képet vagy válassz tananyagot.');
  const system = `Magyar történelem- és földrajzérettségire felkészítő tanár vagy. ${kind === 'forras'
    ? 'A megadott forrás(ok)hoz (szöveg, kép, térkép, grafikon, karikatúra) érettségi típusú forráselemző feladatot készítesz.'
    : 'A megadott tananyagból nyílt végű kérdéssort (feladatlapot) készítesz, mint egy érettségi írásbeli rövid feladata.'}
Szabályok (${level}):
- Pontosan ${count} kérdés, a forrás(ok) alapján megválaszolható, egyre nehezedő sorrendben: információ kiolvasása, fogalom, ok–okozat, összefüggés, értékelés.
- Mindegyik kérdéshez pontszám (1–4) és javítókulcs (key): a teljes értékű válasz lényege, elfogadható változatok, mi ér részpontot.
- intro: rövid feladatleírás a diáknak (pl. „Olvassa el a forrást, és válaszoljon a kérdésekre!”).
- body: ${kind === 'forras' ? 'ha a forrás szöveges, add vissza a szöveget változatlanul (legfeljebb 2500 karakter); ha kép, írj 1–2 mondatos leírást a forrásról (cím, keletkezés)' : 'a tananyag legfontosabb, a kérdésekhez szükséges részletének rövid kivonata (legfeljebb 2000 karakter)'}.
- title: rövid cím. Ne találj ki adatot, ami nincs a forrásban vagy a tananyagban.`;
  const contents = [{ role: 'user', parts: [...inp.parts, { text: `${inp.text.slice(0, 60000)}\n\nKészítsd el a feladatot.` }] }];
  const out = parseLoose(await gemini(system, contents, { json: SRC_SCHEMA, temperature: 0.5, maxTokens: 8000 }));
  return {
    title: out.title || inp.title || 'Forráselemzés',
    intro: out.intro || '',
    body: out.body || '',
    images: inp.images,
    questions: (out.questions || []).filter((q: any) => q?.q).map((q: any) => ({ q: String(q.q).trim(), points: Math.max(1, Math.min(10, Number(q.points) || 2)), key: String(q.key || '').trim() })),
  };
}

const CHECK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: { type: 'ARRAY', items: { type: 'OBJECT', properties: { points: { type: 'NUMBER' }, feedback: { type: 'STRING' } }, required: ['points', 'feedback'] } },
    summary: { type: 'STRING' },
  },
  required: ['items', 'summary'],
};

async function sourceCheck(body: any, who: { kind: string; id: string }) {
  const { data: src } = await admin.from('sources').select('*').eq('id', body.source_id).maybeSingle();
  if (!src || (!src.published && who.kind !== 'teacher')) throw new Error('Nincs ilyen forrás.');
  const { data: k } = await admin.from('source_keys').select('keys').eq('source_id', src.id).maybeSingle();
  const keys: string[] = k?.keys || [];
  const qs: any[] = src.questions || [];
  const answers: string[] = Array.isArray(body.answers) ? body.answers.map((a: any) => String(a || '').slice(0, 3000)) : [];
  const imgs = await collectFiles((src.images || []).map((i: any) => ({ path: i.path, name: i.name, mime: i.mime || (/\.png$/i.test(i.path) ? 'image/png' : /\.webp$/i.test(i.path) ? 'image/webp' : 'image/jpeg') })), 8 * 1024 * 1024);
  const task = qs.map((q, i) => `${i + 1}. kérdés (${q.points || 1} pont): ${q.q}\nJavítókulcs: ${keys[i] || '(nincs megadva – szakmai tudásod alapján értékelj)'}\nA diák válasza: ${answers[i] || '(üres)'}`).join('\n\n');
  const system = `Érettségi javító tanár vagy. A diák forráselemző feladatra adott válaszait értékeled a javítókulcs alapján, igazságosan, a magyar érettségi gyakorlata szerint.
- Minden kérdésre adj pontot 0 és a kérdés pontszáma között (fél pont is lehet), és rövid, tegező, bátorító visszajelzést (1–2 mondat): mi volt jó, mi hiányzik.
- Tartalmilag helyes, de másként megfogalmazott válasz is teljes értékű. Üres válasz 0 pont.
- summary: 1–2 mondatos összegzés, mit gyakoroljon még a diák.`;
  const contents = [{ role: 'user', parts: [...imgs.parts, { text: `FORRÁS: ${src.title}\n${src.body || ''}\n\n${task}` }] }];
  const out = parseLoose(await gemini(system, contents, { json: CHECK_SCHEMA, temperature: 0.2, maxTokens: 4000 }));
  const items = qs.map((q, i) => {
    const it = (out.items || [])[i] || {};
    const max = Number(q.points) || 1;
    return { points: Math.max(0, Math.min(max, Math.round((Number(it.points) || 0) * 2) / 2)), max, feedback: String(it.feedback || '') };
  });
  const score = items.reduce((a, b) => a + b.points, 0);
  const max = items.reduce((a, b) => a + b.max, 0);
  const result = { items, summary: String(out.summary || '') };
  if (who.kind === 'student') {
    await admin.from('source_attempts').insert({ source_id: src.id, member_id: who.id, answers, result, score, max });
  }
  return { result, score, max, keys };
}


// ---------- Tananyag-adatbank: fejezetekre bontás és fejezet-kivonat ----------
const DIGEST_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    from: { type: 'INTEGER' },
    to: { type: 'INTEGER' },
    summary: { type: 'STRING' },
    chapters: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' }, from: { type: 'INTEGER' }, to: { type: 'INTEGER' },
          pages: { type: 'STRING' }, summary: { type: 'STRING' }, keywords: { type: 'ARRAY', items: { type: 'STRING' } },
          scope: { type: 'STRING' },
        },
        required: ['title', 'from', 'to', 'summary', 'scope'],
      },
    },
  },
  required: ['title', 'from', 'to', 'summary', 'chapters'],
};

const MC = { type: 'OBJECT', properties: { q: { type: 'STRING' }, o: { type: 'ARRAY', items: { type: 'STRING' } }, c: { type: 'INTEGER' } }, required: ['q', 'o', 'c'] };
const CHAPTER_SCHEMA = {
  type: 'OBJECT',
  properties: {
    outline: { type: 'ARRAY', items: { type: 'OBJECT', properties: { h: { type: 'STRING' }, points: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['h', 'points'] } },
    steps: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, text: { type: 'STRING' }, check: { type: 'ARRAY', items: MC } }, required: ['title', 'text', 'check'] } },
    concepts: { type: 'ARRAY', items: { type: 'OBJECT', properties: { t: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['t', 'x'] } },
    dates: { type: 'ARRAY', items: { type: 'OBJECT', properties: { when: { type: 'STRING' }, year: { type: 'INTEGER' }, e: { type: 'STRING' } }, required: ['when', 'year', 'e'] } },
    people: { type: 'ARRAY', items: { type: 'OBJECT', properties: { n: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['n', 'x'] } },
    places: { type: 'ARRAY', items: { type: 'OBJECT', properties: { n: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['n', 'x'] } },
    causes: { type: 'ARRAY', items: { type: 'OBJECT', properties: { cause: { type: 'STRING' }, effect: { type: 'STRING' } }, required: ['cause', 'effect'] } },
    quiz: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          q: { type: 'STRING' }, o: { type: 'ARRAY', items: { type: 'STRING' } }, c: { type: 'INTEGER' }, e: { type: 'STRING' },
          cat: { type: 'STRING' }, lvl: { type: 'STRING' }, d: { type: 'INTEGER' },
        },
        required: ['q', 'o', 'c', 'e', 'cat', 'lvl', 'd'],
      },
    },
    yt: { type: 'ARRAY', items: { type: 'STRING' } },
    periods: { type: 'ARRAY', items: { type: 'OBJECT', properties: { label: { type: 'STRING' }, from: { type: 'INTEGER' }, to: { type: 'INTEGER' }, kind: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['label', 'from', 'to', 'kind'] } },
    mindmap: { type: 'OBJECT', properties: {
      center: { type: 'STRING' },
      branches: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
        label: { type: 'STRING' }, when: { type: 'STRING' }, cat: { type: 'STRING' },
        items: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
          when: { type: 'STRING' }, t: { type: 'STRING' }, icon: { type: 'STRING' }, x: { type: 'STRING' },
          who: { type: 'STRING' }, why: { type: 'STRING' }, result: { type: 'STRING' }, key: { type: 'BOOLEAN' },
        }, required: ['t', 'icon', 'x'] } },
      }, required: ['label', 'cat', 'items'] } },
      links: { type: 'ARRAY', items: { type: 'OBJECT', properties: { a: { type: 'STRING' }, b: { type: 'STRING' }, rel: { type: 'STRING' } }, required: ['a', 'b', 'rel'] } },
    }, required: ['center', 'branches', 'links'] },
    cornell: { type: 'OBJECT', properties: {
      rows: { type: 'ARRAY', items: { type: 'OBJECT', properties: { cue: { type: 'STRING' }, q: { type: 'ARRAY', items: { type: 'STRING' } }, notes: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['cue', 'q', 'notes'] } },
      summary: { type: 'STRING' },
    }, required: ['rows', 'summary'] },
  },
  required: ['outline', 'steps', 'concepts', 'dates', 'people', 'places', 'causes', 'quiz', 'yt', 'periods', 'mindmap', 'cornell'],
};

function cleanMC(q: any) {
  const o = (Array.isArray(q?.o) ? q.o : []).slice(0, 4).map((x: any) => String(x).trim()).filter(Boolean);
  if (!q?.q || o.length < 2) return null;
  return { ...q, q: String(q.q).trim(), o, c: Math.max(0, Math.min(o.length - 1, Number(q.c) || 0)) };
}

async function digest(body: any) {
  const id = String(body.material_id || '');
  const { data: have } = await admin.from('material_digests').select('data').eq('material_id', id).maybeSingle();
  if (have && !body.force) return have.data;
  const mp = await materialParts(id);
  if (!mp.parts.length && mp.text.replace(/\s/g, '').length < 200) throw new Error('Ebben a tananyagban nincs feldolgozható fájl vagy szöveg.');
  const system = `Magyar történelem- és földrajzérettségire felkészítő tanár vagy. A megadott, LEKTORÁLT tananyagot (témakör-összefoglaló) fejezetekre bontod
úgy, ahogy a dokumentum maga tagolódik (fejezetcímek, alcímek). Szabályok:
- chapters: a dokumentum fejezetei/leckéi a megjelenés sorrendjében (általában 4–12 db). title: a dokumentum saját címe az adott részhez.
- from / to: a fejezet által tárgyalt időszak eleje és vége évszámként (Kr. e. negatív szám, pl. Kr. e. 3000 = -3000). Ha egy évre szól, from = to.
- pages: a fejezet oldalai a PDF-ben (pl. „3–5”), ha megállapítható.
- summary: 1–2 mondatos összefoglaló. keywords: 3–6 kulcsszó.
- scope: „magyar”, ha a fejezet a magyar történelemről szól, „egyetemes”, ha az egyetemes (világ)történelemről, „vegyes”, ha mindkettőről, „egyeb”, ha egyikről sem (pl. állampolgári ismeretek, földrajz).
- A dokumentum egészére: title, from, to, summary (2–3 mondat).
- Csak a dokumentum tartalmára támaszkodj, ne találj ki semmit.`;
  const contents = [{ role: 'user', parts: [...mp.parts, { text: `${mp.text.slice(0, 60000)}\n\nBontsd fejezetekre a tananyagot.` }] }];
  const out = parseLoose(await gemini(system, contents, { json: DIGEST_SCHEMA, temperature: 0.2, maxTokens: 6000 }));
  const data = {
    title: out.title || mp.meta.title, from: Number(out.from) || 0, to: Number(out.to) || 0, summary: String(out.summary || ''),
    chapters: (out.chapters || []).filter((c: any) => c?.title).map((c: any, i: number) => ({
      idx: i, title: String(c.title).trim(), from: Number(c.from) || 0, to: Number(c.to ?? c.from) || 0,
      pages: c.pages ? String(c.pages) : '', summary: String(c.summary || ''), keywords: (c.keywords || []).slice(0, 6).map(String),
      scope: ['magyar', 'egyetemes', 'vegyes'].includes(c.scope) ? c.scope : 'egyeb',
    })),
  };
  if (!data.chapters.length) throw new Error('Nem sikerült fejezeteket találni. Próbáld újra.');
  await admin.from('material_digests').upsert({ material_id: id, data });
  if (body.force) await admin.from('material_chapters').delete().eq('material_id', id);
  return data;
}

async function chapter(body: any) {
  const id = String(body.material_id || '');
  const idx = Number(body.idx) || 0;
  const { data: have } = await admin.from('material_chapters').select('data').eq('material_id', id).eq('idx', idx).maybeSingle();
  const full = typeof body.fulltext === 'string' ? body.fulltext.slice(0, 45000) : '';
  // újragenerálás, ha most van pontos PDF-szöveg, de a meglévő feldolgozás nélküle készült (pl. kapcsolt PDF, javított fejezetkivágás)
  if (have && !body.force && (full.length < 400 || (have.data?.v === 2 && have.data?.fromPdfText))) return have.data;
  const dg = await digest({ material_id: id });
  // alfejezet (a tankönyv x.y.z pontja): idx = 1000 + fejezet*50 + alfejezet
  let ch = dg.chapters?.[idx];
  if (idx >= 1000) {
    const parent = dg.chapters?.[Math.floor((idx - 1000) / 50)];
    const sub = parent?.subs?.[(idx - 1000) % 50];
    ch = sub ? { ...parent, title: sub.label, from: sub.from, to: sub.to, pages: `${sub.p0}–${sub.p1}`, scope: sub.scope } : undefined;
  }
  if (!ch) throw new Error('Nincs ilyen fejezet.');
  const mp = await materialParts(id);
  // általános iskolai (5–8. évfolyamos) tananyag: a korosztálynak szóló, egyszerűbb feldolgozás
  const kid = mp.meta.level === 'alt';
  const system = kid ? `Általános iskolai történelem- és földrajztanár vagy, aki 10–14 éves (5–8. osztályos) gyerekeknek magyaráz a 2020-as NAT-kerettanterv szerint.
A megadott tananyag EGYETLEN témakörét dolgozod fel egy gyerek egyéni tanulásához: „${ch.title}”. Csak ennek a témakörnek a tartalmát használd, ne mondj neki ellent, ne találj ki adatot, és ne menj túl az általános iskolai szinten.
Rövid mondatokkal, barátságosan, tegezve írj; a nehéz szavakat magyarázd meg; hozz hétköznapi példákat és hasonlatokat.
- outline: a témakör vázlata 3–6 címmel (h), mindegyik alatt 2–5 rövid vázlatponttal.
- steps: a témakör lépésről lépésre, 4–7 lépésben. text: 60–120 szavas, gyerekeknek szóló magyarázat (markdown, **félkövér** a kulcsszavaknak).
  check: lépésenként 2 egyszerű ellenőrző feleletválasztós kérdés (4 válasz, c = a helyes 0-tól számozott sorszáma).
- concepts: a témakör fogalmai egyszerű, egymondatos meghatározással (5–15 db). dates: az évszámok (when: ahogy írjuk; year: szám, Kr. e. negatív; e: az esemény). Földrajznál maradhat üres.
- people: személyek egy mondattal. places: helyszínek egy mondattal (topográfia). causes: 3–6 egyszerű ok–okozati kapcsolat.
- quiz: 12–16 feleletválasztós gyakorló kérdés a témakörből (4 válasz, egy helyes; e: rövid magyarázat). cat: evszam | fogalom | szemely | topografia | kronologia | egyeb.
  lvl: mindig kozep. d: nehézség 1 = könnyű, 2 = közepes, 3 = nehezebb; főleg könnyű és közepes.
- yt: 3 YouTube-keresőkifejezés magyarul, amivel a témához gyerekeknek szóló magyarázó videó található (pl. „honfoglalás 5. osztály történelem”).` : `Magyar történelem- és földrajzérettségire felkészítő tanár vagy. A megadott LEKTORÁLT tananyag EGYETLEN fejezetét dolgozod fel
egy diák egyéni tanulásához: „${ch.title}”${ch.pages ? ` (${ch.pages}. oldal)` : ''}. Csak ennek a fejezetnek a tartalmát használd, és ne mondj neki ellent; ne találj ki adatot.
- outline: a fejezet TELJES vázlata a dokumentum sorrendjében, 3–10 címmel (h), mindegyik alatt 2–7 tömör vázlatponttal; minden alfejezet szerepeljen.
- steps: a fejezet lépésről lépésre, 4–8 lépésben, a dokumentum sorrendjében. text: 80–160 szavas, tegező, érthető magyarázat (markdown, **félkövér** a kulcsszavaknak).
  check: lépésenként 2 ellenőrző feleletválasztós kérdés (4 válasz, c = a helyes 0-tól számozott sorszáma).
- concepts: a fejezet fogalmai rövid meghatározással (5–20 db). dates: az évszámok (when: ahogy írjuk, pl. „1222” vagy „Kr. e. 776”; year: szám, Kr. e. negatív; e: az esemény).
- people: személyek egy mondattal. places: helyszínek egy mondattal (topográfia). causes: 3–8 ok–okozati kapcsolat.
- quiz: 15–20 feleletválasztós kérdés a fejezetből (4 válasz, egy helyes; e: rövid magyarázat). cat: evszam | fogalom | szemely | topografia | kronologia | egyeb.
  lvl: kozep vagy emelt (érettségi szint). d: nehézség 1 = könnyű, 2 = közepes, 3 = nehéz. Vegyes nehézségben.
- yt: 3 YouTube-keresőkifejezés magyarul, amivel a témához jó magyarázó videó található (pl. „Aranybulla 1222 történelem érettségi”).`;
  const where = ch.pages ? ` (a dokumentum ${ch.pages}. oldalain)` : '';
  const task = `Dolgozd fel ezt a fejezetet: ${ch.title}${where}.
A fejezet MINDEN tartalmát dolgozd fel, ami a dokumentumban van: minden alfejezetet, adatot, nevet, évszámot, időszakot, fogalmat és összefüggést.
Semmi ne maradjon ki (pl. ha több kormány, uralkodó vagy szakasz szerepel, mindegyik kerüljön bele az évszámaival). Ne a szöveget rövidítsd: rendszerezd.
A vázlat (outline) fedje le a fejezet egész szövegét a dokumentum sorrendjében, akár 8–12 címmel is.
- periods: a téma IDŐSZALAGJA időrendben: a korszak határai (a teljes korszak, kind: korszak), a szakaszai (kind: szakasz), a kormányok / uralkodók / vezetők hivatali ideje (kind: kormany, label pl. „Bethlen István miniszterelnök”), a fontos események (kind: esemeny, from = to). x: egy rövid mondat. Évek: szám, Kr. e. negatív.
- mindmap: GONDOLATTÉRKÉP a fejezethez. center: a FEJEZET témája a FEJEZET saját időhatáraival (ne a teljes korszakéval, ha a fejezet csak egy részét tárgyalja; pl. „A Horthy-rendszer kialakulása és konszolidációja (1920–1931)”).
  branches: 4–6 fő ág IDŐRENDBEN; label: rövid cím (évszám NÉLKÜL), when: az időszak; cat: politika | gazdasag | tarsadalom | konfliktus | kultura | allam.
  Ha a fejezet egy rendszer jellegéről is szól, legyen egy „A rendszer jellege” ág is (pl. király nélküli királyság, kormányzói jogkör, korlátozott parlamentarizmus, korlátozott választójog, nyílt szavazás vidéken).
  items: az ág elemei időrendben: when (évszám/dátum), t: KULCSSZAVAS, 2–6 szavas cím (évszámot ne ismételj benne), icon: EGY illő emoji (pl. 🗳️ választás, 🎓 egyetem, 🌾 föld, 👑 király, 🤝 megállapodás, 🏛️ parlament/párt, 💰 kölcsön, 🏦 bank, 🪙 pénz, 📉 válság),
  x: 1–2 mondatos magyarázat, who: kik (ha van), why: mi volt a célja/oka, result: mi lett a következménye, key: true a 5–8 legfontosabb, „gyors áttekintésbe” való elemnél.
  links: 4–8 ok-okozati kapcsolat az elemek között (a és b: az elemek t címe pontosan), rel: rövid kapcsolat, pl. „lehetővé tette”, „hozzájárult”, „következménye”, „megszakította”.
  Használj pontos szakkifejezéseket (pl. 1920: NEMZETGYŰLÉSI választások; IV. Károly két visszatérési kísérlete = királypuccsok; 250 millió ARANYKORONÁS népszövetségi kölcsön; 1929: a gazdasági világválság kezdete; 1931: Bethlen LEMONDÁSA).
- cornell: RÉSZLETES Cornell-jegyzet a tanuláshoz, a dokumentum teljes tartalmából. rows: a fejezet minden fő része egy sor (6–12 sor).
  cue: a bal oszlop kulcsszava (cím + időszak, pl. „Bethlen-kormány (1921–1931)”). q: 2–3 felidéző kérdés („Miért…?”, „Mi volt…?”, „Sorold fel…!”, „Mikor…?”).
  notes: a jobb oszlop RÉSZLETES jegyzete tömör pontokban (5–12 pont soronként), minden évszámmal, névvel, adattal, ami a szövegben van – a diák ebből tanul az érettségire.
  summary: 3–5 mondatos összefoglalás a korszakhatárokkal és a legfontosabb összefüggésekkel.`;
  const contents = [{ role: 'user', parts: full
    ? [{ text: `A FEJEZET PONTOS SZÖVEGE A TANANYAGBÓL (ebből dolgozz, minden tartalma kerüljön bele):\n\n${full}\n\n${task}` }]
    : [...mp.parts, { text: `${mp.text.slice(0, 60000)}\n\n${task}` }] }];
  const out = parseLoose(await gemini(system, contents, { json: CHAPTER_SCHEMA, temperature: 0.25, maxTokens: 32000 }));
  const data = {
    title: ch.title, from: ch.from, to: ch.to,
    outline: (out.outline || []).filter((x: any) => x?.h),
    steps: (out.steps || []).filter((x: any) => x?.text).map((s: any) => ({ title: String(s.title || ''), text: String(s.text), check: (s.check || []).map(cleanMC).filter(Boolean) })),
    concepts: out.concepts || [], dates: (out.dates || []).sort((a: any, b: any) => (Number(a.year) || 0) - (Number(b.year) || 0)),
    people: out.people || [], places: out.places || [], causes: out.causes || [],
    quiz: (out.quiz || []).map(cleanMC).filter(Boolean).map((q: any) => ({
      ...q, e: String(q.e || ''), cat: ['evszam', 'fogalom', 'szemely', 'topografia', 'kronologia'].includes(q.cat) ? q.cat : 'egyeb',
      lvl: q.lvl === 'emelt' ? 'emelt' : 'kozep', d: Math.max(1, Math.min(3, Number(q.d) || 2)),
    })),
    yt: (out.yt || []).slice(0, 4).map(String),
    periods: (out.periods || []).filter((p: any) => p?.label && Number.isFinite(Number(p.from))).map((p: any) => ({ label: String(p.label), from: Number(p.from), to: Number(p.to ?? p.from), kind: ['korszak', 'szakasz', 'kormany', 'esemeny'].includes(p.kind) ? p.kind : 'esemeny', x: String(p.x || '') })).sort((a: any, b: any) => a.from - b.from || b.to - a.to),
    mindmap: out.mindmap?.branches?.length ? out.mindmap : null,
    cornell: out.cornell?.rows?.length ? { rows: out.cornell.rows.map((r: any) => ({ cue: String(r.cue || ''), q: (r.q || []).map(String), notes: (r.notes || []).map(String) })), summary: String(out.cornell.summary || '') } : null,
    fromPdfText: !!full, v: 2,
  };
  await admin.from('material_chapters').upsert({ material_id: id, idx, data });
  return data;
}


// ---------- Szóbeli érettségi: tételek kidolgozása és a felelet értékelése ----------
const ORAL_LIST_SCHEMA = {
  type: 'OBJECT',
  properties: { topics: { type: 'ARRAY', items: { type: 'OBJECT', properties: { idx: { type: 'INTEGER' }, title: { type: 'STRING' }, theme: { type: 'STRING' }, pages: { type: 'STRING' } }, required: ['idx', 'title'] } } },
  required: ['topics'],
};
const NX = { type: 'ARRAY', items: { type: 'OBJECT', properties: { n: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['n', 'x'] } };
const ORAL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' }, theme: { type: 'STRING' }, task: { type: 'STRING' },
    points: { type: 'ARRAY', items: { type: 'STRING' } },
    sections: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, minutes: { type: 'NUMBER' }, keywords: { type: 'ARRAY', items: { type: 'STRING' } }, text: { type: 'STRING' }, part: { type: 'STRING' } }, required: ['title', 'minutes', 'keywords', 'text'] } },
    concepts: NX, dates: NX, people: NX, places: NX,
    sources: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, use: { type: 'STRING' } }, required: ['title', 'use'] } },
    tips: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['title', 'task', 'points', 'sections', 'concepts', 'dates', 'people', 'places', 'sources', 'tips'],
};

async function oralList(body: any) {
  const mp = await materialParts(String(body.material_id || ''));
  const system = `Magyar történelemtanár vagy. A megadott dokumentum a szóbeli érettségi tételeit tartalmazza. Sorold fel a tételeket a dokumentum sorrendjében:
idx (a tétel sorszáma 1-től), title (a tétel címe, ahogy a dokumentumban áll), theme (a témakör, ha szerepel), pages (oldalak, ha megállapítható). Ne találj ki tételt.`;
  const contents = [{ role: 'user', parts: [...mp.parts, { text: `${mp.text.slice(0, 60000)}\n\nSorold fel a tételeket.` }] }];
  const out = parseLoose(await gemini(system, contents, { json: ORAL_LIST_SCHEMA, temperature: 0.1, maxTokens: 4000 }));
  return { topics: (out.topics || []).filter((t: any) => t?.title) };
}

async function oralTopic(body: any) {
  const mp = await materialParts(String(body.material_id || ''));
  const level = body.level === 'emelt' ? 'emelt' : 'kozep';
  const title = String(body.title || '').slice(0, 300);
  const system = `Magyar történelemtanár vagy, ${level === 'emelt' ? 'emelt' : 'közép'}szintű szóbeli érettségire készítesz fel diákokat. A diáknak a tételből kb. 12 percig kell önállóan, folyamatosan beszélnie.
A megadott (tanár által feltöltött) dokumentumból dolgozd fel EZT a tételt: „${title}”. Csak a dokumentumra és a biztos tankönyvi tudásra támaszkodj, ne találj ki adatot.
- task: a tétel feladata (a „kérdés”), points: a „Válaszában térjen ki…” szempontok listája (ha a dokumentumban van, szó szerint; ha nincs, 4–6 tipikus szempont).
- sections: a 12 perces felelet útja 5–7 szakaszban: Bevezetés (kb. 1 perc) → a szempontok sorban → a forrás(ok) bevonása → Összegzés (kb. 1 perc). minutes: percek, összesen 12. keywords: szakaszonként 3–6 kulcsszó (évszám, fogalom, név). text: a szakasz kidolgozott, élőszóban elmondható szövege, egyszerű, jól megjegyezhető mondatokkal (szakaszonként 80–220 szó).
- part: ha a tétel két részből áll („A)” és „B)” feladat, pl. földrajzban), minden szakasznál add meg, melyik részhez tartozik: "A" vagy "B" (a bevezetés az A-hoz, az összegzés a B-hez tartozik; a szakaszok sorrendje: előbb minden A, utána minden B). Ha a tétel egyrészes, mindenhol "A".
- concepts, dates, people, places: a tétel fogalmai, évszámai, személyei, helyszínei rövid magyarázattal (n = név/évszám, x = magyarázat).
- sources: a tételhez tartozó források (kép, térkép, szöveg, ábra) címe és hogy hogyan érdemes beépíteni a feleletbe (use).
- tips: 3–5 tanács, hogyan lehet könnyen megjegyezni (emlékeztető, rövidítés, ok–okozati lánc).`;
  const contents = [{ role: 'user', parts: [...mp.parts, { text: `${mp.text.slice(0, 60000)}\n\nDolgozd fel ezt a tételt: ${title}` }] }];
  const out = parseLoose(await gemini(system, contents, { json: ORAL_SCHEMA, temperature: 0.3, maxTokens: 16000 }));
  const data = {
    task: String(out.task || ''), points: (out.points || []).map(String),
    sections: (out.sections || []).filter((x: any) => x?.title).map((x: any) => ({ title: String(x.title), minutes: Math.max(0.5, Math.min(5, Number(x.minutes) || 2)), keywords: (x.keywords || []).slice(0, 8).map(String), text: String(x.text || ''), part: String(x.part || 'A').toUpperCase().startsWith('B') ? 'B' : 'A' })),
    concepts: out.concepts || [], dates: out.dates || [], people: out.people || [], places: out.places || [], sources: out.sources || [], tips: (out.tips || []).map(String),
  };
  const row: any = { idx: Number(body.idx) || 0, title: out.title || title, theme: out.theme || body.theme || null, level, data, material_id: body.material_id, updated_at: new Date().toISOString() };
  if (body.subject === 'tortenelem' || body.subject === 'foldrajz') row.subject = body.subject;
  else if (mp.meta?.subject) row.subject = mp.meta.subject;
  if (body.topic_id) {
    const { data: up, error } = await admin.from('oral_topics').update(row).eq('id', body.topic_id).select('id').single();
    if (error) throw new Error(error.message);
    return { id: up.id, ...row };
  }
  const { data: ins, error } = await admin.from('oral_topics').insert(row).select('id').single();
  if (error) throw new Error(error.message);
  return { id: ins.id, ...row };
}


// ---------- Szóbeli tétel teljes kidolgozása: kutatás (webes ellenőrzés) + 12 perces felelet + jegyzetek ----------
const ORAL_FULL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    sections: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      title: { type: 'STRING' }, minutes: { type: 'NUMBER' }, part: { type: 'STRING' }, keywords: { type: 'ARRAY', items: { type: 'STRING' } },
      covers: { type: 'ARRAY', items: { type: 'INTEGER' } }, text: { type: 'STRING' },
    }, required: ['title', 'minutes', 'keywords', 'covers', 'text'] } },
    outline: CHAPTER_SCHEMA.properties.outline,
    periods: CHAPTER_SCHEMA.properties.periods,
    mindmap: CHAPTER_SCHEMA.properties.mindmap,
    cornell: CHAPTER_SCHEMA.properties.cornell,
    concepts: NX, dates: NX, people: NX, places: NX,
    factcheck: { type: 'ARRAY', items: { type: 'OBJECT', properties: { claim: { type: 'STRING' }, ok: { type: 'BOOLEAN' }, note: { type: 'STRING' } }, required: ['claim', 'ok', 'note'] } },
  },
  required: ['sections', 'outline', 'periods', 'mindmap', 'cornell', 'concepts', 'dates', 'people', 'places', 'factcheck'],
};

const TRUSTED = 'Előnyben részesítendő források: egyetemi és akadémiai kiadványok, szakkönyvek, tankönyvek (OH/OFI, Mozaik, Nemzeti Tankönyvkiadó), szakfolyóiratok (Századok, Történelmi Szemle, Rubicon, BBC History magyar kiadás, Magyar Tudomány, Földrajzi Közlemények, Földrajzi Értesítő, Természet Világa), közgyűjtemények és adatbázisok (Arcanum, MEK, Nemzeti Örökség Intézete, KSH, Eurostat, NASA, USGS, ENSZ, Világbank), az Oktatási Hivatal érettségi anyagai. Kerüld a fórumokat, közösségi oldalakat, iskolai házi jegyzetoldalakat, és a Wikipédiát ne használd egyedüli forrásként.';

// ---------- Földrajz: a középiskolai tankönyvek leckéi és az OH-feladatgyűjtemény a tételhez ----------
const SITE = 'https://korter-erettsegi.github.io/';
// tankönyvi oldal vagy leckeszöveg a zárt tárhelyről; az átköltöztetés végéig a honlapról is megkeresi
async function konyvLap(ut: string): Promise<Uint8Array | null> {
  const b = await fajlBajtok(ut); if (b) return b;
  const r = await fetch(SITE + ut); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
}
const GEO_BOOKS = ['ecf3e58d-ab96-4112-a15b-ef89eda21471', '92db1fb3-5a0c-4515-9509-e115fd3d59f6', 'a14e4215-6740-4b45-b69d-1f7ef9e92969'];
const GEO_STOP = new Set(['földr', 'magya', 'jelle', 'bemut', 'kapcs', 'tétel', 'válas', 'térje', 'mutas', 'fogal', 'segít', 'forrá', 'példá', 'ismer', 'helyz', 'alapj', 'szere', 'hogya', 'milye', 'továb', 'egyik', 'között', 'alatt']);
const gstems = (s: string) => new Set((String(s || '').toLowerCase().match(/[a-záéíóöőúüű]{5,}/g) || []).map((w) => w.slice(0, 5)).filter((w) => !GEO_STOP.has(w)));
async function geoContext(t: any) {
  const d = t.data || {};
  // a tétel két része (A, B) külön is keresünk, hogy mindkettőhöz jusson lecke
  const parts = String(t.title || '').split(/·|\bB\)/).map((x) => x.replace(/^\s*A\)\s*/, ''));
  const want = gstems(`${t.title} ${d.task || ''} ${(d.points || []).join(' ')}`);
  const titleStems = parts.map((x) => gstems(x));
  const { data: digs } = await admin.from('material_digests').select('material_id,data').in('material_id', GEO_BOOKS);
  const subs: any[] = [];
  for (const g of digs || []) for (const c of g.data?.chapters || []) for (const sb of c.subs || []) if (sb.json) subs.push(sb);
  const score = (sb: any, ws: Set<string>) => [...gstems(`${sb.label} ${sb.title || ''}`)].filter((w) => ws.has(w)).length;
  const picked = new Map<string, any>();
  for (const ts of titleStems) {
    subs.map((sb) => ({ sb, sc: score(sb, ts) * 3 + score(sb, want) })).filter((x) => x.sc >= 3).sort((a, b) => b.sc - a.sc).slice(0, 3)
      .forEach((x) => picked.set(x.sb.json, x.sb));
  }
  let lessons = '';
  for (const sb of [...picked.values()].slice(0, 6)) {
    try {
      const js = await konyvLap(sb.json).then((b) => (b ? JSON.parse(new TextDecoder().decode(b)) : null));
      const txt = (js?.lines || []).map((l: any) => l.t).join('\n').replace(/-\n(?=[a-záéíóöőúüű])/g, '').slice(0, 7000);
      if (txt) lessons += `\n\n### Tankönyvi lecke ${sb.num || ''} ${sb.label}\n${txt}`;
    } catch { /* a lecke most nem érhető el */ }
  }
  // OH földrajz feladatgyűjtemény (megoldásokkal): a témához illő fejezetek
  const { data: gy } = await admin.from('materials').select('id,title').eq('subject', 'foldrajz').ilike('title', 'OH Foldrajz gyujtemeny%');
  const { data: gyd } = await admin.from('material_digests').select('material_id,data').in('material_id', (gy || []).map((x: any) => x.id));
  const chs: any[] = [];
  for (const g of gyd || []) for (const c of g.data?.chapters || []) {
    const sc = [...gstems(`${c.title} ${(c.keywords || []).join(' ')} ${c.summary || ''}`)].filter((w) => want.has(w)).length;
    if (sc >= 2) chs.push({ sc, mid: g.material_id, c, title: (gy || []).find((x: any) => x.id === g.material_id)?.title });
  }
  chs.sort((a, b) => b.sc - a.sc);
  let gyText = chs.slice(0, 5).map((x) => `- ${x.title} – ${x.c.title} (${x.c.pages || ''} o.): ${x.c.summary || ''}`).join('\n');
  // a legjobban illő gyűjteményfüzet szövege (feladatok + megoldások), korlátozott terjedelemben
  const best = chs[0]?.mid;
  if (best) { try { gyText += `\n\n${(await materialParts(best)).text.slice(0, 15000)}`; } catch { /* nincs szöveg */ } }
  return { lessons: lessons.slice(0, 32000), gy: gyText, n: picked.size };
}

async function oralResearch(body: any) {
  const { data: t } = await admin.from('oral_topics').select('*').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  const d = t.data || {};
  const geo = t.subject === 'foldrajz';
  const system = `${geo ? 'Földrajz' : 'Történelem'}tanár és szakmai lektor vagy. Egy szóbeli érettségi tétel kidolgozását készíted elő: ellenőrizd a tényeket és gyűjtsd össze, ami a 12 perces feleléshez kell.
Használd a Google-keresést, és csak megbízható, valós forrásokra támaszkodj. ${TRUSTED}
Írj magyarul, tömör jegyzetet ezekkel a részekkel:
## Ellenőrzött tények – a szempontok sorrendjében, pontos évszámokkal, nevekkel, adatokkal${geo ? ' (adatoknál az évszám és a forrás, pl. KSH 2023)' : ''}.
## Javítandó a meglévő kidolgozásban – minden téves, pontatlan vagy értelmetlen állítás és a helyes változat.
## Magyarázatok – amit egy diák nehezen ért, egyszerűen elmagyarázva.
## Bővítés a 12 perchez – fontos tartalom, ami a szempontokhoz kell, de a meglévő kidolgozásból hiányzik.`;
  const gc = geo ? await geoContext(t) : null;
  const ref0 = `TÉTEL: ${t.title}\nFeladat: ${d.task || ''}\nSzempontok (a felelet-értékelő ezeket nézi):\n${(d.points || []).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}\n\nMEGLÉVŐ KIDOLGOZÁS:\n${(d.sections || []).map((x: any) => `### ${x.title}\n${x.text}`).join('\n\n').slice(0, 20000)}`;
  const ref = gc ? `${ref0}\n\nA KÖZÉPISKOLAI FÖLDRAJZ TANKÖNYVEK (OH, 9–11.) IDEVÁGÓ LECKÉI – ez az elsődleges tananyag, ehhez igazodj:${gc.lessons || ' (nem található)'}\n\nOH FÖLDRAJZ FELADATGYŰJTEMÉNY (megoldásokkal):\n${gc.gy || '(nem található)'}` : ref0;
  const meta: any = {};
  const notes = await gemini(system, [{ role: 'user', parts: [{ text: ref }] }], { temperature: 0.2, maxTokens: 8000, search: true, meta, prefer: ['gemini-3.5-flash', 'gemini-flash-latest'] });
  const chunks = meta.grounding?.groundingChunks || [];
  const sources = chunks.map((c: any) => ({ title: String(c?.web?.title || c?.web?.domain || ''), uri: String(c?.web?.uri || '') })).filter((x: any) => x.uri).slice(0, 25);
  const queries = (meta.grounding?.webSearchQueries || []).slice(0, 12);
  const research = { notes: notes.slice(0, 30000), sources, queries, at: new Date().toISOString() };
  const { error } = await admin.from('oral_topics').update({ data: { ...d, research }, updated_at: new Date().toISOString() }).eq('id', t.id);
  if (error) throw new Error(error.message);
  return { ok: true, sources: sources.length };
}

async function oralFull(body: any) {
  const { data: t } = await admin.from('oral_topics').select('*').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  const d = t.data || {};
  const geo = t.subject === 'foldrajz';
  let docText = '';
  if (t.material_id) { try { docText = (await materialParts(t.material_id)).text.slice(0, 25000); } catch { /* nincs forrásdokumentum */ } }
  const points = (d.points || []).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n');
  const gc = geo ? await geoContext(t) : null;
  const system = `${geo ? 'Földrajz' : 'Történelem'}tanár vagy, ${t.level === 'emelt' ? 'emelt' : 'közép'}szintű szóbeli érettségire készítesz fel. Elkészíted a tétel MINTAFELELETÉT és a hozzá tartozó tanulási jegyzeteket.
ALAPELVEK:
- A prioritás a meglévő kidolgozás és a felelet-értékelő SZEMPONTJAI: a felelet minden szempontot fejtsen ki részletesen, a szempontok sorrendjében.
- Csak ellenőrzött tényt írj: a KUTATÁSI JEGYZET ellenőrzött tényeit és javításait kötelező átvenni; ami a jegyzet szerint téves, azt ne írd le. Ha valami bizonytalan, hagyd ki.
- Használd a tétel forrásdokumentumát és forrásait (kép, térkép, szöveg, ábra) is: a feleletben mondd ki, hogyan használod a forrást.${geo ? `
- FÖLDRAJZ: a tétel forrásdokumentuma (a tanár által feltöltött tételsor) a MEGOLDÓKULCS – a benne lévő elvárt válaszokat, adatokat és szempontokat kötelező lefedni, és nem mondhatsz nekik ellent.
  A tartalmat a feltöltött KÖZÉPISKOLAI FÖLDRAJZ TANKÖNYVEK (OH 9., 10., 11.) leckéiből és az OH földrajz feladatgyűjteményből állítsd elő: az ő fogalmaikat, adataikat, magyarázataikat és példáikat használd; ami ezekben nincs, azt csak akkor írd, ha a kutatási jegyzet ellenőrizte.` : ''}
FELADAT:
- sections: a 12 perces, élőszóban elmondható felelet, 6–9 szakaszban, egyes szám első személyben, választékos, de diák által elmondható nyelven.
  Bevezetés (kb. 1 perc: a téma elhelyezése térben és időben) → a szempontok kifejtése (szakaszonként 1–2 szempont) → a forrás(ok) bevonása → Összegzés (kb. 1 perc, értékelés, összefüggés).
  minutes: a szakasz becsült ideje, ÖSSZESEN 12 perc (beszédtempó kb. 120 szó/perc: a teljes szöveg 1350–1600 szó). text: a szakasz teljes, kimondható szövege.
  covers: mely szempontokat fejti ki a szakasz (a szempontok sorszáma 1-től). keywords: 3–6 kulcsszó. part: ${geo ? '„A” vagy „B” (a tétel két része; előbb az A, utána a B)' : 'üresen hagyható'}.
- outline: a felelet vázlata (címek + tömör pontok), periods: időszalag (korszak, szakaszok, ${geo ? 'fontos adatok évei' : 'uralkodók/kormányok'}, események; Kr. e. negatív)${geo ? ' – ha a témának nincs időbelisége, lehet üres' : ''}.
- mindmap: gondolattérkép (center: a tétel témája${geo ? '' : ' a pontos időhatárokkal'}; 4–6 ág időrendben vagy logikai sorrendben, cat: politika | gazdasag | tarsadalom | konfliktus | kultura | allam; elemek: when, rövid t, icon emoji, x, who, why, result, key) és links (ok–okozat, rel).
- cornell: részletes Cornell-jegyzet (sorok: cue + 2–3 kérdés + 5–12 részletes pont; summary 3–5 mondat).
- concepts, dates, people, places: n + x (rövid magyarázat).
- factcheck: 8–15 kulcsállítás a feleletből (évszám, adat, név) és hogy a kutatás alátámasztja-e (ok), note: honnan / mit kellett javítani.`;
  const ctx = `TÉTEL: ${t.title}\nFeladat: ${d.task || ''}\nSZEMPONTOK (a felelet-értékelő ezeket kéri számon):\n${points}\n\nMEGLÉVŐ KIDOLGOZÁS:\n${(d.sections || []).map((x: any) => `### ${x.title}\n${x.text}`).join('\n\n').slice(0, 15000)}\n\nA TÉTEL FORRÁSAI:\n${(d.sources || []).map((x: any) => `- ${x.title}: ${x.use}`).join('\n')}\n\nKUTATÁSI JEGYZET (webes ellenőrzés):\n${d.research?.notes || '(nincs – csak biztos tankönyvi tudást használj)'}\n\nA TÉTEL FORRÁSDOKUMENTUMA${geo ? ' (MEGOLDÓKULCS)' : ''}:\n${docText || '(nincs)'}${gc ? `\n\nKÖZÉPISKOLAI FÖLDRAJZ TANKÖNYVEK (OH) – A TÉTELHEZ TARTOZÓ LECKÉK:${gc.lessons || ' (nem található)'}\n\nOH FÖLDRAJZ FELADATGYŰJTEMÉNY (megoldásokkal):\n${gc.gy || '(nem található)'}` : ''}`;
  const out = parseLoose(await gemini(system, [{ role: 'user', parts: [{ text: ctx }] }], { json: ORAL_FULL_SCHEMA, temperature: 0.3, maxTokens: 30000, prefer: ['gemini-3.5-flash', 'gemini-flash-latest'] }));
  const sections = (out.sections || []).filter((x: any) => x?.text).map((x: any) => ({
    title: String(x.title), minutes: Math.max(0.5, Math.min(4, Number(x.minutes) || 1.5)), part: String(x.part || '').toUpperCase().slice(0, 1),
    keywords: (x.keywords || []).slice(0, 8).map(String), covers: (x.covers || []).map(Number).filter((n: number) => n > 0), text: String(x.text),
  }));
  if (sections.length < 4) throw new Error('A kidolgozás hiányos lett, próbáld újra.');
  const words = sections.reduce((n: number, x: any) => n + x.text.split(/\s+/).length, 0);
  const full = {
    outline: (out.outline || []).filter((x: any) => x?.h),
    periods: (out.periods || []).filter((p: any) => p?.label && Number.isFinite(Number(p.from))).map((p: any) => ({ label: String(p.label), from: Number(p.from), to: Number(p.to ?? p.from), kind: ['korszak', 'szakasz', 'kormany', 'esemeny'].includes(p.kind) ? p.kind : 'esemeny', x: String(p.x || '') })).sort((a: any, b: any) => a.from - b.from || b.to - a.to),
    mindmap: out.mindmap?.branches?.length ? out.mindmap : null,
    cornell: out.cornell?.rows?.length ? out.cornell : null,
    factcheck: (out.factcheck || []).map((f: any) => ({ claim: String(f.claim), ok: !!f.ok, note: String(f.note || '') })),
    words, at: new Date().toISOString(), v: 1, ...(gc ? { geoLessons: gc.n } : {}),
  };
  const data = {
    ...d,
    sections_old: d.sections_old || d.sections,
    sections,
    concepts: out.concepts?.length ? out.concepts : d.concepts, dates: out.dates?.length ? out.dates : d.dates,
    people: out.people?.length ? out.people : d.people, places: out.places?.length ? out.places : d.places,
    full,
    audio: undefined,
    gen_at: undefined,
  };
  const { error } = await admin.from('oral_topics').update({ data, updated_at: new Date().toISOString() }).eq('id', t.id);
  if (error) throw new Error(error.message);
  return { ok: true, words, sections: sections.length };
}

const ORAL_CHECK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    points: { type: 'ARRAY', items: { type: 'OBJECT', properties: { point: { type: 'STRING' }, status: { type: 'STRING' }, note: { type: 'STRING' } }, required: ['point', 'status', 'note'] } },
    score: { type: 'INTEGER' }, structure: { type: 'STRING' }, language: { type: 'STRING' },
    strengths: { type: 'ARRAY', items: { type: 'STRING' } }, improve: { type: 'ARRAY', items: { type: 'STRING' } }, next: { type: 'STRING' },
  },
  required: ['points', 'score', 'structure', 'language', 'strengths', 'improve', 'next'],
};

// Ha egy tételnek még nincs teljes kidolgozása, bárki (diák is) megnyitáskor elindíthatja – egyszer, zárolással.
async function oralEnsure(body: any, who: { kind: string; id: string }) {
  const { data: t } = await admin.from('oral_topics').select('id,data,subject').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  const d = t.data || {};
  if (d.full?.v) return { done: true };
  if (who.kind === 'student') {
    const { data: m } = await admin.from('class_members').select('class_id').eq('id', who.id).maybeSingle();
    const { data: ok } = await admin.from('feature_classes').select('feature').in('feature', ['szobeli', 'szobeli_tortenelem', 'szobeli_foldrajz']).eq('class_id', m?.class_id || '').limit(1);
    if (!ok?.length) throw new Error('A szóbeli modul ennek az osztálynak nincs megnyitva.');
  }
  const step = d.research ? 'full' : 'research';
  const lock = d.gen_at ? Date.parse(d.gen_at) : 0;
  if (lock && Date.now() - lock < 4 * 60 * 1000 && d.gen_step === step) return { busy: true, step };
  await admin.from('oral_topics').update({ data: { ...d, gen_at: new Date().toISOString(), gen_step: step } }).eq('id', t.id);
  try {
    if (step === 'research') { await oralResearch({ topic_id: t.id }); return { step, next: true }; }
    const r = await oralFull({ topic_id: t.id });
    return { step, done: true, ...r };
  } catch (e) {
    // hiba esetén a zárolás feloldása, hogy azonnal újra lehessen próbálni
    const { data: cur } = await admin.from('oral_topics').select('data').eq('id', t.id).maybeSingle();
    if (cur?.data) await admin.from('oral_topics').update({ data: { ...cur.data, gen_at: null } }).eq('id', t.id);
    throw e;
  }
}

async function oralCheck(body: any, who: { kind: string; id: string }) {
  const { data: t } = await admin.from('oral_topics').select('*').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  if (who.kind === 'student') {
    const { data: m } = await admin.from('class_members').select('class_id').eq('id', who.id).maybeSingle();
    const { data: ok } = await admin.from('feature_classes').select('feature').eq('feature', 'szobeli').eq('class_id', m?.class_id || '').maybeSingle();
    if (!ok) throw new Error('A szóbeli modul ennek az osztálynak nincs megnyitva.');
  }
  const transcript = String(body.transcript || '').slice(0, 20000);
  const seconds = Math.max(0, Math.min(3600, Number(body.seconds) || 0));
  if (transcript.replace(/\s/g, '').length < 40) throw new Error('Túl rövid a felelet – mondj vagy írj többet.');
  const d = t.data || {};
  const system = `Szóbeli érettségi vizsgabizottság tanára vagy (történelem, ${t.level === 'emelt' ? 'emelt' : 'közép'}szint). Egy diák próbafeleletét értékeled, tegezve, bátorítóan, de őszintén.
A felelet beszédfelismeréssel készült leirat lehet: a helyesírási és központozási hibákat, félrehallott szavakat ne rójad fel, csak a tartalmat és a felépítést nézd.
- points: a tétel minden szempontjára: status = „teljes”, „részben” vagy „hiányzik”; note: 1 mondat, mi volt jó vagy mi hiányzott (konkrét évszám, fogalom, név).
- score: 0–100, a tartalom (60%), a felépítés és logika (20%), a szaknyelv és a forrás bevonása (20%) alapján.
- structure: 1–2 mondat a felépítésről (bevezetés, sorrend, összegzés). language: 1 mondat a szaknyelvről.
- strengths: 2–3 erősség. improve: 2–4 konkrét javítanivaló. next: egyetlen mondat: mit gyakoroljon legközelebb.
- A felelet ${Math.round(seconds / 60)} perc ${seconds % 60} másodperc volt; a cél kb. 12 perc. Ha sokkal rövidebb, jelezd, mivel lehetne bővíteni.`;
  const ref = `TÉTEL: ${t.title}\nFeladat: ${d.task || ''}\nSzempontok:\n${(d.points || []).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}\nKulcsszavak: ${(d.sections || []).flatMap((s: any) => s.keywords || []).join(', ')}\nMinta-kidolgozás (tájékoztató):\n${(d.sections || []).map((s: any) => `${s.title}: ${s.text}`).join('\n').slice(0, 9000)}`;
  const contents = [{ role: 'user', parts: [{ text: `${ref}\n\nA DIÁK FELELETE:\n${transcript}` }] }];
  const out = parseLoose(await gemini(system, contents, { json: ORAL_CHECK_SCHEMA, temperature: 0.2, maxTokens: 5000 }));
  const score = Math.max(0, Math.min(100, Number(out.score) || 0));
  const result = { ...out, score };
  if (who.kind === 'student') {
    await admin.from('oral_attempts').insert({ member_id: who.id, topic_id: t.id, kind: body.kind === 'vizsga' ? 'vizsga' : 'mondd', seconds, transcript, result, score });
    const { data: pr } = await admin.from('oral_progress').select('best').eq('member_id', who.id).eq('topic_id', t.id).maybeSingle();
    if (!pr) await admin.from('oral_progress').insert({ member_id: who.id, topic_id: t.id, best: score });
    else if (score > (pr.best || 0)) await admin.from('oral_progress').update({ best: score, updated_at: new Date().toISOString() }).eq('member_id', who.id).eq('topic_id', t.id);
  }
  return result;
}

// ---------- Illusztrált vázlat és képregény ----------
const COMIC_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    characters: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, look: { type: 'STRING' } }, required: ['name', 'look'] } },
    panels: { type: 'ARRAY', items: { type: 'OBJECT', properties: { scene: { type: 'STRING' }, caption: { type: 'STRING' }, who: { type: 'STRING' }, says: { type: 'STRING' }, icon: { type: 'STRING' } }, required: ['scene', 'caption', 'who', 'says', 'icon'] } },
    lesson: { type: 'STRING' },
  },
  required: ['title', 'characters', 'panels', 'lesson'],
};

async function comic(body: any) {
  const n = Math.max(4, Math.min(8, Number(body.panels) || 6));
  const topic = String(body.title || '').slice(0, 200);
  const notes = String(body.notes || '').slice(0, 8000);
  const system = `Magyar történelemtanár és képregényíró vagy. Egy érettségi témát ${n} kockás, tanulságos, korhű képregényben mondasz el 14–19 éveseknek.
- Csak a megadott vázlat tényeit használd (évszám, név, fogalom), ne találj ki adatot. Minden kockában legyen legalább egy megjegyzendő elem (évszám, fogalom vagy név).
- characters: 2–4 visszatérő szereplő (valódi történelmi személyek vagy névtelen korabeli alakok), look: rövid külső leírás a rajzolónak.
- panels: scene: mit lát a néző (helyszín, szereplők, mozdulat) – a rajzolónak; caption: narrátor-szöveg a kocka tetején (max. 110 karakter);
  who: ki beszél; says: a szövegbuborék (max. 90 karakter, élő, de korhű); icon: egyetlen emoji, ami a kockát jelképezi.
- lesson: egy mondat, a képregény tanulsága / összefoglalója.`;
  const out = parseLoose(await gemini(system, [{ role: 'user', parts: [{ text: `TÉMA: ${topic}\n\nVÁZLAT:\n${notes}\n\nKészítsd el a képregényt.` }] }], { json: COMIC_SCHEMA, temperature: 0.8, maxTokens: 5000 }));
  return {
    title: String(out.title || topic), lesson: String(out.lesson || ''),
    characters: (out.characters || []).slice(0, 4),
    panels: (out.panels || []).filter((p: any) => p?.scene).slice(0, n).map((p: any) => ({ scene: String(p.scene), caption: String(p.caption || ''), who: String(p.who || ''), says: String(p.says || ''), icon: String(p.icon || '📜').slice(0, 4) })),
  };
}

// Illusztrált plakát: rövid, kiemelt plakátszöveg + angol rajzleírások a képgenerátornak
const ITEM = { type: 'OBJECT', properties: { b: { type: 'STRING' }, t: { type: 'STRING' } }, required: ['b', 't'] };
const POSTER_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' }, title2: { type: 'STRING' }, subtitle: { type: 'STRING' },
    header_left: { type: 'STRING' }, header_right: { type: 'STRING' },
    boxes: { type: 'ARRAY', items: { type: 'OBJECT', properties: { h: { type: 'STRING' }, years: { type: 'STRING' }, items: { type: 'ARRAY', items: ITEM }, img: { type: 'STRING' }, map: { type: 'BOOLEAN' } }, required: ['h', 'years', 'items', 'img', 'map'] } },
    key_title: { type: 'STRING' }, key: { type: 'ARRAY', items: ITEM },
    timeline: { type: 'ARRAY', items: { type: 'OBJECT', properties: { when: { type: 'STRING' }, label: { type: 'STRING' } }, required: ['when', 'label'] } },
    conclusion: { type: 'STRING' },
  },
  required: ['title', 'title2', 'subtitle', 'header_left', 'header_right', 'boxes', 'key_title', 'key', 'timeline', 'conclusion'],
};

async function poster(body: any) {
  const topic = String(body.title || '').slice(0, 200);
  const notes = String(body.notes || '').slice(0, 9000);
  const geo = body.subject === 'foldrajz';
  const system = `${geo ? 'Magyar földrajztanár' : 'Magyar történelemtanár'} vagy, és egy érettségi témáról illusztrált, egyoldalas tanulóplakátot készítesz 14–19 éveseknek (mint egy tankönyvi összefoglaló tabló).
Csak a megadott vázlat tényeit használd, ne találj ki adatot.
- title + title2: a cím két sorban, összesen legfeljebb 60 karakter (title2 lehet üres). subtitle: egy rövid alcím (max. 60 karakter).
- boxes: pontosan 4 számozott doboz a téma logikus részeiről. h: rövid doboz-cím (max. 28 karakter); years: ${geo ? 'üres szöveg' : 'a doboz időszaka, pl. „895–907” (ha nincs, üres)'};
  items: 3–5 pont, b = kiemelt kulcsszó/név/évszám (max. 4 szó), t = tömör magyarázat (max. 70 karakter);
  map: true pontosan annál az egy doboznál, amelyhez térkép illik (útvonal, terület, elhelyezkedés), a többinél false;
  img: ANGOL nyelvű rajzleírás a képgenerátornak: egyetlen, a dobozt jelképező ${geo ? 'tárgy, tájelem vagy jelenség' : 'korhű tárgy vagy kis jelenet'} (pl. „an ornate Hungarian sabre”, „a volcano cross-section”); térképes doboznál egy régies, kézzel rajzolt térkép leírása a fontos helyekkel (feliratok nélkül).
- header_left, header_right: ANGOL rajzleírás a plakát fejlécének két oldalára (bal: ${geo ? 'jellegzetes táj vagy jelenség' : 'egy korhű alak vagy jelenet'}; jobb: ${geo ? 'egy másik tájelem, eszköz vagy épület' : 'egy jellegzetes épület, tárgy vagy táj'}).
- key_title: „${geo ? 'FONTOS FOGALMAK ÉS HELYEK' : 'FONTOS SZEMÉLYEK ÉS FOGALMAK'}”; key: 4–6 elem (b = név/fogalom, t = max. 70 karakteres magyarázat).
- timeline: ${geo ? 'ha a témában vannak évszámok vagy földtörténeti korok, 3–5 elem; különben üres lista' : '4–6 kulcsfontosságú évszám időrendben'} (when: évszám, label: max. 28 karakter).
- conclusion: 1–2 mondatos, súlyos összegzés (max. 160 karakter), mi a téma jelentősége.`;
  const out = parseLoose(await gemini(system, [{ role: 'user', parts: [{ text: `TÉMA: ${topic}\n\nVÁZLAT:\n${notes}\n\nKészítsd el a plakát szövegét és rajzleírásait.` }] }], { json: POSTER_SCHEMA, temperature: 0.5, maxTokens: 5000 }));
  const it = (x: any) => ({ b: String(x?.b || '').slice(0, 60), t: String(x?.t || '').slice(0, 140) });
  return {
    title: String(out.title || topic), title2: String(out.title2 || ''), subtitle: String(out.subtitle || ''),
    header_left: String(out.header_left || ''), header_right: String(out.header_right || ''),
    boxes: (out.boxes || []).slice(0, 4).map((b: any) => ({ h: String(b.h || ''), years: String(b.years || ''), items: (b.items || []).slice(0, 5).map(it), img: String(b.img || ''), map: Boolean(b.map) })),
    key_title: String(out.key_title || ''), key: (out.key || []).slice(0, 6).map(it),
    timeline: (out.timeline || []).slice(0, 6).map((x: any) => ({ when: String(x.when || ''), label: String(x.label || '') })),
    conclusion: String(out.conclusion || ''),
  };
}

// Kép generálása (rajzolt plakát, képregény) – a Gemini képmodelljével; a kész kép a tárhelyre kerül
const IMAGE_MODELS = [Deno.env.get('GEMINI_IMAGE_MODEL'), 'gemini-3-pro-image-preview', 'gemini-2.5-flash-image', 'gemini-2.5-flash-image-preview']
  .filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);
async function makeImage(body: any, who: { kind: string; id: string }) {
  if (!GEMINI_KEY) throw new Error('A GEMINI_API_KEY nincs beállítva.');
  const kind = body.kind === 'comic' ? 'comic' : 'poster';
  const brief = String(body.brief || '').slice(0, 6000);
  if (brief.length < 40) throw new Error('Túl rövid a leírás.');
  const prompt = kind === 'poster'
    ? `Készíts egy álló (3:4) oktatási sketchnote-plakátot magyar középiskolásoknak, kézzel rajzolt, akvarellel színezett stílusban, világos papír háttérrel.
Felépítés: felül nagy, sötétkék, NAGYBETŰS cím és alcím; alatta 4–5 színes keretes, számozott doboz rövid pontokkal; egy dobozban kis térkép vagy ábra; egy „Fontos személyek és fogalmak” doboz; egy „Összefoglaló” doboz; alul vízszintes idővonal az évszámokkal; a szélen és alul kis, korhű rajzok felirattal.
A plakáton MINDEN felirat magyar nyelvű, helyes magyar helyesírással és ékezetekkel; csak az alábbi szövegeket használd, ne találj ki új adatot:
${brief}`
    : `Rajzolj egy ${Number(body.panels) || 6} kockás képregényt (2 oszlop, rácsban, álló formátum) magyar középiskolásoknak, korhű, tiszta vonalas, színes képregény-stílusban.
Minden kocka tetején kis narrátor-doboz, a szereplőknél szövegbuborék. A szövegek magyarul, helyes helyesírással és ékezetekkel, pontosan így:
${brief}`;
  let lastErr = '';
  for (const model of IMAGE_MODELS) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['IMAGE', 'TEXT'], imageConfig: { aspectRatio: '3:4' } } }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      lastErr = data?.error?.message || res.statusText;
      console.error('Képmodell hiba', model, res.status, lastErr);
      if (res.status === 404 || /not found|not supported|no longer/i.test(lastErr)) continue;
      if (res.status === 429 || /quota|billing|free tier/i.test(lastErr)) throw new Error('A képgeneráláshoz a Gemini-kulcson fizetős (számlázott) keret kell, vagy elfogyott a mai keret. A vázlat kép nélkül is kész.');
      throw new Error(`Képgenerálási hiba: ${lastErr}`);
    }
    const part = (data?.candidates?.[0]?.content?.parts || []).find((p: any) => p.inlineData || p.inline_data);
    const inl = part?.inlineData || part?.inline_data;
    if (!inl?.data) { lastErr = 'nem jött kép'; continue; }
    const bytes = Uint8Array.from(atob(inl.data), (c) => c.charCodeAt(0));
    const mime = inl.mimeType || inl.mime_type || 'image/png';
    const path = `generalt/${who.kind}-${who.id}/${Date.now()}-${kind}.${mime.includes('jpeg') ? 'jpg' : 'png'}`;
    const { error } = await admin.storage.from('tananyag').upload(path, bytes, { contentType: mime, upsert: false });
    if (error) throw new Error(error.message);
    return { url: publicUrl(path), path, model };
  }
  throw new Error(`Képgenerálás most nem elérhető (${lastErr || 'nincs képmodell'}).`);
}

// ---------- Felolvasás hangfájlba (Gemini felolvasó modell) ----------
// A kliens szakaszonként kéri: ha már elkészült (és a szöveg azóta nem változott), a tárolt MP3 útvonala jön vissza,
// különben a nyers hang (PCM), amit a böngésző MP3-má alakít, és visszaküld tárolásra (oral_tts_save).
const TTS_MODELS = [Deno.env.get('GEMINI_TTS_MODEL'), 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts']
  .filter((m, i, a): m is string => Boolean(m) && a.indexOf(m) === i);
const TTS_VOICE = Deno.env.get('GEMINI_TTS_VOICE') || 'Kore';
const ttsPlain = (s: string) => String(s || '').replace(/\*\*|__|[*_#>`]/g, '').replace(/^\s*(?:[-•]|\d+[.)])\s+/gm, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
async function ttsHash(s: string) {
  const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 6).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function ttsSection(body: any, who: { kind: string; id: string }) {
  const { data: t } = await admin.from('oral_topics').select('id,title,subject,published,data').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  if (who.kind === 'student') {
    const { data: m } = await admin.from('class_members').select('class_id').eq('id', who.id).maybeSingle();
    const { data: ok } = await admin.from('feature_classes').select('feature').eq('feature', 'szobeli').eq('class_id', m?.class_id || '').maybeSingle();
    if (!ok || !t.published) throw new Error('Ez a tétel neked nem elérhető.');
  }
  const k = Number(body.k);
  const s = (t.data?.sections || [])[k];
  if (!Number.isInteger(k) || !s) throw new Error('Nincs ilyen szakasz.');
  const text = ttsPlain(`${s.title}.\n${s.text}`);
  return { t, k, text, h: await ttsHash(text) };
}
async function oralTts(body: any, who: { kind: 'teacher' | 'student'; id: string }) {
  const { t, k, text, h } = await ttsSection(body, who);
  const have = t.data?.audio?.[k];
  if (have?.h === h && have.path) return { k, h, path: have.path };
  const { data: okBump } = await admin.rpc('ai_bump', { p_who: `${who.kind}:${who.id}`, p_limit: LIMITS[who.kind] });
  if (okBump === false) throw new Error('Mára elérted az MI napi keretét. Holnap folytathatod – a már elkészült részek megmaradnak.');
  if (!GEMINI_KEY) throw new Error('A GEMINI_API_KEY nincs beállítva.');
  let lastErr = '';
  for (const model of TTS_MODELS) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: TTS_VOICE } } } },
        }),
      });
      const data = await res.json().catch(() => ({}));
      const part = (data?.candidates?.[0]?.content?.parts || []).find((p: any) => p.inlineData?.data);
      if (res.ok && part) {
        const rate = Number(String(part.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1]) || 24000;
        return { k, h, pcm: part.inlineData.data, rate, model };
      }
      lastErr = data?.error?.message || (res.ok ? 'üres válasz' : res.statusText);
      console.error('TTS hiba', model, res.status, attempt, lastErr);
      if (res.status === 404 || res.status === 400 || /not found|not supported|no longer available/i.test(lastErr)) break; // következő modell
      if (res.status === 429 && !/high demand|overloaded/i.test(lastErr)) {
        // ennél a modellnél elfogyott a keret – a következő modell még mehet
        break;
      }
      if (attempt === 0) await new Promise((r) => setTimeout(r, 2000));
    }
  }
  if (/quota|rate|exhausted|429/i.test(lastErr)) throw new Error('Elfogyott a Google felolvasó MI-jének mai kerete. Holnap folytathatod (a kész részek megmaradnak), addig a ▶ gombokkal a böngésző is felolvassa a tételt.');
  throw new Error(`A hangfájl most nem készíthető el (${lastErr || 'ismeretlen hiba'}). A ▶ gombokkal a böngésző felolvassa a tételt.`);
}
async function oralTtsSave(body: any, who: { kind: 'teacher' | 'student'; id: string }) {
  const { t, k, h } = await ttsSection(body, who);
  if (String(body.h || '') !== h) throw new Error('A szakasz szövege közben megváltozott – kérd újra a letöltést.');
  const b64 = String(body.mp3 || '');
  if (b64.length > 8 * 1024 * 1024) throw new Error('Túl nagy hangfájl.');
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const isMp3 = (bin[0] === 0x49 && bin[1] === 0x44 && bin[2] === 0x33) || (bin[0] === 0xff && (bin[1] & 0xe0) === 0xe0);
  if (bin.length < 1000 || !isMp3) throw new Error('Hibás hangfájl.');
  const path = `hang/szobeli/${t.id}/${k}-${h}.mp3`;
  const { error } = await admin.storage.from('tananyag').upload(path, bin, { contentType: 'audio/mpeg', upsert: true });
  if (error) throw new Error(error.message);
  const { error: e2 } = await admin.rpc('oral_audio_set', { p_topic: t.id, p_k: k, p_val: { h, path } });
  if (e2) throw new Error(e2.message);
  return { k, h, path };
}

// ---------- Tanári Cornell-jegyzet készítő (feltöltött PDF/PPTX + korábbi tananyag) ----------
const FIGS_SCHEMA = { type: 'ARRAY', items: { type: 'OBJECT', properties: {
  page: { type: 'INTEGER' }, box: { type: 'ARRAY', items: { type: 'INTEGER' } },
  kind: { type: 'STRING', enum: ['abra', 'kep', 'tablazat', 'terkep', 'diagram'] }, caption: { type: 'STRING' },
}, required: ['page', 'box', 'kind', 'caption'] } };

// a PDF oldalképein megkeresi az ábrákat, képeket, táblázatokat (befoglaló téglalap 0–1000 skálán: ymin, xmin, ymax, xmax)
async function cornellFigs(body: any) {
  const pages = (Array.isArray(body.pages) ? body.pages : []).slice(0, 8).filter((x: any) => x?.img && x?.n);
  if (!pages.length) return { figs: [] };
  const parts: any[] = [];
  for (const pg of pages) { parts.push({ text: `--- ${pg.n}. oldal ---` }); parts.push({ inline_data: { mime_type: 'image/jpeg', data: String(pg.img) } }); }
  parts.push({ text: 'Keresd meg ezeken az oldalakon a tanulás szempontjából értékes ábrákat, fényképeket, festményeket, térképeket, diagramokat és TÁBLÁZATOKAT. Mindegyikhez add meg az oldal számát, a befoglaló téglalapot [ymin, xmin, ymax, xmax] 0–1000 skálán (a feliratot/címet is foglald bele, ha közvetlenül alatta vagy fölötte van), a típust és egy rövid magyar képaláírást (mit ábrázol; ha van felirata, azt használd). NE jelöld: díszítőelemeket, ikonokat, logókat, fejlécet, lábléc-csíkot, oldalszámot, puszta szövegdobozt. Ha egy oldalon nincs ilyen, ne adj róla semmit.' });
  const out = parseLoose(await gemini('Pontos dokumentumelemző vagy. Csak JSON-t adsz vissza.', [{ role: 'user', parts }], { json: FIGS_SCHEMA, temperature: 0.1, maxTokens: 4000, prefer: ['gemini-3.5-flash', 'gemini-flash-latest'] }));
  const ok = (b: any) => Array.isArray(b) && b.length === 4 && b.every((v: any) => Number.isFinite(v)) && b[2] - b[0] > 40 && b[3] - b[1] > 40;
  return { figs: (Array.isArray(out) ? out : []).filter((f: any) => ok(f.box) && pages.some((p: any) => p.n === f.page)).slice(0, 40) };
}

const CORNELL_SCHEMA = { type: 'OBJECT', properties: {
  title: { type: 'STRING' },
  rows: { type: 'ARRAY', items: { type: 'OBJECT', properties: { cue: { type: 'STRING' }, q: { type: 'ARRAY', items: { type: 'STRING' } }, notes: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['cue', 'q', 'notes'] } },
  summary: { type: 'STRING' },
  concepts: { type: 'ARRAY', items: { type: 'OBJECT', properties: { t: { type: 'STRING' }, x: { type: 'STRING' } }, required: ['t', 'x'] } },
  dates: { type: 'ARRAY', items: { type: 'OBJECT', properties: { when: { type: 'STRING' }, e: { type: 'STRING' } }, required: ['when', 'e'] } },
  figs: { type: 'ARRAY', items: { type: 'OBJECT', properties: { i: { type: 'INTEGER' }, row: { type: 'INTEGER' }, note: { type: 'STRING' } }, required: ['i', 'row', 'note'] } },
}, required: ['title', 'rows', 'summary', 'concepts', 'dates', 'figs'] };

// a korábban feltöltött tananyag tömör háttere (a feldolgozott fejezetekből; a kiválasztott fejezetnél részletesen)
async function materialContext(materialId: string, chapter: number | null) {
  const { data: m } = await admin.from('materials').select('id,title,subject,topic,level').eq('id', materialId).maybeSingle();
  if (!m) return '';
  const { data: dg } = await admin.from('material_digests').select('data').eq('material_id', materialId).maybeSingle();
  const chs: any[] = dg?.data?.chapters || [];
  let out = `KORÁBBI TANANYAG: ${m.title}${m.topic ? ` (${m.topic})` : ''}\n`;
  chs.forEach((c: any, i: number) => {
    const sel = chapter === i;
    if (chapter != null && !sel && chs.length > 3) { out += `- ${c.title}\n`; return; }
    out += `\n## ${c.title}${c.from ? ` (${c.from}–${c.to ?? ''})` : ''}\n${c.summary || ''}\n`;
    if (sel || chapter == null) {
      for (const o of c.outline || []) out += `• ${o.h}: ${(o.points || []).join('; ')}\n`;
      if (c.concepts?.length) out += `Fogalmak: ${c.concepts.map((x: any) => `${x.t} – ${x.x}`).join('; ')}\n`;
      if (c.dates?.length) out += `Évszámok: ${c.dates.map((x: any) => `${x.when} ${x.e}`).join('; ')}\n`;
    }
  });
  // a kiválasztott fejezet leckéinek szövege (ha a tankönyv leckénként fel van dolgozva)
  if (chapter != null) for (const sb of (chs[chapter]?.subs || []).slice(0, 6)) {
    if (!sb.json) continue;
    try {
      const js = await konyvLap(sb.json).then((b) => (b ? JSON.parse(new TextDecoder().decode(b)) : null));
      const txt = (js?.lines || []).map((l: any) => l.t).join('\n').slice(0, 6000);
      if (txt) out += `\n### Lecke: ${sb.label}\n${txt}\n`;
    } catch { /* nem érhető el */ }
  }
  return out.slice(0, 40000);
}

async function cornellMake(body: any) {
  const text = String(body.text || '').slice(0, 70000);
  if (text.length < 80) throw new Error('A feltöltött fájlból túl kevés szöveget sikerült kinyerni (szkennelt PDF-nél nincs kinyerhető szöveg).');
  const ctx = body.material_id ? await materialContext(String(body.material_id), Number.isInteger(body.chapter) ? body.chapter : null) : '';
  const figs = (Array.isArray(body.figs) ? body.figs : []).slice(0, 60).map((f: any, i: number) => `[${i}] ${f.kind || 'ábra'} (${f.where || ''}): ${String(f.caption || '').slice(0, 300)}`).join('\n');
  const subj = body.subject === 'foldrajz' ? 'földrajz' : 'történelem';
  const system = `Tapasztalt ${subj}tanár vagy, magyar technikumi és felnőttoktatási diákoknak készítesz Cornell-jegyzetet érettségire.
A Cornell-jegyzet sorai: bal oszlop (cue) rövid kulcsszó vagy alcím, (q) 1–3 felidéző kérdés; jobb oszlop (notes) tömör, pontos jegyzetpontok (egy pont egy gondolat, 8–25 szó, a fontos fogalom **félkövér**); alul összefoglalás (4–6 mondat).
Szabályok:
- Az ÚJ FELTÖLTÖTT ANYAG a jegyzet gerince: annak szerkezetét és minden lényeges tartalmát dolgozd fel (6–14 sor, soronként 4–10 pont).
- A KORÁBBI TANANYAGBÓL egészítsd ki és pontosítsd (fogalmak, évszámok, összefüggések), de ne vigyél be oda nem illő témát, és ne mondj ellent egyiknek sem; ha ellentmondást látsz, a pontosabb adatot használd.
- Ne találj ki adatot, évszámot, nevet. Közérthető, tegező-semleges, tankönyvi magyarsággal írj.
- concepts: 5–15 fontos fogalom rövid meghatározással; dates: a fontos évszámok (ha a témában vannak).
- figs: az ábralista minden eleméhez (i = sorszám) add meg, melyik jegyzetsorhoz tartozik (row = 0-tól számozott sorindex), és egy 1–2 mondatos tanulási megjegyzést (mit figyeljen meg rajta a diák).`;
  const user = `CÍM (ha megadták): ${body.title || '–'}\n\nÚJ FELTÖLTÖTT ANYAG (${body.kind || 'fájl'}):\n${text}\n\n${ctx ? ctx : '(Korábbi tananyag nincs kiválasztva.)'}\n\nÁBRÁK, KÉPEK, TÁBLÁZATOK A FELTÖLTÖTT ANYAGBÓL:\n${figs || '(nincs)'}`;
  const out = parseLoose(await gemini(system, [{ role: 'user', parts: [{ text: user }] }], { json: CORNELL_SCHEMA, temperature: 0.3, maxTokens: 16000, prefer: ['gemini-3.5-flash', 'gemini-flash-latest'] }));
  if (!out?.rows?.length) throw new Error('Az MI nem adott használható jegyzetet. Próbáld újra.');
  return out;
}

// ---------- Előre elkészített Cornell-jegyzetek (tanári tömeges feldolgozás) ----------
// Lecke: a feltöltött PDF pontos szövege (a tanár böngészője nyeri ki) + történelemnél a középiskolai OH-tankönyv
// leckéjének oldalai (képként), földrajznál az OH emelt szintű földrajz feladatgyűjtemény illő része.
// Az érettségi követelmények (fogalom, személy, évszám, topográfia) listáját a kliens adja: ezeknek benne kell lenniük.
// A kész jegyzet a fejezet adataiba kerül (cornell, cornellV: 3), így a diáknak már nem kell várnia rá.
const CORNELL_V = 3;
const CORNELL_ROWS_SCHEMA = { type: 'OBJECT', properties: {
  rows: CORNELL_SCHEMA.properties.rows,
  summary: { type: 'STRING' },
}, required: ['rows', 'summary'] };

const cornellRules = (subj: string) => `Tapasztalt ${subj}tanár vagy; magyar technikumi diákoknak készítesz RÉSZLETES Cornell-jegyzetet az érettségire.
A jegyzet sorai: cue = a bal oszlop kulcsszava (cím${subj === 'történelem' ? ' + időszak, pl. „Bethlen-kormány (1921–1931)”' : ''}), q = 2–3 felidéző kérdés („Miért…?”, „Mi volt…?”, „Sorold fel…!”${subj === 'történelem' ? ', „Mikor…?”' : ', „Hol…?”, „Hogyan alakul ki…?”'}),
notes = a jobb oszlop tömör, pontos jegyzetpontjai (soronként 5–12 pont, egy pont egy gondolat, 8–30 szó), summary = 3–5 mondatos összefoglalás.
Szabályok:
- A források MINDEN lényeges tartalmát dolgozd össze egy jegyzetbe: a fő forrás szerkezetét kövesd, a kiegészítő forrás adataival egészítsd ki és pontosítsd (ami csak ott szerepel, az is kerüljön bele a megfelelő sorba).
- Az ÉRETTSÉGI KÖVETELMÉNYEK listájának minden eleme, amely a témához tartozik, szerepeljen a jegyzetben PONTOSAN a listában szereplő alakban (név, fogalom, évszám, helyszín), egy rövid magyarázattal vagy összefüggéssel.
- Ne találj ki adatot, nevet, évszámot; ellentmondásnál a pontosabb (tankönyvi) adatot használd.
- Ne használj markdown-jelölést (csillagot, félkövért): a kiemelést a program végzi.
- 6–12 sor; a sorok a téma logikus (${subj === 'történelem' ? 'időrendi' : 'tankönyvi'}) sorrendjében.`;

const reqText = (reqs: any) => (Array.isArray(reqs) && reqs.length
  ? reqs.slice(0, 160).map((r: any) => `- ${String(r.t || '').slice(0, 80)} (${String(r.c || '')}${r.l === 'emelt' ? ', emelt' : ''})`).join('\n')
  : '(nincs megadva)');

// a történelmi OH-tankönyv oldalai képként (tortk/<kötet>/<oldal>.webp a KorTér oldalán)
async function tkImages(tk: any[], max = 12) {
  const parts: any[] = [];
  for (const l of (tk || []).slice(0, 3)) {
    for (let p = Number(l.p0); p <= Number(l.p1) && parts.length < max * 2; p += 1) {
      try {
        const buf = await konyvLap(`tortk/${l.b}/${p}.webp`);
        if (!buf) continue;
        parts.push({ text: `[Történelem ${l.b}. tankönyv · ${l.n}. lecke: ${l.t} · ${p}. oldal]` });
        parts.push({ inline_data: { mime_type: 'image/webp', data: encodeBase64(buf) } });
      } catch { /* az oldal most nem érhető el */ }
    }
  }
  return parts;
}

async function cornellBuild(body: any) {
  const id = String(body.material_id || '');
  const idx = Number(body.idx);
  if (!id || !Number.isFinite(idx)) throw new Error('Hiányzó lecke.');
  const { data: row } = await admin.from('material_chapters').select('data').eq('material_id', id).eq('idx', idx).maybeSingle();
  if (!row?.data) throw new Error('A lecke még nincs feldolgozva.');
  const { data: m } = await admin.from('materials').select('title,subject').eq('id', id).maybeSingle();
  const geo = m?.subject === 'foldrajz';
  const alt = !!body.alt;
  const subj = geo ? 'földrajz' : 'történelem';
  const full = String(body.fulltext || '').slice(0, 40000);
  const extra = String(body.extra || '').slice(0, 22000);
  // történelem: a lecke tankönyvi oldalai (digest → alfejezet → tk)
  let images: any[] = [];
  if (!geo && !alt && idx >= 1000) {
    const dg = await digest({ material_id: id });
    const sub = dg.chapters?.[Math.floor((idx - 1000) / 50)]?.subs?.[(idx - 1000) % 50];
    if (sub?.tk?.length) images = await tkImages(sub.tk, 8);
  }
  const ch = row.data;
  const prev = ch.cornell?.rows?.length ? ch.cornell.rows.map((r: any) => `▌${r.cue}\n${(r.notes || []).map((n: string) => `- ${n}`).join('\n')}`).join('\n').slice(0, 8000) : '';
  const task = `LECKE: ${ch.title}${ch.from != null ? ` (${ch.from}–${ch.to})` : ''}

${alt ? 'EZ ÁLTALÁNOS ISKOLAI (5–8. osztályos) LECKE: csak a tankönyv szövegéből dolgozz, a korosztálynak megfelelő, egyszerű nyelven; érettségi szintű többlettartalmat ne tegyél bele.\n\n' : ''}1) FŐ FORRÁS – a feltöltött ${alt ? 'általános iskolai tankönyv fejezete' : geo ? 'tankönyvi lecke' : 'tananyag (PDF)'} pontos szövege:
${full || '(nincs pontos szöveg – a lecke feldolgozott vázlatából dolgozz)'}

${alt ? '' : `2) KIEGÉSZÍTŐ FORRÁS – ${geo ? 'az OH emelt szintű földrajz érettségi feladatgyűjtemény illő része (feladatok, megoldások, adatok)' : 'a középiskolai OH történelem-tankönyv leckéjének oldalai (a képeken)'}:
${geo ? (extra || '(nem található)') : (images.length ? '(lásd a mellékelt oldalképeket)' : '(nem található)')}
`}

3) A LECKE FELDOLGOZOTT VÁZLATA (ellenőrzéshez):
${JSON.stringify({ outline: ch.outline || [], dates: ch.dates || [], people: ch.people || [], places: ch.places || [], concepts: ch.concepts || [] }).slice(0, 9000)}
${prev ? `\n4) A KORÁBBI JEGYZET (ezt bővítsd és pontosítsd, ne hagyj ki belőle tartalmat):\n${prev}\n` : ''}
${alt ? '' : `ÉRETTSÉGI KÖVETELMÉNYEK, amelyek ehhez a leckéhez tartoznak (mind szerepeljen a jegyzetben, pontosan ebben az alakban):\n${reqText(body.reqs)}\n`}
Készítsd el a lecke Cornell-jegyzetét ${alt ? 'a tankönyv alapján' : 'a két forrás összegyúrásával'}.`;
  const out = parseLoose(await gemini(cornellRules(subj), [{ role: 'user', parts: [...images, { text: task }] }], { json: CORNELL_ROWS_SCHEMA, temperature: 0.25, maxTokens: 10000, prefer: ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'], budgetMs: 105000 }));
  if (!out?.rows?.length) throw new Error('Az MI nem adott használható jegyzetet.');
  const clean = (t: any) => String(t || '').replace(/\*\*|__/g, '').trim();
  const cornell = { rows: out.rows.map((r: any) => ({ cue: clean(r.cue), q: (r.q || []).map(clean).filter(Boolean), notes: (r.notes || []).map(clean).filter(Boolean) })).filter((r: any) => r.notes.length), summary: clean(out.summary) };
  const data = { ...ch, cornell, cornellV: CORNELL_V, cornellSrc: { pdf: !!full, tk: images.length / 2, gy: !!extra }, cornellAt: new Date().toISOString() };
  const { error } = await admin.from('material_chapters').update({ data }).eq('material_id', id).eq('idx', idx);
  if (error) throw new Error(error.message);
  return { ok: true, rows: cornell.rows.length, tk: images.length / 2 };
}

// szóbeli tétel: a mintafelelet + a tétel anyaga + történelemnél a tankönyvi leckék, földrajznál a tankönyvek és a gyűjtemény
async function oralCornell(body: any) {
  const { data: t } = await admin.from('oral_topics').select('*').eq('id', String(body.topic_id || '')).maybeSingle();
  if (!t) throw new Error('Nincs ilyen tétel.');
  const d = t.data || {};
  if (!d.full) throw new Error('A tétel még nincs kidolgozva.');
  const geo = t.subject === 'foldrajz';
  let docText = '';
  if (t.material_id) { try { docText = (await materialParts(t.material_id)).text.slice(0, 15000); } catch { /* nincs */ } }
  let books = '';
  if (geo) {
    const gc = await geoContext(t);
    books = `KÖZÉPISKOLAI FÖLDRAJZ TANKÖNYVEK (OH) – A TÉTELHEZ TARTOZÓ LECKÉK:${gc.lessons || ' (nem található)'}\n\nOH FÖLDRAJZ FELADATGYŰJTEMÉNY (emelt szint, megoldásokkal):\n${gc.gy || '(nem található)'}`;
  } else {
    // a Perger-tankönyv feldolgozott leckéi, amelyek a tételhez illenek (kulcsszavak alapján)
    const want = gstems(`${t.title} ${d.task || ''} ${(d.points || []).join(' ')}`);
    const { data: hm } = await admin.from('materials').select('id').eq('subject', 'tortenelem').eq('folder', 'Tananyagok');
    const { data: chs } = await admin.from('material_chapters').select('data').in('material_id', (hm || []).map((x: any) => x.id)).gte('idx', 1000);
    const scored = (chs || []).map((c: any) => ({ c: c.data, sc: [...gstems(`${c.data?.title || ''} ${(c.data?.concepts || []).map((x: any) => x.t).join(' ')}`)].filter((w) => want.has(w)).length }))
      .filter((x: any) => x.sc >= 2).sort((a: any, b: any) => b.sc - a.sc).slice(0, 4);
    books = `A TANKÖNYV (Perger) ILLŐ LECKÉI:\n${scored.map((x: any) => `### ${x.c.title}\n${(x.c.cornell?.rows || []).map((r: any) => `${r.cue}: ${(r.notes || []).join(' ')}`).join('\n') || (x.c.outline || []).map((o: any) => `${o.h}: ${(o.points || []).join('; ')}`).join('\n')}`).join('\n\n').slice(0, 20000) || '(nem található)'}`;
  }
  const task = `SZÓBELI TÉTEL: ${t.title}\nFeladat: ${d.task || ''}\nSZEMPONTOK:\n${(d.points || []).map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}

1) FŐ FORRÁS – a tétel kidolgozott mintafelelete:
${(d.full.sections || d.sections || []).map((x: any) => `### ${x.title}\n${x.text}`).join('\n\n').slice(0, 18000)}

2) KIEGÉSZÍTŐ FORRÁSOK:
A TÉTEL FORRÁSDOKUMENTUMA:\n${docText || '(nincs)'}\n\n${books}

ÉRETTSÉGI KÖVETELMÉNYEK, amelyek a tételhez tartoznak (mind szerepeljen, pontosan ebben az alakban):
${reqText(body.reqs)}

Készítsd el a tétel Cornell-jegyzetét a szempontok sorrendjében, a források összegyúrásával.`;
  const out = parseLoose(await gemini(cornellRules(geo ? 'földrajz' : 'történelem'), [{ role: 'user', parts: [{ text: task }] }], { json: CORNELL_ROWS_SCHEMA, temperature: 0.25, maxTokens: 10000, prefer: ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest'], budgetMs: 105000 }));
  if (!out?.rows?.length) throw new Error('Az MI nem adott használható jegyzetet.');
  const clean = (x: any) => String(x || '').replace(/\*\*|__/g, '').trim();
  const cornell = { rows: out.rows.map((r: any) => ({ cue: clean(r.cue), q: (r.q || []).map(clean).filter(Boolean), notes: (r.notes || []).map(clean).filter(Boolean) })).filter((r: any) => r.notes.length), summary: clean(out.summary) };
  const full = { ...d.full, cornell, cornellV: CORNELL_V, cornellAt: new Date().toISOString() };
  const { error } = await admin.from('oral_topics').update({ data: { ...d, full }, updated_at: new Date().toISOString() }).eq('id', t.id);
  if (error) throw new Error(error.message);
  return { ok: true, rows: cornell.rows.length };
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
    if ((body.action === 'quiz' || body.action === 'source_questions') && who.kind !== 'teacher') return fail('Ezt csak tanár készítheti.', 403);
    // a már elkészült kivonat ingyen visszajön (nem fogy a napi keret)
    if ((body.action === 'digest' || body.action === 'chapter') && !body.force) {
      const q = body.action === 'digest'
        ? admin.from('material_digests').select('data').eq('material_id', String(body.material_id || '')).maybeSingle()
        : admin.from('material_chapters').select('data').eq('material_id', String(body.material_id || '')).eq('idx', Number(body.idx) || 0).maybeSingle();
      const { data: hit } = await q;
      if (hit) return json(hit.data);
    }
    if (body.action === 'mentor_index') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await mentorIndex()); }
    // a Cornell-jegyzetek tanári előkészítése nem a napi keretből fogy (egyszeri, tömeges feldolgozás)
    if (body.action === 'cornell_build') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await cornellBuild(body)); }
    if (body.action === 'oral_cornell') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await oralCornell(body)); }
    if (body.action === 'chapter' && body.batch && who.kind === 'teacher') return json(await chapter(body));
    // felolvasás: a kész hangrészek ingyen jönnek vissza, a keretet maga az oralTts vonja le
    if (body.action === 'oral_tts') return json(await oralTts(body, who));
    if (body.action === 'oral_tts_save') return json(await oralTtsSave(body, who));
    const { data: ok } = await admin.rpc('ai_bump', { p_who: `${who.kind}:${who.id}`, p_limit: LIMITS[who.kind] });
    if (ok === false) return fail('Mára elérted az MI-kérdések napi keretét. Holnap újra kérdezhetsz!', 429);
    if (body.action === 'image') {
      const { data: okImg } = await admin.rpc('ai_bump', { p_who: `img:${who.kind}:${who.id}`, p_limit: who.kind === 'teacher' ? 40 : 4 });
      if (okImg === false) return fail('Mára elfogyott a képgenerálási keret (diákoknak 4, tanárnak 40 kép naponta).', 429);
      return json(await makeImage(body, who));
    }
    if (body.action === 'comic') return json(await comic(body));
    if (body.action === 'poster') return json(await poster(body));
    if (body.action === 'explain') return json(await explain(body));
    if (body.action === 'quiz') return json(await quiz(body));
    if (body.action === 'source_questions') return json(await sourceQuestions(body));
    if (body.action === 'source_check') return json(await sourceCheck(body, who));
    if (body.action === 'oral_list') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await oralList(body)); }
    if (body.action === 'oral_topic') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await oralTopic(body)); }
    if (body.action === 'oral_check') return json(await oralCheck(body, who));
    if (body.action === 'oral_research') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await oralResearch(body)); }
    if (body.action === 'oral_ensure') return json(await oralEnsure(body, who));
    if (body.action === 'cornell_figs') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await cornellFigs(body)); }
    if (body.action === 'cornell_make') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await cornellMake(body)); }
    if (body.action === 'oral_full') { if (who.kind !== 'teacher') return fail('Csak tanár.', 403); return json(await oralFull(body)); }
    if (body.action === 'digest') { if (body.force && who.kind !== 'teacher') return fail('Csak tanár dolgoztathatja fel újra.', 403); return json(await digest(body)); }
    if (body.action === 'chapter') { if (body.force && who.kind !== 'teacher') return fail('Csak tanár dolgoztathatja fel újra.', 403); return json(await chapter(body)); }
    return fail('Ismeretlen művelet.');
  } catch (e) {
    console.error('500:', body?.action, e instanceof Error ? e.message : e);
    return fail(e instanceof Error ? e.message : 'Ismeretlen hiba.', 500);
  }
});
