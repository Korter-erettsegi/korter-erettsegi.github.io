// Fájlfeltöltés a tárhelyre (tanár) – az MI-feladatokhoz és a forrásokhoz
import { supabase } from './supabase.js';
import { STORAGE_BUCKET } from './config.js';

export function safeName(name) {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'fajl';
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  return ext ? `${base}.${ext}` : base;
}

export const publicUrl = (path) => supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;

// Visszaadja: [{ path, name, mime, size, url }]
export async function uploadFiles(fileList, folder) {
  const out = [];
  for (const f of Array.from(fileList || [])) {
    if (f.size > 25 * 1024 * 1024) throw new Error(`${f.name}: túl nagy (max. 25 MB)`);
    const path = `${folder}/${crypto.randomUUID().slice(0, 8)}-${safeName(f.name)}`;
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, f, { contentType: f.type || undefined, upsert: false });
    if (error) throw new Error(`${f.name}: ${error.message}`);
    out.push({ path, name: f.name, mime: f.type || '', size: f.size, url: publicUrl(path) });
  }
  return out;
}
