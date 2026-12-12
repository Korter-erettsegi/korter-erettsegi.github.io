// Kattintható szoba: a funkciók a szoba tárgyai mögött vannak.
// Két jelenet: „Dolgozószoba, 1896” (festett kép) és „Diákasztal” (rajzolt jelenet). A választás megmarad a böngészőben.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './App.jsx';

// Közös célpontok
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
};

// A festett dolgozószoba tárgyai (százalékban: x, y, szélesség, magasság)
const STUDY = [
  ['birodalom', 3, 8, 21, 57, 'Az ablakon túl a város – a birodalmad'],
  ['arena', 26, 14, 16.2, 24.5, 'Budapest térképe, 1896'],
  ['forras', 45.8, 15.2, 12.4, 24.8, 'Régi fénykép – forrás'],
  ['tananyag', 66, 11, 13, 54, 'Könyvespolc'],
  ['lexikon', 67, 66, 10.5, 11, 'Corpus Juris – a szabályok ládája'],
  ['feladat', 80.6, 13.5, 5.6, 16.5, 'Falióra – határidők'],
  ['torony', 88.4, 11, 10.8, 69, 'Az ajtó a toronyba vezet'],
  ['foldgomb', 25, 69, 13.5, 16.5, 'Bőrönd: Bremen – New York – időutazás'],
  ['tanulas', 41.2, 49.5, 9.5, 8, 'Nyitott könyv az asztalon'],
  ['hos', 50.8, 49, 5, 6.5, 'Kis láda – a hősöd holmija'],
  ['essze', 52.5, 50, 6.8, 8, 'Lúdtoll és levelek'],
  ['mentor', 59.4, 49.5, 4.8, 8.6, 'Zöld lámpa – a Mentor'],
  ['porgeto', 68.5, 80, 13.5, 11, 'Kisasztal könyvvel és szemüveggel'],
  ['tanar', 40, 58, 24.5, 9, 'Íróasztal fiókjai – tanári felület', 'teacher'],
];

export default function Room() {
  const nav = useNavigate();
  const { isTeacher } = useAuth();
  const [scene, setScene] = useState(() => { try { return localStorage.getItem('kortar-room') || 'asztal'; } catch { return 'asztal'; } });
  const [hover, setHover] = useState(null);
  const [labels, setLabels] = useState(false);
  const pick = (s) => { setScene(s); try { localStorage.setItem('kortar-room', s); } catch { /* nincs tárhely */ } };
  const go = (key) => {
    const t = T[key];
    if (t[3] === 'mentor') window.dispatchEvent(new Event('kortar-open-mentor'));
    else nav(t[3]);
  };

  return (
    <section className="room">
      <div className="room-bar">
        <div className="seg">
          <button className={scene === 'asztal' ? 'on' : ''} onClick={() => pick('asztal')}>🎒 Diákasztal</button>
          <button className={scene === 'szoba' ? 'on' : ''} onClick={() => pick('szoba')}>🕰️ Dolgozószoba, 1896</button>
        </div>
        <label className="small room-lbl"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Feliratok mutatása</label>
      </div>
      <div className={`room-stage${labels ? ' show' : ''}`}>
        {scene === 'szoba' ? (
          <>
            <img src="./szoba.jpg" srcSet="./szoba-kicsi.jpg 667w, ./szoba.jpg 1333w" sizes="(max-width: 700px) 100vw, 1120px" alt="Dolgozószoba 1896-ban: ablak, térkép, könyvespolc, íróasztal" className="room-img" />
            {STUDY.filter((h) => h[6] !== 'teacher' || isTeacher).map(([key, x, y, w, h, hint]) => (
              <button key={key} className={`room-hot${hover === key ? ' on' : ''}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(key)} onBlur={() => setHover(null)}
                onClick={() => go(key)} aria-label={`${T[key][1]} – ${hint}`}>
                <span className="room-tag">{T[key][0]} {T[key][1]}</span>
              </button>
            ))}
          </>
        ) : <Desk hover={hover} setHover={setHover} go={go} isTeacher={isTeacher} />}
        {hover && (
          <div className="room-info">
            <b>{T[hover][0]} {T[hover][1]}</b>
            <span>{T[hover][2]}</span>
          </div>
        )}
      </div>
      <p className="small muted room-help">Kattints a szoba tárgyaira! {scene === 'szoba' ? 'Az ablak a Birodalom, a térkép az Aréna, a könyvespolc a tananyag, a nyitott könyv a Tanulás, a zöld lámpa a Mentor, az ajtó a Toronyostrom.' : 'A laptop a Tanulás, a könyvkupac a tananyag, a parafatábla térképe az Aréna, a vármodell a Birodalom, a lámpa a Mentor.'}</p>
    </section>
  );
}

// ---------- Rajzolt diákasztal ----------
function Hot({ k, hover, setHover, go, children, label }) {
  return (
    <g className={`desk-hot${hover === k ? ' on' : ''}`} role="button" tabIndex={0} aria-label={`${T[k][1]} – ${label}`}
      onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)}
      onClick={() => go(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k); } }}>
      <title>{T[k][1]}</title>
      {children}
    </g>
  );
}

function Desk({ hover, setHover, go, isTeacher }) {
  const h = { hover, setHover, go };
  const night = (() => { const x = new Date().getHours(); return x < 7 || x >= 17; })();
  return (
    <svg className="room-svg" viewBox="0 0 1333 768" role="img" aria-label="Diákasztal: laptop, könyvek, földgömb, parafatábla, lámpa">
      <defs>
        <linearGradient id="d-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9dcc3" /><stop offset="1" stopColor="#d8c6a4" /></linearGradient>
        <linearGradient id="d-sky" x1="0" y1="0" x2="0" y2="1">{night ? <><stop offset="0" stopColor="#1d2b4f" /><stop offset="1" stopColor="#c97a5a" /></> : <><stop offset="0" stopColor="#8fc3ea" /><stop offset="1" stopColor="#dff0fb" /></>}</linearGradient>
        <linearGradient id="d-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9814c" /><stop offset="1" stopColor="#8a5a31" /></linearGradient>
        <linearGradient id="d-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4d29" /><stop offset="1" stopColor="#5a381d" /></linearGradient>
        <radialGradient id="d-lamp" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#fff3c4" stopOpacity=".85" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></radialGradient>
        <radialGradient id="d-globe" cx=".35" cy=".35" r=".8"><stop offset="0" stopColor="#7cc0ef" /><stop offset="1" stopColor="#1f5f99" /></radialGradient>
        <pattern id="d-cork" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#c79a5e" /><circle cx="2" cy="3" r="1" fill="#b4874d" /><circle cx="6" cy="6" r=".8" fill="#d9ad72" /></pattern>
      </defs>
      {/* fal, padló */}
      <rect width="1333" height="768" fill="url(#d-wall)" />
      <rect y="690" width="1333" height="78" fill="#9a7552" />
      {/* ablak */}
      <Hot k="birodalom" label="Kilátás a városra – a birodalmad" {...h}>
        <rect x="70" y="60" width="300" height="330" rx="6" fill="#f7f1e6" />
        <rect x="86" y="76" width="268" height="298" fill="url(#d-sky)" />
        {night && [[120, 110], [300, 95], [210, 140], [330, 160]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#fff" />)}
        <path d="M86 374 V300 h30 v-30 h24 v40 h20 v-60 l14 -20 l14 20 v60 h24 v-44 h40 v20 h22 v-50 l10 -14 l10 14 v70 h34 v74 Z" fill={night ? '#2b2f45' : '#8a97a8'} />
        {night && [[100, 320], [150, 300], [205, 330], [262, 320], [300, 345], [330, 335]].map(([x, y]) => <rect key={x} x={x} y={y} width="5" height="6" fill="#ffd36e" />)}
        <path d="M185 270 v-40 h-12 l18 -30 l18 30 h-12 v40 z" fill={night ? '#3a3f5a' : '#6d7a8c'} />
        <rect x="216" y="76" width="8" height="298" fill="#f7f1e6" /><rect x="86" y="218" width="268" height="8" fill="#f7f1e6" />
        <rect x="56" y="388" width="330" height="14" rx="3" fill="#efe6d4" />
        <path d="M60 52 q40 180 10 350 h-22 v-350 z M380 52 q-40 180 -10 350 h22 v-350 z" fill="#5f7d6e" opacity=".9" />
      </Hot>
      {/* parafatábla térképpel, cetlikkel */}
      <g>
        <rect x="430" y="70" width="360" height="230" rx="8" fill="#8a5e34" />
        <rect x="440" y="80" width="340" height="210" fill="url(#d-cork)" />
        <Hot k="arena" label="Térkép a parafatáblán" {...h}>
          <rect x="455" y="92" width="190" height="130" fill="#f2e6c9" transform="rotate(-2 550 157)" />
          <path d="M475 120 q30 -14 55 6 q22 18 50 2 q24 -12 45 10 q10 30 -14 52 q-30 18 -60 6 q-34 -12 -56 6 q-28 -12 -20 -44 z" fill="#b9cf8f" stroke="#6b7a4c" strokeWidth="1.5" transform="rotate(-2 550 157)" />
          <path d="M520 112 q6 40 -4 90" stroke="#4f9fd8" strokeWidth="3" fill="none" />
          {[[505, 140, '#c8202b'], [570, 150, '#1b6fb3'], [600, 175, '#d89a1c']].map(([x, y, c]) => <g key={x}><circle cx={x} cy={y} r="6" fill={c} /><path d={`M${x - 3} ${y - 2} l3 -6 l3 6`} fill="#fff" /></g>)}
          <circle cx="552" cy="96" r="4" fill="#c8202b" />
        </Hot>
        <Hot k="porgeto" label="Cetlik a táblán – gyors kvíz" {...h}>
          <rect x="665" y="96" width="62" height="58" fill="#ffe66d" transform="rotate(4 696 125)" />
          <text x="676" y="122" fontSize="13" fontFamily="cursive" fill="#5a4a00" transform="rotate(4 696 125)">1848?</text>
          <rect x="690" y="168" width="64" height="60" fill="#9fe0c4" transform="rotate(-5 722 198)" />
          <text x="700" y="196" fontSize="13" fontFamily="cursive" fill="#22503d" transform="rotate(-5 722 198)">Mohács</text>
          <circle cx="696" cy="100" r="3.5" fill="#1b6fb3" /><circle cx="722" cy="171" r="3.5" fill="#c8202b" />
        </Hot>
        <Hot k="feladat" label="Órarend és határidők" {...h}>
          <rect x="470" y="232" width="150" height="50" fill="#fff" transform="rotate(1 545 257)" />
          {[0, 1, 2].map((i) => <rect key={i} x={480} y={242 + i * 12} width={100 - i * 18} height="5" fill={['#c8202b', '#8a8a8a', '#8a8a8a'][i]} />)}
          <text x="588" y="252" fontSize="12" fill="#c8202b">✔</text>
        </Hot>
      </g>
      {/* falióra */}
      <Hot k="feladat" label="Falióra – határidők" {...h}>
        <circle cx="880" cy="120" r="48" fill="#f7f1e6" stroke="#3b3b3b" strokeWidth="6" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={880 + 38 * Math.sin(i * Math.PI / 6)} y1={120 - 38 * Math.cos(i * Math.PI / 6)} x2={880 + 32 * Math.sin(i * Math.PI / 6)} y2={120 - 32 * Math.cos(i * Math.PI / 6)} stroke="#333" strokeWidth="2" />)}
        <line x1="880" y1="120" x2="880" y2="92" stroke="#222" strokeWidth="4" strokeLinecap="round" />
        <line x1="880" y1="120" x2="902" y2="128" stroke="#222" strokeWidth="3" strokeLinecap="round" />
      </Hot>
      {/* polc: várak, kupa, lexikon */}
      <rect x="960" y="250" width="330" height="14" fill="#7a4d29" />
      <rect x="960" y="264" width="330" height="6" fill="#5a381d" />
      <Hot k="birodalom" label="Vármodell a polcon – Birodalom" {...h}>
        <rect x="975" y="190" width="70" height="60" fill="#b9b1a2" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={975 + i * 15} y={182} width="9" height="9" fill="#b9b1a2" />)}
        <rect x="960" y="168" width="24" height="82" fill="#a59d8e" /><path d="M956 168 l16 -22 l16 22 z" fill="#8a3b2a" />
        <rect x="1036" y="168" width="24" height="82" fill="#a59d8e" /><path d="M1032 168 l16 -22 l16 22 z" fill="#8a3b2a" />
        <path d="M1000 250 v-24 a10 10 0 0 1 20 0 v24 z" fill="#3b2a1d" />
        <line x1="1010" y1="182" x2="1010" y2="160" stroke="#333" strokeWidth="2" /><path d="M1010 160 l14 4 l-14 4 z" fill="#c8202b" />
      </Hot>
      <Hot k="torony" label="A torony-kupa – Toronyostrom" {...h}>
        <path d="M1090 250 h40 v-8 h-8 v-20 h-24 v20 h-8 z" fill="#8a6a2b" />
        <path d="M1098 222 q-26 -6 -26 -36 h68 q0 30 -26 36 z" fill="#e3b53c" />
        <path d="M1072 190 q-14 0 -14 14 q0 10 14 10 M1140 190 q14 0 14 14 q0 10 -14 10" stroke="#e3b53c" strokeWidth="5" fill="none" />
        <text x="1095" y="206" fontSize="16">🗼</text>
      </Hot>
      <Hot k="lexikon" label="Vastag lexikon – Követelmények" {...h}>
        {[['#2e5c8a', 26, 78], ['#8a2e2e', 22, 70], ['#2e7a4f', 30, 82], ['#5a3a7a', 20, 66]].map(([c, w, hh], i) => <g key={i}><rect x={1175 + i * 28} y={250 - hh} width={w} height={hh} fill={c} /><rect x={1175 + i * 28} y={250 - hh + 10} width={w} height="5" fill="#e3b53c" opacity=".8" /></g>)}
        <text x="1185" y="218" fontSize="10" fill="#fff" transform="rotate(-90 1188 210)">LEXIKON</text>
      </Hot>
      {/* asztal */}
      <path d="M40 470 L1293 470 L1333 560 L0 560 Z" fill="url(#d-desk)" />
      <rect x="0" y="560" width="1333" height="30" fill="url(#d-front)" />
      <rect x="40" y="590" width="40" height="110" fill="#5a381d" /><rect x="1253" y="590" width="40" height="110" fill="#5a381d" />
      {/* lámpa fénye és lámpa */}
      <path d="M1110 330 L980 520 L1260 520 L1180 330 Z" fill="url(#d-lamp)" opacity=".55" pointerEvents="none" />
      <Hot k="mentor" label="Asztali lámpa – a Mentor" {...h}>
        <ellipse cx="1230" cy="515" rx="50" ry="12" fill="#2e5c4a" />
        <line x1="1230" y1="510" x2="1180" y2="390" stroke="#2e5c4a" strokeWidth="9" strokeLinecap="round" />
        <line x1="1180" y1="390" x2="1130" y2="345" stroke="#2e5c4a" strokeWidth="8" strokeLinecap="round" />
        <path d="M1095 330 l60 -10 l20 34 l-68 18 z" fill="#3d7a62" />
        <circle cx="1160" cy="360" r="8" fill="#fff3c4" />
        <text x="1196" y="470" fontSize="30">🦉</text>
      </Hot>
      {/* földgömb */}
      <Hot k="foldgomb" label="Földgömb" {...h}>
        <path d="M150 505 h80 l-10 -14 h-60 z" fill="#5a381d" />
        <line x1="190" y1="492" x2="190" y2="468" stroke="#8a6a2b" strokeWidth="6" />
        <circle cx="190" cy="400" r="72" fill="none" stroke="#c9a04a" strokeWidth="5" />
        <circle cx="190" cy="400" r="64" fill="url(#d-globe)" />
        <path d="M150 370 q20 -20 40 -4 q16 14 4 30 q-16 10 -30 0 q-18 -6 -14 -26 z M200 410 q22 -10 36 6 q6 24 -14 30 q-20 2 -22 -36 z" fill="#7fbf6a" />
      </Hot>
      {/* könyvkupac */}
      <Hot k="tananyag" label="Tankönyvek – Tananyagok" {...h}>
        {[['#c8553d', 0, 150], ['#2a9d8f', 6, 140], ['#e9c46a', -4, 156], ['#264653', 4, 146], ['#9c6644', 0, 150]].map(([c, dx, w], i) => (
          <g key={i}><rect x={290 + dx} y={500 - (i + 1) * 22} width={w} height="20" rx="3" fill={c} /><rect x={290 + dx + w - 12} y={500 - (i + 1) * 22 + 3} width="8" height="14" fill="#f5efe0" /></g>
        ))}
        <text x="305" y="440" fontSize="12" fill="#fff" fontWeight="700">TÖRTÉNELEM 11.</text>
      </Hot>
      {/* laptop */}
      <Hot k="tanulas" label="Laptop – Tanulás idővonalon" {...h}>
        <path d="M520 300 h300 a10 10 0 0 1 10 10 v170 h-320 v-170 a10 10 0 0 1 10 -10 z" fill="#2b2f36" />
        <rect x="528" y="310" width="294" height="160" fill="#f6efe2" />
        <rect x="528" y="310" width="294" height="22" fill="#1f3a5f" />
        <text x="540" y="326" fontSize="12" fill="#fff" fontWeight="700">KorTér · Tanulás</text>
        <rect x="540" y="350" width="270" height="34" rx="4" fill="#e8c9a0" opacity=".7" />
        <rect x="540" y="392" width="270" height="34" rx="4" fill="#cfd8b8" opacity=".9" />
        {[[548, 360, 80, '#b5651d'], [640, 360, 110, '#2e86ab'], [600, 402, 90, '#7b4b94'], [700, 402, 70, '#c8553d']].map(([x, y, w, c]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height="14" rx="4" fill={c} />)}
        <text x="545" y="445" fontSize="10" fill="#555">🌍 Egyetemes · 🇭🇺 Magyar</text>
        <path d="M490 480 h370 l-24 22 h-322 z" fill="#9aa0a8" />
        <rect x="640" y="484" width="70" height="6" rx="3" fill="#7d838b" />
      </Hot>
      {/* füzet tollal */}
      <Hot k="essze" label="Füzet és toll – Esszéműhely" {...h}>
        <path d="M880 500 l150 -10 l20 50 l-160 14 z" fill="#fbfaf6" stroke="#cfc6b3" />
        <path d="M955 495 l10 54" stroke="#cfc6b3" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${892 + i * 2} ${512 + i * 9} l58 -4`} stroke="#9cb6d6" />)}
        <path d="M972 508 q20 -4 40 0" stroke="#333" fill="none" />
        <line x1="900" y1="560" x2="1010" y2="520" stroke="#1f3a5f" strokeWidth="6" strokeLinecap="round" />
        <path d="M1010 520 l12 -5 l-6 9 z" fill="#333" />
      </Hot>
      {/* nagyító és dokumentum */}
      <Hot k="forras" label="Nagyító és régi oklevél – Források" {...h}>
        <path d="M1060 525 l110 -6 l6 36 l-110 8 z" fill="#efe0b9" stroke="#c9b27a" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${1072} ${536 + i * 8} l80 -4`} stroke="#8a7a52" strokeWidth="1.2" />)}
        <circle cx="1130" cy="530" r="20" fill="#cfe7f7" fillOpacity=".55" stroke="#6b4a2b" strokeWidth="5" />
        <line x1="1146" y1="545" x2="1172" y2="566" stroke="#6b4a2b" strokeWidth="7" strokeLinecap="round" />
      </Hot>
      {/* hátizsák a hősnek */}
      <Hot k="hos" label="Hátizsák kitűzőkkel – Hősöm" {...h}>
        <path d="M110 700 q-10 -110 40 -120 h70 q50 10 40 120 z" fill="#c8553d" />
        <path d="M130 640 h100 v40 h-100 z" fill="#a8432e" />
        <path d="M150 580 q30 -40 60 0" stroke="#5a2a1d" strokeWidth="8" fill="none" />
        <circle cx="160" cy="620" r="9" fill="#e3b53c" /><circle cx="196" cy="614" r="8" fill="#1b6fb3" />
        <text x="152" y="624" fontSize="10">⭐</text>
      </Hot>
      {/* tanári: osztálynapló */}
      {isTeacher && (
        <Hot k="tanar" label="Osztálynapló – tanári felület" {...h}>
          <rect x="720" y="520" width="130" height="34" rx="4" fill="#1f3a5f" transform="rotate(-3 785 537)" />
          <text x="738" y="543" fontSize="13" fill="#e3b53c" fontWeight="700" transform="rotate(-3 785 537)">NAPLÓ</text>
        </Hot>
      )}
    </svg>
  );
}
