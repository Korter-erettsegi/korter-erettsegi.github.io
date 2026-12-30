// KorTér: a tananyagfájlok kiszolgálása csak belépett diáknak és tanárnak (Supabase Edge Function, Deno).
//  POST {action:'jegy', token?}  → 12 órás jegy a diák belépési azonosítójáért vagy a tanár bejelentkezéséért
//  GET  /fajl/<útvonal>?k=<jegy> → átirányítás egy 10 percig élő, aláírt címre. Nem közzétett anyagot csak a tanár kap.
//  POST {action:'athelyez'}      → tanár: a védendő fájlok átköltöztetése a zárt tárhelyre, adagokban
//  POST {action:'atvesz', csakSzamol?} → tanár: a honlapon lévő tankönyvi oldalak átmásolása a zárt tárhelyre, adagokban
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const kulcs = () => {
  const regi = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (regi) return regi;
  const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
  return String(k.default || Object.values(k)[0] || '');
};
const KULCS = kulcs();
const admin = createClient(URL_, KULCS, { auth: { persistSession: false } });
const NYILT = 'tananyag'; const ZART = 'tananyag-vedett';
const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const VEDETT = new RegExp(`^(${UUID}|tetelek|diasor|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)/`, 'i'); // ugyanez a szabály a src/upload.js-ben
const KONYV = /^(atlasz|tortk|altort|fold|fgy|fgy-e)\/[\w.\/-]+\.(webp|json)$/; // a honlapról átvett könyvek
const KOZOS = /^(diasor|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)\//; // minden belépett diáké, nem egy tananyag közzétételéhez kötött
const SITE = 'https://korter-erettsegi.github.io/';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS' };
const json = (adat: unknown, status = 200) => new Response(JSON.stringify(adat), { status, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

const enc = new TextEncoder();
const hmacKulcs = crypto.subtle.importKey('raw', enc.encode(`korter-fajljegy:${KULCS}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const bajt = (h: string) => Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16));
async function jegyKeszit(ki: 't' | 'd') {
  const lejar = Math.floor(Date.now() / 1000) + 12 * 3600; const fej = `${ki}.${lejar}`;
  return { jegy: `${fej}.${hex(await crypto.subtle.sign('HMAC', await hmacKulcs, enc.encode(fej)))}`, lejar };
}
async function jegyOlvas(j: string | null): Promise<'t' | 'd' | null> {
  const m = /^([td])\.(\d{10})\.([0-9a-f]{64})$/.exec(j || '');
  if (!m || Number(m[2]) * 1000 < Date.now()) return null;
  return await crypto.subtle.verify('HMAC', await hmacKulcs, bajt(m[3]), enc.encode(`${m[1]}.${m[2]}`)) ? m[1] as 't' | 'd' : null;
}
// a tanári jogot az adatbázis mondja meg a hívó saját belépésével, így a kétlépcsős szabály itt is él
async function tanarE(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!/^Bearer ey/.test(auth)) return false;
  const c = createClient(URL_, KULCS, { auth: { persistSession: false }, global: { headers: { Authorization: auth } } });
  const { data } = await c.rpc('is_teacher');
  return data === true;
}
async function kozzetett(ut: string) {
  const { data: f } = await admin.from('material_files').select('materials(status)').eq('path', ut).limit(1);
  const allapot = (f?.[0] as any)?.materials?.status;
  if (allapot) return allapot === 'published';
  const id = new RegExp(`^${UUID}`, 'i').exec(ut)?.[0];
  if (!id) return KOZOS.test(ut); // a nyilvántartás nélküli tétel nem adható ki
  const { data: m } = await admin.from('materials').select('status').eq('id', id).maybeSingle();
  return m?.status === 'published';
}
async function athelyez() {
  const { data, error } = await admin.rpc('vedendo_fajlok', { p_db: 25 });
  if (error) throw new Error(error.message);
  const hibak: string[] = []; let kesz = 0;
  for (const ut of (data?.utak || []) as string[]) {
    if (!VEDETT.test(ut)) continue;
    const { error: e } = await admin.storage.from(NYILT).move(ut, ut, { destinationBucket: ZART });
    if (e) hibak.push(`${ut}: ${e.message}`); else kesz += 1;
  }
  return { kesz, hibak, maradt: Math.max(0, Number(data?.osszes || 0) - kesz) };
}

async function atvesz(csakSzamol: boolean) {
  const r = await fetch(`${SITE}data/konyvlapok.json`);
  if (r.status === 404) return { kesz: 0, hibak: [], maradt: 0 }; // a másolás lezárult, a lista már nincs a honlapon
  if (!r.ok) throw new Error(`konyvlapok.json: ${r.status}`);
  const utak = ((await r.json()) as string[]).filter((u) => KONYV.test(u) && !u.includes('..'));
  const { data, error } = await admin.rpc('hianyzo_fajlok', { p_utak: utak, p_db: 40 });
  if (error) throw new Error(error.message);
  const osszes = Number(data?.osszes || 0); if (csakSzamol) return { kesz: 0, hibak: [], maradt: osszes };
  const hibak: string[] = []; let kesz = 0; const sor = [...(data?.utak || [])] as string[];
  const egy = async () => {
    for (let ut = sor.shift(); ut; ut = sor.shift()) {
      try {
        const f = await fetch(SITE + ut); if (!f.ok) throw new Error(String(f.status));
        const { error: e } = await admin.storage.from(ZART).upload(ut, await f.arrayBuffer(), { contentType: ut.endsWith('.json') ? 'application/json' : 'image/webp', upsert: false });
        if (e) throw e;
        kesz += 1;
      } catch (e) { hibak.push(`${ut}: ${e instanceof Error ? e.message : e}`); }
    }
  };
  await Promise.all([1, 2, 3, 4, 5].map(egy));
  return { kesz, hibak, maradt: Math.max(0, osszes - kesz) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (body.action === 'jegy') {
        if (await tanarE(req)) return json(await jegyKeszit('t'));
        if (new RegExp(`^${UUID}$`, 'i').test(String(body.token || ''))) {
          const { data } = await admin.rpc('student_check', { p_token: body.token });
          if (data?.member_id) return json(await jegyKeszit('d'));
        }
        return json({ error: 'Lépj be újra.' }, 401);
      }
      if (body.action === 'athelyez') return await tanarE(req) ? json(await athelyez()) : json({ error: 'Csak tanár.' }, 403);
      if (body.action === 'atvesz') return await tanarE(req) ? json(await atvesz(body.csakSzamol === true)) : json({ error: 'Csak tanár.' }, 403);
      return json({ error: 'Ismeretlen kérés.' }, 400);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json({ error: 'Nem támogatott.' }, 405);
    const u = new URL(req.url);
    const ut = decodeURIComponent(u.pathname.replace(/^\/(functions\/v1\/)?fajl\//, ''));
    if (!VEDETT.test(ut) || ut.includes('..')) return json({ error: 'Nincs ilyen fájl.' }, 404);
    const ki = await jegyOlvas(u.searchParams.get('k'));
    if (!ki) return json({ error: 'A fájl megnyitásához lépj be.' }, 401);
    if (ki === 'd' && !(await kozzetett(ut))) return json({ error: 'Ez az anyag nincs közzétéve.' }, 403);
    for (const v of [ZART, NYILT]) { // a költöztetés végéig a régi helyen is megkeresi
      const { data } = await admin.storage.from(v).createSignedUrl(ut, 600);
      if (data?.signedUrl) return new Response(null, { status: 302, headers: { ...CORS, Location: data.signedUrl, 'Cache-Control': 'private, max-age=540' } });
    }
    if (KONYV.test(ut)) return new Response(null, { status: 302, headers: { ...CORS, Location: SITE + ut, 'Cache-Control': 'no-store' } }); // még nem másoltuk át
    return json({ error: 'Nincs ilyen fájl.' }, 404);
  } catch (e) {
    console.error('fajl', e instanceof Error ? e.message : e);
    return json({ error: 'A fájl most nem érhető el.' }, 500);
  }
});
