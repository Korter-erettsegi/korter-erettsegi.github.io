// A Birodalom izometrikus térképe: talaj, folyó, erdő, vár, épületek és mozgó alattvalók – korszakonként más rajzzal.
import { useMemo } from 'react';

export const ERAS = [
  { n: 1, name: 'Folyamvölgyi kultúrák', short: 'Ókori Kelet', tk: '1. Az ókor' },
  { n: 2, name: 'Görög–római világ', short: 'Antikvitás', tk: '1. Az ókor' },
  { n: 3, name: 'Középkor', short: 'Középkor', tk: '2. A középkor' },
  { n: 4, name: 'Kora újkor', short: 'Kora újkor', tk: '3. A kora újkor' },
  { n: 5, name: 'Az ipari forradalom kora', short: 'Ipari kor', tk: '4. Az újkor' },
  { n: 6, name: 'A 20. század és a jelenkor', short: 'Jelenkor', tk: '5–7. témakör' },
];

export const ROLES = {
  uralkodo: { name: 'Uralkodó', icon: '👑', color: '#c8202b',
    titles: ['Fáraó / király', 'Consul', 'Király', 'Abszolút uralkodó', 'Alkotmányos uralkodó', 'Államfő'],
    text: 'Több vár és erősebb védelem az Arénában. Évszámokból és személyekből tanul a legjobban.' },
  nemes: { name: 'Földbirtokos nemes', icon: '🛡️', color: '#1b6fb3',
    titles: ['Birtokos', 'Patrícius', 'Földesúr', 'Báró', 'Nagybirtokos', 'Földbirtokos'],
    text: 'Több termőföld, gabona és népesség. Fogalmakból és topográfiából tanul a legjobban.' },
  polgar: { name: 'Polgár', icon: '⚖️', color: '#d89a1c',
    titles: ['Kézműves', 'Kereskedő', 'Céhmester', 'Manufaktúra-tulajdonos', 'Gyáros', 'Vállalkozó'],
    text: 'Több arany, kereskedelem és találmány. Fogalmakból, forrásokból és esszéből tanul a legjobban.' },
};

// A társadalom csoportjai korszakonként (a térkép figurái és a „Tudtad?” kártyák)
export const SOCIETY = {
  1: [['Uralkodó', '#d4a017', 'Isteni eredetűnek tartott, korlátlan hatalmú uralkodó (pl. fáraó).'],
      ['Papok', '#f4f1e8', 'A templomok vezetői, a tudás (csillagászat, írás) őrzői.'],
      ['Írnokok', '#7fb3d5', 'Írni-olvasni tudó hivatalnokok, a nyilvántartás és az adózás intézői.'],
      ['Földművesek', '#8d6e4a', 'A társadalom többsége; a termés egy részét beszolgáltatták.'],
      ['Rabszolgák', '#9e9e9e', 'Jogfosztott emberek, többnyire hadifoglyok vagy eladósodottak; a kor társadalmának része, nem tárgy.']],
  2: [['Polgárok', '#f4f1e8', 'A polisz teljes jogú, szabad férfi lakói; részt vehettek a népgyűlésen.'],
      ['Metoikoszok', '#7fb3d5', 'Szabad, de politikai jogok nélküli betelepülők, gyakran kereskedők.'],
      ['Légiósok', '#c8202b', 'A római hadsereg katonái, a határok védői.'],
      ['Rabszolgák', '#9e9e9e', 'Jogfosztott emberek; a nagybirtokok és a bányák munkáját végezték.']],
  3: [['Nemesek', '#1b6fb3', 'Katonáskodó, birtokos réteg; adómentesség és politikai jogok illették meg.'],
      ['Papok', '#f4f1e8', 'Az egyházi rend tagjai; tized illette meg őket.'],
      ['Jobbágyok', '#8d6e4a', 'A földesúr földjén gazdálkodtak; járadékot fizettek (termény, pénz, robot).'],
      ['Céhes polgárok', '#d89a1c', 'A városok kézművesei és kereskedői, saját kiváltságokkal.']],
  4: [['Nemesség', '#1b6fb3', 'Az abszolutizmus korában az udvar köré szerveződő réteg.'],
      ['Polgárság', '#d89a1c', 'Kereskedők, manufaktúra-tulajdonosok; egyre gazdagabbak, de politikai jog nélkül.'],
      ['Jobbágyok', '#8d6e4a', 'Kelet-Európában a második jobbágyság idején terheik nőttek.'],
      ['Kereskedők', '#2e9d6a', 'A földrajzi felfedezések után a világkereskedelem szereplői.']],
  5: [['Polgárság', '#d89a1c', 'Gyárosok, bankárok, értelmiségiek – a kor vezető rétege.'],
      ['Munkások', '#5d6d7e', 'A gyárak bérmunkásai; hosszú munkaidő, kezdődő munkásmozgalom.'],
      ['Szabad parasztok', '#8d6e4a', 'Magyarországon 1848 után: a jobbágyfelszabadítással saját földjük lett.'],
      ['Értelmiség', '#7fb3d5', 'Tanárok, orvosok, mérnökök – a modernizáció motorjai.']],
  6: [['Állampolgárok', '#2e9d6a', 'Egyenlő jogok, választójog és kötelezettségek a jogállamban.'],
      ['Szakmunkások', '#5d6d7e', 'A modern ipar és szolgáltatás képzett dolgozói.'],
      ['Értelmiség', '#7fb3d5', 'A tudásalapú gazdaság kutatói, tanárai, orvosai.']],
};

const W = 92, H = 46; // egy mező mérete
const K = 1.5;        // az épületrajzok nagyítása
const PAL = {
  1: { wall: ['#e2c08d', '#c9a06a', '#b08752'], roof: '#d8b57f', ground: ['#c9d27a', '#b9c46b'], dirt: '#d9c08a' },
  2: { wall: ['#f3efe6', '#ddd6c6', '#c7bea9'], roof: '#c0573b', ground: ['#a9c96e', '#98ba60'], dirt: '#d6c7a1' },
  3: { wall: ['#c9c5bc', '#aaa59a', '#8f8a7f'], roof: '#7b4a2e', ground: ['#8fbf62', '#7eb055'], dirt: '#b8a27c' },
  4: { wall: ['#f1e3c6', '#d9c7a3', '#c0ad88'], roof: '#a8432b', ground: ['#86b85e', '#76a852'], dirt: '#b9a582' },
  5: { wall: ['#c0664a', '#a2523a', '#86432f'], roof: '#55606e', ground: ['#7aa95a', '#6b9a4f'], dirt: '#9c8f7a' },
  6: { wall: ['#dfe6ec', '#c2ccd6', '#a6b2be'], roof: '#5e7c96', ground: ['#78ad62', '#69a055'], dirt: '#a9a9a1' },
};
// Földrajzi réteg (a szerverrel azonos szabály): folyópart, hegyvidék, síkság
export const CASTLE_AT = [2, 2];
export function terrain(x, y) {
  if (y === 0) return 'viz';
  if (x >= 3 && y >= 3 && x + y >= 8 && x + y <= 9) return 'hegy';
  return 'sik';
}
export const TERRAIN = {
  viz: { name: 'Folyópart', icon: '🌊', text: 'Víz az öntözéshez, a malomhoz és a hajózáshoz. Csatorna, malom és kikötő csak itt épülhet.' },
  hegy: { name: 'Hegyvidék', icon: '⛰️', text: 'Ércek és kőszén lelőhelye. Ide csak bánya kerülhet (ércbánya a középkortól, szénbánya az ipari kortól).' },
  sik: { name: 'Síkság', icon: '🌾', text: 'Termékeny talaj és könnyű közlekedés: itt épül a legtöbb lakóház, műhely és középület.' },
};
export function canPlace(b, x, y, buildings) {
  const t = terrain(x, y);
  if (['csatorna', 'malom', 'kikoto'].includes(b.id) && t !== 'viz') return 'Csak folyóparton (víz kell)';
  if (b.kind === 'mine' && t !== 'hegy') return 'Csak hegyvidéken (érc, szén)';
  if (b.kind !== 'mine' && t === 'hegy') return 'Hegyvidékre csak bánya kerülhet';
  if (['gyar', 'eromu'].includes(b.id) && !(buildings || []).some((x2) => x2.id === 'szenbanya')) return 'Előbb szénbánya kell (energia)';
  return null;
}

const WINTER = (() => { const m = new Date().getMonth(); return m === 11 || m <= 1; })();

// izometrikus doboz: (cx, cy) a talppont, w = szélesség (mezőben), h = magasság (px)
function box(cx, cy, s, h, c, key) {
  const hw = (W / 2) * s, hh = (H / 2) * s;
  const top = `${cx},${cy - hh * 2 - h} ${cx + hw},${cy - hh - h} ${cx},${cy - h} ${cx - hw},${cy - hh - h}`;
  const left = `${cx - hw},${cy - hh - h} ${cx},${cy - h} ${cx},${cy} ${cx - hw},${cy - hh}`;
  const right = `${cx + hw},${cy - hh - h} ${cx},${cy - h} ${cx},${cy} ${cx + hw},${cy - hh}`;
  return (
    <g key={key}>
      <polygon points={left} fill={c[1]} />
      <polygon points={right} fill={c[2]} />
      <polygon points={top} fill={c[0]} />
    </g>
  );
}
// nyeregtető a doboz tetején
function roof(cx, cy, s, h, rh, color, key) {
  const hw = (W / 2) * s, hh = (H / 2) * s, y = cy - h;
  return (
    <g key={key}>
      <polygon points={`${cx - hw},${y - hh} ${cx},${y} ${cx},${y - rh} ${cx - hw / 2},${y - hh * 1.5 - rh}`} fill={color} />
      <polygon points={`${cx},${y} ${cx + hw},${y - hh} ${cx + hw / 2},${y - hh * 1.5 - rh} ${cx},${y - rh}`} fill={shade(color, -18)} />
      <polygon points={`${cx - hw / 2},${y - hh * 1.5 - rh} ${cx + hw / 2},${y - hh * 1.5 - rh} ${cx + hw},${y - hh} ${cx},${y - hh * 2} ${cx - hw},${y - hh}`} fill={shade(color, 12)} opacity=".0" />
    </g>
  );
}
function cone(cx, y, r, h, color, key) {
  return <polygon key={key} points={`${cx - r},${y} ${cx},${y - h} ${cx + r},${y}`} fill={color} />;
}
function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + d));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function flag(x, y, color, key) {
  return (
    <g key={key}>
      <line x1={x} y1={y} x2={x} y2={y - 18} stroke="#4a3b2a" strokeWidth="1.4" />
      <path className="emp-flag" d={`M${x} ${y - 18} l12 3 l-12 4 z`} fill={color} />
    </g>
  );
}
function smoke(x, y, key) {
  return (
    <g key={key} className="emp-smoke">
      <circle cx={x} cy={y} r="4" fill="#cfd4d8" />
      <circle cx={x + 3} cy={y - 7} r="5" fill="#dde1e4" />
      <circle cx={x + 7} cy={y - 15} r="6" fill="#e9ecee" />
    </g>
  );
}

// ---------- épületrajzok ----------
function Building({ kind, era, cx, cy, color }) {
  const p = PAL[era] || PAL[3];
  const wall = p.wall;
  const parts = [];
  switch (kind) {
    case 'house':
      parts.push(box(cx - 6, cy - 2, 0.45, 12, wall, 'a'));
      if (era <= 1) parts.push(box(cx - 6, cy - 2 - 0, 0.1, 0, wall, 'x'));
      else parts.push(roof(cx - 6, cy - 2, 0.45, 12, 6, p.roof, 'r'));
      parts.push(box(cx + 10, cy + 4, 0.35, 9, wall, 'b'));
      if (era > 1) parts.push(roof(cx + 10, cy + 4, 0.35, 9, 5, p.roof, 'r2'));
      break;
    case 'canal':
      parts.push(<polygon key="c" points={`${cx - 26},${cy - 3} ${cx - 18},${cy - 7} ${cx + 26},${cy + 3} ${cx + 18},${cy + 7}`} fill="#4aa3df" />);
      parts.push(<polygon key="c2" points={`${cx - 18},${cy - 15} ${cx - 12},${cy - 18} ${cx + 12},${cy + 18} ${cx + 6},${cy + 15}`} fill="#5fb3e8" opacity=".85" />);
      for (let i = 0; i < 3; i += 1) parts.push(<rect key={`f${i}`} x={cx - 20 + i * 12} y={cy - 12 + i * 2} width="7" height="3" fill="#6fa83a" />);
      break;
    case 'granary':
      parts.push(box(cx, cy, 0.5, 14, wall, 'a'));
      parts.push(<ellipse key="d" cx={cx} cy={cy - 30} rx="12" ry="8" fill={wall[0]} />);
      break;
    case 'ziggurat':
      parts.push(box(cx, cy + 4, 0.9, 10, wall, 'a'));
      parts.push(box(cx, cy - 4, 0.65, 10, wall, 'b'));
      parts.push(box(cx, cy - 12, 0.42, 10, wall, 'c'));
      parts.push(box(cx, cy - 18, 0.2, 9, ['#3f7fbf', '#2f6aa5', '#245b8f'], 'd'));
      parts.push(<line key="s" x1={cx} y1={cy + 2} x2={cx} y2={cy - 22} stroke={wall[2]} strokeWidth="3" />);
      break;
    case 'palace':
      parts.push(box(cx, cy + 2, 0.85, 16, wall, 'a'));
      parts.push(box(cx, cy - 6, 0.45, 12, wall, 'b'));
      if (era >= 2) parts.push(roof(cx, cy - 6, 0.45, 12, 7, p.roof, 'r'));
      for (let i = -2; i <= 2; i += 1) parts.push(<line key={`p${i}`} x1={cx - 4 + i * 6} y1={cy + 6 + i * 3} x2={cx - 4 + i * 6} y2={cy - 8 + i * 3} stroke="#fff" strokeOpacity=".6" />);
      parts.push(flag(cx, cy - 26, color, 'f'));
      break;
    case 'school': case 'press':
      parts.push(box(cx, cy, 0.7, 14, wall, 'a'));
      parts.push(roof(cx, cy, 0.7, 14, 8, p.roof, 'r'));
      parts.push(<rect key="w" x={cx + 6} y={cy - 14} width="5" height="5" fill="#ffe8a3" />);
      parts.push(<rect key="w2" x={cx + 14} y={cy - 18} width="5" height="5" fill="#ffe8a3" />);
      break;
    case 'forum':
      parts.push(<polygon key="pl" points={`${cx - 28},${cy - 2} ${cx},${cy - 16} ${cx + 28},${cy - 2} ${cx},${cy + 12}`} fill="#ece6d6" />);
      for (let i = 0; i < 5; i += 1) parts.push(<rect key={`c${i}`} x={cx - 20 + i * 9} y={cy - 22 + Math.abs(i - 2) * 2} width="3" height="16" fill="#fff" stroke="#cbbfa6" strokeWidth=".6" />);
      parts.push(<polygon key="tp" points={`${cx - 23},${cy - 22} ${cx + 22},${cy - 22} ${cx},${cy - 32}`} fill="#f3efe6" stroke="#cbbfa6" strokeWidth=".6" />);
      break;
    case 'theater':
      parts.push(<path key="t" d={`M${cx - 26} ${cy} A 26 14 0 0 1 ${cx + 26} ${cy} L ${cx + 16} ${cy} A 16 8 0 0 0 ${cx - 16} ${cy} Z`} fill={wall[1]} />);
      parts.push(<path key="t2" d={`M${cx - 26} ${cy} A 26 14 0 0 1 ${cx + 26} ${cy} L${cx + 26} ${cy - 6} A 26 14 0 0 0 ${cx - 26} ${cy - 6} Z`} fill={wall[0]} />);
      parts.push(<ellipse key="o" cx={cx} cy={cy + 2} rx="12" ry="5" fill="#d8cdb3" />);
      break;
    case 'aqueduct':
      for (let i = 0; i < 4; i += 1) {
        const x = cx - 24 + i * 14, y = cy - 8 + i * 6;
        parts.push(<rect key={`a${i}`} x={x} y={y - 22} width="12" height="22" fill={wall[1]} />);
        parts.push(<path key={`h${i}`} d={`M${x + 2} ${y} v-10 a4 4 0 0 1 8 0 v10 z`} fill={p.ground[1]} />);
      }
      parts.push(<polygon key="top" points={`${cx - 24},${cy - 30} ${cx + 32},${cy - 4} ${cx + 32},${cy - 8} ${cx - 24},${cy - 34}`} fill="#5fb3e8" />);
      break;
    case 'villa':
      parts.push(box(cx, cy, 0.8, 12, wall, 'a'));
      parts.push(roof(cx, cy, 0.8, 12, 7, p.roof, 'r'));
      parts.push(<polygon key="g" points={`${cx + 14},${cy + 8} ${cx + 28},${cy + 1} ${cx + 36},${cy + 5} ${cx + 22},${cy + 12}`} fill="#7cb04c" />);
      break;
    case 'camp':
      parts.push(<polygon key="w" points={`${cx - 28},${cy} ${cx},${cy - 14} ${cx + 28},${cy} ${cx},${cy + 14}`} fill="none" stroke="#7a5a35" strokeWidth="3" />);
      for (let i = 0; i < 3; i += 1) parts.push(cone(cx - 10 + i * 10, cy + 2 - i * 2, 6, 10, '#e7dcc0', `t${i}`));
      parts.push(flag(cx + 14, cy - 2, color, 'f'));
      break;
    case 'farm':
      for (let i = 0; i < 4; i += 1) parts.push(<polygon key={`s${i}`} points={`${cx - 28 + i * 7},${cy - i * 3.5} ${cx - 21 + i * 7},${cy - 3.5 - i * 3.5} ${cx + 7 + i * 7},${cy + 10.5 - i * 3.5} ${cx + i * 7},${cy + 14 - i * 3.5}`} fill={i % 2 ? '#d8b94a' : '#b5a03c'} />);
      parts.push(box(cx - 12, cy - 6, 0.3, 8, ['#d2b48c', '#b8996f', '#9f8258'], 'h'));
      parts.push(roof(cx - 12, cy - 6, 0.3, 8, 5, '#c8a85a', 'r'));
      break;
    case 'mill':
      parts.push(box(cx - 4, cy, 0.5, 14, wall, 'a'));
      parts.push(roof(cx - 4, cy, 0.5, 14, 7, p.roof, 'r'));
      parts.push(<g key="wh" className="emp-wheel" style={{ transformOrigin: `${cx + 16}px ${cy - 6}px` }}><circle cx={cx + 16} cy={cy - 6} r="9" fill="none" stroke="#6b4a2b" strokeWidth="2.5" /><path d={`M${cx + 7} ${cy - 6}h18M${cx + 16} ${cy - 15}v18`} stroke="#6b4a2b" strokeWidth="2" /></g>);
      parts.push(<polygon key="wa" points={`${cx + 8},${cy + 6} ${cx + 30},${cy - 4} ${cx + 34},${cy - 2} ${cx + 12},${cy + 8}`} fill="#5fb3e8" />);
      break;
    case 'monastery':
      parts.push(box(cx - 4, cy + 2, 0.75, 12, wall, 'a'));
      parts.push(roof(cx - 4, cy + 2, 0.75, 12, 7, p.roof, 'r'));
      parts.push(box(cx + 12, cy - 2, 0.22, 30, wall, 't'));
      parts.push(cone(cx + 12, cy - 38, 7, 12, p.roof, 'c'));
      break;
    case 'cathedral':
      parts.push(box(cx, cy + 4, 0.8, 18, wall, 'a'));
      parts.push(roof(cx, cy + 4, 0.8, 18, 10, p.roof, 'r'));
      parts.push(box(cx - 14, cy - 4, 0.22, 38, wall, 't1'));
      parts.push(box(cx - 4, cy - 9, 0.22, 38, wall, 't2'));
      parts.push(cone(cx - 14, cy - 50, 6, 16, p.roof, 'c1'));
      parts.push(cone(cx - 4, cy - 55, 6, 16, p.roof, 'c2'));
      parts.push(<circle key="ro" cx={cx - 9} cy={cy - 28} r="3.5" fill="#a9d0f5" />);
      break;
    case 'workshop':
      parts.push(box(cx, cy, 0.7, 13, wall, 'a'));
      parts.push(roof(cx, cy, 0.7, 13, 7, p.roof, 'r'));
      parts.push(<rect key="ch" x={cx + 10} y={cy - 34} width="5" height="14" fill="#6d5a4a" />);
      parts.push(smoke(cx + 12, cy - 38, 's'));
      break;
    case 'harbor':
      parts.push(<polygon key="w" points={`${cx - 30},${cy} ${cx},${cy - 15} ${cx + 30},${cy} ${cx},${cy + 15}`} fill="#4a9bd6" />);
      parts.push(<polygon key="p" points={`${cx - 6},${cy - 10} ${cx + 2},${cy - 14} ${cx + 22},${cy - 4} ${cx + 14},${cy}`} fill="#8b6b45" />);
      parts.push(<g key="b" className="emp-boat"><path d={`M${cx - 20} ${cy + 2} h20 l-4 5 h-12 z`} fill="#6b4a2b" /><line x1={cx - 10} y1={cy + 2} x2={cx - 10} y2={cy - 18} stroke="#4a3b2a" strokeWidth="1.5" /><path d={`M${cx - 10} ${cy - 17} l10 8 h-10 z`} fill="#fff" /></g>);
      break;
    case 'factory':
      parts.push(box(cx, cy + 2, 0.85, 16, wall, 'a'));
      for (let i = 0; i < 3; i += 1) parts.push(<polygon key={`z${i}`} points={`${cx - 22 + i * 12},${cy - 18 + i * 6} ${cx - 16 + i * 12},${cy - 26 + i * 6} ${cx - 10 + i * 12},${cy - 18 + i * 6}`} fill={shade(wall[1], -20)} />);
      parts.push(<rect key="c1" x={cx + 14} y={cy - 46} width="6" height="30" fill="#7b3b2a" />);
      parts.push(<rect key="c2" x={cx + 24} y={cy - 40} width="6" height="26" fill="#7b3b2a" />);
      parts.push(smoke(cx + 17, cy - 50, 's1'));
      parts.push(smoke(cx + 27, cy - 44, 's2'));
      break;
    case 'station':
      parts.push(<path key="rail" d={`M${cx - 32} ${cy + 6} L${cx + 32} ${cy + 22}M${cx - 32} ${cy + 1} L${cx + 32} ${cy + 17}`} stroke="#555" strokeWidth="1.6" />);
      parts.push(box(cx - 2, cy - 2, 0.6, 12, wall, 'a'));
      parts.push(roof(cx - 2, cy - 2, 0.6, 12, 7, p.roof, 'r'));
      parts.push(<g key="tr" className="emp-train"><rect x={cx - 28} y={cy + 4} width="16" height="8" fill="#2c3e50" /><rect x={cx - 24} y={cy - 2} width="5" height="6" fill="#2c3e50" /></g>);
      break;
    case 'bank':
      parts.push(box(cx, cy, 0.7, 16, wall, 'a'));
      for (let i = 0; i < 4; i += 1) parts.push(<rect key={`c${i}`} x={cx + 2 + i * 6} y={cy - 18 + i * 3} width="2.5" height="14" fill="#fff" opacity=".75" />);
      parts.push(<polygon key="pd" points={`${cx},${cy - 16} ${cx + 22},${cy - 27} ${cx + 22},${cy - 31} ${cx},${cy - 22}`} fill={wall[0]} />);
      break;
    case 'parliament':
      parts.push(box(cx, cy + 4, 1, 16, wall, 'a'));
      parts.push(<ellipse key="d" cx={cx} cy={cy - 30} rx="11" ry="12" fill={p.roof} />);
      parts.push(<line key="sp" x1={cx} y1={cy - 42} x2={cx} y2={cy - 54} stroke={p.roof} strokeWidth="2" />);
      parts.push(cone(cx - 22, cy - 18, 3, 12, p.roof, 't1'));
      parts.push(cone(cx + 22, cy - 18, 3, 12, p.roof, 't2'));
      parts.push(flag(cx, cy - 52, color, 'f'));
      break;
    case 'hospital':
      parts.push(box(cx, cy, 0.8, 18, wall, 'a'));
      parts.push(<path key="x" d={`M${cx + 12} ${cy - 22} h6 v-5 h5 v5 h6 v5 h-6 v5 h-5 v-5 h-6 z`} fill="#d62f3b" />);
      break;
    case 'university':
      parts.push(box(cx, cy + 2, 0.85, 16, wall, 'a'));
      parts.push(<ellipse key="d" cx={cx} cy={cy - 28} rx="10" ry="10" fill="#3e7a6f" />);
      for (let i = 0; i < 4; i += 1) parts.push(<rect key={`c${i}`} x={cx + 3 + i * 6} y={cy - 16 + i * 3} width="2.5" height="14" fill="#fff" opacity=".7" />);
      break;
    case 'mine':
      parts.push(<polygon key="m" points={`${cx - 24},${cy} ${cx - 6},${cy - 26} ${cx + 4},${cy - 14} ${cx + 12},${cy - 22} ${cx + 26},${cy}`} fill="#8d8173" />);
      parts.push(<path key="e" d={`M${cx - 4} ${cy} v-8 a5 5 0 0 1 10 0 v8 z`} fill="#2b2420" />);
      parts.push(<path key="t" d={`M${cx - 8} ${cy - 10} l14 0 M${cx - 6} ${cy - 10} l0 10 M${cx + 6} ${cy - 10} l0 10`} stroke="#6b4a2b" strokeWidth="1.6" />);
      parts.push(<rect key="c" x={cx + 10} y={cy - 6} width="9" height="5" fill={era >= 5 ? '#222' : '#9a6b3a'} />);
      if (era >= 5) parts.push(smoke(cx + 18, cy - 30, 's'));
      break;
    default:
      parts.push(box(cx, cy, 0.5, 12, wall, 'a'));
  }
  return <g className="emp-building">{parts}</g>;
}

// ---------- a vár szintenként ----------
function Castle({ level, era, cx, cy, color }) {
  const p = PAL[era] || PAL[3];
  const stone = era <= 2 ? p.wall : ['#cfcac0', '#aea89c', '#928b7e'];
  const parts = [];
  if (level <= 1) {
    // palánkvár: karók körben + fa torony
    const pts = [];
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * 26, cy + Math.sin(a) * 13]);
    }
    pts.filter(([, y]) => y < cy).forEach(([x, y], i) => parts.push(<rect key={`b${i}`} x={x - 2} y={y - 12} width="4" height="12" fill="#8b6b45" />));
    parts.push(box(cx, cy, 0.4, 22, ['#a07a4c', '#8b6b45', '#76593a'], 't'));
    parts.push(cone(cx, cy - 34, 12, 10, '#6b4a2b', 'c'));
    pts.filter(([, y]) => y >= cy).forEach(([x, y], i) => parts.push(<rect key={`f${i}`} x={x - 2} y={y - 12} width="4" height="12" fill="#9c7b52" />));
    parts.push(flag(cx, cy - 44, color, 'f'));
  } else if (level === 2) {
    parts.push(box(cx, cy + 6, 1.1, 10, stone, 'w'));
    parts.push(box(cx, cy - 2, 0.45, 30, stone, 'k'));
    parts.push(flag(cx, cy - 46, color, 'f'));
  } else if (level === 3) {
    parts.push(box(cx, cy + 6, 1.25, 14, stone, 'w'));
    [[-26, 0], [26, 0], [0, -13]].forEach(([dx, dy], i) => {
      parts.push(box(cx + dx, cy + 6 + dy, 0.25, 26, stone, `t${i}`));
      parts.push(cone(cx + dx, cy - 22 + dy - 4, 9, 12, '#6e3b2a', `c${i}`));
    });
    parts.push(box(cx, cy - 2, 0.5, 34, stone, 'k'));
    parts.push(cone(cx, cy - 48, 14, 14, '#6e3b2a', 'kc'));
    parts.push(box(cx, cy + 19, 0.25, 26, stone, 'tf'));
    parts.push(cone(cx, cy - 11, 9, 12, '#6e3b2a', 'cf'));
    parts.push(flag(cx, cy - 62, color, 'f'));
  } else {
    // bástyás erőd (4) vagy fallal övezett város (5)
    const r = level === 5 ? 46 : 40;
    const star = [];
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.72 : r;
      star.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr * 0.5}`);
    }
    if (level === 5) parts.push(<ellipse key="moat" cx={cx} cy={cy + 2} rx={r + 8} ry={(r + 8) / 2} fill="#5fb3e8" opacity=".8" />);
    parts.push(<polygon key="s0" points={star.join(' ')} fill={stone[2]} transform="translate(0,6)" />);
    parts.push(<polygon key="s1" points={star.join(' ')} fill={stone[0]} />);
    if (level === 5) {
      [[-18, -2], [14, -8], [-4, 8], [20, 6]].forEach(([dx, dy], i) => {
        parts.push(box(cx + dx, cy + dy, 0.28, 10, ['#f1e3c6', '#d9c7a3', '#c0ad88'], `h${i}`));
        parts.push(roof(cx + dx, cy + dy, 0.28, 10, 5, '#a8432b', `hr${i}`));
      });
    }
    parts.push(box(cx, cy - 2, 0.5, 30, stone, 'k'));
    parts.push(roof(cx, cy - 2, 0.5, 30, 9, '#4f5d6b', 'kr'));
    parts.push(<circle key="g1" cx={cx - r + 6} cy={cy - 4} r="2.5" fill="#333" />);
    parts.push(<circle key="g2" cx={cx + r - 6} cy={cy - 4} r="2.5" fill="#333" />);
    parts.push(flag(cx, cy - 46, color, 'f'));
  }
  return <g className="emp-castle">{parts}</g>;
}

function Tree({ x, y, era, k }) {
  const g = WINTER ? '#e8f0f2' : era >= 5 ? '#3f7d3a' : '#4f8f3a';
  if (era <= 1 && k % 2) {
    // datolyapálma
    return (
      <g>
        <path d={`M${x} ${y} q2 -10 0 -18`} stroke="#8b6b45" strokeWidth="2.5" fill="none" />
        <path d={`M${x} ${y - 18} q-9 -2 -12 4 M${x} ${y - 18} q9 -2 12 4 M${x} ${y - 18} q-5 -7 -11 -6 M${x} ${y - 18} q5 -7 11 -6`} stroke="#4f8f3a" strokeWidth="2.5" fill="none" />
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 1.5} y={y - 6} width="3" height="6" fill="#6b4a2b" />
      <polygon points={`${x - 8},${y - 5} ${x},${y - 22} ${x + 8},${y - 5}`} fill={g} stroke={WINTER ? '#cbd8dc' : 'none'} />
    </g>
  );
}

// ---------- a teljes térkép ----------
export function EmpireMap({ size, era, role, castleLevel, buildings, catalog, selected, onTile, pop = 0 }) {
  const color = ROLES[role]?.color || '#c8202b';
  const p = PAL[era] || PAL[3];
  const kinds = useMemo(() => Object.fromEntries((catalog || []).map((b) => [b.id, b])), [catalog]);
  const at = useMemo(() => {
    const m = {};
    (buildings || []).forEach((b) => { m[`${b.x},${b.y}`] = b; });
    return m;
  }, [buildings]);
  const [midX, midY] = CASTLE_AT;
  const pad = 2; // erdő / folyó sáv a szélén
  const full = size + pad * 2;
  const ox = full * (W / 2) + 10, oy = 60;
  const pos = (gx, gy) => [ox + (gx - gy) * (W / 2), oy + (gx + gy) * (H / 2)];
  const vbW = full * W + 20, vbH = full * H + 70;

  // környező táj: folyó a bal oldalon, erdő a többi szélen (determinisztikus)
  const scenery = [];
  for (let gx = -pad; gx < size + pad; gx += 1) {
    for (let gy = -pad; gy < size + pad; gy += 1) {
      const inside = gx >= 0 && gy >= 0 && gx < size && gy < size;
      if (inside) continue;
      const [x, y] = pos(gx, gy);
      const river = gy === -1 || gy === -2;
      const k = (gx * 7 + gy * 13 + 99) % 5;
      scenery.push({ x, y, river, k, gx, gy });
    }
  }
  scenery.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

  const cells = [];
  for (let gx = 0; gx < size; gx += 1) for (let gy = 0; gy < size; gy += 1) cells.push([gx, gy]);
  cells.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[0] - b[0]);

  const groups = (SOCIETY[era] || SOCIETY[3]);
  const people = Math.max(3, Math.min(16, Math.round(pop / 3)));

  return (
    <svg className="emp-map" viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label="A birodalom térképe">
      <defs>
        <linearGradient id="emp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={WINTER ? '#dfe9f1' : '#cfe6f5'} />
          <stop offset="100%" stopColor={WINTER ? '#f3f6f8' : '#eef6e6'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={vbW} height={vbH} fill="url(#emp-sky)" rx="18" />
      {/* táj */}
      {scenery.map((s, i) => {
        const pts = `${s.x},${s.y} ${s.x + W / 2},${s.y + H / 2} ${s.x},${s.y + H} ${s.x - W / 2},${s.y + H / 2}`;
        return (
          <g key={`s${i}`}>
            <polygon points={pts} fill={s.river ? '#4a9bd6' : shade(p.ground[1], WINTER ? 20 : -14)} />
            {s.river && <path className="emp-wave" d={`M${s.x - 12} ${s.y + H / 2} q6 -3 12 0 t12 0`} stroke="#bfe3fb" strokeWidth="1.5" fill="none" />}
            {!s.river && s.k < 3 && <g transform={`translate(${s.x} ${s.y + H / 2}) scale(1.4) translate(${-s.x} ${-(s.y + H / 2)})`}><Tree x={s.x + (s.k - 1) * 10} y={s.y + H / 2 + 4} era={era} k={s.k} /></g>}
          </g>
        );
      })}
      {/* saját mezők */}
      {cells.map(([gx, gy]) => {
        const [x, y] = pos(gx, gy);
        const pts = `${x},${y} ${x + W / 2},${y + H / 2} ${x},${y + H} ${x - W / 2},${y + H / 2}`;
        const isSel = selected && selected[0] === gx && selected[1] === gy;
        const isCastle = gx === midX && gy === midY;
        const tr = terrain(gx, gy);
        const base = tr === 'hegy' ? '#a59a86' : p.ground[(gx + gy) % 2];
        const fill = shade(base, (tr === 'viz' ? 22 : 0) + (WINTER ? (tr === 'hegy' ? 25 : 38) : 0));
        const hasB = at[`${gx},${gy}`];
        return (
          <g key={`t${gx}-${gy}`} className={`emp-tile${isCastle ? ' is-castle' : ''}`} onClick={() => onTile && onTile(gx, gy)}>
            <title>{TERRAIN[tr].name}</title>
            <polygon points={pts} fill={fill} stroke={isSel ? '#ffd23f' : 'rgba(0,0,0,.08)'} strokeWidth={isSel ? 3 : 1} />
            {tr === 'viz' && <path d={`M${x - W / 2 + 4} ${y + H / 2 + 2} L${x - 2} ${y + 3}`} stroke="#e8d9a6" strokeWidth="5" strokeLinecap="round" opacity=".8" pointerEvents="none" />}
            {tr === 'hegy' && !hasB && (
              <g pointerEvents="none">
                <polygon points={`${x - 26},${y + H / 2 + 8} ${x - 8},${y + 2} ${x + 2},${y + 12} ${x + 12},${y - 2} ${x + 28},${y + H / 2 + 8}`} fill="#8d8173" />
                <polygon points={`${x - 8},${y + 2} ${x - 2},${y + 8} ${x - 13},${y + 10}`} fill={WINTER ? '#fff' : '#d8d2c6'} />
                <polygon points={`${x + 12},${y - 2} ${x + 18},${y + 5} ${x + 6},${y + 6}`} fill={WINTER ? '#fff' : '#d8d2c6'} />
                {era >= 3 && <text x={x + 14} y={y + H / 2 + 6} fontSize="12">{era >= 5 ? '⚫' : '⛏️'}</text>}
              </g>
            )}
          </g>
        );
      })}
      {/* utak a vártól */}
      {(() => {
        const [cx0, cy0] = pos(midX, midY);
        const [ax, ay] = pos(midX, 0); const [bx, by] = pos(midX, size - 1); const [lx, ly] = pos(0, midY); const [rx, ry] = pos(size - 1, midY);
        return (
          <g opacity=".7" pointerEvents="none">
            <path d={`M${ax} ${ay + H / 2} L${bx} ${by + H / 2}`} stroke={p.dirt} strokeWidth="5" strokeLinecap="round" />
            <path d={`M${lx} ${ly + H / 2} L${rx} ${ry + H / 2}`} stroke={p.dirt} strokeWidth="5" strokeLinecap="round" />
            <circle cx={cx0} cy={cy0 + H / 2} r="1" fill="none" />
          </g>
        );
      })()}
      {/* épületek és vár mélységi sorrendben */}
      {cells.map(([gx, gy]) => {
        const [x, y] = pos(gx, gy);
        const cy = y + H / 2 + 6;
        const sc = `translate(${x} ${cy}) scale(${K}) translate(${-x} ${-cy})`;
        if (gx === midX && gy === midY) return <g key={`c${gx}`} pointerEvents="none" transform={sc}><Castle level={castleLevel} era={era} cx={x} cy={cy} color={color} /></g>;
        const b = at[`${gx},${gy}`];
        if (!b || !kinds[b.id]) return null;
        return <g key={`b${gx}-${gy}`} pointerEvents="none" transform={sc}><Building kind={kinds[b.id].kind} era={Math.max(kinds[b.id].era, Math.min(era, kinds[b.id].era + 1))} cx={x} cy={cy} color={color} /></g>;
      })}
      {/* alattvalók: mozgó figurák az utakon */}
      <g pointerEvents="none">
        {Array.from({ length: people }, (_, i) => {
          const gr = groups[i % groups.length];
          const horiz = i % 2 === 0;
          const [sx, sy] = horiz ? pos(0, midY) : pos(midX, 0);
          const [ex, ey] = horiz ? pos(size - 1, midY) : pos(midX, size - 1);
          const dur = 14 + (i * 7) % 11;
          return (
            <g key={`p${i}`} className="emp-person" style={{ '--sx': `${sx}px`, '--sy': `${sy + H / 2 + (i % 3) * 3 - 3}px`, '--ex': `${ex}px`, '--ey': `${ey + H / 2 + (i % 3) * 3 - 3}px`, animationDuration: `${dur}s`, animationDelay: `${-i * 2.3}s` }}>
              <title>{gr[0]}</title>
              <g transform="scale(1.6)">
                <ellipse cx="0" cy="0" rx="3" ry="1.4" fill="rgba(0,0,0,.2)" />
                <rect x="-2.4" y="-8" width="4.8" height="7" rx="2" fill={gr[1]} stroke="rgba(0,0,0,.25)" strokeWidth=".5" />
                <circle cx="0" cy="-10" r="2.4" fill="#f1c9a0" />
              </g>
            </g>
          );
        })}
      </g>
      {WINTER && (
        <g className="emp-snow" pointerEvents="none">
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 97) % vbW} cy={(i * 53) % vbH} r={1 + (i % 3) * 0.6} fill="#fff" style={{ animationDelay: `${-(i % 10)}s`, animationDuration: `${8 + (i % 5)}s` }} />)}
        </g>
      )}
    </svg>
  );
}

// Kis bélyegkép a várról (listákhoz)
export function CastleBadge({ level = 1, era = 1, role = 'uralkodo', size = 64 }) {
  return (
    <svg viewBox="0 0 100 90" width={size} height={size * 0.9} aria-hidden="true">
      <polygon points="50,40 92,61 50,82 8,61" fill={(PAL[era] || PAL[3]).ground[0]} />
      <Castle level={level} era={era} cx={50} cy={68} color={ROLES[role]?.color || '#c8202b'} />
    </svg>
  );
}
