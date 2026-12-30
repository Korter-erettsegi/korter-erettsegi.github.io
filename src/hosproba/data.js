// A nagy hőspróba – kliensoldali segédadatok. A kérdések és a megoldókulcs NEM itt vannak:
// azokat a szerver adja kérdésenként (hp_next), és ő is ellenőrzi a választ (hp_answer).
const j = (f) => fetch(new URL(f, document.baseURI)).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });

export const IMG = './assets/korter/hosproba/';
export const HALL_IMG = './assets/korter/csarnokok/';

// a térkép hét állomása (%-os koordináták az 1672×941-es terepasztalon)
export const GATES = {
  okor: { name: 'Ókor', x: 21, y: 85 },
  kozepkor: { name: 'Középkor', x: 34, y: 61 },
  koraujkor: { name: 'Kora újkor', x: 58, y: 69 },
  ujkor: { name: 'Újkor', x: 77, y: 50 },
  vilaghaboruk: { name: 'Világháborúk kora', x: 73, y: 31 },
  hideghaboru: { name: 'Hidegháború kora', x: 43, y: 27 },
  jelenkor: { name: 'Jelenkor', x: 84, y: 16 },
};
export const HIST_ORDER = ['okor', 'kozepkor', 'koraujkor', 'ujkor', 'vilaghaboruk', 'hideghaboru', 'jelenkor'];
export const GEO = {
  geo_kozmosz: 'Tájékozódás a kozmikus térben és az időben',
  geo_terkep: 'Tájékozódás a földrajzi térben',
  geo_geoszfera: 'A geoszférák földrajza',
  geo_ovezet: 'Kölcsönhatások, földrajzi övezetesség',
  geo_nepesseg: 'Települések, népesség',
  geo_gazdasag: 'Nemzetgazdaságtól a világgazdaságig',
  geo_fenntarthato: 'Globális kihívások, fenntarthatóság',
  geo_fold: 'Topográfia: a Föld',
  geo_afrika: 'Topográfia: Afrika',
  geo_amerika: 'Topográfia: Amerika',
  geo_oceania: 'Topográfia: Ausztrália és Óceánia',
  geo_azsia: 'Topográfia: Ázsia',
  geo_europa: 'Topográfia: Európa',
  geo_magyar: 'Topográfia: Magyarország',
};
export const GEO_ORDER = Object.keys(GEO);
export const stageName = (id) => GATES[id]?.name || GEO[id] || id;
export const stageOrder = (subject) => (subject === 'foldrajz' ? GEO_ORDER : HIST_ORDER);

export const TARGETS = {
  80: { name: 'Felfedező', lives: 3, rule: 'blokkonként 3 élet – 10 kérdésből legfeljebb 2 hiba', reward: 'Felfedező köpenye és címer' },
  90: { name: 'Krónikás', lives: 2, rule: 'blokkonként 2 élet – 10 kérdésből legfeljebb 1 hiba', reward: 'Krónikás díszes köpenye, oklevél, időkapu-napló' },
  100: { name: 'Az időkapuk őre', lives: 2, rule: '2 élet látszik, de az első hiba kizárja a hibátlan minősítést', reward: 'Világító időiránytű, avatarkeret, cím és egyedi oklevél' },
};
export const CAT = { fogalom: 'Fogalom', 'személy': 'Személy', 'évszám': 'Kronológia', 'topográfia': 'Topográfia' };
export const QTYPE = {
  def2term: 'Meghatározás → fogalom', term2def: 'Fogalom → meghatározás', bio2person: 'Életút → személy', person2role: 'Személy → szerep',
  year2event: 'Évszám → esemény', event2year: 'Esemény → évszám', order: 'Időrend', desc2place: 'Leírás → helyszín', input: 'Saját rövid válasz',
};
export const need = (total, target) => Math.ceil((total * target) / 100);

let cache = null;
export function loadHp() {
  if (!cache) {
    cache = Promise.all([j('./data/hosproba/utvonal.json'), j('./data/csarnokok/teremkatalogus.json').catch(() => ({ rooms: [] }))])
      .then(([route, cat]) => {
        const topics = {};
        for (const r of cat.rooms || []) for (const t of r.topics || []) topics[t.id] = { title: t.title, img: (t.image || r.image || '').replace(/^grafika\//, ''), room: r.id };
        const src = {};
        for (const s of route.history) for (const r of s.records) src[r.sourceId] = { ...r, stage: s.id };
        for (const s of route.geography) for (const r of s.records) src[r.sourceId] = { ...r, stage: s.id };
        const count = (list, course) => {
          const out = {};
          for (const s of list) {
            const recs = s.records.filter((r) => course === 'emelt' || r.level === 'kozep');
            out[s.id] = { all: recs.length, mem: recs.filter((r) => r.mode === 'emlekezet').length,
              topics: [...new Set(recs.map((r) => r.topicId).filter(Boolean))] };
          }
          return out;
        };
        return { route, topics, src, count };
      })
      .catch((e) => { cache = null; throw e; });
  }
  return cache;
}

// a kérdés hátterének csarnok-terme (a korszak saját terme a puszta képismétlés helyett)
export function backdropOf(hp, sourceId) {
  const t = hp?.src?.[sourceId]?.topicId;
  const img = t && hp.topics[t]?.img;
  return img ? HALL_IMG + img : IMG + 'proba.webp';
}
