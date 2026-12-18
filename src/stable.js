// Állandó keverés: ugyanahhoz a kulcshoz mindig ugyanaz a sorrend (újratöltés után sem ugrálnak a válaszok).
export function stable(arr, key) {
  let h = 2166136261; for (const c of String(key)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const a = arr.map((x, i) => [x, i]);
  for (let i = a.length - 1; i > 0; i--) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; const j = (h >>> 0) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a; // [elem, eredeti index]
}
