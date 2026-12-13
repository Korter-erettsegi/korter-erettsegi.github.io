// Korszakra jellemző tanulási háttér: az íróasztal a korszak tárgyaival, a tananyag a papírlapon.
// A képek: public/bg/era-*.webp (teljes háttér) és era-*-paper.webp (a lap mintázata).
import { useEffect, useState } from 'react';

export const ERA_BG = {
  oskor: { name: 'Őskor – újkőkori falu', paper: '#edcda4' },
  egyiptom: { name: 'Ókor – Egyiptom', paper: '#edcb9e' },
  kozepkor: { name: 'Középkor – Európa', paper: '#e7d5b8' },
  felfedezesek: { name: 'Kora újkor – A nagy földrajzi felfedezések', paper: '#f0dab8' },
  felvilagosodas: { name: 'Újkor – A felvilágosodás', paper: '#eddbc1' },
  ipari: { name: 'Ipari forradalom', paper: '#f5e0bd' },
  arpad: { name: 'Árpád-kor – Magyar Királyság', paper: '#e2cbab' },
  hunyadi: { name: 'Hunyadiak kora – Mátyás udvara', paper: '#e7d7c3' },
  torok: { name: 'Török kor – A három részre szakadt Magyarország', paper: '#f0dfc5' },
  reformkor: { name: 'Reformkor – Pest', paper: '#efdabb' },
  vilaghaboruk: { name: 'A világháborúk kora – Magyarország', paper: '#ebd9bd' },
  allamszoc: { name: 'Államszocializmus – Magyarország', paper: '#eed7b7' },
  jelenkor: { name: 'Jelenkor – Magyarország', paper: '#e7ddd2' },
  jovo: { name: 'A jövő – Budapest 2150', paper: '#ecddcd' },
  maja: { name: 'Maják – őserdei templomvárosok', paper: '#edd4b7' },
  aztek: { name: 'Aztékok – Tenochtitlán', paper: '#eed2ac' },
  inka: { name: 'Inkák – az Andok teraszai', paper: '#edd2b6' },
};

// évszám → háttér (magyar vagy egyetemes szál szerint)
function byYear(y, hu) {
  if (y == null || Number.isNaN(y)) return null;
  if (hu && y >= 850) {
    if (y < 1301) return 'arpad';
    if (y < 1526) return 'hunyadi';
    if (y < 1711) return 'torok';
    if (y < 1867) return 'reformkor';
    if (y < 1945) return 'vilaghaboruk';
    if (y < 1990) return 'allamszoc';
    return 'jelenkor';
  }
  if (y < -3000) return 'oskor';
  if (y < 476) return 'egyiptom';
  if (y < 1492) return 'kozepkor';
  if (y < 1650) return 'felfedezesek';
  if (y < 1780) return 'felvilagosodas';
  if (y < 1914) return 'ipari';
  if (y < 1945) return 'vilaghaboruk';
  if (y < 1990) return 'allamszoc';
  return 'jelenkor';
}

// kulcsszavak, ha nincs évszám (a sorrend számít: a pontosabb előbb)
const KEYS = [
  [/rendszerváltoz|rendszerváltás|európai unió|nato|ezredfordul|jelenkor|globaliz/i, 'jelenkor'],
  [/rákosi|kádár|1956|szovjetiz|államszocializmus|hidegháború|kommunista diktatúra/i, 'allamszoc'],
  [/világháború|trianon|horthy|holokauszt|dualizmus|kiegyezés után|tanácsköztársaság/i, 'vilaghaboruk'],
  [/reformkor|1848|széchenyi|kossuth|szabadságharc|kiegyezés|deák|batthyány/i, 'reformkor'],
  [/mohács|török|hódoltság|rákóczi|bocskai|bethlen|erdélyi fejedelemség|habsburg/i, 'torok'],
  [/hunyadi|mátyás|anjou|zsigmond|károly róbert|nagy lajos|nándorfehérvár/i, 'hunyadi'],
  [/árpád|honfoglal|istván|államalapít|tatárjárás|béla|lászló|kálmán|kalandoz/i, 'arpad'],
  [/ipari forradalom|gőzgép|napóleon|munkásmozgalom|gyarmatbirodalm|19\. század/i, 'ipari'],
  [/felvilágosod|abszolutizmus|angol polgári|francia forradalom|amerikai függetlenség|newton|kopernikusz/i, 'felvilagosodas'],
  [/felfedez|kolumbusz|reformáció|luther|kálvin|reneszánsz|gyarmat/i, 'felfedezesek'],
  [/középkor|feudal|lovag|kolostor|keresztes|frank|bizánc|iszlám|céh|gótik/i, 'kozepkor'],
  [/őskor|kőkor|neolit|paleolit|ősember|bronzkor|vaskor/i, 'oskor'],
  [/ókor|egyiptom|mezopotámia|görög|athén|spárta|róma|római|biblia|kereszténység|őskor|népvándorlás/i, 'egyiptom'],
];

/**
 * A háttér kiválasztása.
 * @param {{from?:number,to?:number,scope?:string,subject?:string,text?:string}} p
 */
const AMERICA = [
  [/\binka|machu picchu|cuzco|kipu|andok/i, 'inka'],
  [/azték|tenochtitl|cortés|moctezuma/i, 'aztek'],
  [/\bmaj(a|ák|ai)\b|maja kultúr|maja birodalom|yucatán|tikal|chichén/i, 'maja'],
  [/amerika ősi|kolumbusz előtti|prekolumbián/i, 'maja'],
];
export function eraFor(p = {}) {
  const tx = p.text || '';
  for (const [re, k] of AMERICA) if (re.test(tx)) return k;
  if (p.subject === 'foldrajz') return /latin-amerik|dél-amerik|közép-amerik|mexikó/i.test(tx) ? 'inka' : 'felfedezesek';
  const hu = /^magyar$|hazai/i.test(p.scope || '');
  const t = p.text || '';
  // ha nem tudjuk, magyar vagy egyetemes-e a téma, előbb a kulcsszavak döntenek (pl. Mátyás → Hunyadiak kora)
  if (!p.scope) for (const [re, k] of KEYS) if (re.test(t)) return k;
  const nums = [p.from, p.to].filter((x) => typeof x === 'number' && x > -10000 && x < 2100);
  if (nums.length) {
    // hosszú, átfogó idősávnál (pl. személyes történelem) a kulcsszavak döntenek
    const span = nums.length === 2 ? Math.abs(nums[1] - nums[0]) : 0;
    if (span < 900) return byYear(nums.length === 2 ? Math.round((nums[0] + nums[1]) / 2) : nums[0], hu || (p.scope === 'vegyes' && (nums[0] >= 895)));
  }
  for (const [re, k] of KEYS) if (re.test(t)) return k;
  const y = t.match(/\b(1[0-9]{3}|[89][0-9]{2})\b/);
  if (y) return byYear(Number(y[1]), hu || /magyar/i.test(t));
  return null;
}

const MODE_KEY = 'kortar-eradesk';
const MODES = { szoba: '🏛️ A szobám', korszak: '📜 Korszakhoz illő', ki: '⬜ Nincs háttér' };
const readMode = () => { try { const v = localStorage.getItem(MODE_KEY); return v === 'off' ? 'ki' : MODES[v] ? v : 'szoba'; } catch { return 'szoba'; } };
export function useDeskMode() {
  const [mode, setModeRaw] = useState(readMode);
  useEffect(() => {
    const f = () => setModeRaw(readMode());
    window.addEventListener('kortar-desk-mode', f);
    return () => window.removeEventListener('kortar-desk-mode', f);
  }, []);
  const setMode = (m) => { try { localStorage.setItem(MODE_KEY, m); } catch { /* nincs tárhely */ } window.dispatchEvent(new Event('kortar-desk-mode')); };
  return [mode, setMode];
}

// a diák választott szobája (a kezdőoldali szobából) – minden oldalon ez a háttér
const roomNow = () => { try { return localStorage.getItem('kortar-room-era2') || 'jelen'; } catch { return 'jelen'; } };
export function useRoomKey() {
  const [k, setK] = useState(roomNow);
  useEffect(() => {
    const f = () => setK(roomNow());
    window.addEventListener('kortar-room-change', f); window.addEventListener('storage', f);
    return () => { window.removeEventListener('kortar-room-change', f); window.removeEventListener('storage', f); };
  }, []);
  return k;
}
// szoba → a hozzá tartozó íróasztal-kép (feltöltött háttér); ha nincs, a szoba képe
export const ROOM_DESK = { oskor: 'oskor', jovo: 'jovo', maja: 'maja', aztek: 'aztek', inka: 'inka', egyiptom: 'egyiptom', antik: 'egyiptom', kozepkor: 'kozepkor', felfedezesek: 'felfedezesek', felvilagosodas: 'felvilagosodas', reformkor: 'reformkor', vilaghaboruk: 'vilaghaboruk', hideghaboru: 'allamszoc', jelen: 'jelenkor' };

const abs = (f) => new URL(`${import.meta.env.BASE_URL || './'}bg/${f}`, document.baseURI).href;

export const deskUrls = (era) => ({
  '--era-img': `url(${abs(`era-${era}.webp`)})`,
  '--era-img-s': `url(${abs(`era-${era}-s.webp`)})`,
  '--era-paper-img': `url(${abs(`era-${era}-paper.webp`)})`,
  '--era-paper': ERA_BG[era]?.paper || '#efe2c8',
});
export const roomUrls = (room) => ({
  '--era-img': `url(${abs(`../szobak/${room}.jpg`)})`,
  '--era-img-s': `url(${abs(`../szobak/${room}-kicsi.jpg`)})`,
  '--era-paper-img': `url(${abs('era-jelenkor-paper.webp')})`,
  '--era-paper': '#efe6d8',
});

/**
 * Tanulófelület: a háttérben a választott szoba íróasztala (vagy a tananyag korszakáé), rajta a lap a tartalommal.
 * era: a tananyag korszaka (ERA_BG kulcs) – a „Korszakhoz illő” módban ez a háttér.
 */
export default function EraDesk({ era, children, className = '' }) {
  const [mode, setMode] = useDeskMode();
  const room = useRoomKey();
  const on = mode !== 'ki';
  const key = mode === 'korszak' && era && ERA_BG[era] ? era : ROOM_DESK[room];
  const style = on ? (key ? deskUrls(key) : roomUrls(room)) : {};
  useEffect(() => {
    if (!on) return undefined;
    document.body.classList.add('has-eradesk');
    return () => document.body.classList.remove('has-eradesk');
  }, [on]);
  const next = mode === 'szoba' ? 'korszak' : mode === 'korszak' ? 'ki' : 'szoba';
  const title = mode === 'korszak' && era && ERA_BG[era] ? ERA_BG[era].name : 'a választott szobád asztala';
  return (
    <div className={`eradesk${on ? ' on' : ''} ${className}`} style={style}>
      {on && <div className="eradesk-bg" aria-hidden="true" />}
      <button className="eradesk-toggle no-print" onClick={() => setMode(next)} title={`Háttér: ${title}. Kattints a váltáshoz: ${MODES[next]}`}>
        {MODES[mode]}
      </button>
      <div className={on ? 'eradesk-sheet' : ''}>{children}</div>
    </div>
  );
}
