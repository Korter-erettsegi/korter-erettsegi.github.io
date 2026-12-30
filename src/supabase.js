import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_BUCKET } from './config.js';
import { previewFetch } from './previewFetch.js';
import { VEDETT, vedettCim } from './fajlJegy.js';

export const hasBackend = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = hasBackend
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true }, global: { fetch: previewFetch } })
  : null;

export function fileUrl(path) {
  if (!supabase) return '#';
  if (VEDETT.test(path)) return vedettCim(path);
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
