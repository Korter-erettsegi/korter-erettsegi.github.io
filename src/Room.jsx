// Kattintható szoba: a funkciók a szoba tárgyai mögött vannak.
// Öt korszak (ókor, középkor, újkor, jelenkor, jövő) × két nézet (a szoba egészben, illetve leülve az asztalhoz).
// Minden rajz saját, kódból készült; a választás megmarad a böngészőben.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';

const T = {
  tanulas: ['🧭', 'Tanulás', 'Az egész tananyag idővonalon, fejezetenként a Mentorral', '/tanulas'],
  tananyag: ['📚', 'Tananyagok', 'Összefoglalók, tanulólapok, feladatlapok', '/tananyagok'],
  lexikon: ['📖', 'Követelmények', '3000+ fogalom, évszám, személy, helyszín', '/kovetelmenyek'],
  forras: ['📜', 'Források', 'Forráselemzés javítókulccsal', '/forrasok'],
  essze: ['✍️', 'Esszéműhely', '120 esszéfeladat mintaesszével', '/esszemuhely'],
  arena: ['⚔️', 'Aréna', 'Területfoglaló kvízcsata a térképen', '/arena'],
  birodalom: ['🏰', 'Birodalom', 'Építsd fel a birodalmadat', '/birodalom'],
  torony: ['🗼', 'Toronyostrom', '15 emelet, 15 egyre nehezebb kérdés', '/toronyostrom'],
  foldgomb: ['🌍', 'Időutazó földgömb', 'Évszámok és események a földgömbön', '/foldgomb'],
  porgeto: ['🎯', 'Pörgető', 'Gyors kvíz a követelményekből', '/porgeto'],
  feladat: ['📝', 'Feladatok', 'A tanártól kapott tesztek és határidők', '/feladatok'],
  hos: ['🧑‍🎓', 'Hősöm', 'A karaktered, szintek, jutalmak', '/hos'],
  mentor: ['🦉', 'Mentor', 'Kérdezz bármit a tananyagról', 'mentor'],
  tanar: ['🎓', 'Tanári felület', 'Tananyagok, kvízek, diákok eredményei', '/tanar'],
  ul: ['🪑', 'Leülök az asztalhoz', 'Közelebbről: tanulóeszköz, könyvek, füzet, lámpa', 'sit'],
};

export const ROOM_ERAS = [
  ['okor', '🏛️ Ókor', 'Római ház szobája, Kr. u. 1. század'],
  ['kozepkor', '🏰 Középkor', 'Vártorony szobája, 14. század'],
  ['ujkor', '🕰️ Újkor', 'Pesti polgári szoba, 1890 körül'],
  ['jelen', '🎒 Jelenkor', 'Mai gyerekszoba'],
  ['jovo', '🚀 Jövő', 'Gyerekszoba 2150-ben'],
];

// Korszakonkénti színek és anyagok
const TH = {
  okor: { wall: ['#ecd6a8', '#dcbf8a'], floor: '#c79f68', floor2: '#b88c55', wood: '#8a5a2b', desk: '#9b6a3a', accent: '#a4462f' },
  kozepkor: { wall: ['#bdb6a7', '#a7a092'], floor: '#7a5a3a', floor2: '#6a4c30', wood: '#5a3a22', desk: '#6a4426', accent: '#8a1f1f' },
  ujkor: { wall: ['#3f5f52', '#2f4a40'], floor: '#8a5a33', floor2: '#7a4e2c', wood: '#6b4026', desk: '#7a4a28', accent: '#a7853a' },
  jelen: { wall: ['#e6eef4', '#d3e0ea'], floor: '#c9a67c', floor2: '#b99568', wood: '#c9a67c', desk: '#f3f1ec', accent: '#2e86ab' },
  jovo: { wall: ['#16213e', '#0f172e'], floor: '#24304f', floor2: '#1b2540', wood: '#3a4a75', desk: '#2a3760', accent: '#00e0ff' },
};

export default function Room() {
  const nav = useNavigate();
  const { isTeacher } = useAuth();
  const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* nincs tárhely */ } };
  const [era, setEra] = useState(() => load('kortar-room-era', 'jelen'));
  const [view, setView] = useState(() => load('kortar-room-view', 'szoba'));
  const [hover, setHover] = useState(null);
  const [labels, setLabels] = useState(false);
  const pickEra = (e) => { setEra(e); save('kortar-room-era', e); };
  const pickView = (v) => { setView(v); setHover(null); save('kortar-room-view', v); };
  const go = (key) => {
    const t = T[key];
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else if (t[3] === 'sit') pickView('asztal');
    else nav(t[3]);
  };
  const h = { hover, setHover, go, labels };
  const info = ROOM_ERAS.find((e) => e[0] === era) || ROOM_ERAS[3];

  return (
    <section className="room">
      <div className="room-bar">
        <div className="seg room-eras" role="group" aria-label="Korszak">
          {ROOM_ERAS.map(([k, l]) => <button key={k} className={era === k ? 'on' : ''} onClick={() => pickEra(k)}>{l}</button>)}
        </div>
        <div className="row gap center-v">
          <div className="seg" role="group" aria-label="Nézet">
            <button className={view === 'szoba' ? 'on' : ''} onClick={() => pickView('szoba')}>🛏️ Szoba</button>
            <button className={view === 'asztal' ? 'on' : ''} onClick={() => pickView('asztal')}>🪑 Asztal</button>
          </div>
          <label className="small room-lbl"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Feliratok</label>
        </div>
      </div>
      <div className={`room-stage era-${era}`}>
        {view === 'szoba' ? <RoomView era={era} isTeacher={isTeacher} {...h} /> : <DeskView era={era} isTeacher={isTeacher} {...h} />}
        {view === 'asztal' && <button className="room-stand" onClick={() => pickView('szoba')}>⬅ Felállok</button>}
        <div className="room-era-name">{info[2]}</div>
        {hover && (
          <div className="room-info">
            <b>{T[hover][0]} {T[hover][1]}</b>
            <span>{T[hover][2]}</span>
          </div>
        )}
      </div>
      <p className="small muted room-help">Kattints a szoba tárgyaira! {view === 'szoba' ? 'Az íróasztalra kattintva leülhetsz, és közelebbről látod a tanulósarkot.' : 'A „Felállok” gombbal visszanézhetsz az egész szobára.'} Fent választhatsz korszakot.</p>
    </section>
  );
}

// Kattintható tárgy (SVG-csoport) felirattal
function Hot({ k, hover, setHover, go, labels, children, tag }) {
  return (
    <g className={`desk-hot${hover === k ? ' on' : ''}`} role="button" tabIndex={0} aria-label={T[k][1]}
      onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)}
      onClick={() => go(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k); } }}>
      <title>{T[k][1]}</title>
      {children}
      {tag && (labels || hover === k) && (
        <g pointerEvents="none">
          <rect x={tag[0] - 78} y={tag[1] - 15} width="156" height="24" rx="12" fill="rgb(30 24 18 / .85)" />
          <text x={tag[0]} y={tag[1] + 2} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fbe9bd">{T[k][0]} {T[k][1]}</text>
        </g>
      )}
    </g>
  );
}

// ---------- közös tárgyak, korszakonként ----------
function Background({ era, horizon }) {
  const t = TH[era];
  return (
    <g>
      <defs>
        <linearGradient id={`wall-${era}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.wall[0]} /><stop offset="1" stopColor={t.wall[1]} /></linearGradient>
      </defs>
      <rect width="1333" height={horizon} fill={`url(#wall-${era})`} />
      {era === 'okor' && (
        <g>
          <rect y="0" width="1333" height="34" fill="#a4462f" />
          {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${i * 40 + 6} 28 v-18 h22 v12 h-12 v-6`} stroke="#f0d9a8" strokeWidth="3" fill="none" />)}
          <rect y={horizon - 90} width="1333" height="90" fill="#b8462f" opacity=".85" />
          <rect y={horizon - 96} width="1333" height="6" fill="#7a2e1e" />
        </g>
      )}
      {era === 'kozepkor' && Array.from({ length: 20 }, (_, r) => Array.from({ length: 13 }, (_, c) => (
        <rect key={`${r}-${c}`} x={c * 115 + (r % 2) * 57 - 40} y={r * 40} width="113" height="38" fill="none" stroke="#000" strokeOpacity=".08" />
      )))}
      {era === 'ujkor' && (
        <g>
          {Array.from({ length: 13 }, (_, r) => Array.from({ length: 18 }, (_, c) => (
            <path key={`${r}-${c}`} d={`M${c * 80 + 40} ${r * 60 + 20} q8 14 0 28 q-8 -14 0 -28`} fill="#c9b36a" opacity=".22" />
          )))}
          <rect y={horizon - 110} width="1333" height="110" fill="#5a3820" />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 150 + 14} y={horizon - 98} width="122" height="86" fill="none" stroke="#3e2614" strokeWidth="3" />)}
        </g>
      )}
      {era === 'jelen' && <rect y={horizon - 14} width="1333" height="14" fill="#fff" />}
      {era === 'jovo' && (
        <g>
          {[120, 260, 400, 560].map((y) => <line key={y} x1="0" x2="1333" y1={y} y2={y} stroke="#00e0ff" strokeOpacity=".18" />)}
          <line x1="0" x2="1333" y1={horizon - 4} y2={horizon - 4} stroke="#00e0ff" strokeWidth="3" strokeOpacity=".8" />
        </g>
      )}
    </g>
  );
}

function Floor({ era, y }) {
  const t = TH[era];
  const lines = [];
  if (era === 'okor') {
    for (let i = 0; i < 30; i += 1) for (let j = 0; j < 7; j += 1) {
      lines.push(<rect key={`${i}-${j}`} x={i * 46 + (j % 2) * 23 - 23} y={y + j * 36} width="44" height="34" fill={(i + j) % 3 ? t.floor : t.floor2} />);
    }
    lines.push(<rect key="m" x="430" y={y + 110} width="520" height="120" fill="#e8d3a0" stroke="#7a2e1e" strokeWidth="6" />);
    lines.push(<path key="mm" d={`M470 ${y + 170} q55 -40 110 0 t110 0 t110 0 t110 0`} stroke="#2b4a6b" strokeWidth="6" fill="none" />);
  } else if (era === 'jovo') {
    for (let i = 0; i < 16; i += 1) lines.push(<line key={i} x1={i * 110} y1={y} x2={i * 110 - 200} y2="768" stroke="#00e0ff" strokeOpacity=".15" />);
  } else {
    for (let i = 0; i < 10; i += 1) lines.push(<line key={i} x1="0" x2="1333" y1={y + i * 26} y2={y + i * 26} stroke="#000" strokeOpacity=".12" />);
    for (let i = 0; i < 40; i += 1) lines.push(<line key={`v${i}`} x1={(i * 97) % 1333} x2={(i * 97) % 1333} y1={y + (i % 9) * 26} y2={y + (i % 9) * 26 + 26} stroke="#000" strokeOpacity=".1" />);
  }
  return <g><rect y={y} width="1333" height={768 - y} fill={t.floor} />{lines}</g>;
}

// Ablak a kilátással (Birodalom)
function WindowView({ era, x, y, w, hgt }) {
  const t = TH[era];
  const sky = era === 'jovo' ? ['#2a1b5e', '#e0569b'] : era === 'kozepkor' ? ['#7fb3df', '#e8eef2'] : era === 'okor' ? ['#5aa6e0', '#f3dfb0'] : era === 'ujkor' ? ['#4a5a8a', '#e8a57a'] : ['#8fc3ea', '#dff0fb'];
  const id = `sky-${era}-${x}`;
  const clip = `clip-${era}-${x}`;
  const arch = era === 'okor' || era === 'kozepkor';
  const shape = arch
    ? `M${x} ${y + hgt} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + hgt} Z`
    : `M${x} ${y} h${w} v${hgt} h${-w} Z`;
  const by = y + hgt;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
        <clipPath id={clip}><path d={shape} /></clipPath>
      </defs>
      {era === 'ujkor' && <path d={`M${x - 26} ${y - 16} q34 ${hgt * 0.5} 0 ${hgt + 24} h-18 v${-hgt - 24} z M${x + w + 26} ${y - 16} q-34 ${hgt * 0.5} 0 ${hgt + 24} h18 v${-hgt - 24} z`} fill="#7a1f24" />}
      <path d={shape} fill={`url(#${id})`} stroke={era === 'jovo' ? '#00e0ff' : era === 'jelen' ? '#fff' : t.wood} strokeWidth="14" />
      <g clipPath={`url(#${clip})`}>
        {era === 'okor' && <>
          <path d={`M${x} ${by} L${x + w * 0.25} ${by - hgt * 0.35} L${x + w * 0.5} ${by}`} fill="#d9b26a" />
          <path d={`M${x + w * 0.4} ${by} h${w * 0.5} v${-hgt * 0.16} h${-w * 0.5} z`} fill="#efe6d2" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x + w * 0.42 + i * w * 0.08} y={by - hgt * 0.32} width={w * 0.03} height={hgt * 0.16} fill="#fff" />)}
          <path d={`M${x + w * 0.38} ${by - hgt * 0.32} L${x + w * 0.65} ${by - hgt * 0.44} L${x + w * 0.92} ${by - hgt * 0.32} Z`} fill="#efe6d2" />
          <path d={`M${x + w * 0.1} ${by} q2 -40 -2 -70 M${x + w * 0.08} ${by - 70} q-20 -4 -26 8 M${x + w * 0.08} ${by - 70} q20 -6 26 8`} stroke="#4c8c3a" strokeWidth="5" fill="none" />
        </>}
        {era === 'kozepkor' && <>
          <path d={`M${x} ${by} q${w * 0.5} ${-hgt * 0.5} ${w} 0 z`} fill="#6a9a4a" />
          <rect x={x + w * 0.38} y={by - hgt * 0.5} width={w * 0.24} height={hgt * 0.26} fill="#a59d8e" />
          <rect x={x + w * 0.32} y={by - hgt * 0.62} width={w * 0.1} height={hgt * 0.38} fill="#968e7f" />
          <rect x={x + w * 0.58} y={by - hgt * 0.58} width={w * 0.1} height={hgt * 0.34} fill="#968e7f" />
          <path d={`M${x + w * 0.3} ${by - hgt * 0.62} l${w * 0.07} ${-hgt * 0.1} l${w * 0.07} ${hgt * 0.1} z M${x + w * 0.56} ${by - hgt * 0.58} l${w * 0.07} ${-hgt * 0.1} l${w * 0.07} ${hgt * 0.1} z`} fill="#8a3b2a" />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={x + i * w / 5 - w} y1={y} x2={x + i * w / 5} y2={by} stroke="#4a4a4a" strokeWidth="1.5" opacity=".45" />)}
          {Array.from({ length: 12 }, (_, i) => <line key={`b${i}`} x1={x + i * w / 5} y1={y} x2={x + i * w / 5 - w} y2={by} stroke="#4a4a4a" strokeWidth="1.5" opacity=".45" />)}
        </>}
        {era === 'ujkor' && <>
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x + i * w / 5} ${by} v${-hgt * (0.3 + (i % 2) * 0.1)} l${w / 10} ${-hgt * 0.08} l${w / 10} ${hgt * 0.08} v${hgt * (0.3 + (i % 2) * 0.1)} z`} fill="#5a5470" />)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={`w${i}`} x={x + 10 + i * w / 8} y={by - hgt * 0.2} width="6" height="8" fill="#ffd36e" />)}
          <rect x={x + w * 0.3} y={by - 30} width={w * 0.34} height="18" rx="4" fill="#e3b53c" /><rect x={x + w * 0.32} y={by - 27} width={w * 0.3} height="6" fill="#7aa0c0" />
        </>}
        {era === 'jelen' && <>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x + i * w / 6} y={by - hgt * (0.3 + ((i * 37) % 30) / 100)} width={w / 6 - 6} height={hgt} fill={['#9aa7b6', '#b3bfcc', '#8a97a8'][i % 3]} />)}
          {[0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={x + i * w / 6 + 8} y={by - hgt * 0.22 + j * 18} width="8" height="9" fill="#dfeefa" />))}
          <circle cx={x + w * 0.8} cy={y + hgt * 0.22} r="18" fill="#fff6c2" />
          <path d={`M${x} ${by} h${w} v-14 h${-w} z`} fill="#7cb04c" />
        </>}
        {era === 'jovo' && <>
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x + i * w / 5 + 6} ${by} V${by - hgt * (0.45 + (i % 3) * 0.12)} q${w / 20} ${-30} ${w / 10} 0 V${by}`} fill={['#3b2f7a', '#2a2560', '#4a3a8f'][i % 3]} />)}
          {[0, 1, 2, 3].map((i) => <rect key={`l${i}`} x={x + i * w / 4 + 14} y={by - hgt * 0.3} width="4" height={hgt * 0.25} fill="#00e0ff" opacity=".7" />)}
          <g className="room-fly"><ellipse cx={x + w * 0.3} cy={y + hgt * 0.3} rx="16" ry="5" fill="#ff5fa2" /><ellipse cx={x + w * 0.3} cy={y + hgt * 0.3 - 4} rx="7" ry="4" fill="#9cf" /></g>
          <circle cx={x + w * 0.78} cy={y + hgt * 0.2} r="22" fill="#ffb3d1" opacity=".8" />
        </>}
      </g>
      {!arch && era !== 'jovo' && <><rect x={x + w / 2 - 4} y={y} width="8" height={hgt} fill={era === 'jelen' ? '#fff' : t.wood} /><rect x={x} y={y + hgt / 2 - 4} width={w} height="8" fill={era === 'jelen' ? '#fff' : t.wood} /></>}
      {era === 'jelen' && <path d={`M${x - 20} ${y - 12} q26 ${hgt * 0.5} 4 ${hgt + 16} h-16 v${-hgt - 16} z`} fill="#7fb7d9" />}
      {era === 'jelen' && <g><rect x={x + w - 60} y={by - 8} width="40" height="30" rx="4" fill="#c8553d" /><path d={`M${x + w - 40} ${by - 8} q-14 -30 -4 -40 M${x + w - 40} ${by - 8} q14 -26 10 -38`} stroke="#4c8c3a" strokeWidth="5" fill="none" /></g>}
    </g>
  );
}

// Térkép a falon (Aréna)
function WallMap({ era, x, y, w, hgt }) {
  const paper = era === 'okor' ? '#d6b88a' : era === 'kozepkor' ? '#e8d6a8' : era === 'ujkor' ? '#f0e2c0' : era === 'jelen' ? '#e8f4fb' : '#0c3550';
  const land = era === 'jovo' ? '#00e0ff' : era === 'jelen' ? '#9ccf7a' : '#a9b878';
  return (
    <g>
      {era === 'jovo' ? <rect x={x} y={y} width={w} height={hgt} rx="10" fill={paper} stroke="#00e0ff" strokeWidth="3" opacity=".9" />
        : era === 'kozepkor' ? <path d={`M${x} ${y + 8} q${w / 2} -16 ${w} 0 v${hgt - 16} q${-w / 2} 16 ${-w} 0 z`} fill={paper} stroke="#8a6a3a" strokeWidth="3" />
          : <rect x={x} y={y} width={w} height={hgt} fill={paper} stroke={era === 'jelen' ? '#2e86ab' : '#6b4a2b'} strokeWidth={era === 'okor' ? 8 : 6} />}
      {era === 'kozepkor' ? (
        <g>
          <circle cx={x + w / 2} cy={y + hgt / 2} r={hgt * 0.36} fill={land} stroke="#4f9fd8" strokeWidth="5" />
          <path d={`M${x + w / 2 - hgt * 0.36} ${y + hgt / 2} h${hgt * 0.72} M${x + w / 2} ${y + hgt / 2} v${-hgt * 0.36}`} stroke="#4f9fd8" strokeWidth="4" />
          <text x={x + w / 2} y={y + hgt / 2 - 12} textAnchor="middle" fontSize="10" fill="#5a3a22">ASIA</text>
          <text x={x + w / 2 - hgt * 0.18} y={y + hgt / 2 + 18} textAnchor="middle" fontSize="9" fill="#5a3a22">EVROPA</text>
          <text x={x + w / 2 + hgt * 0.18} y={y + hgt / 2 + 18} textAnchor="middle" fontSize="9" fill="#5a3a22">AFRICA</text>
        </g>
      ) : (
        <g opacity={era === 'jovo' ? 0.85 : 1}>
          <path d={`M${x + w * 0.12} ${y + hgt * 0.35} q${w * 0.1} -${hgt * 0.15} ${w * 0.2} 0 q${w * 0.08} ${hgt * 0.2} -${w * 0.04} ${hgt * 0.38} q-${w * 0.12} ${hgt * 0.05} -${w * 0.16} -${hgt * 0.38} z`} fill={land} />
          <path d={`M${x + w * 0.45} ${y + hgt * 0.25} q${w * 0.2} -${hgt * 0.1} ${w * 0.4} ${hgt * 0.06} q${w * 0.02} ${hgt * 0.2} -${w * 0.12} ${hgt * 0.24} q-${w * 0.1} ${hgt * 0.3} -${w * 0.2} ${hgt * 0.1} q-${w * 0.12} -${hgt * 0.2} -${w * 0.08} -${hgt * 0.4} z`} fill={land} />
          {[[0.3, 0.5, '#c8202b'], [0.6, 0.4, '#1b6fb3'], [0.72, 0.62, '#d89a1c']].map(([a, b, c]) => <circle key={a} cx={x + w * a} cy={y + hgt * b} r="5" fill={c} stroke="#fff" strokeWidth="1.5" />)}
        </g>
      )}
      {era === 'okor' && <text x={x + w / 2} y={y + hgt - 10} textAnchor="middle" fontSize="11" fill="#5a3a22" fontFamily="serif">ORBIS TERRARVM</text>}
      {era === 'ujkor' && <text x={x + w / 2} y={y + hgt - 10} textAnchor="middle" fontSize="10" fill="#5a3a22" fontFamily="serif">Osztrák–Magyar Monarchia</text>}
    </g>
  );
}

// Időmérő (Feladatok)
function Timer({ era, x, y }) {
  if (era === 'okor') return ( // vízóra (klepszüdra)
    <g>
      <path d={`M${x - 26} ${y - 40} h52 l-8 34 h-36 z`} fill="#c76b3e" />
      <path d={`M${x - 20} ${y - 32} h40 l-5 20 h-30 z`} fill="#4f9fd8" />
      <path d={`M${x} ${y - 6} v20`} stroke="#4f9fd8" strokeWidth="2" strokeDasharray="3 3" className="room-drip" />
      <path d={`M${x - 26} ${y + 14} h52 l-8 30 h-36 z`} fill="#c76b3e" />
      <path d={`M${x - 20} ${y + 30} h40 l-3 10 h-34 z`} fill="#4f9fd8" />
      <rect x={x - 34} y={y + 44} width="68" height="8" fill="#7a4a2b" />
    </g>
  );
  if (era === 'kozepkor') return ( // homokóra
    <g>
      <rect x={x - 26} y={y - 46} width="52" height="8" fill="#5a3a22" /><rect x={x - 26} y={y + 38} width="52" height="8" fill="#5a3a22" />
      <path d={`M${x - 20} ${y - 38} h40 q0 30 -18 38 q18 8 18 38 h-40 q0 -30 18 -38 q-18 -8 -18 -38 z`} fill="#dfeef7" fillOpacity=".8" stroke="#8a6a3a" />
      <path d={`M${x - 12} ${y - 24} h24 q-2 14 -12 22 q-10 -8 -12 -22 z`} fill="#e3b85a" />
      <path d={`M${x - 16} ${y + 38} q16 -22 32 0 z`} fill="#e3b85a" />
      <line x1={x} y1={y} x2={x} y2={y + 30} stroke="#e3b85a" strokeWidth="1.5" />
    </g>
  );
  if (era === 'jovo') return (
    <g>
      <circle cx={x} cy={y} r="44" fill="none" stroke="#00e0ff" strokeWidth="4" opacity=".8" />
      <circle cx={x} cy={y} r="44" fill="none" stroke="#ff5fa2" strokeWidth="4" strokeDasharray="70 210" className="room-spin" />
      <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fill="#00e0ff" fontFamily="monospace">08:15</text>
    </g>
  );
  return ( // falióra (újkorban ingaórával)
    <g>
      {era === 'ujkor' && <><rect x={x - 30} y={y - 10} width="60" height="120" rx="8" fill="#6b4026" /><g className="room-pend" style={{ transformOrigin: `${x}px ${y + 40}px` }}><line x1={x} y1={y + 40} x2={x} y2={y + 90} stroke="#c9a04a" strokeWidth="2" /><circle cx={x} cy={y + 92} r="8" fill="#c9a04a" /></g></>}
      <circle cx={x} cy={y} r="44" fill={era === 'jelen' ? '#fff' : '#f7f1e6'} stroke={era === 'jelen' ? '#2e86ab' : '#3b3b3b'} strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={x + 35 * Math.sin(i * Math.PI / 6)} y1={y - 35 * Math.cos(i * Math.PI / 6)} x2={x + 29 * Math.sin(i * Math.PI / 6)} y2={y - 29 * Math.cos(i * Math.PI / 6)} stroke="#333" strokeWidth="2" />)}
      <line x1={x} y1={y} x2={x} y2={y - 26} stroke="#222" strokeWidth="4" strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + 20} y2={y + 8} stroke="#222" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

// Forrás a falon (Források)
function SourceFrame({ era, x, y }) {
  if (era === 'jovo') return <g><rect x={x} y={y} width="110" height="80" rx="8" fill="#0c3550" stroke="#00e0ff" strokeWidth="2" />{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 12} y={y + 14 + i * 14} width={80 - i * 12} height="5" fill="#00e0ff" opacity=".7" />)}<circle cx={x + 92} cy={y + 62} r="9" fill="none" stroke="#ff5fa2" strokeWidth="2" /></g>;
  if (era === 'okor') return <g><rect x={x - 6} y={y} width="122" height="12" rx="6" fill="#8a6a3a" /><rect x={x} y={y + 6} width="110" height="76" fill="#e8d3a0" /><rect x={x - 6} y={y + 76} width="122" height="12" rx="6" fill="#8a6a3a" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x + 10} ${y + 22 + i * 13} h90`} stroke="#6b4a2b" strokeDasharray="6 3" />)}</g>;
  return (
    <g>
      <rect x={x} y={y} width="110" height="84" fill={era === 'ujkor' ? '#c9a04a' : era === 'jelen' ? '#fff' : '#5a3a22'} />
      <rect x={x + 8} y={y + 8} width="94" height="68" fill="#efe0b9" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${x + 16} ${y + 22 + i * 12} h78`} stroke="#8a7a52" strokeWidth="1.5" />)}
      <circle cx={x + 80} cy={y + 64} r="9" fill="#a22d2d" />
      {era === 'jelen' && <rect x={x + 40} y={y - 6} width="30" height="12" fill="#f3e28a" opacity=".8" transform={`rotate(-6 ${x + 55} ${y})`} />}
    </g>
  );
}

// Könyvespolc (Tananyagok) – tetején a lexikon (Követelmények) külön kattintható
function Shelf({ era, x, y, w, hgt, h }) {
  const t = TH[era];
  const rows = 4;
  const rh = hgt / rows;
  const colors = era === 'jovo' ? ['#00e0ff', '#ff5fa2', '#8a7dff', '#5bffb0'] : ['#8a2e2e', '#2e5c8a', '#2e7a4f', '#a7853a', '#5a3a7a', '#c8553d'];
  const items = [];
  for (let r = 0; r < rows; r += 1) {
    const by = y + (r + 1) * rh - 6;
    if (era === 'okor') {
      for (let i = 0; i < 6; i += 1) for (let j = 0; j < 2; j += 1) items.push(<circle key={`${r}-${i}-${j}`} cx={x + 22 + i * (w - 40) / 5} cy={by - 12 - j * 22} r="10" fill="#e8d3a0" stroke="#8a6a3a" strokeWidth="2" />);
    } else if (era === 'jovo') {
      for (let i = 0; i < 6; i += 1) items.push(<polygon key={`${r}-${i}`} points={`${x + 20 + i * (w - 40) / 5},${by} ${x + 28 + i * (w - 40) / 5},${by - 30} ${x + 36 + i * (w - 40) / 5},${by}`} fill={colors[(i + r) % 4]} opacity=".85" />);
    } else {
      let cx = x + 12;
      let i = 0;
      while (cx < x + w - 30) {
        const bw = 14 + ((i * 7 + r * 3) % 4) * 4, bh = rh - 18 - ((i * 5 + r) % 3) * 6;
        items.push(<g key={`${r}-${i}`}><rect x={cx} y={by - bh} width={bw} height={bh} fill={colors[(i + r) % colors.length]} />{era === 'kozepkor' && <rect x={cx} y={by - bh * 0.6} width={bw} height="4" fill="#c9a04a" />}<rect x={cx + 2} y={by - bh + 8} width={bw - 4} height="3" fill="#fff" opacity=".35" /></g>);
        cx += bw + 2; i += 1;
        if (era === 'jelen' && i === 4 && r === 1) { items.push(<g key="fig"><circle cx={cx + 12} cy={by - 30} r="9" fill="#f1c9a0" /><rect x={cx + 4} y={by - 22} width="16" height="22" rx="4" fill="#c8553d" /></g>); cx += 30; }
      }
    }
  }
  return (
    <g>
      <Hot k="tananyag" {...h} tag={[x + w / 2, y + hgt / 2]}>
        <rect x={x - 10} y={y - 10} width={w + 20} height={hgt + 20} rx={era === 'jovo' ? 10 : 2} fill={era === 'jovo' ? '#1d2a4d' : era === 'jelen' ? '#fff' : t.wood} stroke={era === 'jovo' ? '#00e0ff' : era === 'jelen' ? '#d9d4c8' : 'none'} />
        <rect x={x} y={y} width={w} height={hgt} fill={era === 'jovo' ? '#0f1a33' : era === 'jelen' ? '#f3f1ec' : '#3a2414'} />
        {Array.from({ length: rows }, (_, r) => <rect key={r} x={x} y={y + (r + 1) * rh - 6} width={w} height="6" fill={era === 'jovo' ? '#00e0ff' : era === 'jelen' ? '#d9d4c8' : t.wood} opacity={era === 'jovo' ? 0.6 : 1} />)}
        {items}
      </Hot>
      <Hot k="lexikon" {...h} tag={[x + w / 2, y - 70]}>
        {era === 'okor' && [0, 1, 2].map((i) => <rect key={i} x={x + 30 + i * 44} y={y - 52} width="38" height="40" rx="4" fill="#b98c5a" stroke="#6b4a2b" />)}
        {era === 'okor' && [0, 1, 2].map((i) => [0, 1, 2].map((j) => <path key={`${i}${j}`} d={`M${x + 38 + i * 44} ${y - 42 + j * 10} l6 -3 l2 6 l8 -2`} stroke="#6b4a2b" fill="none" />))}
        {era === 'kozepkor' && <g><rect x={x + 30} y={y - 44} width="130" height="34" rx="4" fill="#6b1f1f" /><rect x={x + 34} y={y - 40} width="122" height="26" fill="none" stroke="#c9a04a" strokeWidth="3" /><circle cx={x + 95} cy={y - 27} r="7" fill="#c9a04a" /></g>}
        {(era === 'ujkor' || era === 'jelen') && [0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={x + 24 + i * 24} y={y - 56} width="22" height="46" fill={era === 'ujkor' ? '#5a2a1a' : ['#2e5c8a', '#8a2e2e', '#2e7a4f', '#5a3a7a', '#a7853a', '#c8553d'][i]} /><rect x={x + 24 + i * 24} y={y - 46} width="22" height="4" fill="#e3b53c" /></g>)}
        {era === 'jovo' && <g className="room-spin-slow" style={{ transformOrigin: `${x + 95}px ${y - 46}px` }}><polygon points={`${x + 95},${y - 74} ${x + 123},${y - 46} ${x + 95},${y - 18} ${x + 67},${y - 46}`} fill="#8a7dff" opacity=".85" stroke="#00e0ff" strokeWidth="2" /></g>}
      </Hot>
    </g>
  );
}

// Ajtó (Toronyostrom)
function Door({ era, x, y, w, hgt }) {
  const t = TH[era];
  if (era === 'jovo') return <g><rect x={x} y={y} width={w} height={hgt} rx="12" fill="#1d2a4d" stroke="#00e0ff" strokeWidth="3" /><line x1={x + w / 2} x2={x + w / 2} y1={y + 6} y2={y + hgt - 6} stroke="#00e0ff" strokeWidth="2" /><rect x={x + 16} y={y + hgt * 0.45} width={w - 32} height="6" rx="3" fill="#ff5fa2" /><text x={x + w / 2} y={y + 60} textAnchor="middle" fontSize="26">🗼</text></g>;
  const arch = era === 'okor' || era === 'kozepkor';
  const d = arch ? `M${x} ${y + hgt} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + hgt} Z` : `M${x} ${y} h${w} v${hgt} h${-w} z`;
  return (
    <g>
      <path d={d} fill={era === 'jelen' ? '#fff' : t.wood} stroke={era === 'jelen' ? '#cfd8df' : '#2b1a0d'} strokeWidth="6" />
      {era === 'kozepkor' && [0.35, 0.72].map((f) => <rect key={f} x={x + 6} y={y + hgt * f} width={w - 12} height="10" fill="#333" />)}
      {era === 'kozepkor' && [0.25, 0.5, 0.75].map((f) => <line key={f} x1={x + w * f} x2={x + w * f} y1={y + 24} y2={y + hgt} stroke="#2b1a0d" strokeOpacity=".5" />)}
      {era === 'okor' && [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={x + w * (0.25 + c * 0.25)} cy={y + hgt * (0.35 + r * 0.16)} r="3" fill="#c9a04a" />))}
      {era === 'ujkor' && <><rect x={x + 14} y={y + 16} width={w - 28} height={hgt * 0.4} fill="none" stroke="#3e2614" strokeWidth="3" /><rect x={x + 14} y={y + hgt * 0.52} width={w - 28} height={hgt * 0.4} fill="none" stroke="#3e2614" strokeWidth="3" /></>}
      {era === 'jelen' && <g><rect x={x + 20} y={y + 30} width={w - 40} height="90" fill="#2e86ab" /><text x={x + w / 2} y={y + 80} textAnchor="middle" fontSize="26">🗼</text><text x={x + w / 2} y={y + 106} textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">TORONYOSTROM</text></g>}
      <circle cx={x + w - 16} cy={y + hgt * 0.58} r="5" fill={era === 'jelen' ? '#9aa' : '#c9a04a'} />
    </g>
  );
}

// Ágy (Hősöm)
function Bed({ era, x, y }) {
  const t = TH[era];
  if (era === 'okor') return ( // kliné (heverő)
    <g>
      <path d={`M${x} ${y + 40} h340 v14 h-340 z`} fill="#8a5a2b" />
      <rect x={x + 10} y={y + 54} width="12" height="60" fill="#8a5a2b" /><rect x={x + 318} y={y + 54} width="12" height="60" fill="#8a5a2b" />
      <path d={`M${x - 10} ${y + 40} q-6 -60 30 -60 v60 z`} fill="#8a5a2b" />
      <rect x={x} y={y + 18} width="340" height="26" rx="10" fill="#c8553d" />
      <ellipse cx={x + 50} cy={y + 12} rx="38" ry="14" fill="#e9c46a" />
      <path d={`M${x + 80} ${y + 30} q120 -20 250 6 v14 h-250 z`} fill="#2a5a8a" opacity=".85" />
    </g>
  );
  if (era === 'kozepkor') return ( // baldachinos ágy
    <g>
      <rect x={x} y={y - 150} width="12" height="260" fill={t.wood} /><rect x={x + 330} y={y - 150} width="12" height="260" fill={t.wood} />
      <rect x={x - 10} y={y - 160} width="362" height="26" fill="#7a1f1f" />
      <path d={`M${x + 12} ${y - 134} q34 70 0 150 z`} fill="#8a1f1f" opacity=".9" />
      <path d={`M${x + 330} ${y - 134} q-34 70 0 150 z`} fill="#8a1f1f" opacity=".9" />
      <rect x={x} y={y + 30} width="342" height="50" fill={t.wood} />
      <rect x={x + 8} y={y + 6} width="326" height="34" rx="6" fill="#d8cdb4" />
      <rect x={x + 120} y={y + 2} width="214" height="40" rx="6" fill="#2f5f3a" />
      <ellipse cx={x + 60} cy={y + 8} rx="40" ry="14" fill="#efe6d2" />
    </g>
  );
  if (era === 'jovo') return ( // lebegő alvókapszula
    <g className="room-hover">
      <ellipse cx={x + 170} cy={y + 120} rx="150" ry="14" fill="#00e0ff" opacity=".25" />
      <path d={`M${x} ${y + 60} q0 -60 70 -60 h200 q70 0 70 60 v10 h-340 z`} fill="#2a3760" stroke="#00e0ff" strokeWidth="2" />
      <path d={`M${x + 20} ${y + 56} q0 -40 56 -40 h188 q56 0 56 40 z`} fill="#8a7dff" opacity=".55" />
      <rect x={x} y={y + 70} width="340" height="18" rx="9" fill="#1d2a4d" />
    </g>
  );
  return ( // újkor: vaságy, jelen: modern ágy plüssmacival
    <g>
      {era === 'ujkor'
        ? <><rect x={x} y={y - 50} width="8" height="150" fill="#3a3a3a" /><path d={`M${x + 4} ${y - 40} h40 M${x + 4} ${y - 20} h40 M${x + 4} ${y} h40`} stroke="#3a3a3a" strokeWidth="4" fill="none" /><rect x={x + 334} y={y} width="8" height="100" fill="#3a3a3a" /></>
        : <rect x={x - 6} y={y - 60} width="20" height="140" rx="6" fill="#e0d6c8" />}
      <rect x={x} y={y + 40} width="342" height="40" rx={era === 'jelen' ? 8 : 0} fill={era === 'jelen' ? '#e0d6c8' : '#4a4a4a'} />
      <rect x={x + 6} y={y + 14} width="330" height="32" rx="8" fill="#fbfaf6" />
      <rect x={x + 110} y={y + 6} width="226" height="44" rx="10" fill={era === 'jelen' ? '#7fb7d9' : '#b5553c'} />
      {era === 'jelen' && [0, 1, 2, 3].map((i) => <circle key={i} cx={x + 140 + i * 50} cy={y + 26} r="7" fill="#fff" opacity=".6" />)}
      {era === 'ujkor' && <path d={`M${x + 110} ${y + 20} h226`} stroke="#fff" strokeOpacity=".5" strokeDasharray="8 6" />}
      <ellipse cx={x + 55} cy={y + 14} rx="40" ry="14" fill="#fff" stroke="#ddd" />
      {era === 'jelen' && <g><circle cx={x + 240} cy={y - 4} r="14" fill="#c79a5e" /><circle cx={x + 230} cy={y - 16} r="6" fill="#c79a5e" /><circle cx={x + 250} cy={y - 16} r="6" fill="#c79a5e" /><circle cx={x + 236} cy={y - 6} r="1.6" fill="#333" /><circle cx={x + 244} cy={y - 6} r="1.6" fill="#333" /></g>}
    </g>
  );
}

// Földgömb / armilláris gömb / hologram (Időutazó földgömb)
function Globe({ era, x, y, r = 56 }) {
  if (era === 'okor' || era === 'kozepkor') return (
    <g>
      <path d={`M${x - 26} ${y + r + 40} h52 l-10 -16 h-32 z`} fill="#6b4a2b" />
      <line x1={x} y1={y + r + 24} x2={x} y2={y + r} stroke="#8a6a2b" strokeWidth="6" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#c9a04a" strokeWidth="5" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.3} fill="none" stroke="#c9a04a" strokeWidth="4" />
      <ellipse cx={x} cy={y} rx={r * 0.3} ry={r} fill="none" stroke="#c9a04a" strokeWidth="4" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.3} fill="none" stroke="#b07a2a" strokeWidth="3" transform={`rotate(-23 ${x} ${y})`} />
      <circle cx={x} cy={y} r={r * 0.22} fill="#4f9fd8" />
    </g>
  );
  if (era === 'jovo') return (
    <g>
      <ellipse cx={x} cy={y + r + 30} rx={r * 0.8} ry="12" fill="#1d2a4d" stroke="#00e0ff" strokeWidth="2" />
      <path d={`M${x - r * 0.7} ${y + r + 28} L${x - r} ${y} M${x + r * 0.7} ${y + r + 28} L${x + r} ${y}`} stroke="#00e0ff" strokeOpacity=".3" strokeWidth="8" />
      <g className="room-spin-slow" style={{ transformOrigin: `${x}px ${y}px` }}><circle cx={x} cy={y} r={r} fill="#00e0ff" opacity=".18" stroke="#00e0ff" strokeWidth="2" />
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.35} fill="none" stroke="#00e0ff" opacity=".7" />
        <ellipse cx={x} cy={y} rx={r * 0.35} ry={r} fill="none" stroke="#00e0ff" opacity=".7" />
        <path d={`M${x - r * 0.5} ${y - r * 0.2} q${r * 0.3} -${r * 0.3} ${r * 0.6} 0 q-${r * 0.1} ${r * 0.4} -${r * 0.4} ${r * 0.3} z`} fill="#5bffb0" opacity=".7" /></g>
    </g>
  );
  return (
    <g>
      <defs><radialGradient id={`gl-${era}-${x}`} cx=".35" cy=".35" r=".8"><stop offset="0" stopColor="#7cc0ef" /><stop offset="1" stopColor="#1f5f99" /></radialGradient></defs>
      <path d={`M${x - 36} ${y + r + 40} h72 l-10 -14 h-52 z`} fill={era === 'jelen' ? '#555' : '#5a381d'} />
      <line x1={x} y1={y + r + 26} x2={x} y2={y + r + 4} stroke="#8a6a2b" strokeWidth="6" />
      <circle cx={x} cy={y} r={r + 8} fill="none" stroke="#c9a04a" strokeWidth="5" />
      <circle cx={x} cy={y} r={r} fill={`url(#gl-${era}-${x})`} />
      <path d={`M${x - r * 0.6} ${y - r * 0.5} q${r * 0.3} -${r * 0.3} ${r * 0.6} -${r * 0.05} q${r * 0.25} ${r * 0.25} ${r * 0.05} ${r * 0.5} q-${r * 0.3} ${r * 0.15} -${r * 0.5} 0 q-${r * 0.3} -${r * 0.1} -${r * 0.15} -${r * 0.45} z M${x + r * 0.15} ${y + r * 0.1} q${r * 0.35} -${r * 0.15} ${r * 0.55} ${r * 0.1} q${r * 0.1} ${r * 0.35} -${r * 0.2} ${r * 0.45} q-${r * 0.35} ${r * 0.05} -${r * 0.35} -${r * 0.55} z`} fill="#7fbf6a" />
    </g>
  );
}

// Lámpa (Mentor): mécses, gyertya, banklámpa, asztali lámpa, robotbagoly
function Lamp({ era, x, y, s = 1 }) {
  const g = (children) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
  if (era === 'okor') return g(<>
    <ellipse cx="0" cy="0" rx="34" ry="9" fill="#8a4a2b" />
    <path d="M-34 0 q0 -22 34 -22 q34 0 40 10 l14 -2 q-4 10 -18 12 z" fill="#b5633a" />
    <circle cx="0" cy="-16" r="5" fill="#5a2a1a" />
    <path d="M50 -14 q-6 -16 2 -28 q8 12 2 28 z" fill="#ffb33a" className="room-flame" />
    <circle cx="52" cy="-30" r="30" fill="#ffd36e" opacity=".14" />
  </>);
  if (era === 'kozepkor') return g(<>
    <ellipse cx="0" cy="0" rx="30" ry="8" fill="#8a6a2b" />
    <rect x="-12" y="-70" width="24" height="70" rx="3" fill="#f4ecd6" />
    <path d="M-12 -40 q6 10 0 20" stroke="#e8dcc0" strokeWidth="4" fill="none" />
    <line x1="0" y1="-70" x2="0" y2="-78" stroke="#333" strokeWidth="2" />
    <path d="M0 -76 q-9 -14 0 -32 q9 18 0 32 z" fill="#ffb33a" className="room-flame" />
    <circle cx="0" cy="-90" r="40" fill="#ffd36e" opacity=".14" />
  </>);
  if (era === 'ujkor') return g(<>
    <rect x="-34" y="-8" width="68" height="10" rx="3" fill="#c9a04a" />
    <rect x="-4" y="-60" width="8" height="54" fill="#c9a04a" />
    <path d="M-48 -56 q48 -36 96 0 z" fill="#1f7a4a" />
    <path d="M-48 -56 h96" stroke="#c9a04a" strokeWidth="3" />
    <ellipse cx="0" cy="-50" rx="40" ry="6" fill="#fff3c4" opacity=".7" />
  </>);
  if (era === 'jovo') return g(<g className="room-hover">
    <ellipse cx="0" cy="-8" rx="30" ry="32" fill="#2a3760" stroke="#00e0ff" strokeWidth="2" />
    <circle cx="-11" cy="-14" r="9" fill="#0f172e" /><circle cx="11" cy="-14" r="9" fill="#0f172e" />
    <circle cx="-11" cy="-14" r="4" fill="#00e0ff" /><circle cx="11" cy="-14" r="4" fill="#00e0ff" />
    <path d="M-4 -2 l4 6 l4 -6 z" fill="#ffb33a" />
    <path d="M-28 -32 l-6 -14 l14 8 z M28 -32 l6 -14 l-14 8 z" fill="#2a3760" stroke="#00e0ff" />
    <ellipse cx="0" cy="40" rx="20" ry="4" fill="#00e0ff" opacity=".3" />
  </g>);
  return g(<>
    <ellipse cx="0" cy="0" rx="46" ry="11" fill="#2e5c4a" />
    <line x1="0" y1="-4" x2="-44" y2="-118" stroke="#2e5c4a" strokeWidth="9" strokeLinecap="round" />
    <line x1="-44" y1="-118" x2="-92" y2="-160" stroke="#2e5c4a" strokeWidth="8" strokeLinecap="round" />
    <path d="M-126 -174 l58 -10 l20 32 l-66 18 z" fill="#3d7a62" />
    <circle cx="-72" cy="-146" r="8" fill="#fff3c4" />
    <text x="-24" y="-22" fontSize="26">🦉</text>
  </>);
}

// ---------- a szoba egészben ----------
function RoomView({ era, isTeacher, ...h }) {
  const t = TH[era];
  const HZ = 520;
  return (
    <svg className="room-svg" viewBox="0 0 1333 768" role="img" aria-label="A szoba: ablak, térkép, könyvespolc, ajtó, ágy, íróasztal">
      <Background era={era} horizon={HZ} />
      <Floor era={era} y={HZ} />
      <Hot k="birodalom" {...h} tag={[190, 340]}><WindowView era={era} x={70} y={70} w={240} hgt={300} /></Hot>
      <Hot k="arena" {...h} tag={[470, 250]}><WallMap era={era} x={370} y={90} w={200} hgt={150} /></Hot>
      <Hot k="feladat" {...h} tag={[690, 180]}><Timer era={era} x={690} y={110} /></Hot>
      <Hot k="forras" {...h} tag={[650, 335]}><SourceFrame era={era} x={635} y={230} /></Hot>
      <Shelf era={era} x={870} y={150} w={200} hgt={250} h={h} />
      <Hot k="torony" {...h} tag={[1190, 470]}><Door era={era} x={1110} y={150} w={160} hgt={HZ - 150} /></Hot>
      {/* szőnyeg és a pörgető játék a szőnyegen */}
      {era !== 'okor' && <ellipse cx="690" cy="680" rx="260" ry="52" fill={era === 'jovo' ? '#8a7dff' : t.accent} opacity={era === 'jovo' ? 0.3 : 0.5} />}
      <Hot k="porgeto" {...h} tag={[850, 650]}>
        <rect x="790" y="650" width="120" height="70" fill="transparent" />
        {era === 'okor' && [0, 1, 2, 3].map((i) => <path key={i} d={`M${810 + i * 24} ${690 - (i % 2) * 8} q9 -12 18 0 q-9 12 -18 0`} fill="#efe6d2" stroke="#8a7a5a" strokeWidth="2" />)}
        {era === 'kozepkor' && <g><rect x="806" y="664" width="80" height="44" fill="#5a3a22" /><rect x="810" y="668" width="72" height="36" fill="#efe6d2" />{[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => ((i + j) % 2 ? null : <rect key={`${i}${j}`} x={810 + i * 18} y={668 + j * 9} width="18" height="9" fill="#3a2414" />)))}</g>}
        {(era === 'ujkor' || era === 'jelen') && <g><rect x="806" y="666" width="38" height="38" rx="5" fill="#fff" stroke="#c8202b" strokeWidth="3" transform="rotate(-12 825 685)" /><circle cx="818" cy="680" r="3.5" fill="#c8202b" /><circle cx="832" cy="690" r="3.5" fill="#c8202b" /><rect x="852" y="672" width="34" height="34" rx="5" fill="#fff" stroke="#1b6fb3" strokeWidth="3" transform="rotate(14 869 689)" /><circle cx="869" cy="689" r="3.5" fill="#1b6fb3" /></g>}
        {era === 'jovo' && <g className="room-spin-slow" style={{ transformOrigin: '850px 680px' }}><rect x="830" y="660" width="40" height="40" rx="6" fill="#ff5fa2" opacity=".85" transform="rotate(45 850 680)" /></g>}
      </Hot>
      <Hot k="hos" {...h} tag={[210, 620]}><Bed era={era} x={40} y={540} /></Hot>
      <Hot k="ul" {...h} tag={[630, 560]}><DeskFurniture era={era} /></Hot>
      <Hot k="mentor" {...h} tag={[800, 395]}><Lamp era={era} x={era === 'jelen' ? 790 : 750} y={era === 'jovo' ? 380 : 420} s={era === 'jelen' ? 0.55 : 0.8} /></Hot>
      <Hot k="foldgomb" {...h} tag={[985, 520]}><Globe era={era} x={985} y={470} r={44} /></Hot>
      {isTeacher && (
        <Hot k="tanar" {...h} tag={[545, 380]}>
          <rect x="500" y="404" width="80" height="14" rx="2" fill="#1f3a5f" transform="rotate(-4 540 411)" />
        </Hot>
      )}
    </svg>
  );
}

// Íróasztal és szék a szobanézetben
function DeskFurniture({ era }) {
  const t = TH[era];
  if (era === 'okor') return (
    <g>
      <rect x="470" y="420" width="300" height="16" rx="4" fill={t.desk} />
      <path d="M490 436 q-12 46 6 84 M750 436 q12 46 -6 84" stroke={t.wood} strokeWidth="10" fill="none" />
      <path d="M596 470 l20 50 M676 470 l-20 50 M596 520 l80 -50 M676 520 l-80 -50" stroke={t.wood} strokeWidth="6" />
      <rect x="590" y="462" width="92" height="10" rx="4" fill="#c8553d" />
      <rect x="500" y="404" width="90" height="18" rx="9" fill="#e8d3a0" stroke="#8a6a3a" strokeWidth="2" />
      <rect x="610" y="406" width="60" height="16" fill="#c9a57a" stroke="#6b4a2b" strokeWidth="2" />
    </g>
  );
  if (era === 'jovo') return (
    <g className="room-hover">
      <path d="M470 430 h320 l-20 22 h-280 z" fill="#2a3760" stroke="#00e0ff" strokeWidth="2" />
      <ellipse cx="630" cy="530" rx="140" ry="10" fill="#00e0ff" opacity=".2" />
      <path d="M540 300 h180 l20 120 h-220 z" fill="#00e0ff" opacity=".14" stroke="#00e0ff" />
      {[0, 1, 2].map((i) => <rect key={i} x={560} y={320 + i * 26} width={120 - i * 20} height="10" rx="5" fill="#00e0ff" opacity=".6" />)}
      <path d="M600 476 q30 -24 60 0 v40 h-60 z" fill="#8a7dff" opacity=".7" />
    </g>
  );
  return (
    <g>
      <rect x="470" y="420" width="320" height="22" fill={t.desk} stroke={era === 'jelen' ? '#d9d4c8' : 'none'} />
      <rect x="480" y="442" width="16" height="96" fill={era === 'jelen' ? '#d9d4c8' : t.wood} />
      <rect x="764" y="442" width="16" height="96" fill={era === 'jelen' ? '#d9d4c8' : t.wood} />
      {(era === 'ujkor' || era === 'kozepkor') && <rect x="496" y="442" width="268" height="34" fill={t.wood} />}
      {era === 'ujkor' && [0, 1].map((i) => <circle key={i} cx={570 + i * 120} cy="459" r="4" fill="#c9a04a" />)}
      {era === 'kozepkor' ? <rect x="570" y="490" width="130" height="18" fill={t.wood} /> : era === 'ujkor'
        ? <g><path d="M600 476 q-8 -60 36 -60 q44 0 36 60" stroke="#3a2414" strokeWidth="6" fill="none" /><ellipse cx="636" cy="486" rx="44" ry="10" fill="#7a4a28" /><path d="M600 490 l-8 50 M672 490 l8 50" stroke="#3a2414" strokeWidth="5" /></g>
        : <g><rect x="598" y="404" width="76" height="80" rx="12" fill="#2e86ab" /><rect x="594" y="480" width="84" height="16" rx="6" fill="#246b8a" /><line x1="636" y1="496" x2="636" y2="528" stroke="#555" strokeWidth="6" /><path d="M604 534 h64" stroke="#555" strokeWidth="5" strokeLinecap="round" /></g>}
      {era === 'jelen' && <g><rect x="510" y="362" width="96" height="58" rx="4" fill="#2b2f36" /><rect x="516" y="368" width="84" height="44" fill="#cfe3f2" /><path d="M500 420 h116 l-8 6 h-100 z" fill="#9aa0a8" /></g>}
      {era === 'ujkor' && <g><path d="M510 418 l40 -12 l40 12 l-40 6 z" fill="#f5efe0" stroke="#8a7a52" /><path d="M550 406 v18" stroke="#8a7a52" /></g>}
      {era === 'kozepkor' && <g><path d="M520 418 l30 -30 l30 30 z" fill="#5a3a22" /><path d="M524 388 l26 -12 l26 12 l-26 8 z" fill="#efe6d2" stroke="#6b1f1f" strokeWidth="2" /></g>}
    </g>
  );
}

// ---------- leülve az asztalhoz ----------
function DeskView({ era, isTeacher, ...h }) {
  const t = TH[era];
  const top = era === 'jovo' ? '#2a3760' : t.desk;
  return (
    <svg className="room-svg" viewBox="0 0 1333 768" role="img" aria-label="Az íróasztal közelről">
      <Background era={era} horizon={768} />
      <Hot k="birodalom" {...h} tag={[220, 100]}><WindowView era={era} x={80} y={60} w={280} hgt={330} /></Hot>
      <Hot k="arena" {...h} tag={[560, 250]}><WallMap era={era} x={440} y={80} w={240} hgt={170} /></Hot>
      <Hot k="feladat" {...h} tag={[870, 190]}><Timer era={era} x={870} y={120} /></Hot>
      <Hot k="porgeto" {...h} tag={[755, 232]}>
        {era === 'jovo'
          ? <g className="room-spin-slow" style={{ transformOrigin: '752px 272px' }}><rect x="730" y="250" width="44" height="44" rx="8" fill="#ff5fa2" opacity=".85" transform="rotate(45 752 272)" /></g>
          : era === 'okor' ? [0, 1, 2].map((i) => <path key={i} d={`M${720 + i * 26} 280 q9 -12 18 0 q-9 12 -18 0`} fill="#efe6d2" stroke="#8a7a5a" strokeWidth="2" />)
            : <g><rect x="718" y="244" width="60" height="56" fill={era === 'kozepkor' ? '#efe0b9' : '#ffe66d'} transform="rotate(4 748 272)" /><text x="728" y="276" fontSize="14" fontFamily="cursive" fill="#5a4a00" transform="rotate(4 748 272)">{era === 'kozepkor' ? '1222?' : '1848?'}</text></g>}
      </Hot>
      <rect x="960" y="250" width="340" height="14" fill={era === 'jovo' ? '#00e0ff' : t.wood} opacity={era === 'jovo' ? 0.6 : 1} />
      <Hot k="torony" {...h} tag={[1110, 284]}>
        <path d="M1090 250 h40 v-8 h-8 v-20 h-24 v20 h-8 z" fill="#8a6a2b" />
        <path d="M1098 222 q-26 -6 -26 -36 h68 q0 30 -26 36 z" fill={era === 'jovo' ? '#00e0ff' : '#e3b53c'} />
        <path d="M1072 190 q-14 0 -14 14 q0 10 14 10 M1140 190 q14 0 14 14 q0 10 -14 10" stroke={era === 'jovo' ? '#00e0ff' : '#e3b53c'} strokeWidth="5" fill="none" />
        <text x="1095" y="208" fontSize="16">🗼</text>
      </Hot>
      <Hot k="lexikon" {...h} tag={[1230, 150]}>
        {era === 'okor' ? [0, 1, 2].map((i) => <rect key={i} x={1180 + i * 34} y="206" width="30" height="44" rx="4" fill="#b98c5a" stroke="#6b4a2b" />)
          : era === 'jovo' ? <g className="room-spin-slow" style={{ transformOrigin: '1230px 205px' }}><polygon points="1230,170 1260,205 1230,240 1200,205" fill="#8a7dff" opacity=".85" stroke="#00e0ff" strokeWidth="2" /></g>
            : [['#2e5c8a', 26, 78], ['#8a2e2e', 22, 70], ['#2e7a4f', 30, 82], ['#5a3a7a', 20, 66]].map(([c, w, hh], i) => <g key={i}><rect x={1180 + i * 28} y={250 - hh} width={w} height={hh} fill={era === 'kozepkor' ? '#6b1f1f' : era === 'ujkor' ? '#5a2a1a' : c} /><rect x={1180 + i * 28} y={250 - hh + 10} width={w} height="5" fill="#e3b53c" /></g>)}
      </Hot>
      <Hot k="forras" {...h} tag={[1010, 122]}><g transform="translate(965 140) scale(.8)"><SourceFrame era={era} x={0} y={0} /></g></Hot>
      <path d="M30 470 L1303 470 L1333 560 L0 560 Z" fill={top} stroke={era === 'jovo' ? '#00e0ff' : 'none'} strokeWidth="2" />
      <rect x="0" y="560" width="1333" height="30" fill={era === 'jovo' ? '#1d2a4d' : t.wood} />
      <rect x="0" y="590" width="1333" height="178" fill={era === 'jovo' ? '#0f172e' : t.floor} />
      {era !== 'jovo' && <><rect x="40" y="590" width="40" height="178" fill={t.wood} /><rect x="1253" y="590" width="40" height="178" fill={t.wood} /></>}
      {era === 'jovo' && <ellipse cx="666" cy="700" rx="500" ry="30" fill="#00e0ff" opacity=".12" />}
      <Hot k="foldgomb" {...h} tag={[190, 525]}><Globe era={era} x={190} y={400} r={62} /></Hot>
      <Hot k="tananyag" {...h} tag={[370, 380]}>
        {era === 'okor' ? [0, 1, 2, 3].map((i) => <rect key={i} x={300 + (i % 2) * 20} y={480 - (i + 1) * 20} width="130" height="18" rx="9" fill="#e8d3a0" stroke="#8a6a3a" strokeWidth="2" />)
          : era === 'jovo' ? [0, 1, 2].map((i) => <rect key={i} x={300 + i * 4} y={470 - (i + 1) * 14} width="130" height="10" rx="5" fill={['#00e0ff', '#ff5fa2', '#8a7dff'][i]} opacity=".8" />)
            : [['#c8553d', 0, 150], ['#2a9d8f', 6, 140], ['#e9c46a', -4, 156], ['#264653', 4, 146]].map(([c, dx, w], i) => <g key={i}><rect x={290 + dx} y={490 - (i + 1) * 22} width={w} height="20" rx="3" fill={era === 'kozepkor' ? ['#6b1f1f', '#3a2414', '#5a3a22', '#2f3e2c'][i] : c} /><rect x={290 + dx + w - 12} y={490 - (i + 1) * 22 + 3} width="8" height="14" fill="#f5efe0" />{era === 'kozepkor' && <rect x={290 + dx + 10} y={490 - (i + 1) * 22 + 4} width="10" height="12" fill="#c9a04a" />}</g>)}
      </Hot>
      <Hot k="tanulas" {...h} tag={[675, 530]}><StudyTool era={era} /></Hot>
      <Hot k="essze" {...h} tag={[960, 470]}><WritingSet era={era} /></Hot>
      <Hot k="mentor" {...h} tag={[1180, 330]}><Lamp era={era} x={era === 'jelen' ? 1230 : 1200} y={era === 'jovo' ? 420 : 505} s={era === 'jelen' ? 1 : 1.2} /></Hot>
      <Hot k="hos" {...h} tag={[185, 720]}><Bag era={era} /></Hot>
      {isTeacher && (
        <Hot k="tanar" {...h} tag={[790, 600]}>
          <rect x="720" y="520" width="130" height="30" rx="4" fill="#1f3a5f" transform="rotate(-3 785 537)" />
          <text x="740" y="541" fontSize="13" fill="#e3b53c" fontWeight="700" transform="rotate(-3 785 537)">NAPLÓ</text>
        </Hot>
      )}
    </svg>
  );
}

// Fő tanulóeszköz: viasztábla, kódex, nyitott könyv, laptop, hologram
function StudyTool({ era }) {
  if (era === 'okor') return (
    <g>
      <rect x="520" y="400" width="140" height="96" rx="6" fill="#8a5a2b" /><rect x="530" y="410" width="120" height="76" fill="#3a2a1a" />
      <rect x="670" y="400" width="140" height="96" rx="6" fill="#8a5a2b" /><rect x="680" y="410" width="120" height="76" fill="#3a2a1a" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M540 ${426 + i * 16} h90 M690 ${426 + i * 16} h${90 - i * 14}`} stroke="#d8c08a" strokeWidth="2" strokeDasharray="10 4" />)}
      <line x1="800" y1="500" x2="860" y2="440" stroke="#c9a04a" strokeWidth="4" />
    </g>
  );
  if (era === 'kozepkor') return (
    <g>
      <path d="M560 470 l110 -150 l110 150 z" fill="#5a3a22" />
      <path d="M540 360 q65 -20 130 0 q65 -20 130 0 v110 q-65 -20 -130 0 q-65 -20 -130 0 z" fill="#efe6d2" stroke="#6b1f1f" strokeWidth="5" />
      <line x1="670" y1="360" x2="670" y2="470" stroke="#b9a77a" strokeWidth="2" />
      <rect x="556" y="372" width="30" height="30" fill="#8a1f1f" /><text x="571" y="395" textAnchor="middle" fontSize="22" fill="#e3b53c" fontFamily="serif">H</text>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${596} ${384 + i * 14} h60 M686 ${384 + i * 14} h96`} stroke="#4a3a2a" strokeWidth="2" />)}
    </g>
  );
  if (era === 'ujkor') return (
    <g>
      <path d="M520 470 q75 -30 150 -6 q75 -24 150 6 l-10 -110 q-70 -20 -140 4 q-70 -24 -140 -4 z" fill="#f5efe0" stroke="#8a7a52" strokeWidth="2" />
      <line x1="670" y1="364" x2="670" y2="464" stroke="#b9a77a" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M548 ${388 + i * 14} h100 M692 ${388 + i * 14} h100`} stroke="#6a5a3a" strokeWidth="1.5" />)}
      <rect x="560" y="440" width="60" height="16" fill="#c9a04a" opacity=".5" />
    </g>
  );
  if (era === 'jovo') return (
    <g>
      <ellipse cx="670" cy="470" rx="160" ry="16" fill="#1d2a4d" stroke="#00e0ff" strokeWidth="2" />
      <path d="M530 460 L560 280 H780 L810 460 Z" fill="#00e0ff" opacity=".14" />
      <rect x="560" y="280" width="220" height="150" rx="8" fill="#00e0ff" opacity=".2" stroke="#00e0ff" strokeWidth="2" />
      {[[575, 300, 80, '#ffb36e'], [665, 300, 100, '#5bffb0'], [600, 340, 90, '#ff5fa2'], [700, 340, 70, '#8a7dff']].map(([x, y, w, c]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height="14" rx="7" fill={c} opacity=".85" />)}
      <line x1="570" y1="390" x2="770" y2="390" stroke="#00e0ff" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={590 + i * 45} cy="390" r="5" fill="#00e0ff" />)}
      <text x="670" y="418" textAnchor="middle" fontSize="12" fill="#00e0ff" fontFamily="monospace">IDŐVONAL</text>
    </g>
  );
  return (
    <g>
      <path d="M520 300 h300 a10 10 0 0 1 10 10 v170 h-320 v-170 a10 10 0 0 1 10 -10 z" fill="#2b2f36" />
      <rect x="528" y="310" width="294" height="160" fill="#f6efe2" />
      <rect x="528" y="310" width="294" height="22" fill="#1f3a5f" />
      <text x="540" y="326" fontSize="12" fill="#fff" fontWeight="700">KorTér · Tanulás</text>
      <rect x="540" y="350" width="270" height="34" rx="4" fill="#e8c9a0" opacity=".7" />
      <rect x="540" y="392" width="270" height="34" rx="4" fill="#cfd8b8" opacity=".9" />
      {[[548, 360, 80, '#b5651d'], [640, 360, 110, '#2e86ab'], [600, 402, 90, '#7b4b94'], [700, 402, 70, '#c8553d']].map(([x, y, w, c]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height="14" rx="4" fill={c} />)}
      <path d="M490 480 h370 l-24 22 h-322 z" fill="#9aa0a8" />
    </g>
  );
}

// Írószer (Esszéműhely): nádtoll, lúdtoll, töltőtoll, golyóstoll, érintőtoll
function WritingSet({ era }) {
  const paper = era === 'okor' ? '#e8d3a0' : era === 'kozepkor' ? '#efe0b9' : era === 'jovo' ? '#0c3550' : '#fbfaf6';
  return (
    <g>
      <path d="M880 500 l150 -10 l20 50 l-160 14 z" fill={paper} stroke={era === 'jovo' ? '#00e0ff' : '#cfc6b3'} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${892 + i * 2} ${512 + i * 9} l120 -8`} stroke={era === 'jovo' ? '#00e0ff' : era === 'jelen' ? '#9cb6d6' : '#6a5a3a'} strokeOpacity=".7" />)}
      {era === 'okor' && <line x1="900" y1="560" x2="1020" y2="500" stroke="#b5963a" strokeWidth="4" />}
      {era === 'kozepkor' && <g><path d="M1040 470 q-50 30 -110 90 q60 -40 120 -82 z" fill="#f5f1e8" stroke="#bbb" /><rect x="1050" y="470" width="24" height="26" rx="4" fill="#222" /></g>}
      {era === 'ujkor' && <g><line x1="910" y1="556" x2="1010" y2="520" stroke="#1a1a1a" strokeWidth="6" strokeLinecap="round" /><rect x="1046" y="476" width="22" height="22" rx="3" fill="#2b3a6b" /></g>}
      {era === 'jelen' && <g><line x1="900" y1="560" x2="1010" y2="520" stroke="#1f3a5f" strokeWidth="6" strokeLinecap="round" /><path d="M1010 520 l12 -5 l-6 9 z" fill="#333" /></g>}
      {era === 'jovo' && <line x1="900" y1="560" x2="1010" y2="520" stroke="#ff5fa2" strokeWidth="4" strokeLinecap="round" />}
    </g>
  );
}

// Táska (Hősöm)
function Bag({ era }) {
  if (era === 'okor') return <g><path d="M120 700 q-20 -90 40 -100 h40 q60 10 40 100 z" fill="#a0784a" /><path d="M150 600 q30 -60 60 0" stroke="#6b4a2b" strokeWidth="6" fill="none" /><circle cx="180" cy="650" r="10" fill="#c9a04a" /></g>;
  if (era === 'kozepkor') return <g><rect x="100" y="610" width="170" height="90" fill="#5a3a22" /><path d="M100 610 q85 -40 170 0" fill="#6b4426" /><rect x="100" y="640" width="170" height="8" fill="#333" /><circle cx="185" cy="660" r="9" fill="#c9a04a" /></g>;
  if (era === 'ujkor') return <g><rect x="110" y="610" width="150" height="90" rx="10" fill="#7a3a1f" /><rect x="170" y="600" width="30" height="14" rx="4" fill="#3a2414" /><rect x="130" y="640" width="110" height="6" fill="#c9a04a" /></g>;
  if (era === 'jovo') return <g className="room-hover"><rect x="110" y="600" width="140" height="96" rx="30" fill="#2a3760" stroke="#00e0ff" strokeWidth="2" /><circle cx="180" cy="648" r="14" fill="#00e0ff" opacity=".7" /></g>;
  return <g><path d="M110 700 q-10 -110 40 -120 h70 q50 10 40 120 z" fill="#c8553d" /><path d="M130 640 h100 v40 h-100 z" fill="#a8432e" /><path d="M150 580 q30 -40 60 0" stroke="#5a2a1d" strokeWidth="8" fill="none" /><circle cx="160" cy="620" r="9" fill="#e3b53c" /><circle cx="196" cy="614" r="8" fill="#1b6fb3" /></g>;
}
