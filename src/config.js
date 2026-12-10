// =====================================================================
// Supabase-beállítások
// A Supabase-projektben: Project Settings → API
//  - Project URL          → SUPABASE_URL
//  - anon / public key    → SUPABASE_ANON_KEY
// Ezek nyilvános adatok, nyugodtan lehetnek a kódban.
// A service_role kulcsot SOHA ne írd ide!
// =====================================================================
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://nuqrauhmykwzbstryhmo.supabase.co';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_4i-tdjKaSrx8zWIuT5J0gA_ok3Ew-zc';

export const STORAGE_BUCKET = 'tananyag';
export const SITE_NAME = 'KorTér';
