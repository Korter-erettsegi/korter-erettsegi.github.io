// Szóbeli tételek felolvasása: folyamatos böngészős felolvasás (A, B vagy az egész tétel egyben)
// és letölthető MP3 (a Google felolvasó MI-jével, szakaszonként egyszer készül el, utána a tárhelyről jön).
import { useEffect, useRef, useState } from 'react';
import { askAI } from './ai.js';
import { publicUrl } from './upload.js';

export const plainText = (s) => String(s || '')
  .replace(/\*\*|__|[*_#>`]/g, '')
  .replace(/^\s*(?:[-•]|\d+[.)])\s+/gm, '')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n{2,}/g, '\n')
  .trim();

// Melyik szakasz melyik részhez tartozik. Ha nincs jelölve, minden az „A”.
export const partOf = (s) => (s?.part === 'B' ? 'B' : 'A');
export const hasPartB = (secs) => secs.some((s) => partOf(s) === 'B') && secs.some((s) => partOf(s) === 'A');
export const partIdx = (secs, p) => secs.map((s, k) => (p === 'AB' || partOf(s) === p ? k : -1)).filter((k) => k >= 0);

// A Chrome a hosszú (kb. 15 mp feletti) felolvasást néha félbeszakítja, ezért mondatcsoportokban olvasunk.
function chunks(text) {
  const sent = plainText(text).replace(/\n+/g, ' ').match(/[^.!?…]+[.!?…]+["”»)]*\s*|[^.!?…]+$/g) || [];
  const out = [];
  let cur = '';
  sent.forEach((x) => {
    if ((cur + x).length > 220 && cur) { out.push(cur.trim()); cur = ''; }
    cur += x;
  });
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function huVoice() {
  const vs = window.speechSynthesis.getVoices().filter((x) => x.lang?.toLowerCase().startsWith('hu'));
  return vs.find((v) => /google|natural|online/i.test(v.name)) || vs[0] || null;
}

// Folyamatos felolvasó: a megadott szakaszokat megállás nélkül, egymás után olvassa fel.
export function useReader(secs, onSection) {
  const [state, setState] = useState({ on: false, paused: false, k: -1, step: 0, total: 0, label: '' });
  const run = useRef(0);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const stop = () => {
    run.current += 1;
    if (supported) window.speechSynthesis.cancel();
    setState({ on: false, paused: false, k: -1, step: 0, total: 0, label: '' });
  };
  const start = (list, label) => {
    if (!supported) return false;
    window.speechSynthesis.cancel();
    const my = (run.current += 1);
    const queue = list.flatMap((k) => chunks(`${secs[k].title}. ${secs[k].text}`).map((t) => ({ k, t })));
    let i = 0;
    let lastK = -1;
    const next = () => {
      if (run.current !== my) return;
      if (i >= queue.length) { setState({ on: false, paused: false, k: -1, step: 0, total: 0, label: '' }); return; }
      const q = queue[i];
      const u = new SpeechSynthesisUtterance(q.t);
      u.lang = 'hu-HU'; u.rate = 0.95;
      const v = huVoice(); if (v) u.voice = v;
      u.onend = () => { i += 1; next(); };
      u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; i += 1; next(); };
      if (q.k !== lastK) { lastK = q.k; onSection?.(q.k); }
      setState({ on: true, paused: false, k: q.k, step: list.indexOf(q.k) + 1, total: list.length, label });
      window.speechSynthesis.speak(u);
    };
    next();
    return true;
  };
  const pause = () => { window.speechSynthesis.pause(); setState((s) => ({ ...s, paused: true })); };
  const resume = () => { window.speechSynthesis.resume(); setState((s) => ({ ...s, paused: false })); };
  useEffect(() => () => { run.current += 1; if (supported) window.speechSynthesis.cancel(); }, []);
  return { ...state, supported, start, stop, pause, resume };
}

// ---------- MP3 ----------
const b64ToInt16 = (b64) => {
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) buf[i] = bin.charCodeAt(i);
  return new Int16Array(buf.buffer, 0, Math.floor(buf.length / 2));
};
const blobToB64 = (blob) => new Promise((ok, bad) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1] || '');
  r.onerror = () => bad(r.error);
  r.readAsDataURL(blob);
});

async function encodeMp3(pcm, rate) {
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const enc = new Mp3Encoder(1, rate, 48);
  const parts = [];
  for (let i = 0; i < pcm.length; i += 1152) {
    const b = enc.encodeBuffer(pcm.subarray(i, i + 1152));
    if (b.length) parts.push(new Uint8Array(b));
    // ne fagyjon le az oldal a hosszú kódolás alatt
    if (i % (1152 * 200) === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const end = enc.flush();
  if (end.length) parts.push(new Uint8Array(end));
  return new Blob(parts, { type: 'audio/mpeg' });
}

// Egy szakasz MP3-ja: kész fájl a tárhelyről, vagy most készül el (és el is mentjük a következő hallgatónak).
async function sectionMp3(topicId, k) {
  const r = await askAI({ action: 'oral_tts', topic_id: topicId, k });
  if (r.path) {
    const res = await fetch(publicUrl(r.path));
    if (res.ok) return res.blob();
  }
  if (!r.pcm) throw new Error('A hangfájl most nem készült el, próbáld újra.');
  const blob = await encodeMp3(b64ToInt16(r.pcm), r.rate || 24000);
  try { await askAI({ action: 'oral_tts_save', topic_id: topicId, k, h: r.h, mp3: await blobToB64(blob) }); } catch { /* a letöltés ettől még működik */ }
  return blob;
}

const memo = new Map(); // topicId:k → Blob (az oldalon belül ne kérjük le kétszer)
export async function buildMp3(topic, list, onStep) {
  const out = [];
  for (let j = 0; j < list.length; j += 1) {
    const key = `${topic.id}:${list[j]}`;
    onStep?.(j + 1, list.length);
    if (!memo.has(key)) memo.set(key, await sectionMp3(topic.id, list[j]));
    out.push(memo.get(key));
  }
  // az MP3-keretek egyszerűen egymás után fűzhetők
  return new Blob(out, { type: 'audio/mpeg' });
}

export function mp3Name(topic, p) {
  const subj = topic.subject === 'foldrajz' ? 'Foldrajz' : 'Tortenelem';
  const n = String(topic.idx || 0).padStart(2, '0');
  return `KorTer_${subj}_${n}_tetel_${p === 'AB' ? 'A+B' : p}.mp3`;
}
