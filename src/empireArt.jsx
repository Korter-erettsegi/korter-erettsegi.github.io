// A Birodalom izometrikus térképe: talaj, folyó, erdő, vár, épületek és mozgó alattvalók – korszakonként más rajzzal.
import { useMemo } from 'react';
import { Building, Castle, Person, LANDMARK } from './empireDraw.jsx';

export { LANDMARK };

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

function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + d));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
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
        return <g key={`b${gx}-${gy}`} pointerEvents="none" transform={sc}><Building id={b.id} kind={kinds[b.id].kind} era={kinds[b.id].era} cx={x} cy={cy} color={color} /></g>;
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
            <g key={`p${i}`} className="emp-person" style={{ '--sx': `${sx}px`, '--sy': `${sy + H / 2 + (i % 3) * 3 - 3}px`, '--ex': `${ex}px`, '--ey': `${ey + H / 2 + (i % 3) * 3 - 3}px`, '--f': horiz ? 1 : -1, animationDuration: `${dur * 2}s`, animationDelay: `${-i * 4.6}s` }}>
              <title>{gr[0]}</title>
              <g transform="scale(1.25)"><Person era={era} group={gr[0]} seed={i} /></g>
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
    <svg viewBox="-8 -22 116 112" width={size} height={size * 0.97} aria-hidden="true">
      <polygon points="50,40 92,61 50,82 8,61" fill={(PAL[era] || PAL[3]).ground[0]} />
      <Castle level={level} era={era} cx={50} cy={68} color={ROLES[role]?.color || '#c8202b'} />
    </svg>
  );
}
