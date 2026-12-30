// Időutazó séta – mely termek, milyen sorrendben, és hol tart a séta. Tiszta adat és számítás (tesztelhető, three.js nélkül).
// A cím, a korszak, a témák és a tárgyak a teremkatalógusból jönnek; itt csak a látványhoz szükséges mérések vannak.

export const ASPECT = 1672 / 941; // a teremképek oldalaránya
export const FOCAL = 1.5;         // a kép „fényképezőgépe”, képmagasságban mérve
export const VP = [0.5, 0.46];    // a termek enyészpontja (balról, fentről)

// box: a hátsó fal a képen [bal, felső, jobb, padlóvonal] százalékban, a képekről lemérve.
// style: a terem előtti múzeumi csarnok építészete (gallery.js).
export const ROOMS = {
  okor: { box: [32, 8, 68, 62], style: 'antik' },
  kozep_egy: { box: [31, 1, 69, 59], style: 'gotikus' },
  korauj_egy: { box: [30, 2, 70, 60], style: 'reneszansz' },
  ujkor_egy: { box: [30, 8, 70, 64], style: 'vasszerkezet' },
  vilag_egy: { box: [32, 3, 69, 60], style: 'csendes' },
  hideg_egy: { box: [31, 12, 69, 64], style: 'beton' },
  jelen_egy: { box: [31, 10, 70, 62], style: 'modern' },
  arpad: { box: [26, 5, 72, 64], style: 'roman' },
  korauj_magyar: { box: [29, 6, 71, 66], style: 'var' },
  ujkor_magyar: { box: [31, 8, 69, 71], style: 'klasszicista' },
  vilag_magyar: { box: [30, 3, 70, 65], style: 'csendes' },
  hideg_magyar: { box: [32, 7, 68, 63], style: 'csendes' },
  jelen_magyar: { box: [31, 5, 69, 61], style: 'modern' },
};
export const WALKS = {
  egyetemes: { name: 'Egyetemes történelem', rooms: ['okor', 'kozep_egy', 'korauj_egy', 'ujkor_egy', 'vilag_egy', 'hideg_egy', 'jelen_egy'] },
  magyar: { name: 'Magyar történelem', rooms: ['arpad', 'korauj_magyar', 'ujkor_magyar', 'vilag_magyar', 'hideg_magyar', 'jelen_magyar'] },
};

// Egy terem ideje „görgetési másodpercben”: repülés a képig, séta bent, átkelés a következő csarnokba.
export const HALL = 4.2; export const ROOM = 5; export const EXIT = 2;
export const STEP = HALL + ROOM + EXIT;
export const PEEK = 0.5; // az új csarnok a nyitány után ennyi nyugalmi idővel indul
export const total = (n) => n * STEP;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (x) => x * x * (3 - 2 * x);
export const sstep = (a, b, v) => smooth(clamp((v - a) / (b - a)));
export const lerp = (a, b, k) => a + (b - a) * k;

// Hol tart a séta a t pillanatban: melyik terem, melyik szakasz, és abban mennyi (0…1).
export function where(t, n) {
  const x = clamp(t, 0, total(n) - 1e-6);
  const i = Math.min(n - 1, Math.floor(x / STEP + 1e-9)); const s = Math.max(0, x - i * STEP);
  if (s < HALL) return { i, part: 'csarnok', u: clamp((s - PEEK) / (HALL - PEEK)) };
  if (s < HALL + ROOM) return { i, part: 'terem', u: (s - HALL) / ROOM };
  return { i, part: 'atkeles', u: (s - HALL - ROOM) / EXIT };
}
export const roomTime = (i) => i * STEP + HALL + ROOM * 0.42; // ide ugrik a korszaksáv: a terem közepére
export const hallTime = (i) => i * STEP;

// A teremkép egy pontjának mélysége (a hátsó fal = 1): a padló, a mennyezet és az oldalfalak síkja közül a legközelebbi,
// lekerekített sarkokkal, hogy a falnál álló tárgyak ne törjenek meg a padlóvonalon.
export function depthAt(box, u, v) {
  const [L, T, R, B] = box.map((q) => q / 100);
  const dx = u - VP[0]; const dy = v - VP[1];
  const ds = [1];
  if (dx < 0) ds.push((L - VP[0]) / dx); if (dx > 0) ds.push((R - VP[0]) / dx);
  if (dy < 0) ds.push((T - VP[1]) / dy); if (dy > 0) ds.push((B - VP[1]) / dy);
  const K = 9;
  return Math.pow(ds.reduce((a, d) => a + Math.pow(d, -K), 0), -1 / K);
}
export const nearest = (box) => Math.min(...[[0, 0], [1, 0], [0, 1], [1, 1], [0, VP[1]], [1, VP[1]], [VP[0], 1]].map(([u, v]) => depthAt(box, u, v)));
