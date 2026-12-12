// A Birodalom részletes rajzai: valódi történelmi épületek mintájára készült izometrikus épületek, várak és emberalakok.
// Minden rajz (cx, cy) talppontra épül; az egység: u, v ∈ [-1, 1] a mező közepéhez képest, z pixelben felfelé.

const U = 20, V = 10;
export const isoP = (cx, cy) => (u, v, z = 0) => [cx + (u - v) * U, cy + (u + v) * V - z];
const S = (arr) => arr.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

export function shade(hex, d) {
  if (hex.startsWith('rgb')) return hex;
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + d)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Anyagok
export const M = {
  mud: '#d8b585', mudbrick: '#c99a62', lime: '#eee3c9', marble: '#f5f1e8', sand: '#e6cf9c',
  stone: '#c7c0b1', darkstone: '#9b9384', brick: '#b5563d', redbrick: '#a4432e', plaster: '#f2e7cf',
  yellow: '#f0d58c', pink: '#ecc9b8', timber: '#5b3a22', wood: '#9a6b3f', tile: '#b9553a', slate: '#4f5b69',
  thatch: '#c9a45a', copper: '#5fa391', gold: '#e3b53c', glass: '#9cc6e4', glassD: '#5b88ad', iron: '#3c4652',
  white: '#fbfaf6', concrete: '#d3d6d8', water: '#4f9fd8',
};

// ---------- alapformák ----------
// Hasáb: u0..u1 × v0..v1 × z0..z1. Fény balról: a bal homlokzat világosabb, a jobb sötétebb.
function Box({ P, u0, u1, v0, v1, z0 = 0, z1, c, top, lines, k }) {
  const L = [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)];
  const R = [P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)];
  const T = [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)];
  const ln = [];
  if (lines) {
    for (let z = z0 + lines; z < z1 - 1; z += lines) {
      ln.push(<polyline key={`l${z}`} points={S([P(u0, v1, z), P(u1, v1, z), P(u1, v0, z)])} fill="none" stroke="#000" strokeOpacity=".09" strokeWidth=".7" />);
    }
  }
  return (
    <g key={k}>
      <polygon points={S(L)} fill={shade(c, 6)} />
      <polygon points={S(R)} fill={shade(c, -30)} />
      {top !== false && <polygon points={S(T)} fill={top || shade(c, 22)} />}
      {ln}
      <polyline points={S([P(u0, v1, z1), P(u1, v1, z1), P(u1, v0, z1)])} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth=".8" />
    </g>
  );
}
// Négyszög a bal (v = vf) homlokzaton
const qL = (P, vf, ua, ub, za, zb) => [P(ua, vf, za), P(ub, vf, za), P(ub, vf, zb), P(ua, vf, zb)];
// Négyszög a jobb (u = uf) homlokzaton
const qR = (P, uf, va, vb, za, zb) => [P(uf, va, za), P(uf, vb, za), P(uf, vb, zb), P(uf, va, zb)];
// Íves (arch = 'round') vagy csúcsíves ('gothic') ablak a bal vagy a jobb homlokzaton
function archPts(P, side, f, a, b, za, zb, arch) {
  const m = (a + b) / 2, r = Math.abs(b - a) / 2;
  const at = (t, z) => (side === 'L' ? P(t, f, z) : P(f, t, z));
  const rise = arch === 'gothic' ? r * U * 1.6 : r * U * 0.9;
  const pts = [at(a, za), at(b, za), at(b, zb - rise)];
  for (let i = 1; i < 6; i += 1) {
    const th = (i / 6) * Math.PI;
    const t = m + (b > a ? 1 : -1) * r * Math.cos(th);
    const lift = arch === 'gothic' ? rise * Math.pow(Math.sin(th), 0.6) : rise * Math.sin(th);
    pts.push(at(t, zb - rise + lift));
  }
  pts.push(at(a, zb - rise));
  return pts;
}
// Ablaksor egy homlokzaton
function Windows({ P, side, f, from, to, n, za, zb, arch, color = '#3a4a5c', lit, k }) {
  const out = [];
  const step = (to - from) / n;
  for (let i = 0; i < n; i += 1) {
    const a = from + step * (i + 0.28), b = from + step * (i + 0.72);
    const pts = arch ? archPts(P, side, f, a, b, za, zb, arch) : (side === 'L' ? qL(P, f, a, b, za, zb) : qR(P, f, a, b, za, zb));
    out.push(<polygon key={i} points={S(pts)} fill={lit && (i * 7 + n) % 3 === 0 ? '#ffd98a' : color} stroke="#000" strokeOpacity=".15" strokeWidth=".5" />);
  }
  return <g key={k}>{out}</g>;
}
// Nyeregtető, a gerinc az u tengellyel párhuzamos
function GableU({ P, u0, u1, v0, v1, z, rh, c, wall, k }) {
  const vm = (v0 + v1) / 2;
  return (
    <g key={k}>
      <polygon points={S([P(u0, v0, z), P(u1, v0, z), P(u1, vm, z + rh), P(u0, vm, z + rh)])} fill={shade(c, -25)} />
      <polygon points={S([P(u0, v1, z), P(u1, v1, z), P(u1, vm, z + rh), P(u0, vm, z + rh)])} fill={c} />
      <polygon points={S([P(u1, v0, z), P(u1, v1, z), P(u1, vm, z + rh)])} fill={shade(wall, -30)} />
      {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={P(u0 + (u1 - u0) * t, v1, z)[0]} y1={P(u0 + (u1 - u0) * t, v1, z)[1]} x2={P(u0 + (u1 - u0) * t, vm, z + rh)[0]} y2={P(u0 + (u1 - u0) * t, vm, z + rh)[1]} stroke="#000" strokeOpacity=".1" />)}
    </g>
  );
}
// Nyeregtető, a gerinc a v tengellyel párhuzamos
function GableV({ P, u0, u1, v0, v1, z, rh, c, wall, k }) {
  const um = (u0 + u1) / 2;
  return (
    <g key={k}>
      <polygon points={S([P(u0, v0, z), P(u0, v1, z), P(um, v1, z + rh), P(um, v0, z + rh)])} fill={shade(c, 8)} />
      <polygon points={S([P(u1, v0, z), P(u1, v1, z), P(um, v1, z + rh), P(um, v0, z + rh)])} fill={shade(c, -28)} />
      <polygon points={S([P(u0, v1, z), P(u1, v1, z), P(um, v1, z + rh)])} fill={shade(wall, 6)} />
    </g>
  );
}
// Sátortető / gúla
function Hip({ P, u0, u1, v0, v1, z, rh, c, k }) {
  const A = P((u0 + u1) / 2, (v0 + v1) / 2, z + rh);
  return (
    <g key={k}>
      <polygon points={S([P(u0, v1, z), P(u1, v1, z), A])} fill={c} />
      <polygon points={S([P(u1, v0, z), P(u1, v1, z), A])} fill={shade(c, -30)} />
    </g>
  );
}
// Kúp (toronysisak)
function Spire({ x, y, r, h, c, k }) {
  return (
    <g key={k}>
      <polygon points={S([[x - r, y], [x, y - h], [x, y + r * 0.45]])} fill={c} />
      <polygon points={S([[x, y + r * 0.45], [x, y - h], [x + r, y]])} fill={shade(c, -30)} />
    </g>
  );
}
// Kupola
function Dome({ x, y, rx, h, c, lantern, k }) {
  return (
    <g key={k}>
      <path d={`M${x - rx} ${y} A ${rx} ${h} 0 0 1 ${x + rx} ${y} A ${rx} ${rx * 0.45} 0 0 1 ${x - rx} ${y} Z`} fill={shade(c, -18)} />
      <path d={`M${x - rx} ${y} A ${rx} ${h} 0 0 1 ${x} ${y - h} L ${x} ${y + rx * 0.45} A ${rx} ${rx * 0.45} 0 0 1 ${x - rx} ${y} Z`} fill={shade(c, 10)} />
      {[0.35, 0.7].map((t) => <path key={t} d={`M${x - rx * t} ${y + rx * 0.4 * Math.sqrt(1 - t * t)} Q ${x - rx * t * 0.9} ${y - h * 0.8} ${x} ${y - h}`} fill="none" stroke="#000" strokeOpacity=".12" />)}
      {lantern && <><rect x={x - 2.5} y={y - h - 7} width="5" height="7" fill={shade(c, -5)} /><circle cx={x} cy={y - h - 9} r="2.2" fill={M.gold} /></>}
    </g>
  );
}
// Kerek torony
function RoundTower({ x, y, r, h, c, k, crenel = true }) {
  const ry = r * 0.5;
  const mer = [];
  if (crenel) for (let i = 0; i < 5; i += 1) {
    const xx = x - r + (i * 2 + 0.5) * (r / 5);
    mer.push(<rect key={i} x={xx} y={y - h - 5} width={r / 5} height="5" fill={shade(c, i < 3 ? 0 : -25)} />);
  }
  return (
    <g key={k}>
      <path d={`M${x - r} ${y - h} L${x - r} ${y} A ${r} ${ry} 0 0 0 ${x + r} ${y} L${x + r} ${y - h} Z`} fill={shade(c, -20)} />
      <path d={`M${x - r} ${y - h} L${x - r} ${y} A ${r} ${ry} 0 0 0 ${x - r * 0.1} ${y + ry} L${x - r * 0.1} ${y - h} Z`} fill={shade(c, 6)} />
      <ellipse cx={x} cy={y - h} rx={r} ry={ry} fill={shade(c, 20)} />
      {mer}
      <rect x={x - r * 0.45} y={y - h * 0.62} width={r * 0.28} height={h * 0.16} rx="1" fill="#2c2a28" />
    </g>
  );
}
// Pártázat a hasáb tetején
function Crenel({ P, u0, u1, v0, v1, z, c, n = 5, k }) {
  const out = [];
  const du = (u1 - u0) / (n * 2), dv = (v1 - v0) / (n * 2);
  for (let i = 0; i < n; i += 1) {
    out.push(<Box key={`a${i}`} P={P} u0={u0 + du * 2 * i} u1={u0 + du * (2 * i + 1)} v0={v1 - 0.12} v1={v1} z0={z} z1={z + 5} c={c} />);
  }
  for (let i = 0; i < n; i += 1) {
    out.push(<Box key={`b${i}`} P={P} u0={u1 - 0.12} u1={u1} v0={v0 + dv * 2 * i} v1={v0 + dv * (2 * i + 1)} z0={z} z1={z + 5} c={c} />);
  }
  return <g key={k}>{out}</g>;
}
// Oszlopsor egy homlokzat előtt
function Columns({ P, side, f, from, to, n, z0, z1, c = M.marble, k }) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const t = from + ((to - from) * (i + 0.5)) / n;
    const [x, yb] = side === 'L' ? P(t, f, z0) : P(f, t, z0);
    const yt = yb - (z1 - z0);
    out.push(<g key={i}><rect x={x - 1.8} y={yt} width="3.6" height={z1 - z0} fill={c} /><rect x={x - 1.8} y={yt} width="1.3" height={z1 - z0} fill="#fff" opacity=".6" /><rect x={x - 2.6} y={yt - 1.2} width="5.2" height="1.6" fill={shade(c, -12)} /></g>);
  }
  return <g key={k}>{out}</g>;
}
export function Flag({ x, y, color, k, h = 18 }) {
  return (
    <g key={k}>
      <line x1={x} y1={y} x2={x} y2={y - h} stroke="#3b2f23" strokeWidth="1.3" />
      <path className="emp-flag" d={`M${x} ${y - h} q6 -2 13 2 q-6 3 -13 5 z`} fill={color} />
    </g>
  );
}
function Smoke({ x, y, k, dark }) {
  const c = dark ? ['#8a8f94', '#a3a8ad', '#bfc3c6'] : ['#d6dadd', '#e2e5e7', '#eef0f1'];
  return (
    <g key={k} className="emp-smoke">
      <circle cx={x} cy={y} r="3.5" fill={c[0]} />
      <circle cx={x + 3} cy={y - 7} r="5" fill={c[1]} />
      <circle cx={x + 8} cy={y - 15} r="6.5" fill={c[2]} />
    </g>
  );
}
function Door({ P, side, f, a, b, h, c = '#4a3020', arch = 'round', k }) {
  return <polygon key={k} points={S(archPts(P, side, f, a, b, 0, h, arch))} fill={c} />;
}
function Palm({ x, y, k }) {
  return (
    <g key={k}>
      <path d={`M${x} ${y} q2 -10 -1 -20`} stroke="#86643e" strokeWidth="2.4" fill="none" />
      <path d={`M${x - 1} ${y - 20} q-9 -3 -13 4 M${x - 1} ${y - 20} q9 -3 13 4 M${x - 1} ${y - 20} q-5 -8 -11 -7 M${x - 1} ${y - 20} q5 -8 11 -7`} stroke="#4c8c3a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </g>
  );
}
function Ground({ P, r = 0.95, c, k }) {
  return <polygon key={k} points={S([P(-r, -r), P(r, -r), P(r, r), P(-r, r)])} fill={c} opacity=".55" />;
}

// ---------- épületek ----------
// A mintául szolgáló valódi épületek (a tanulói felületen is megjelenik)
export const LANDMARK = {
  'vályogház': 'Mezopotámiai és egyiptomi vályogházak: napon szárított téglából, lapos tetővel, a tetőn alvóhellyel.',
  zikkurat: 'Az ur-i nagy zikkurat (Kr. e. 21. század): lépcsőzetes teraszok, középső lépcsősor, a csúcson szentély.',
  'magtár': 'Egyiptomi gabonatárolók: méhkas alakú, vályogból rakott silók, felül betöltőnyílással.',
  palota1: 'Karnaki Amon-templom kapuja (pülón): ferde falú kaputornyok, obeliszkek, zászlórudak.',
  csatorna: 'A Nílus és a Tigris–Eufrátesz öntözőcsatornái és a sádúf (vízemelő gém).',
  irnokiskola: 'Mezopotámiai táblaház (edubba): udvaros épület, ahol agyagtáblákra tanultak ékírást.',
  agora: 'Az athéni Parthenón (Kr. e. 447–432): dór oszlopcsarnok, oromzat, márvány.',
  szinhaz: 'Az epidauroszi színház (Kr. e. 4. sz.): félkör alakú nézőtér, kör alakú orkhésztra, szkéné.',
  aquaeductus: 'A Pont du Gard (Kr. u. 1. sz.): háromszintes római vízvezeték-híd boltívekkel.',
  villa: 'Római villa (pl. Pannoniában a Baláca-pusztai villa): átrium, oszlopos kert, cseréptető.',
  tabor: 'Római légiós tábor (castrum, pl. Aquincum): négyszögletes sánc, kaputornyok, sátorsorok, a légió jelvénye.',
  jobbagytelek: 'Jobbágytelek: zsúptetős ház, kert, kerítés, szántóföldi csíkok (nyílföldek), szénaboglya.',
  malom: 'Középkori vízimalom: alulcsapó vízikerék, favázas malomház.',
  kolostor: 'A jáki apátsági templom (13. sz.): román stílusú, két nyugati toronnyal, kerengővel.',
  katedralis: 'A kassai Szent Erzsébet-dóm (14–15. sz.): gótikus székesegyház támpillérekkel, csúcsíves ablakokkal, rózsaablakkal.',
  cehmuhely: 'Céhes műhely egy középkori város piacterén: favázas (fachwerk) ház, cégér, műhely a földszinten.',
  ercbanya: 'Selmecbányai ércbánya: tárna faácsolattal, csille, meddőhányó.',
  kastely: 'A gödöllői Grassalkovich-kastély (18. sz.): barokk, U alakú szárnyak, kupolás középrizalit.',
  manufaktura: 'Kora újkori manufaktúra: hosszú, sokablakos munkacsarnok, kémény, áruraktár.',
  nyomda: 'Kora újkori nyomda (pl. Hess András budai műhelye nyomán): polgárház a nyomdai jelvénnyel.',
  kikoto: 'Kora újkori kikötő (pl. Amszterdam): rakpart, emelődaru, háromárbócos vitorlás.',
  bank: 'Klasszicista bankpalota: oszlopos előcsarnok, timpanon – a 19. századi pesti bankok mintájára.',
  gyar: 'Ipari forradalom kori gyár: vörös tégla, fűrészfogas tető, magas gyárkémények.',
  iskola: 'Eötvös-féle népiskola (1868 után): téglaépület, nagy ablakok, iskolacsengő.',
  parlament: 'Az Országház (Steindl Imre, 1885–1904): neogótikus homlokzat, kupola, csúcsos tornyok.',
  szenbanya: 'Szénbánya aknatoronnyal (pl. Salgótarján, Pécs): szállítótorony, kerekek, gépház kéménnyel.',
  vasut: 'A Nyugati pályaudvar (Eiffel-iroda, 1877): vas-üveg csarnok, nagy üvegfal, óra.',
  egyetem: 'Klasszicista egyetemi épület kupolával (pl. a budapesti egyetemi könyvtár és a Magyar Nemzeti Múzeum nyomán).',
  eromu: 'Modern erőmű hűtőtornyokkal és turbinacsarnokkal.',
  korhaz: 'Modern kórház: többszintes épület, mentőbejáró, vöröskereszt.',
};

export function Building({ id, kind, era, cx, cy, color }) {
  const P = isoP(cx, cy);
  const parts = [];
  const add = (el) => parts.push(el);
  switch (id) {
    case 'vályogház': {
      add(<Ground key="g" P={P} c={M.sand} />);
      add(<Box key="a" P={P} u0={-0.75} u1={0.15} v0={-0.6} v1={0.35} z1={16} c={M.mud} lines={4} />);
      add(<Box key="p" P={P} u0={-0.75} u1={0.15} v0={-0.6} v1={0.35} z0={16} z1={18} c={shade(M.mud, -10)} />);
      add(<Door key="d" P={P} side="L" f={0.35} a={-0.45} b={-0.2} h={10} />);
      add(<polygon key="w" points={S(qR(P, 0.15, -0.35, -0.15, 9, 12))} fill="#3b2a1d" />);
      add(<Box key="b" P={P} u0={0.25} u1={0.85} v0={0.0} v1={0.65} z1={11} c={M.mudbrick} lines={4} />);
      add(<polygon key="aw" points={S([P(-0.6, -0.3, 18), P(-0.1, -0.3, 18), P(-0.1, 0.1, 24), P(-0.6, 0.1, 24)])} fill="#e9dcc0" opacity=".9" />);
      add(<Palm key="pa" x={P(0.8, -0.6)[0]} y={P(0.8, -0.6)[1]} />);
      break;
    }
    case 'zikkurat': {
      add(<Ground key="g" P={P} c={M.sand} />);
      add(<Box key="a" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={0.95} z1={12} c={M.mudbrick} lines={3} />);
      add(<Box key="b" P={P} u0={-0.68} u1={0.68} v0={-0.68} v1={0.68} z0={12} z1={24} c={shade(M.mudbrick, 6)} lines={3} />);
      add(<Box key="c" P={P} u0={-0.42} u1={0.42} v0={-0.42} v1={0.42} z0={24} z1={34} c={shade(M.mudbrick, 12)} lines={3} />);
      add(<Box key="t" P={P} u0={-0.22} u1={0.22} v0={-0.22} v1={0.22} z0={34} z1={44} c={M.lime} />);
      add(<polygon key="tb" points={S(qR(P, 0.22, -0.1, 0.1, 34, 40))} fill="#3f7fbf" />);
      // középső lépcsősor a jobb homlokzaton
      add(<polygon key="st" points={S([P(1.35, -0.12, 0), P(1.35, 0.12, 0), P(0.42, 0.12, 34), P(0.42, -0.12, 34)])} fill={shade(M.mudbrick, -12)} />);
      for (let i = 0; i < 9; i += 1) {
        const u = 1.35 - (i / 9) * 0.93, z = (i / 9) * 34;
        add(<line key={`s${i}`} x1={P(u, -0.12, z)[0]} y1={P(u, -0.12, z)[1]} x2={P(u, 0.12, z)[0]} y2={P(u, 0.12, z)[1]} stroke="#fff" strokeOpacity=".35" />);
      }
      break;
    }
    case 'magtár': {
      add(<Ground key="g" P={P} c={M.sand} />);
      add(<Box key="w" P={P} u0={-0.9} u1={0.9} v0={-0.9} v1={-0.75} z1={9} c={M.mud} />);
      [[-0.45, -0.4], [0.35, -0.4], [-0.45, 0.4], [0.35, 0.4]].forEach(([u, v], i) => {
        const [x, y] = P(u, v);
        add(<g key={`s${i}`}>
          <path d={`M${x - 11} ${y} L${x - 11} ${y - 12} Q ${x - 11} ${y - 32} ${x} ${y - 34} Q ${x + 11} ${y - 32} ${x + 11} ${y - 12} L${x + 11} ${y} A 11 5 0 0 1 ${x - 11} ${y} Z`} fill={M.mudbrick} />
          <path d={`M${x - 11} ${y} L${x - 11} ${y - 12} Q ${x - 11} ${y - 32} ${x} ${y - 34} L${x} ${y + 5} A 11 5 0 0 1 ${x - 11} ${y} Z`} fill={shade(M.mudbrick, 14)} />
          <ellipse cx={x} cy={y - 33} rx="3" ry="1.5" fill="#3b2a1d" />
          <rect x={x + 2} y={y - 10} width="4" height="6" fill="#3b2a1d" />
        </g>);
      });
      break;
    }
    case 'palota1': {
      add(<Ground key="g" P={P} c={M.sand} />);
      // hátsó csarnok
      add(<Box key="h" P={P} u0={-0.9} u1={0.1} v0={-0.9} v1={0.2} z1={18} c={M.lime} lines={4} />);
      // két ferde falú kaputorony (pülón)
      [[-0.95, -0.15], [0.2, 0.95]].forEach(([v0, v1], i) => {
        const z = 36;
        const L = [P(0.25, v1, 0), P(0.75, v1, 0), P(0.7, v1 - 0.05, z), P(0.3, v1 - 0.05, z)];
        const R = [P(0.75, v0, 0), P(0.75, v1, 0), P(0.7, v1 - 0.05, z), P(0.7, v0 + 0.05, z)];
        const T = [P(0.3, v0 + 0.05, z), P(0.7, v0 + 0.05, z), P(0.7, v1 - 0.05, z), P(0.3, v1 - 0.05, z)];
        add(<g key={`py${i}`}>
          <polygon points={S(L)} fill={shade(M.sand, 6)} /><polygon points={S(R)} fill={shade(M.sand, -28)} /><polygon points={S(T)} fill={shade(M.sand, 18)} />
          <polygon points={S(qR(P, 0.73, v0 + 0.15, v1 - 0.15, 14, 28))} fill="#c64b2f" opacity=".55" />
          <polygon points={S(qR(P, 0.73, v0 + 0.25, v1 - 0.25, 18, 24))} fill="#2f6aa5" opacity=".7" />
        </g>);
      });
      // kapu
      add(<polygon key="gate" points={S(qR(P, 0.75, -0.15, 0.2, 0, 20))} fill={shade(M.sand, -12)} />);
      add(<polygon key="gd" points={S(qR(P, 0.75, -0.05, 0.1, 0, 14))} fill="#3b2a1d" />);
      // obeliszkek
      [-0.55, 0.55].forEach((v, i) => {
        const [x, y] = P(1.05, v);
        add(<g key={`ob${i}`}><polygon points={S([[x - 2.5, y], [x - 1.6, y - 30], [x, y - 34], [x + 1.6, y - 30], [x + 2.5, y]])} fill={M.sand} /><polygon points={S([[x, y], [x, y - 34], [x + 1.6, y - 30], [x + 2.5, y]])} fill={shade(M.sand, -25)} /><polygon points={S([[x - 1.6, y - 30], [x, y - 34], [x + 1.6, y - 30]])} fill={M.gold} /></g>);
      });
      add(<Flag key="f" x={P(0.5, -0.6, 36)[0]} y={P(0.5, -0.6, 36)[1]} color={color} />);
      add(<Palm key="pa" x={P(-0.6, 0.9)[0]} y={P(-0.6, 0.9)[1]} />);
      break;
    }
    case 'csatorna': {
      add(<polygon key="f1" points={S([P(-0.95, -0.95), P(0.95, -0.95), P(0.95, 0.95), P(-0.95, 0.95)])} fill="#8fb34f" opacity=".7" />);
      for (let i = 0; i < 6; i += 1) add(<line key={`r${i}`} x1={P(-0.95, -0.9 + i * 0.32)[0]} y1={P(-0.95, -0.9 + i * 0.32)[1]} x2={P(0.95, -0.9 + i * 0.32)[0]} y2={P(0.95, -0.9 + i * 0.32)[1]} stroke="#5f8a2c" strokeOpacity=".6" />);
      add(<polygon key="c" points={S([P(-0.95, -0.12), P(0.95, -0.12), P(0.95, 0.12), P(-0.95, 0.12)])} fill={M.water} />);
      add(<polygon key="c2" points={S([P(-0.12, 0.12), P(0.12, 0.12), P(0.12, 0.95), P(-0.12, 0.95)])} fill={M.water} />);
      // sádúf (vízemelő gém)
      const [x, y] = P(0.55, -0.45);
      add(<g key="sh"><line x1={x} y1={y} x2={x} y2={y - 22} stroke={M.wood} strokeWidth="2.5" /><line x1={x - 16} y1={y - 10} x2={x + 14} y2={y - 28} stroke={M.wood} strokeWidth="2" /><line x1={x - 16} y1={y - 10} x2={x - 16} y2={y} stroke="#555" /><circle cx={x + 14} cy={y - 28} r="3" fill={M.mudbrick} /></g>);
      break;
    }
    case 'irnokiskola': {
      add(<Ground key="g" P={P} c={M.sand} />);
      add(<Box key="a" P={P} u0={-0.8} u1={0.7} v0={-0.8} v1={-0.2} z1={16} c={M.mud} lines={4} />);
      add(<Box key="b" P={P} u0={0.2} u1={0.75} v0={-0.2} v1={0.7} z1={16} c={M.mud} lines={4} />);
      add(<Windows key="w" P={P} side="R" f={0.75} from={-0.2} to={0.7} n={3} za={8} zb={12} />);
      add(<Door key="d" P={P} side="L" f={0.7} a={0.35} b={0.6} h={11} />);
      // agyagtáblák az udvaron
      for (let i = 0; i < 3; i += 1) { const [x, y] = P(-0.4 + i * 0.2, 0.3); add(<rect key={`t${i}`} x={x - 3} y={y - 4} width="6" height="4" fill="#b98c5a" stroke="#6b4a2b" strokeWidth=".5" />); }
      break;
    }
    case 'agora': {
      // Parthenón: lépcsős alap, oszlopcsarnok, oromzat
      add(<Box key="s1" P={P} u0={-0.95} u1={0.95} v0={-0.6} v1={0.6} z1={3} c={M.marble} />);
      add(<Box key="s2" P={P} u0={-0.88} u1={0.88} v0={-0.53} v1={0.53} z0={3} z1={6} c={M.marble} />);
      add(<Box key="cella" P={P} u0={-0.6} u1={0.6} v0={-0.3} v1={0.3} z0={6} z1={30} c={shade(M.marble, -14)} />);
      add(<Columns key="cl" P={P} side="L" f={0.5} from={-0.85} to={0.85} n={8} z0={6} z1={30} />);
      add(<Columns key="cr" P={P} side="R" f={0.85} from={-0.5} to={0.5} n={5} z0={6} z1={30} />);
      add(<Box key="en" P={P} u0={-0.88} u1={0.88} v0={-0.53} v1={0.53} z0={30} z1={36} c={M.marble} />);
      add(<polygon key="fr" points={S(qL(P, 0.53, -0.88, 0.88, 31, 34))} fill="#5c8fbd" opacity=".45" />);
      add(<GableU key="r" P={P} u0={-0.88} u1={0.88} v0={-0.53} v1={0.53} z={36} rh={12} c="#e9e2d2" wall={M.marble} />);
      add(<polygon key="ped" points={S([P(0.88, -0.4, 37), P(0.88, 0.4, 37), P(0.88, 0, 46)])} fill="#cdbf9f" opacity=".6" />);
      break;
    }
    case 'szinhaz': {
      // Epidaurosz: a domboldalba vájt, felfelé szélesedő félkör alakú nézőtér
      const [x, y] = P(-0.2, -0.2);
      add(<path key="hill" d={`M${x - 46} ${y + 4} Q ${x - 40} ${y - 40} ${x} ${y - 42} Q ${x + 40} ${y - 40} ${x + 46} ${y + 4} Z`} fill="#9fbf62" />);
      for (let i = 8; i >= 0; i -= 1) {
        const r = 12 + i * 3.6, h = i * 3.2;
        add(<path key={`r${i}`} d={`M${x - r} ${y - h + 3} L${x - r} ${y - h} A ${r} ${r * 0.5} 0 0 1 ${x + r} ${y - h} L${x + r} ${y - h + 3} Z`} fill={shade(M.lime, -26)} />);
        add(<path key={`t${i}`} d={`M${x - r} ${y - h} A ${r} ${r * 0.5} 0 0 1 ${x + r} ${y - h} Z`} fill={i % 2 ? M.lime : shade(M.lime, -8)} />);
      }
      for (let k = -2; k <= 2; k += 1) {
        const a2 = (k / 6) * Math.PI;
        add(<line key={`st${k}`} x1={x + Math.sin(a2) * 12} y1={y - Math.cos(a2) * 6} x2={x + Math.sin(a2) * 41} y2={y - Math.cos(a2) * 20.5 - 26} stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" />);
      }
      add(<ellipse key="o" cx={x} cy={y + 2} rx="13" ry="6.5" fill="#dccfae" />);
      add(<circle key="o2" cx={x} cy={y + 2} r="1.6" fill={M.marble} />);
      add(<Box key="sk" P={P} u0={0.55} u1={0.95} v0={0.25} v1={0.95} z1={12} c={M.marble} />);
      add(<Columns key="skc" P={P} side="R" f={0.95} from={0.3} to={0.9} n={3} z0={0} z1={10} />);
      break;
    }
    case 'aquaeductus': {
      // három szint boltív, átlósan a mezőn
      const tiers = [[0, 22, 4, 0.36], [22, 36, 6, 0.24], [36, 44, 10, 0.16]];
      tiers.forEach(([z0, z1, n], ti) => {
        add(<Box key={`t${ti}`} P={P} u0={-1} u1={1} v0={-0.14} v1={0.14} z0={z0} z1={z1} c={M.sand} />);
        const step = 2 / n;
        for (let i = 0; i < n; i += 1) {
          const a = -1 + step * (i + 0.16), b = -1 + step * (i + 0.84);
          add(<polygon key={`a${ti}-${i}`} points={S(archPts(P, 'L', 0.14, a, b, z0, z1 - 2, 'round'))} fill="#7ea2b6" opacity=".85" />);
        }
      });
      add(<polygon key="wtr" points={S([P(-1, -0.08, 44.5), P(1, -0.08, 44.5), P(1, 0.08, 44.5), P(-1, 0.08, 44.5)])} fill={M.water} />);
      break;
    }
    case 'villa': {
      add(<Ground key="g" P={P} c="#a9c96e" />);
      add(<Box key="a" P={P} u0={-0.85} u1={0.1} v0={-0.85} v1={0.5} z1={14} c={M.plaster} />);
      add(<GableU key="r" P={P} u0={-0.85} u1={0.1} v0={-0.85} v1={0.5} z={14} rh={9} c={M.tile} wall={M.plaster} />);
      add(<Box key="b" P={P} u0={0.1} u1={0.85} v0={-0.85} v1={-0.3} z1={12} c={M.plaster} />);
      add(<GableV key="r2" P={P} u0={0.1} u1={0.85} v0={-0.85} v1={-0.3} z={12} rh={7} c={M.tile} wall={M.plaster} />);
      add(<Columns key="pc" P={P} side="L" f={0.5} from={-0.8} to={0.05} n={5} z0={0} z1={12} c={M.white} />);
      add(<Door key="d" P={P} side="R" f={0.1} a={0.0} b={0.3} h={9} />);
      add(<polygon key="garden" points={S([P(0.2, -0.1), P(0.9, -0.1), P(0.9, 0.85), P(0.2, 0.85)])} fill="#6fa645" />);
      add(<polygon key="pool" points={S([P(0.4, 0.2), P(0.75, 0.2), P(0.75, 0.55), P(0.4, 0.55)])} fill={M.water} />);
      break;
    }
    case 'tabor': {
      add(<Ground key="g" P={P} c="#b9a47a" />);
      // sánc
      [[-0.95, 0.95, -0.95, -0.85], [-0.95, -0.85, -0.85, 0.95]].forEach(([u0, u1, v0, v1], i) => add(<Box key={`w${i}`} P={P} u0={u0} u1={u1} v0={v0} v1={v1} z1={8} c={M.wood} />));
      for (let r = 0; r < 2; r += 1) for (let i = 0; i < 3; i += 1) {
        const [x, y] = P(-0.4 + i * 0.45, -0.3 + r * 0.6);
        add(<g key={`tn${r}${i}`}><polygon points={S([[x - 8, y], [x, y - 11], [x + 8, y]])} fill="#efe4c6" /><polygon points={S([[x, y - 11], [x + 8, y], [x + 4, y + 3]])} fill="#cdbf9c" /><polygon points={S([[x - 1.5, y], [x, y - 6], [x + 1.5, y]])} fill="#5b4630" /></g>);
      }
      [[0.95, 0.95], [0.95, -0.95], [-0.95, 0.95]].forEach(([u, v], i) => add(<Box key={`tw${i}`} P={P} u0={u - 0.12} u1={u + 0.06} v0={v - 0.12} v1={v + 0.06} z1={20} c={M.wood} />));
      const [sx, sy] = P(0.15, 0.15);
      add(<g key="sig"><line x1={sx} y1={sy} x2={sx} y2={sy - 30} stroke="#5b3a22" strokeWidth="1.5" /><circle cx={sx} cy={sy - 31} r="3" fill={M.gold} /><rect x={sx - 5} y={sy - 26} width="10" height="7" fill={color} stroke={M.gold} strokeWidth=".8" /></g>);
      break;
    }
    case 'jobbagytelek': {
      for (let i = 0; i < 5; i += 1) add(<polygon key={`s${i}`} points={S([P(-0.95, -0.95 + i * 0.38), P(0.95, -0.95 + i * 0.38), P(0.95, -0.6 + i * 0.38), P(-0.95, -0.6 + i * 0.38)])} fill={i % 2 ? '#d9bd52' : '#9fb850'} />);
      add(<Box key="h" P={P} u0={-0.85} u1={-0.05} v0={-0.85} v1={-0.35} z1={11} c={M.white} />);
      add(<GableU key="r" P={P} u0={-0.9} u1={0} v0={-0.9} v1={-0.3} z={11} rh={12} c={M.thatch} wall={M.white} />);
      add(<Door key="d" P={P} side="L" f={-0.35} a={-0.35} b={-0.15} h={8} arch="none" />);
      add(<polygon key="w" points={S(qL(P, -0.35, -0.75, -0.55, 5, 8))} fill="#3a4a5c" />);
      const [hx, hy] = P(0.55, -0.5);
      add(<path key="hay" d={`M${hx - 9} ${hy} Q ${hx - 8} ${hy - 18} ${hx} ${hy - 20} Q ${hx + 8} ${hy - 18} ${hx + 9} ${hy} Z`} fill="#e0bf5a" />);
      for (let i = 0; i < 8; i += 1) { const [x, y] = P(-0.95 + i * 0.27, 0.95); add(<line key={`fe${i}`} x1={x} y1={y} x2={x} y2={y - 6} stroke={M.wood} strokeWidth="1.3" />); }
      add(<line key="fl" x1={P(-0.95, 0.95)[0]} y1={P(-0.95, 0.95)[1] - 4} x2={P(0.95, 0.95)[0]} y2={P(0.95, 0.95)[1] - 4} stroke={M.wood} />);
      break;
    }
    case 'malom': {
      add(<Box key="a" P={P} u0={-0.8} u1={0.2} v0={-0.7} v1={0.3} z1={18} c={M.plaster} />);
      add(<Timber key="t" P={P} u0={-0.8} u1={0.2} v0={-0.7} v1={0.3} z1={18} />);
      add(<GableU key="r" P={P} u0={-0.85} u1={0.25} v0={-0.75} v1={0.35} z={18} rh={12} c={M.tile} wall={M.plaster} />);
      add(<polygon key="wa" points={S([P(0.3, -0.95), P(0.75, -0.95), P(0.75, 0.95), P(0.3, 0.95)])} fill={M.water} />);
      const [x, y] = P(0.25, -0.2, 10);
      add(<g key="wh" className="emp-wheel" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x} cy={y} r="12" fill="none" stroke="#5b3a22" strokeWidth="3" />
        {[0, 45, 90, 135].map((a) => <line key={a} x1={x - 12 * Math.cos(a * Math.PI / 180)} y1={y - 12 * Math.sin(a * Math.PI / 180)} x2={x + 12 * Math.cos(a * Math.PI / 180)} y2={y + 12 * Math.sin(a * Math.PI / 180)} stroke="#5b3a22" strokeWidth="2" />)}
      </g>);
      break;
    }
    case 'kolostor': {
      // jáki templom: hajó, két nyugati torony, kerengő
      add(<Box key="cl" P={P} u0={-0.95} u1={-0.1} v0={-0.95} v1={-0.2} z1={9} c={M.stone} />);
      add(<GableU key="clr" P={P} u0={-0.95} u1={-0.1} v0={-0.95} v1={-0.2} z={9} rh={5} c={M.tile} wall={M.stone} />);
      add(<Box key="n" P={P} u0={-0.7} u1={0.45} v0={-0.1} v1={0.45} z1={20} c={M.stone} lines={5} />);
      add(<GableU key="nr" P={P} u0={-0.7} u1={0.45} v0={-0.1} v1={0.45} z={20} rh={12} c={M.tile} wall={M.stone} />);
      add(<Windows key="nw" P={P} side="L" f={0.45} from={-0.65} to={0.4} n={4} za={10} zb={16} arch="round" />);
      [[-0.1, 0.05], [0.3, 0.45]].forEach(([v0, v1], i) => {
        add(<Box key={`t${i}`} P={P} u0={0.45} u1={0.75} v0={v0} v1={v1} z1={38} c={M.stone} lines={5} />);
        add(<Hip key={`th${i}`} P={P} u0={0.45} u1={0.75} v0={v0} v1={v1} z={38} rh={14} c={M.slate} />);
        add(<Windows key={`tw${i}`} P={P} side="R" f={0.75} from={v0} to={v1} n={1} za={26} zb={33} arch="round" color="#2b2b2b" />);
      });
      add(<Box key="fa" P={P} u0={0.45} u1={0.75} v0={0.05} v1={0.3} z1={26} c={M.stone} />);
      add(<Door key="d" P={P} side="R" f={0.75} a={0.08} b={0.27} h={16} />);
      add(<polygon key="dd" points={S(archPts(P, 'R', 0.75, 0.05, 0.3, 0, 19, 'round'))} fill="none" stroke="#8a8375" strokeWidth="1.5" />);
      break;
    }
    case 'katedralis': {
      // kassai dóm: magas hajó, támpillérek, két homlokzati torony, rózsaablak
      add(<Box key="n" P={P} u0={-0.95} u1={0.4} v0={-0.4} v1={0.4} z1={30} c={M.stone} lines={6} />);
      add(<GableU key="nr" P={P} u0={-0.95} u1={0.4} v0={-0.4} v1={0.4} z={30} rh={18} c="#3f6b5e" wall={M.stone} />);
      for (let i = 0; i < 6; i += 1) {
        const u = -0.9 + i * 0.25;
        add(<Box key={`b${i}`} P={P} u0={u} u1={u + 0.07} v0={0.4} v1={0.55} z1={24} c={shade(M.stone, -8)} />);
      }
      add(<Windows key="nw" P={P} side="L" f={0.4} from={-0.9} to={0.35} n={5} za={8} zb={26} arch="gothic" color="#456b8f" />);
      [[-0.4, -0.12], [0.12, 0.4]].forEach(([v0, v1], i) => {
        add(<Box key={`t${i}`} P={P} u0={0.4} u1={0.72} v0={v0} v1={v1} z1={50} c={M.stone} lines={6} />);
        add(<Windows key={`tw${i}`} P={P} side="R" f={0.72} from={v0} to={v1} n={1} za={34} zb={46} arch="gothic" color="#2b2b2b" />);
        const [x, y] = P(0.56, (v0 + v1) / 2, 50);
        add(<Spire key={`sp${i}`} x={x} y={y} r={7} h={i ? 26 : 34} c="#3f6b5e" />);
        add(<circle key={`cr${i}`} cx={x} cy={y - (i ? 27 : 35)} r="1.5" fill={M.gold} />);
      });
      add(<Box key="fa" P={P} u0={0.4} u1={0.72} v0={-0.12} v1={0.12} z1={36} c={M.stone} />);
      const [rx, ry] = P(0.72, 0, 26);
      add(<circle key="ro" cx={rx} cy={ry} r="5" fill="#6d8fb8" stroke="#8a8375" strokeWidth="1.2" />);
      add(<polygon key="dd" points={S(archPts(P, 'R', 0.72, -0.08, 0.08, 0, 16, 'gothic'))} fill="#3b2a1d" />);
      break;
    }
    case 'cehmuhely': case 'nyomda': {
      add(<Box key="a" P={P} u0={-0.75} u1={0.5} v0={-0.6} v1={0.45} z1={26} c={M.plaster} />);
      add(<Timber key="t" P={P} u0={-0.75} u1={0.5} v0={-0.6} v1={0.45} z1={26} z0={10} />);
      add(<Box key="gf" P={P} u0={-0.75} u1={0.5} v0={-0.6} v1={0.45} z1={10} c={M.stone} top={false} />);
      add(<GableV key="r" P={P} u0={-0.8} u1={0.55} v0={-0.65} v1={0.5} z={26} rh={16} c={M.tile} wall={M.plaster} />);
      add(<Windows key="w" P={P} side="L" f={0.45} from={-0.7} to={0.45} n={3} za={15} zb={21} />);
      add(<Windows key="w2" P={P} side="R" f={0.5} from={-0.55} to={0.4} n={2} za={15} zb={21} />);
      add(<Door key="d" P={P} side="L" f={0.45} a={0.05} b={0.35} h={9} />);
      const [sx, sy] = P(0.5, 0.45, 13);
      add(<g key="sign"><line x1={sx} y1={sy} x2={sx + 8} y2={sy + 4} stroke="#222" /><circle cx={sx + 8} cy={sy + 9} r="4" fill={id === 'nyomda' ? '#2b2b2b' : M.gold} stroke="#222" strokeWidth=".6" /></g>);
      if (id === 'cehmuhely') add(<Smoke key="sm" x={P(-0.3, -0.3, 40)[0]} y={P(-0.3, -0.3, 40)[1]} />);
      break;
    }
    case 'ercbanya': case 'szenbanya': {
      const [x, y] = P(-0.2, -0.2);
      add(<path key="hill" d={`M${x - 38} ${y + 14} Q ${x - 18} ${y - 34} ${x + 4} ${y - 24} Q ${x + 22} ${y - 36} ${x + 40} ${y + 14} Z`} fill="#8d8173" />);
      add(<path key="hill2" d={`M${x - 38} ${y + 14} Q ${x - 18} ${y - 34} ${x + 4} ${y - 24} L ${x} ${y + 14} Z`} fill="#a09584" />);
      add(<path key="e" d={`M${x - 6} ${y + 8} v-12 a7 7 0 0 1 14 0 v12 z`} fill="#221c18" />);
      add(<path key="t" d={`M${x - 8} ${y - 6} h18 M${x - 6} ${y - 6} v14 M${x + 8} ${y - 6} v14`} stroke={M.wood} strokeWidth="2" />);
      const [rx, ry] = P(0.75, 0.5);
      add(<line key="rail" x1={x + 6} y1={y + 10} x2={rx} y2={ry} stroke="#555" strokeWidth="1.5" />);
      add(<g key="cart"><rect x={rx - 12} y={ry - 10} width="12" height="7" fill={id === 'szenbanya' ? '#222' : '#9a6b3a'} stroke="#3b2f23" strokeWidth=".8" /><circle cx={rx - 9} cy={ry - 2} r="1.8" fill="#333" /><circle cx={rx - 3} cy={ry - 2} r="1.8" fill="#333" /></g>);
      if (id === 'szenbanya') {
        const [hx, hy] = P(0.55, -0.6);
        add(<g key="head"><path d={`M${hx - 9} ${hy} L${hx - 2} ${hy - 40} L${hx + 2} ${hy - 40} L${hx + 9} ${hy} M${hx - 6} ${hy - 13} L${hx + 6} ${hy - 13} M${hx - 4} ${hy - 26} L${hx + 4} ${hy - 26}`} stroke={M.iron} strokeWidth="2" fill="none" /><circle cx={hx} cy={hy - 40} r="5" fill="none" stroke={M.iron} strokeWidth="2" /></g>);
        add(<Box key="eng" P={P} u0={0.5} u1={0.95} v0={-0.2} v1={0.2} z1={14} c={M.brick} />);
        add(<rect key="ch" x={P(0.8, 0)[0] - 2} y={P(0.8, 0)[1] - 38} width="4" height="26" fill={M.redbrick} />);
        add(<Smoke key="sm" x={P(0.8, 0)[0]} y={P(0.8, 0)[1] - 42} dark />);
      } else {
        add(<path key="spoil" d={`M${rx + 2} ${ry + 2} q8 -12 18 0 z`} fill="#b3a38b" />);
      }
      break;
    }
    case 'kastely': {
      // Gödöllő: U alakú barokk kastély, kupolás középrizalit
      add(<Ground key="g" P={P} c="#86b85e" />);
      add(<Box key="w1" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={-0.55} z1={20} c={M.yellow} />);
      add(<GableU key="w1r" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={-0.55} z={20} rh={8} c="#c2593c" wall={M.yellow} />);
      add(<Box key="w2" P={P} u0={0.55} u1={0.95} v0={-0.55} v1={0.95} z1={20} c={M.yellow} />);
      add(<GableV key="w2r" P={P} u0={0.55} u1={0.95} v0={-0.55} v1={0.95} z={20} rh={8} c="#c2593c" wall={M.yellow} />);
      add(<Windows key="ww" P={P} side="R" f={0.95} from={-0.5} to={0.9} n={6} za={4} zb={9} color="#4a5c70" />);
      add(<Windows key="ww2" P={P} side="R" f={0.95} from={-0.5} to={0.9} n={6} za={12} zb={17} color="#4a5c70" />);
      add(<Box key="w3" P={P} u0={-0.95} u1={-0.55} v0={-0.55} v1={0.6} z1={20} c={M.yellow} />);
      add(<GableV key="w3r" P={P} u0={-0.95} u1={-0.55} v0={-0.55} v1={0.6} z={20} rh={8} c="#c2593c" wall={M.yellow} />);
      add(<Windows key="w3w" P={P} side="L" f={0.6} from={-0.92} to={-0.58} n={2} za={8} zb={15} color="#4a5c70" />);
      add(<Windows key="w1w" P={P} side="L" f={-0.55} from={-0.5} to={0.5} n={5} za={10} zb={16} color="#4a5c70" />);
      add(<Box key="c" P={P} u0={-0.25} u1={0.25} v0={-0.7} v1={-0.45} z1={26} c={M.white} />);
      const [dx, dy] = P(0, -0.58, 26);
      add(<Dome key="d" x={dx} y={dy} rx={12} h={14} c="#c2593c" lantern />);
      add(<polygon key="park" points={S([P(-0.5, -0.4), P(0.5, -0.4), P(0.5, 0.95), P(-0.5, 0.95)])} fill="#6fa645" />);
      add(<ellipse key="fount" cx={P(0, 0.35)[0]} cy={P(0, 0.35)[1]} rx="8" ry="4" fill={M.water} stroke={M.white} />);
      add(<Flag key="f" x={dx} y={dy - 24} color={color} h={12} />);
      break;
    }
    case 'manufaktura': {
      add(<Box key="a" P={P} u0={-0.95} u1={0.6} v0={-0.5} v1={0.4} z1={20} c={M.plaster} />);
      add(<GableU key="r" P={P} u0={-0.95} u1={0.6} v0={-0.5} v1={0.4} z={20} rh={12} c={M.tile} wall={M.plaster} />);
      add(<Windows key="w" P={P} side="L" f={0.4} from={-0.9} to={0.55} n={6} za={4} zb={9} lit />);
      add(<Windows key="w2" P={P} side="L" f={0.4} from={-0.9} to={0.55} n={6} za={12} zb={17} lit />);
      add(<Door key="d" P={P} side="R" f={0.6} a={-0.15} b={0.15} h={13} />);
      add(<rect key="ch" x={P(-0.5, -0.2, 30)[0] - 2.5} y={P(-0.5, -0.2, 30)[1] - 12} width="5" height="16" fill={M.redbrick} />);
      add(<Smoke key="sm" x={P(-0.5, -0.2, 30)[0]} y={P(-0.5, -0.2, 30)[1] - 16} />);
      [[0.75, 0.6], [0.9, 0.3]].forEach(([u, v], i) => { const [x, y] = P(u, v); add(<g key={`bar${i}`}><rect x={x - 4} y={y - 9} width="8" height="9" rx="2" fill={M.wood} /><line x1={x - 4} x2={x + 4} y1={y - 6} y2={y - 6} stroke="#3b2f23" /></g>); });
      break;
    }
    case 'kikoto': {
      add(<polygon key="w" points={S([P(-0.95, -0.95), P(0.95, -0.95), P(0.95, 0.95), P(-0.95, 0.95)])} fill={M.water} />);
      add(<Box key="q" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={-0.4} z1={4} c={M.stone} />);
      add(<Box key="wh" P={P} u0={-0.85} u1={-0.1} v0={-0.95} v1={-0.55} z0={4} z1={20} c={M.brick} />);
      add(<GableU key="whr" P={P} u0={-0.85} u1={-0.1} v0={-0.95} v1={-0.55} z={20} rh={10} c={M.slate} wall={M.brick} />);
      const [cx2, cy2] = P(0.5, -0.5, 4);
      add(<g key="crane"><line x1={cx2} y1={cy2} x2={cx2} y2={cy2 - 30} stroke={M.wood} strokeWidth="3" /><line x1={cx2} y1={cy2 - 28} x2={cx2 - 18} y2={cy2 - 10} stroke={M.wood} strokeWidth="2" /><line x1={cx2 - 18} y1={cy2 - 10} x2={cx2 - 18} y2={cy2 + 6} stroke="#333" /><rect x={cx2 - 22} y={cy2 + 6} width="8" height="6" fill={M.wood} /></g>);
      const [bx, by] = P(0.2, 0.45);
      add(<g key="ship" className="emp-boat">
        <path d={`M${bx - 26} ${by - 4} L${bx + 22} ${by - 4} L${bx + 14} ${by + 6} L${bx - 20} ${by + 6} Z`} fill="#5b3a22" />
        <rect x={bx - 26} y={by - 6} width="48" height="2.5" fill="#c8a24a" />
        {[-12, 2, 14].map((o, i) => <g key={o}><line x1={bx + o} y1={by - 4} x2={bx + o} y2={by - 40 + i * 4} stroke="#3b2f23" strokeWidth="1.4" /><path d={`M${bx + o - 8} ${by - 34 + i * 4} q8 4 16 0 v12 q-8 4 -16 0 z`} fill="#f5efe0" /></g>)}
        <path d={`M${bx + 2} ${by - 42} l10 3 l-10 3 z`} fill={color} />
      </g>);
      break;
    }
    case 'bank': {
      add(<Box key="a" P={P} u0={-0.8} u1={0.6} v0={-0.7} v1={0.5} z1={30} c={M.lime} lines={6} />);
      add(<Windows key="w" P={P} side="L" f={0.5} from={-0.75} to={0.55} n={5} za={18} zb={25} />);
      add(<Box key="por" P={P} u0={0.6} u1={0.85} v0={-0.5} v1={0.3} z1={3} c={M.marble} />);
      add(<Columns key="c" P={P} side="R" f={0.82} from={-0.45} to={0.25} n={5} z0={3} z1={28} />);
      add(<Box key="en" P={P} u0={0.6} u1={0.85} v0={-0.5} v1={0.3} z0={28} z1={32} c={M.marble} />);
      add(<polygon key="ped" points={S([P(0.85, -0.5, 32), P(0.85, 0.3, 32), P(0.85, -0.1, 42)])} fill={M.marble} />);
      add(<polygon key="ped2" points={S([P(0.85, -0.5, 32), P(0.6, -0.5, 32), P(0.6, -0.1, 42), P(0.85, -0.1, 42)])} fill={shade(M.marble, -20)} />);
      add(<text key="t" x={P(0.85, -0.1, 30)[0]} y={P(0.85, -0.1, 30)[1]} fontSize="4" textAnchor="middle" fill="#6b5a3a" fontWeight="700">BANK</text>);
      break;
    }
    case 'gyar': case 'eromu': {
      if (id === 'eromu') {
        add(<Box key="h" P={P} u0={-0.9} u1={0.1} v0={-0.2} v1={0.6} z1={22} c={M.concrete} />);
        add(<Windows key="w" P={P} side="L" f={0.6} from={-0.85} to={0.05} n={5} za={6} zb={18} color={M.glassD} />);
        [[0.55, -0.45, 1], [0.6, 0.45, 0.85]].forEach(([u, v, sc], i) => {
          const [x, y] = P(u, v); const r = 13 * sc, h = 46 * sc;
          add(<g key={`ct${i}`}>
            <path d={`M${x - r} ${y} Q ${x - r * 0.55} ${y - h * 0.6} ${x - r * 0.75} ${y - h} L ${x + r * 0.75} ${y - h} Q ${x + r * 0.55} ${y - h * 0.6} ${x + r} ${y} A ${r} ${r * 0.45} 0 0 1 ${x - r} ${y} Z`} fill="#b9bec3" />
            <path d={`M${x - r} ${y} Q ${x - r * 0.55} ${y - h * 0.6} ${x - r * 0.75} ${y - h} L ${x} ${y - h} L ${x} ${y + r * 0.45} A ${r} ${r * 0.45} 0 0 1 ${x - r} ${y} Z`} fill="#d7dade" />
            <ellipse cx={x} cy={y - h} rx={r * 0.75} ry={r * 0.3} fill="#8f969c" />
            <Smoke x={x} y={y - h - 4} />
          </g>);
        });
      } else {
        add(<Box key="a" P={P} u0={-0.9} u1={0.5} v0={-0.5} v1={0.6} z1={18} c={M.brick} lines={3} />);
        for (let i = 0; i < 4; i += 1) {
          const u0 = -0.9 + i * 0.35;
          add(<polygon key={`saw${i}`} points={S([P(u0, -0.5, 18), P(u0, 0.6, 18), P(u0 + 0.35, 0.6, 30), P(u0 + 0.35, -0.5, 30)])} fill={M.slate} />);
          add(<polygon key={`sg${i}`} points={S([P(u0 + 0.35, -0.5, 18), P(u0 + 0.35, 0.6, 18), P(u0 + 0.35, 0.6, 30), P(u0 + 0.35, -0.5, 30)])} fill={M.glass} opacity=".9" />);
        }
        add(<Windows key="w" P={P} side="L" f={0.6} from={-0.85} to={0.45} n={6} za={4} zb={13} arch="round" lit />);
        [[0.7, -0.5, 52], [0.75, 0.2, 44]].forEach(([u, v, h], i) => {
          const [x, y] = P(u, v);
          add(<g key={`ch${i}`}><polygon points={S([[x - 4, y], [x - 2.6, y - h], [x + 2.6, y - h], [x + 4, y]])} fill={M.redbrick} /><polygon points={S([[x, y], [x, y - h], [x + 2.6, y - h], [x + 4, y]])} fill={shade(M.redbrick, -25)} /><rect x={x - 3.2} y={y - h - 2} width="6.4" height="3" fill="#3a2a22" /><Smoke x={x} y={y - h - 5} dark /></g>);
        });
      }
      break;
    }
    case 'iskola': {
      add(<Box key="a" P={P} u0={-0.85} u1={0.6} v0={-0.6} v1={0.4} z1={24} c={M.redbrick} lines={3} />);
      add(<Hip key="r" P={P} u0={-0.85} u1={0.6} v0={-0.6} v1={0.4} z={24} rh={12} c={M.slate} />);
      add(<Windows key="w" P={P} side="L" f={0.4} from={-0.8} to={0.55} n={5} za={5} zb={11} color="#cfe3f2" />);
      add(<Windows key="w2" P={P} side="L" f={0.4} from={-0.8} to={0.55} n={5} za={14} zb={20} color="#cfe3f2" />);
      add(<Door key="d" P={P} side="R" f={0.6} a={-0.2} b={0.1} h={12} />);
      const [bx, by] = P(-0.1, -0.1, 34);
      add(<g key="bell"><rect x={bx - 4} y={by - 10} width="8" height="10" fill={M.white} /><path d={`M${bx - 5} ${by - 10} L${bx} ${by - 16} L${bx + 5} ${by - 10} Z`} fill={M.slate} /><path d={`M${bx - 2} ${by - 2} q2 -6 4 0 z`} fill={M.gold} /></g>);
      break;
    }
    case 'parlament': {
      // Országház: hosszú neogótikus homlokzat, középkupola, csúcsok
      add(<Box key="a" P={P} u0={-1} u1={1} v0={-0.35} v1={0.35} z1={24} c="#efe8d8" lines={6} />);
      add(<GableU key="r" P={P} u0={-1} u1={1} v0={-0.35} v1={0.35} z={24} rh={10} c="#b33a2e" wall="#efe8d8" />);
      add(<Windows key="w" P={P} side="L" f={0.35} from={-0.95} to={0.95} n={10} za={6} zb={19} arch="gothic" color="#4d6a86" />);
      for (let i = 0; i < 9; i += 1) {
        const [x, y] = P(-0.95 + i * 0.237, 0.35, 24);
        add(<Spire key={`p${i}`} x={x} y={y} r={1.6} h={9} c="#efe8d8" />);
      }
      [-0.8, 0.8].forEach((u, i) => {
        add(<Box key={`t${i}`} P={P} u0={u - 0.1} u1={u + 0.1} v0={-0.1} v1={0.1} z1={40} c="#efe8d8" />);
        const [x, y] = P(u, 0, 40); add(<Spire key={`ts${i}`} x={x} y={y} r={4} h={16} c="#b33a2e" />);
      });
      add(<Box key="drum" P={P} u0={-0.22} u1={0.22} v0={-0.22} v1={0.22} z0={24} z1={38} c="#efe8d8" />);
      const [dx, dy] = P(0, 0, 38);
      add(<Dome key="d" x={dx} y={dy} rx={14} h={22} c="#c0452f" />);
      add(<Spire key="ds" x={dx} y={dy - 20} r={2.5} h={16} c="#c0452f" />);
      add(<Flag key="f" x={dx} y={dy - 36} color={color} h={10} />);
      add(<polygon key="riv" points={S([P(-1, 0.55), P(1, 0.55), P(1, 0.95), P(-1, 0.95)])} fill={M.water} opacity=".8" />);
      break;
    }
    case 'vasut': {
      add(<Box key="h" P={P} u0={-0.9} u1={0.5} v0={-0.55} v1={0.55} z1={14} c={M.lime} />);
      add(<path key="vault" d={`M${P(-0.9, 0.55, 14)[0]} ${P(-0.9, 0.55, 14)[1]} L${P(0.5, 0.55, 14)[0]} ${P(0.5, 0.55, 14)[1]} L${P(0.5, 0, 30)[0]} ${P(0.5, 0, 30)[1]} L${P(-0.9, 0, 30)[0]} ${P(-0.9, 0, 30)[1]} Z`} fill={M.glass} />);
      for (let i = 0; i < 7; i += 1) { const u = -0.9 + i * 0.233; add(<line key={`rib${i}`} x1={P(u, 0.55, 14)[0]} y1={P(u, 0.55, 14)[1]} x2={P(u, 0, 30)[0]} y2={P(u, 0, 30)[1]} stroke={M.iron} strokeWidth="1" />); }
      add(<polygon key="gab" points={S([P(0.5, -0.55, 14), P(0.5, 0.55, 14), P(0.5, 0.3, 26), P(0.5, 0, 30), P(0.5, -0.3, 26)])} fill={M.lime} />);
      add(<polygon key="big" points={S(archPts(P, 'R', 0.5, -0.4, 0.4, 2, 26, 'round'))} fill={M.glassD} stroke={M.iron} strokeWidth="1.5" />);
      const [kx, ky] = P(0.5, 0, 26);
      add(<circle key="clock" cx={kx} cy={ky} r="3" fill={M.white} stroke="#333" strokeWidth=".6" />);
      [[0.5, -0.75], [0.5, 0.75]].forEach(([u, v], i) => { add(<Box key={`tw${i}`} P={P} u0={u - 0.15} u1={u + 0.1} v0={v - 0.12} v1={v + 0.12} z1={28} c={M.lime} />); });
      add(<path key="rail" d={`M${P(0.6, -0.15)[0]} ${P(0.6, -0.15)[1]} L${P(1.3, -0.15)[0]} ${P(1.3, -0.15)[1]} M${P(0.6, 0.15)[0]} ${P(0.6, 0.15)[1]} L${P(1.3, 0.15)[0]} ${P(1.3, 0.15)[1]}`} stroke="#555" strokeWidth="1.4" />);
      const [tx, ty] = P(0.95, 0);
      add(<g key="tr" className="emp-train"><rect x={tx - 10} y={ty - 12} width="18" height="9" rx="2" fill="#2c3e50" /><rect x={tx + 4} y={ty - 18} width="4" height="7" fill="#2c3e50" /><circle cx={tx - 6} cy={ty - 2} r="2.4" fill="#c0392b" /><circle cx={tx + 2} cy={ty - 2} r="2.4" fill="#c0392b" /><Smoke x={tx + 6} y={ty - 22} /></g>);
      break;
    }
    case 'egyetem': {
      add(<Box key="a" P={P} u0={-0.9} u1={0.6} v0={-0.7} v1={0.5} z1={26} c={M.lime} lines={6} />);
      add(<Windows key="w" P={P} side="L" f={0.5} from={-0.85} to={0.55} n={6} za={6} zb={12} />);
      add(<Windows key="w2" P={P} side="L" f={0.5} from={-0.85} to={0.55} n={6} za={16} zb={22} />);
      add(<Box key="por" P={P} u0={0.6} u1={0.85} v0={-0.45} v1={0.25} z1={2} c={M.marble} />);
      add(<Columns key="c" P={P} side="R" f={0.82} from={-0.4} to={0.2} n={4} z0={2} z1={24} />);
      add(<polygon key="ped" points={S([P(0.85, -0.45, 24), P(0.85, 0.25, 24), P(0.85, -0.1, 33)])} fill={M.marble} />);
      add(<Box key="drum" P={P} u0={-0.35} u1={0.05} v0={-0.4} v1={0.0} z0={26} z1={34} c={M.lime} />);
      const [dx, dy] = P(-0.15, -0.2, 34);
      add(<Dome key="d" x={dx} y={dy} rx={13} h={16} c={M.copper} lantern />);
      break;
    }
    case 'korhaz': {
      add(<Box key="a" P={P} u0={-0.9} u1={0.6} v0={-0.6} v1={0.4} z1={36} c={M.white} />);
      for (let z = 6; z < 34; z += 8) add(<Windows key={`w${z}`} P={P} side="L" f={0.4} from={-0.85} to={0.55} n={7} za={z} zb={z + 4} color={M.glassD} lit />);
      for (let z = 6; z < 34; z += 8) add(<Windows key={`r${z}`} P={P} side="R" f={0.6} from={-0.55} to={0.35} n={4} za={z} zb={z + 4} color={M.glassD} />);
      const [x, y] = P(0.6, -0.1, 40);
      add(<path key="x" d={`M${x - 3} ${y - 9} h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z`} fill="#d62f3b" stroke="#fff" strokeWidth="1" />);
      add(<Box key="en" P={P} u0={0.6} u1={0.9} v0={0.0} v1={0.4} z1={8} c={M.concrete} />);
      break;
    }
    default:
      add(<Box key="a" P={P} u0={-0.6} u1={0.6} v0={-0.6} v1={0.6} z1={16} c={M.plaster} />);
      add(<GableU key="r" P={P} u0={-0.6} u1={0.6} v0={-0.6} v1={0.6} z={16} rh={10} c={M.tile} wall={M.plaster} />);
  }
  return <g className="emp-building">{parts}</g>;
}

// Favázas (fachwerk) gerendák a két homlokzaton
function Timber({ P, u0, u1, v0, v1, z0 = 0, z1, k }) {
  const out = [];
  const beam = (a, b, key) => out.push(<line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={M.timber} strokeWidth="1.6" />);
  beam(P(u0, v1, z1 - 0.5), P(u1, v1, z1 - 0.5), 'lt'); beam(P(u0, v1, z0 + 0.5), P(u1, v1, z0 + 0.5), 'lb');
  beam(P(u1, v0, z1 - 0.5), P(u1, v1, z1 - 0.5), 'rt'); beam(P(u1, v0, z0 + 0.5), P(u1, v1, z0 + 0.5), 'rb');
  for (let i = 0; i <= 4; i += 1) {
    const u = u0 + ((u1 - u0) * i) / 4;
    beam(P(u, v1, z0), P(u, v1, z1), `lv${i}`);
    if (i < 4) beam(P(u, v1, z0), P(u0 + ((u1 - u0) * (i + 1)) / 4, v1, z1), `ld${i}`);
    const v = v0 + ((v1 - v0) * i) / 4;
    beam(P(u1, v, z0), P(u1, v, z1), `rv${i}`);
  }
  return <g key={k}>{out}</g>;
}

// ---------- várak szintenként ----------
// 1: palánkvár (földvár) · 2: kővár lakótoronnyal (Visegrád, Salamon-torony) · 3: tornyos vár (Diósgyőr)
// 4: bástyás erőd (Eger, Komárom) · 5: fallal övezett város
export function Castle({ level, era, cx, cy, color }) {
  const P = isoP(cx, cy);
  const stone = era <= 2 ? M.sand : M.stone;
  const parts = [];
  const add = (el) => parts.push(el);
  if (level <= 1) {
    add(<Ground key="g" P={P} c="#b9a47a" />);
    // árok és sánc
    add(<polygon key="d" points={S([P(-1.05, -1.05), P(1.05, -1.05), P(1.05, 1.05), P(-1.05, 1.05)])} fill="none" stroke="#7a6a4a" strokeWidth="3" opacity=".5" />);
    const stakes = [];
    for (let i = 0; i <= 12; i += 1) {
      const t = -0.9 + (1.8 * i) / 12;
      stakes.push([t, -0.9], [-0.9, t]);
    }
    stakes.forEach(([u, v], i) => { const [x, y] = P(u, v); add(<g key={`b${i}`}><rect x={x - 2} y={y - 14} width="4" height="14" fill="#8b6b45" /><polygon points={S([[x - 2, y - 14], [x, y - 17], [x + 2, y - 14]])} fill="#6b4a2b" /></g>); });
    add(<Box key="h" P={P} u0={-0.45} u1={0.15} v0={-0.4} v1={0.2} z1={12} c="#a88458" />);
    add(<GableU key="hr" P={P} u0={-0.5} u1={0.2} v0={-0.45} v1={0.25} z={12} rh={11} c={M.thatch} wall="#a88458" />);
    add(<Box key="t" P={P} u0={0.35} u1={0.7} v0={-0.35} v1={0.0} z1={32} c="#9c7b52" />);
    add(<Hip key="tr" P={P} u0={0.3} u1={0.75} v0={-0.4} v1={0.05} z={32} rh={12} c="#6b4a2b" />);
    stakes.forEach(([u, v], i) => {
      if (u > -0.85 && v > -0.85) return;
      const uu = u === -0.9 ? -0.9 : u, vv = v;
      const [x, y] = P(uu === -0.9 ? 0.9 : uu, vv === -0.9 ? 0.9 : vv);
      add(<g key={`f${i}`}><rect x={x - 2} y={y - 14} width="4" height="14" fill="#9c7b52" /><polygon points={S([[x - 2, y - 14], [x, y - 17], [x + 2, y - 14]])} fill="#7b5a35" /></g>);
    });
    add(<Flag key="f" x={P(0.52, -0.17, 44)[0]} y={P(0.52, -0.17, 44)[1]} color={color} />);
  } else if (level === 2) {
    add(<Ground key="g" P={P} c={shade(M.stone, -30)} />);
    add(<Box key="w1" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={-0.8} z1={14} c={stone} lines={4} />);
    add(<Box key="w2" P={P} u0={-0.95} u1={-0.8} v0={-0.8} v1={0.95} z1={14} c={stone} lines={4} />);
    add(<Crenel key="c1" P={P} u0={-0.95} u1={0.95} v0={-0.95} v1={-0.8} z={14} c={stone} n={6} />);
    // lakótorony (Salamon-torony)
    add(<Box key="k" P={P} u0={-0.4} u1={0.35} v0={-0.4} v1={0.35} z1={50} c={stone} lines={5} />);
    add(<Windows key="kw" P={P} side="L" f={0.35} from={-0.35} to={0.3} n={2} za={30} zb={38} arch="round" color="#2b2b2b" />);
    add(<Windows key="kw2" P={P} side="R" f={0.35} from={-0.35} to={0.3} n={2} za={30} zb={38} arch="round" color="#2b2b2b" />);
    add(<Crenel key="kc" P={P} u0={-0.4} u1={0.35} v0={-0.4} v1={0.35} z={50} c={stone} n={4} />);
    add(<Door key="kd" P={P} side="R" f={0.35} a={-0.1} b={0.12} h={12} />);
    add(<Box key="w3" P={P} u0={0.8} u1={0.95} v0={-0.8} v1={0.95} z1={14} c={stone} lines={4} />);
    add(<Box key="w4" P={P} u0={-0.8} u1={0.8} v0={0.8} v1={0.95} z1={14} c={stone} lines={4} />);
    add(<Crenel key="c4" P={P} u0={-0.8} u1={0.95} v0={0.8} v1={0.95} z={14} c={stone} n={6} />);
    add(<Box key="gt" P={P} u0={0.75} u1={1.0} v0={0.0} v1={0.35} z1={24} c={stone} />);
    add(<polygon key="gtd" points={S(archPts(P, 'R', 1.0, 0.07, 0.28, 0, 15, 'round'))} fill="#2b2420" />);
    add(<Flag key="f" x={P(-0.02, -0.02, 55)[0]} y={P(-0.02, -0.02, 55)[1]} color={color} />);
  } else if (level === 3) {
    add(<Ground key="g" P={P} c={shade(M.stone, -30)} />);
    // Diósgyőr: négyszögletes belső vár négy saroktoronnyal
    const T = (u, v, key, h = 46) => {
      add(<Box key={key} P={P} u0={u - 0.22} u1={u + 0.22} v0={v - 0.22} v1={v + 0.22} z1={h} c={stone} lines={5} />);
      add(<Windows key={`${key}w`} P={P} side="L" f={v + 0.22} from={u - 0.15} to={u + 0.15} n={1} za={h - 18} zb={h - 10} arch="round" color="#2b2b2b" />);
      add(<Hip key={`${key}r`} P={P} u0={u - 0.26} u1={u + 0.26} v0={v - 0.26} v1={v + 0.26} z={h} rh={16} c="#6e3b2a" />);
    };
    T(-0.7, -0.7, 'tnw');
    add(<Box key="wn" P={P} u0={-0.5} u1={0.5} v0={-0.8} v1={-0.6} z1={28} c={stone} lines={4} />);
    add(<Box key="ww" P={P} u0={-0.8} u1={-0.6} v0={-0.5} v1={0.5} z1={28} c={stone} lines={4} />);
    T(0.7, -0.7, 'tne');
    T(-0.7, 0.7, 'tsw');
    add(<Box key="pal" P={P} u0={-0.5} u1={0.5} v0={-0.5} v1={0.1} z1={34} c={shade(stone, 8)} />);
    add(<GableU key="palr" P={P} u0={-0.5} u1={0.5} v0={-0.5} v1={0.1} z={34} rh={10} c="#6e3b2a" wall={stone} />);
    add(<Windows key="palw" P={P} side="L" f={0.1} from={-0.45} to={0.45} n={4} za={20} zb={28} arch="gothic" color="#3b4a5c" />);
    add(<Box key="we" P={P} u0={0.6} u1={0.8} v0={-0.5} v1={0.5} z1={28} c={stone} lines={4} />);
    add(<Crenel key="wec" P={P} u0={0.6} u1={0.8} v0={-0.5} v1={0.5} z={28} c={stone} n={5} />);
    add(<polygon key="gate" points={S(archPts(P, 'R', 0.8, -0.12, 0.12, 0, 16, 'round'))} fill="#2b2420" />);
    add(<Box key="ws" P={P} u0={-0.5} u1={0.5} v0={0.6} v1={0.8} z1={28} c={stone} lines={4} />);
    add(<Crenel key="wsc" P={P} u0={-0.5} u1={0.5} v0={0.6} v1={0.8} z={28} c={stone} n={5} />);
    T(0.7, 0.7, 'tse', 50);
    add(<Flag key="f" x={P(0.7, 0.7, 66)[0]} y={P(0.7, 0.7, 66)[1]} color={color} />);
  } else {
    // bástyás erőd (4) – csillag alaprajz, ötszögű bástyák; fallal övezett város (5)
    const big = level === 5;
    if (big) add(<ellipse key="moat" cx={cx} cy={cy + 1} rx={58} ry={29} fill={M.water} opacity=".85" />);
    const bast = (u, v, key) => {
      const r = 0.32;
      const pts = [[u, v - r], [u + r, v - r * 0.2], [u + r * 0.6, v + r], [u - r * 0.6, v + r], [u - r, v - r * 0.2]];
      add(<g key={key}>
        <polygon points={S(pts.map(([a, b]) => P(a, b, 0)))} fill={shade(stone, -35)} />
        <polygon points={S(pts.map(([a, b]) => P(a, b, 14)))} fill={shade(stone, 15)} />
        <polygon points={S([P(pts[1][0], pts[1][1], 0), P(pts[2][0], pts[2][1], 0), P(pts[2][0], pts[2][1], 14), P(pts[1][0], pts[1][1], 14)])} fill={shade(stone, -28)} />
        <polygon points={S([P(pts[2][0], pts[2][1], 0), P(pts[3][0], pts[3][1], 0), P(pts[3][0], pts[3][1], 14), P(pts[2][0], pts[2][1], 14)])} fill={shade(stone, 0)} />
        <polygon points={S([P(pts[3][0], pts[3][1], 0), P(pts[4][0], pts[4][1], 0), P(pts[4][0], pts[4][1], 14), P(pts[3][0], pts[3][1], 14)])} fill={shade(stone, 6)} />
        <circle cx={P(u, v, 14)[0]} cy={P(u, v, 14)[1]} r="2" fill="#2a2a2a" />
      </g>);
    };
    bast(-0.75, -0.75, 'b1'); bast(0.75, -0.75, 'b2'); bast(-0.75, 0.75, 'b3');
    add(<Box key="cw1" P={P} u0={-0.6} u1={0.6} v0={-0.85} v1={-0.7} z1={12} c={stone} />);
    add(<Box key="cw2" P={P} u0={-0.85} u1={-0.7} v0={-0.6} v1={0.6} z1={12} c={stone} />);
    if (big) {
      [[-0.35, -0.3, M.plaster, M.tile], [0.2, -0.4, M.yellow, M.tile], [-0.4, 0.25, M.pink, M.slate], [0.3, 0.3, M.plaster, M.tile]].forEach(([u, v, c, r], i) => {
        add(<Box key={`hs${i}`} P={P} u0={u - 0.17} u1={u + 0.17} v0={v - 0.17} v1={v + 0.17} z1={14} c={c} />);
        add(<GableU key={`hr${i}`} P={P} u0={u - 0.19} u1={u + 0.19} v0={v - 0.19} v1={v + 0.19} z={14} rh={9} c={r} wall={c} />);
      });
      add(<Box key="ch" P={P} u0={-0.12} u1={0.12} v0={-0.1} v1={0.12} z1={36} c={M.plaster} />);
      const [sx, sy] = P(0, 0.01, 36); add(<Spire key="chs" x={sx} y={sy} r={5} h={18} c={M.copper} />);
    } else {
      add(<Box key="k" P={P} u0={-0.4} u1={0.3} v0={-0.4} v1={0.3} z1={30} c={stone} lines={5} />);
      add(<Windows key="kw" P={P} side="L" f={0.3} from={-0.35} to={0.25} n={3} za={16} zb={23} color="#2b2b2b" />);
      add(<Hip key="kr" P={P} u0={-0.44} u1={0.34} v0={-0.44} v1={0.34} z={30} rh={12} c={M.slate} />);
    }
    add(<Box key="cw3" P={P} u0={0.7} u1={0.85} v0={-0.6} v1={0.6} z1={12} c={stone} />);
    add(<Box key="cw4" P={P} u0={-0.6} u1={0.6} v0={0.7} v1={0.85} z1={12} c={stone} />);
    add(<polygon key="gate" points={S(archPts(P, 'R', 0.85, -0.12, 0.12, 0, 10, 'round'))} fill="#2b2420" />);
    bast(0.75, 0.75, 'b4');
    add(<Flag key="f" x={P(-0.05, -0.05, big ? 54 : 42)[0]} y={P(-0.05, -0.05, big ? 54 : 42)[1]} color={color} />);
  }
  return <g className="emp-castle">{parts}</g>;
}

// ---------- emberalakok ----------
// Korszakonként és társadalmi csoportonként más öltözet és fejfedő.
const SKIN = ['#f1c9a0', '#e0ac7e', '#c68e5f', '#a8714a', '#f4d3b5'];
const HAIR = ['#2b1d14', '#5a3a22', '#8a5a2b', '#c9a15a', '#1c1c1c'];
const LOOK = {
  1: { 'Uralkodó': ['#f3efe3', 'nemes', '#d4a017'], 'Papok': ['#f4f1e8', 'kopasz', '#f4f1e8'], 'Írnokok': ['#e9e2cf', 'kopasz', '#7fb3d5'], 'Földművesek': ['#c9b08a', 'kendő', '#8d6e4a'], 'Rabszolgák': ['#b9ad98', 'none', '#9e9e9e'] },
  2: { 'Polgárok': ['#f4f1e8', 'none', '#f4f1e8', 'toga'], 'Metoikoszok': ['#7fb3d5', 'none', '#7fb3d5'], 'Légiósok': ['#c8202b', 'sisak', '#c8202b'], 'Rabszolgák': ['#b9ad98', 'none', '#9e9e9e'] },
  3: { 'Nemesek': ['#1b6fb3', 'kalpag', '#1b6fb3'], 'Papok': ['#3b3b3b', 'csuklya', '#3b3b3b'], 'Jobbágyok': ['#8d6e4a', 'kalap', '#d9cdb4'], 'Céhes polgárok': ['#d89a1c', 'sapka', '#d89a1c'] },
  4: { 'Nemesség': ['#1b6fb3', 'paróka', '#1b6fb3'], 'Polgárság': ['#3d3d52', 'háromszög', '#d89a1c'], 'Jobbágyok': ['#8d6e4a', 'kalap', '#d9cdb4'], 'Kereskedők': ['#2e9d6a', 'kalap', '#2e9d6a'] },
  5: { 'Polgárság': ['#2b2b33', 'cilinder', '#2b2b33'], 'Munkások': ['#5d6d7e', 'svájci', '#5d6d7e'], 'Szabad parasztok': ['#8d6e4a', 'kalap', '#f1ead8'], 'Értelmiség': ['#4a4f63', 'none', '#7fb3d5'] },
  6: { 'Állampolgárok': ['#2e9d6a', 'none', '#2e9d6a'], 'Szakmunkások': ['#5d6d7e', 'sisakmunka', '#f0a500'], 'Értelmiség': ['#4a4f63', 'none', '#7fb3d5'] },
};
function Hat({ type, hair, c }) {
  switch (type) {
    case 'nemes': return <><path d="M-4.2 -17 L4.2 -17 L5.2 -10 L3.6 -11 L-3.6 -11 L-5.2 -10 Z" fill="#e3c05a" /><path d="M-4.2 -17 L4.2 -17 L3.4 -15.5 L-3.4 -15.5 Z" fill="#2f5fa5" /></>;
    case 'kopasz': return null;
    case 'kendő': return <path d="M-3.8 -16 Q0 -19.5 3.8 -16 L4.4 -12 L-4.4 -12 Z" fill="#e8dcc2" />;
    case 'sisak': return <><path d="M-3.8 -14.5 Q0 -19 3.8 -14.5 L3.8 -13 L-3.8 -13 Z" fill="#b8b8b8" /><path d="M-1 -19 Q0 -22 1 -19 L0.6 -17 L-0.6 -17 Z" fill="#c8202b" /></>;
    case 'kalpag': return <><rect x="-3.6" y="-18.5" width="7.2" height="4" rx="1.5" fill="#3a2a1c" /><path d="M2 -18.5 q3 -3 1 -5" stroke="#fff" strokeWidth="1" fill="none" /></>;
    case 'csuklya': return <path d="M-4.4 -11 Q-4.6 -19 0 -19 Q4.6 -19 4.4 -11 L3 -12 Q3 -16 0 -16.5 Q-3 -16 -3 -12 Z" fill={c} />;
    case 'kalap': return <><ellipse cx="0" cy="-15.5" rx="5.6" ry="1.4" fill="#4a3826" /><path d="M-3 -15.5 Q0 -20 3 -15.5 Z" fill="#5a4630" /></>;
    case 'sapka': return <path d="M-3.8 -15 Q0 -19.5 3.8 -15 Q2 -17 4.6 -18.6 Q0 -20 -3.8 -15 Z" fill={c} />;
    case 'paróka': return <path d="M-4.4 -11 Q-5 -19 0 -18.6 Q5 -19 4.4 -11 Q5 -10 4 -9 L3.3 -12 L-3.3 -12 L-4 -9 Q-5 -10 -4.4 -11 Z" fill="#eeeae0" />;
    case 'háromszög': return <path d="M-5.6 -15 L5.6 -15 L0 -19.5 Z" fill="#1f1f24" />;
    case 'cilinder': return <><rect x="-3.2" y="-22" width="6.4" height="7" fill="#151515" /><ellipse cx="0" cy="-15" rx="5" ry="1.2" fill="#151515" /></>;
    case 'svájci': return <ellipse cx="0.6" cy="-16.2" rx="4.4" ry="1.8" fill="#3a3a3a" />;
    case 'sisakmunka': return <path d="M-4 -14.5 Q0 -19.5 4 -14.5 L5 -14.5 L5 -13.6 L-5 -13.6 L-5 -14.5 Z" fill="#f0a500" />;
    default: return <path d="M-3.6 -15 Q0 -19 3.6 -15 L3.6 -13 Q0 -15 -3.6 -13 Z" fill={hair} />;
  }
}
// Sétáló emberalak (talppont: 0,0; kb. 22 px magas). A végtagok CSS-animációval mozognak.
export function Person({ era, group, seed = 0, flip }) {
  const lk = (LOOK[era] || LOOK[3])[group] || ['#7a8a9a', 'none', '#7a8a9a'];
  const [cloth, hat, accent, kind] = lk;
  const skin = SKIN[seed % SKIN.length];
  const hair = HAIR[(seed * 3) % HAIR.length];
  const legs = shade(cloth, -40);
  const robe = era <= 2 || kind === 'toga' || hat === 'csuklya' || hat === 'kopasz';
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx="0" cy="0.4" rx="4.2" ry="1.4" fill="rgba(0,0,0,.22)" />
      {robe ? (
        <>
          <g className="emp-leg"><rect x="-2.2" y="-4" width="1.8" height="4" rx=".8" fill={skin} /></g>
          <g className="emp-leg2"><rect x="0.4" y="-4" width="1.8" height="4" rx=".8" fill={skin} /></g>
        </>
      ) : (
        <>
          <g className="emp-leg"><rect x="-2.3" y="-6" width="2" height="6" rx=".9" fill={legs} /><rect x="-2.6" y="-0.9" width="2.6" height="1.2" rx=".5" fill="#2a1d14" /></g>
          <g className="emp-leg2"><rect x="0.3" y="-6" width="2" height="6" rx=".9" fill={legs} /><rect x="0.3" y="-0.9" width="2.6" height="1.2" rx=".5" fill="#2a1d14" /></g>
        </>
      )}
      <g className="emp-arm2"><rect x="2.6" y="-11.4" width="1.7" height="5.6" rx=".8" fill={shade(cloth, -18)} /><circle cx="3.45" cy="-5.6" r=".9" fill={skin} /></g>
      {robe
        ? <path d="M-3.2 -11.6 Q0 -12.6 3.2 -11.6 L4 -3.6 Q0 -2.6 -4 -3.6 Z" fill={cloth} />
        : <path d="M-3 -11.6 Q0 -12.6 3 -11.6 L3.2 -5.6 L-3.2 -5.6 Z" fill={cloth} />}
      {kind === 'toga' && <path d="M-3 -11.6 L3 -6 L3.6 -8 L-1 -11.8 Z" fill="#c8202b" opacity=".75" />}
      <rect x="-3" y="-7.4" width="6" height="1" fill={accent} opacity=".9" />
      <g className="emp-arm"><rect x="-4.3" y="-11.4" width="1.7" height="5.6" rx=".8" fill={shade(cloth, 8)} /><circle cx="-3.45" cy="-5.6" r=".9" fill={skin} /></g>
      <rect x="-0.8" y="-13" width="1.6" height="1.6" fill={skin} />
      <ellipse cx="0" cy="-15" rx="3.2" ry="3.5" fill={skin} />
      {hat !== 'kopasz' && hat !== 'paróka' && <path d="M-3.3 -15.4 Q-3 -18.7 0 -18.7 Q3 -18.7 3.3 -15.4 Q1.8 -16.6 0 -16.4 Q-1.8 -16.6 -3.3 -15.4 Z" fill={hair} />}
      <circle cx="1.2" cy="-15.2" r=".45" fill="#2a2a2a" />
      <circle cx="-1" cy="-15.2" r=".45" fill="#2a2a2a" />
      <path d="M-0.8 -13.6 q0.8 .6 1.6 0" stroke="#8a4a3a" strokeWidth=".45" fill="none" />
      <Hat type={hat} hair={hair} c={cloth} />
    </g>
  );
}

// Kis előnézeti kép egy épületről (építési listához)
export function BuildingThumb({ id, kind, era, color = '#c8202b', size = 44 }) {
  return (
    <svg viewBox="-52 -78 104 98" width={size} height={size * 0.94} aria-hidden="true" className="emp-thumb">
      <polygon points="0,-20 50,5 0,30 -50,5" transform="translate(0,-10) scale(.92)" fill="#cfd9a8" opacity=".7" />
      <Building id={id} kind={kind} era={era} cx={0} cy={0} color={color} />
    </svg>
  );
}
