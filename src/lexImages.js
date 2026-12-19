// Képes lexikon: ID → kép/állapot hozzárendelés (public/data/lexikon_kepek/kepek.json).
// A szöveg (megnevezés, évszám, magyarázat) mindig a meglévő lexikonból jön; ez a fájl csak a képet és jelöléseit adja.
// s: k = egyedi illusztráció, r = azonos tétel képének újrahasznosítása, m = egyedi kép még készítendő.
import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';

export const LEX_IMG = './assets/lexikon/';
let cache = null;
let reviews = null;

export function loadLexImages() {
  if (!cache) {
    cache = fetch(new URL('./data/lexikon_kepek/kepek.json', document.baseURI))
      .then((r) => { if (!r.ok) throw new Error(`kepek.json: ${r.status}`); return r.json(); })
      .then((j) => new Map(Object.entries(j.records).map(([k, e]) => [k, e.sr != null ? { ...e, src: j.sources?.[e.sr] } : e])))
      .catch((e) => { cache = null; throw e; });
  }
  return cache;
}

// tanári jóváhagyás (külön tábla, a lexikont nem írja)
export function loadLexImageReviews(force = false) {
  if (!supabase) return Promise.resolve(new Map());
  if (!reviews || force) {
    reviews = supabase.from('lex_kep_review').select('id,status,note').then(({ data }) => new Map((data || []).map((r) => [r.id, r])));
  }
  return reviews;
}

const subs = new Set();
let state = { map: null, rev: new Map() };
export function useLexImages() {
  const [s, set] = useState(state);
  useEffect(() => {
    subs.add(set);
    if (!state.map) {
      Promise.all([loadLexImages(), loadLexImageReviews().catch(() => new Map())]).then(([map, rev]) => {
        state = { map, rev }; subs.forEach((f) => f(state));
      }).catch(() => {});
    }
    return () => subs.delete(set);
  }, []);
  return s;
}
export function refreshLexReviews() {
  return loadLexImageReviews(true).then((rev) => { state = { ...state, rev }; subs.forEach((f) => f(state)); });
}

// admin-állapot: kész / ellenőrzendő / készítendő / forráshiányos
export function adminStatus(e, rev) {
  if (!e) return 'keszitendo';
  if (e.i) return rev?.status === 'jovahagyva' ? 'kesz' : 'ellenorzendo';
  // hiteles, forrásolt arckép vagy valós térképi geometria kellene – generált képpel nem pótolható
  if (e.pr || (e.q && !e.p)) return 'forrashianyos';
  return 'keszitendo';
}
export const ADMIN_NAME = { kesz: 'Kész (tanár jóváhagyta)', ellenorzendo: 'Ellenőrzendő', keszitendo: 'Készítendő', forrashianyos: 'Forráshiányos' };
