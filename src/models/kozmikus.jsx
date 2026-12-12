// Kozmikus tér modelljei: Univerzum, Naprendszer, Föld alakja, Föld mozgásai, Hold és fogyatkozások, tengerjárás.
import { useMemo, useState } from 'react';
import { Slider, Seg, PlayBtn, useClock, deg, fmt1, fmt0, Readout } from './ui.jsx';

// ---------------------------------------------------------------- Univerzum
const SCALES = [
  { n: 'A Föld', d: '12 742 km az átmérője', x: 'Kőzetbolygó, a Naptól átlagosan 150 millió km-re (1 csillagászati egység, CSE) kering.' },
  { n: 'A Föld és a Hold', d: 'átlagosan 384 400 km a távolságuk', x: 'A fény kb. 1,3 másodperc alatt teszi meg ezt a távolságot. A Hold a Föld egyetlen természetes kísérője.' },
  { n: 'A Naprendszer', d: 'a Neptunusz pályája kb. 30 CSE (4,5 milliárd km)', x: 'A Nap és a körülötte keringő 8 nagybolygó, törpebolygók, kisbolygók, üstökösök és a bolygóközi anyag.' },
  { n: 'A legközelebbi csillagok', d: 'a Proxima Centauri 4,2 fényévre van', x: '1 fényév a fény által egy év alatt megtett út: kb. 9,46 billió km. A csillagok közötti tér szinte üres.' },
  { n: 'A Tejútrendszer', d: 'kb. 100 000 fényév az átmérője', x: 'Küllős spirálgalaxis több száz milliárd csillaggal. A Naprendszer a középponttól kb. 26 000 fényévre, az egyik spirálkarban van.' },
  { n: 'A Lokális galaxiscsoport', d: 'kb. 10 millió fényév', x: 'A Tejútrendszer, az Androméda-köd (2,5 millió fényévre) és több tucat kisebb galaxis csoportja.' },
  { n: 'A megfigyelhető Világegyetem', d: 'kb. 93 milliárd fényév az átmérője', x: 'Kora kb. 13,8 milliárd év. A galaxishalmazok szálakba, „kozmikus hálóba” rendeződnek, köztük hatalmas üregek vannak.' },
];
function rnd(i) { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }

export function Univerzum() {
  const [i, setI] = useState(0);
  const s = SCALES[i];
  const scene = [
    <g key="0"><defs><radialGradient id="ue" cx="35%" cy="35%"><stop offset="0" stopColor="#8ec5ff" /><stop offset=".55" stopColor="#2f6fb4" /><stop offset="1" stopColor="#10325c" /></radialGradient></defs>
      <circle cx="300" cy="170" r="120" fill="url(#ue)" /><path d="M230 120 q30 -20 60 0 t50 30 q-20 30 -60 20 z M300 230 q30 0 40 20 q-30 20 -60 0 z" fill="#5d9b4f" opacity=".85" /></g>,
    <g key="1"><circle cx="110" cy="170" r="34" fill="#2f6fb4" /><circle cx="490" cy="170" r="9" fill="#cfcfcf" />
      <line x1="150" y1="170" x2="475" y2="170" stroke="#9fb3c8" strokeDasharray="5 5" /><text x="300" y="160" textAnchor="middle" fill="#cfe3f5" fontSize="14">384 400 km</text></g>,
    <g key="2"><circle cx="300" cy="170" r="10" fill="#ffd34d" />
      {[18, 28, 38, 50, 80, 105, 130, 150].map((r, k) => <circle key={k} cx="300" cy="170" r={r} fill="none" stroke="#5a7896" strokeWidth=".8" />)}
      {[18, 28, 38, 50, 80, 105, 130, 150].map((r, k) => <circle key={`p${k}`} cx={300 + r * Math.cos(k * 1.7)} cy={170 + r * Math.sin(k * 1.7)} r={k > 3 ? 4 : 2.4} fill={k > 3 ? '#e0b980' : '#c9c9c9'} />)}</g>,
    <g key="3">{Array.from({ length: 60 }, (_, k) => <circle key={k} cx={40 + rnd(k) * 520} cy={20 + rnd(k + 99) * 300} r={rnd(k + 7) * 1.8 + 0.6} fill="#fff" opacity=".85" />)}
      <circle cx="300" cy="170" r="4" fill="#ffd34d" /><text x="308" y="166" fill="#ffd34d" fontSize="12">Nap</text>
      <circle cx="372" cy="196" r="3" fill="#ff8a6b" /><text x="380" y="200" fill="#ffb39e" fontSize="12">Proxima Centauri</text></g>,
    <g key="4">{Array.from({ length: 900 }, (_, k) => { const arm = k % 2, t = rnd(k) * 3.4, r = 8 + t * 42, a = t * 1.7 + arm * Math.PI + (rnd(k + 3) - 0.5) * 0.5;
      return <circle key={k} cx={300 + r * Math.cos(a) * (1 + (rnd(k + 5) - 0.5) * 0.12)} cy={170 + r * Math.sin(a) * 0.62} r={0.9} fill={r < 40 ? '#ffe7b0' : '#bcd6ff'} opacity=".8" />; })}
      <ellipse cx="300" cy="170" rx="22" ry="12" fill="#ffe7b0" opacity=".7" />
      <circle cx="365" cy="215" r="4" fill="#ff5a36" /><text x="373" y="230" fill="#ffb39e" fontSize="12">Itt vagyunk</text></g>,
    <g key="5">{[[180, 190, 34, 'Tejútrendszer'], [420, 140, 44, 'Androméda-köd'], [300, 250, 14, 'Triangulum-köd']].map(([x, y, r, n]) => (
      <g key={n}><ellipse cx={x} cy={y} rx={r} ry={r * 0.45} fill="#bcd6ff" opacity=".55" transform={`rotate(-25 ${x} ${y})`} /><ellipse cx={x} cy={y} rx={r * 0.35} ry={r * 0.18} fill="#fff3d0" transform={`rotate(-25 ${x} ${y})`} />
        <text x={x} y={y + r * 0.7 + 16} textAnchor="middle" fill="#cfe3f5" fontSize="12">{n}</text></g>))}
      {Array.from({ length: 30 }, (_, k) => <circle key={k} cx={40 + rnd(k + 300) * 520} cy={20 + rnd(k + 400) * 300} r="2" fill="#9fb3c8" opacity=".6" />)}</g>,
    <g key="6">{Array.from({ length: 1400 }, (_, k) => { const f = rnd(k) * 6.28, g = rnd(k + 1); const x = 300 + Math.cos(f * 3) * 200 * g + Math.sin(f * 7) * 40; const y = 170 + Math.sin(f * 2) * 130 * g + Math.cos(f * 5) * 30;
      return <circle key={k} cx={x} cy={y} r=".9" fill="#c9b7ff" opacity={0.35 + 0.6 * rnd(k + 9)} />; })}</g>,
  ][i];
  return (
    <div>
      <svg viewBox="0 0 600 340" className="md-svg md-dark">{scene}
        <text x="16" y="28" fill="#fff" fontSize="18" fontWeight="700">{s.n}</text>
        <text x="16" y="50" fill="#ffd34d" fontSize="14">{s.d}</text>
      </svg>
      <Slider label="Méretlépcső" min={0} max={SCALES.length - 1} value={i} onChange={setI} fmt={(v) => `${v + 1}. / ${SCALES.length}`} />
      <div className="row gap wrap"><button className="btn btn-sm" disabled={i === 0} onClick={() => setI(i - 1)}>🔍 Közelebb</button><button className="btn btn-sm" disabled={i === SCALES.length - 1} onClick={() => setI(i + 1)}>🔭 Távolabb</button></div>
      <p className="md-note">{s.x}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Naprendszer
const PLANETS = [
  ['Merkúr', 0.39, 0.24, 4879, 'kőzetbolygó', '#b5b0a8'], ['Vénusz', 0.72, 0.62, 12104, 'kőzetbolygó', '#e8c77d'],
  ['Föld', 1.0, 1.0, 12742, 'kőzetbolygó', '#3f86d1'], ['Mars', 1.52, 1.88, 6779, 'kőzetbolygó', '#d0603a'],
  ['Jupiter', 5.2, 11.86, 139820, 'gázbolygó (óriásbolygó)', '#d9b38c'], ['Szaturnusz', 9.58, 29.46, 116460, 'gázbolygó (óriásbolygó)', '#e6d29a'],
  ['Uránusz', 19.2, 84.0, 50724, 'gázbolygó (jégóriás)', '#9fd8e0'], ['Neptunusz', 30.1, 164.8, 49244, 'gázbolygó (jégóriás)', '#5b7fe0'],
];
function keplerE(M, e) { let E = M; for (let k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }

export function Naprendszer() {
  const [scale, setScale] = useState('nezet');
  const [speed, setSpeed] = useState(1);
  const clk = useClock(speed, 0.3);
  const [pick, setPick] = useState(2);
  const R = (au) => (scale === 'valodi' ? 8 + au * 5.2 : 16 + Math.sqrt(au) * 27);
  const p = PLANETS[pick];
  // Kepler II.: üstökös e = 0,75 pályán, egyenlő idők alatt egyenlő területek
  const e = 0.75, a = 120, b = a * Math.sqrt(1 - e * e);
  const T = 6; const M = ((clk.t % T) / T) * 2 * Math.PI;
  const E = keplerE(M, e);
  const cx = a * (Math.cos(E) - e), cy = b * Math.sin(E);
  const sectors = [0, 1, 2, 3, 4, 5].map((k) => {
    const pts = []; for (let j = 0; j <= 10; j++) { const Ek = keplerE(((k + j * 0.04) / T) * 2 * Math.PI, e); pts.push([a * (Math.cos(Ek) - e), b * Math.sin(Ek)]); }
    return `M0 0 ${pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z`;
  });
  return (
    <div>
      <div className="md-row">
        <svg viewBox="-180 -180 360 360" className="md-svg md-dark" style={{ maxWidth: 440 }}>
          <circle r="7" fill="#ffd34d" /><circle r="12" fill="#ffd34d" opacity=".25" />
          {PLANETS.map(([n, au, per, , , col], k) => {
            const r = R(au), ang = (clk.t / per) * 2 * Math.PI + k;
            const x = r * Math.cos(ang), y = r * Math.sin(ang);
            return (
              <g key={n} onClick={() => setPick(k)} style={{ cursor: 'pointer' }}>
                <circle r={r} fill="none" stroke={k === pick ? '#ffd34d' : '#3f5873'} strokeWidth={k === pick ? 1.2 : 0.7} />
                <circle cx={x} cy={y} r={k > 3 ? 5.5 : 3.6} fill={col} />{k === 5 && <ellipse cx={x} cy={y} rx="9" ry="2.6" fill="none" stroke="#e6d29a" />}
                {(k === pick || scale === 'nezet') && <text x={x + 7} y={y - 6} fill="#cfe3f5" fontSize="9">{n}</text>}
              </g>
            );
          })}
        </svg>
        <div className="md-side">
          <Readout rows={[['Bolygó', p[0]], ['Típus', p[4]], ['Naptávolság', `${fmt1(p[1])} CSE`], ['Keringési idő', `${fmt1(p[2])} év`], ['Átmérő', `${fmt0(p[3])} km`]]} />
          <p className="small muted">Kattints egy bolygóra! Eltelt idő: <b>{fmt1(clk.t)} év</b></p>
        </div>
      </div>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Seg value={scale} onChange={setScale} options={[['nezet', 'Áttekinthető távolságok'], ['valodi', 'Valódi arányú távolságok']]} />
        <Slider label="Sebesség" min={0.1} max={20} step={0.1} value={speed} onChange={setSpeed} fmt={(v) => `${fmt1(v)} év / mp`} />
      </div>
      <p className="md-note">A belső bolygók gyorsabban keringenek. Kepler III. törvénye szerint a keringési idő négyzete arányos a naptávolság köbével: a Neptunusz 30-szor messzebb van, mint a Föld, ezért kb. 165 év alatt kerüli meg a Napot.</p>
      <h4 className="md-h">Kepler I. és II. törvénye – üstökös elnyúlt ellipszispályán</h4>
      <svg viewBox="-215 -95 270 190" className="md-svg md-dark" style={{ maxWidth: 440 }}>
        <ellipse cx={-a * e} cy="0" rx={a} ry={b} fill="none" stroke="#5a7896" />
        {sectors.map((d, k) => <path key={k} d={d} fill={k % 2 ? '#3f86d1' : '#ffb347'} opacity=".35" />)}
        <circle r="7" fill="#ffd34d" /><circle cx={cx} cy={cy} r="4" fill="#fff" /><line x1="0" y1="0" x2={cx} y2={cy} stroke="#fff" strokeWidth=".6" />
        <text x="-205" y="-78" fill="#cfe3f5" fontSize="10">A Nap az ellipszis egyik fókuszpontjában van (I. törvény).</text>
        <text x="-205" y="88" fill="#cfe3f5" fontSize="10">A színes cikkek azonos idő alatt súrolt, egyenlő területek (II. törvény).</text>
      </svg>
      <p className="md-note">Napközelben az üstökös gyorsan, naptávolban lassan halad – a vezérsugár egyenlő idők alatt egyenlő területeket súrol.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Föld alakja
export function FoldAlak() {
  const [k, setK] = useState(40);
  const [mode, setMode] = useState('ell');
  const A = 6378.1, B = 6356.8;
  const r = 140, rb = r * (1 - ((A - B) / A) * k);
  const geo = useMemo(() => {
    const pts = []; for (let j = 0; j <= 180; j++) { const t = (j / 180) * 2 * Math.PI; const bump = 1 + 0.018 * Math.sin(3 * t + 0.6) + 0.012 * Math.cos(5 * t) + 0.008 * Math.sin(7 * t + 1);
      pts.push([r * bump * Math.cos(t), rb * bump * Math.sin(t)]); }
    return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`;
  }, [rb]);
  return (
    <div>
      <svg viewBox="-200 -175 400 350" className="md-svg" style={{ maxWidth: 460 }}>
        <circle r={r} fill="none" stroke="#9aa7b4" strokeDasharray="5 4" />
        {mode !== 'gomb' && <ellipse rx={r} ry={rb} fill="rgba(63,134,209,.18)" stroke="#2f6fb4" strokeWidth="2" />}
        {mode === 'geoid' && <path d={geo} fill="rgba(93,155,79,.25)" stroke="#2b8a3e" strokeWidth="2" />}
        <line x1="0" y1="-165" x2="0" y2="165" stroke="#555" strokeDasharray="3 3" /><line x1="-190" y1="0" x2="190" y2="0" stroke="#555" strokeDasharray="3 3" />
        <text x="6" y={-rb - 6} fontSize="11">Északi-sark</text><text x={r - 80} y="-6" fontSize="11">Egyenlítő</text>
        <text x="-195" y="-155" fontSize="11" fill="#555">szaggatott kör: gömb</text>
      </svg>
      <div className="md-controls">
        <Seg value={mode} onChange={setMode} options={[['gomb', 'Gömb'], ['ell', 'Forgási ellipszoid'], ['geoid', 'Geoid']]} />
        <Slider label="Torzítás (a lapultság nagyítása)" min={1} max={60} value={k} onChange={setK} fmt={(v) => `${v}×`} />
      </div>
      <Readout rows={[['Egyenlítői sugár', '6378 km'], ['Sarki sugár', '6357 km'], ['Különbség', 'kb. 21 km'], ['Egyenlítő hossza', 'kb. 40 075 km']]} />
      <p className="md-note">A forgás miatt a Föld a sarkoknál kissé lapult, az Egyenlítőnél kidudorodik: alakja forgási ellipszoid. Valódi arányban ez szabad szemmel nem látszik (állítsd 1×-re!). A <b>geoid</b> a nyugalmi tengerszinthez igazodó, szabálytalan valódi földalak – a rajzon erősen eltúlozva.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Föld mozgásai
const MONTHS = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function dateLabel(n) { let m = 0; while (n > MDAYS[m]) { n -= MDAYS[m]; m++; } return `${MONTHS[m]} ${n}.`; }
export const declination = (n) => 23.44 * Math.sin((2 * Math.PI * (284 + n)) / 365);
export function dayLength(phi, dec) {
  const x = -Math.tan(phi * deg) * Math.tan(dec * deg);
  if (x <= -1) return 24; if (x >= 1) return 0;
  return (2 * Math.acos(x)) / deg / 15;
}

export function FoldMozgas() {
  const [n, setN] = useState(172);
  const [phi, setPhi] = useState(47.5);
  const [l1, setL1] = useState(19);
  const [l2, setL2] = useState(-74);
  const dec = declination(n);
  const h = 90 - Math.abs(phi - dec);
  const dl = dayLength(phi, dec);
  const season = dec > 20 ? 'nyári napforduló közelében' : dec < -20 ? 'téli napforduló közelében' : Math.abs(dec) < 3 ? 'napéjegyenlőség közelében' : dec > 0 ? 'nyári félév' : 'téli félév';
  // pályakép: a Föld helyzete (márc. 20. ~ 80. nap: a Föld a Naptól „balra”)
  const ang = ((n - 80) / 365) * 2 * Math.PI;
  const ex = -150 * Math.cos(ang), ey = -95 * Math.sin(ang);
  // oldalnézet: a tengely dőlése a Nap irányú síkban = deklináció
  const R = 92, cx = 0, cy = 0;
  const latLine = (f) => { const y = R * Math.sin(f * deg), w = R * Math.cos(f * deg); return { y, w }; };
  const rot = -dec; // a Nap balról süt; pozitív deklinációnál az É-sark a Nap felé dől
  return (
    <div>
      <div className="md-row">
        <svg viewBox="-200 -130 400 260" className="md-svg md-dark" style={{ maxWidth: 400 }}>
          <ellipse rx="150" ry="95" fill="none" stroke="#3f5873" />
          <circle r="16" fill="#ffd34d" /><text y="34" textAnchor="middle" fill="#ffd34d" fontSize="10">Nap</text>
          {[[80, 'márc. 20.'], [172, 'jún. 21.'], [266, 'szept. 23.'], [355, 'dec. 21.']].map(([d, l]) => { const a2 = ((d - 80) / 365) * 2 * Math.PI;
            return <text key={d} x={-170 * Math.cos(a2)} y={-112 * Math.sin(a2) + 4} textAnchor="middle" fill="#9fb3c8" fontSize="9">{l}</text>; })}
          <g transform={`translate(${ex} ${ey})`}>
            <circle r="11" fill="#2f6fb4" />
            {(() => { const far = Math.atan2(ey, ex); const pts = []; for (let j = 0; j <= 18; j++) { const a2 = far - Math.PI / 2 + (j / 18) * Math.PI; pts.push(`${(11 * Math.cos(a2)).toFixed(1)} ${(11 * Math.sin(a2)).toFixed(1)}`); }
              return <path d={`M${pts.join(' L')} Z`} fill="rgba(0,0,0,.6)" />; })()}
            <line x1="0" y1="-13" x2="0" y2="13" stroke="#fff" strokeWidth="1.6" /><circle cx="0" cy="13" r="2" fill="#fff" />
          </g>
          <text x="-195" y="-115" fill="#cfe3f5" fontSize="10">Felülnézet. A tengely (fehér pont: É-sark) iránya nem változik.</text>
        </svg>
        <svg viewBox="-150 -125 300 250" className="md-svg" style={{ maxWidth: 330 }}>
          {Array.from({ length: 7 }, (_, k) => <line key={k} x1="-150" y1={-90 + k * 30} x2={-R - 4} y2={-90 + k * 30} stroke="#f2b134" strokeWidth="1.2" markerEnd="url(#arr)" />)}
          <defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#f2b134" /></marker></defs>
          <g transform={`rotate(${rot})`}>
            <circle r={R} fill="#3f86d1" />
            <path d={`M0 ${-R} A${R} ${R} 0 0 1 0 ${R} Z`} fill="rgba(10,20,40,.55)" transform={`rotate(${-rot})`} />
            {[[0, 'Egyenlítő', '#fff'], [23.44, 'Ráktérítő', '#ffd34d'], [-23.44, 'Baktérítő', '#ffd34d'], [66.56, 'É-i sarkkör', '#cfe3f5'], [-66.56, 'D-i sarkkör', '#cfe3f5']].map(([f, l, c]) => { const { y, w } = latLine(f);
              return <g key={l}><line x1={-w} y1={-y} x2={w} y2={-y} stroke={c} strokeWidth=".9" strokeDasharray={f ? '4 3' : ''} /><text x={w + 3} y={-y + 3} fontSize="8" fill="#333">{l}</text></g>; })}
            {(() => { const { y, w } = latLine(phi); return <line x1={-w} y1={-y} x2={w} y2={-y} stroke="#e8590c" strokeWidth="2.4" />; })()}
            <line x1="0" y1={-R - 18} x2="0" y2={R + 18} stroke="#222" strokeWidth="1.4" /><text x="4" y={-R - 8} fontSize="9">É</text>
          </g>
          <text x="-145" y="118" fontSize="9" fill="#555">A narancs vonal a választott szélesség. Balról süt a Nap.</text>
        </svg>
      </div>
      <div className="md-controls">
        <Slider label="Dátum" min={1} max={365} value={n} onChange={setN} fmt={dateLabel} />
        <Slider label="Földrajzi szélesség" min={-90} max={90} step={0.5} value={phi} onChange={setPhi} fmt={(v) => `${fmt1(Math.abs(v))}° ${v >= 0 ? 'É' : 'D'}`} />
      </div>
      <Readout rows={[['Időszak (É-i félteke)', season], ['A Nap merőlegesen delel', `${fmt1(Math.abs(dec))}° ${dec >= 0 ? 'É' : 'D'} szélességen`], ['Delelési magasság', h > 0 ? `${fmt1(h)}°` : 'nem kel fel'], ['A nappal hossza', dl >= 24 ? '24 óra (sarki nappal)' : dl <= 0 ? '0 óra (sarki éjszaka)' : `${Math.floor(dl)} óra ${Math.round((dl % 1) * 60)} perc`]]} />
      <p className="md-note">A tengely körüli forgás okozza a nappalok és éjszakák váltakozását, a Nap körüli keringés és a 23,5°-os tengelyferdeség pedig az évszakokat: nyáron magasabban delel a Nap, és hosszabbak a nappalok. A sarkkörökön túl nyáron sarki nappal, télen sarki éjszaka van. (Budapest: 47,5° É)</p>
      <h4 className="md-h">Helyi idő és időeltolódás</h4>
      <div className="md-controls">
        <Slider label="1. hely hosszúsága" min={-180} max={180} value={l1} onChange={setL1} fmt={(v) => `${Math.abs(v)}° ${v >= 0 ? 'K' : 'Ny'}`} />
        <Slider label="2. hely hosszúsága" min={-180} max={180} value={l2} onChange={setL2} fmt={(v) => `${Math.abs(v)}° ${v >= 0 ? 'K' : 'Ny'}`} />
      </div>
      <Readout rows={[['Hosszúságkülönbség', `${Math.abs(l1 - l2)}°`], ['Helyi idő különbsége', `${Math.floor((Math.abs(l1 - l2) * 4) / 60)} óra ${(Math.abs(l1 - l2) * 4) % 60} perc`], ['Keletebbre', l1 === l2 ? '–' : l1 > l2 ? '1. hely: ott később van' : '2. hely: ott később van']]} />
      <p className="md-note">A Föld 24 óra alatt fordul 360°-ot, tehát 1° = 4 perc, 15° = 1 óra. Keletre haladva a helyi idő egyre későbbi. Az időzónák kb. 15° szélesek; Magyarország a közép-európai (UTC+1) zónában van.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Hold, fogyatkozások
const PHASES = [[0, 'újhold'], [45, 'növekvő sarló'], [90, 'első negyed'], [135, 'növekvő hold'], [180, 'telihold'], [225, 'fogyó hold'], [270, 'utolsó negyed'], [315, 'fogyó sarló']];
function MoonFace({ th, red }) {
  const k = (1 - Math.cos(th * deg)) / 2; // megvilágított hányad
  const waxing = (th % 360) < 180;
  const r = 34, rx = Math.abs(1 - 2 * k) * r;
  const lit = red ? '#b5532f' : '#f4efe1';
  // a megvilágított rész: fél korong + ellipszis (hozzáadva vagy elvéve)
  const side = waxing ? 1 : 0;
  const d = `M0 ${-r} A${r} ${r} 0 0 ${side} 0 ${r} A${rx} ${r} 0 0 ${k > 0.5 ? side : 1 - side} 0 ${-r} Z`;
  return (
    <g>
      <circle r={r} fill="#2b2b33" />
      {k > 0.01 && <path d={d} fill={lit} />}
    </g>
  );
}

export function HoldFogyatkozas() {
  const clk = useClock(36, 0);
  const th = ((clk.t % 360) + 360) % 360;
  const [node, setNode] = useState(0);
  const beta = 5.14 * Math.sin((th - node) * deg); // a Hold ekliptikai szélessége
  const nearNew = Math.min(th, 360 - th) < 9, nearFull = Math.abs(th - 180) < 9;
  const solar = nearNew && Math.abs(beta) < 1.5, lunar = nearFull && Math.abs(beta) < 1.0;
  const ph = PHASES.reduce((b, p) => (Math.min(Math.abs(th - p[0]), 360 - Math.abs(th - p[0])) < Math.min(Math.abs(th - b[0]), 360 - Math.abs(th - b[0])) ? p : b));
  const mx = -110 * Math.cos(th * deg), my = 110 * Math.sin(th * deg); // északról nézve az óramutatóval ellentétes keringés
  return (
    <div>
      <div className="md-row">
        <svg viewBox="-200 -140 400 280" className="md-svg md-dark" style={{ maxWidth: 420 }}>
          {Array.from({ length: 6 }, (_, k) => <line key={k} x1="-200" y1={-100 + k * 40} x2="-170" y2={-100 + k * 40} stroke="#ffd34d" strokeWidth="1" />)}
          <text x="-196" y="-112" fill="#ffd34d" fontSize="10">a Nap felől</text>
          <circle r="110" fill="none" stroke="#3f5873" strokeDasharray="4 4" />
          <circle r="22" fill="#2f6fb4" /><path d="M0 -22 A22 22 0 0 1 0 22 Z" fill="rgba(0,0,0,.55)" />
          {lunar && <path d="M22 -14 L200 -5 L200 5 L22 14 Z" fill="rgba(0,0,0,.45)" />}
          {solar && <path d={`M${mx + 8} ${my - 4} L-12 -2 L-12 2 L${mx + 8} ${my + 4} Z`} fill="rgba(0,0,0,.6)" />}
          <g transform={`translate(${mx} ${my})`}><circle r="9" fill={lunar ? '#b5532f' : '#d8d4c8'} /><path d="M0 -9 A9 9 0 0 1 0 9 Z" fill="rgba(0,0,0,.6)" /></g>
          <text x="-190" y="130" fill="#cfe3f5" fontSize="10">Felülnézet (nem méretarányos)</text>
        </svg>
        <div className="md-side">
          <svg viewBox="-45 -45 90 90" className="md-svg md-dark" style={{ maxWidth: 140 }}><MoonFace th={th} red={lunar} /></svg>
          <Readout rows={[['Holdfázis', ph[1]], ['Eltelt idő újhold óta', `${fmt1((th / 360) * 29.53)} nap`], ['A Hold az ekliptika', `${Math.abs(beta) < 0.3 ? 'síkjában' : `${fmt1(Math.abs(beta))}°-kal ${beta > 0 ? 'fölött' : 'alatt'}`}`]]} />
          {(solar || lunar) && <div className={`md-alert ${solar ? 'sun' : 'moon'}`}>{solar ? '🌑 NAPFOGYATKOZÁS: újhold, a Hold a Nap és a Föld közé kerül, árnyéka a Földre vetül.' : '🌕 HOLDFOGYATKOZÁS: telihold, a Hold a Föld árnyékába kerül, vöröses színű lesz.'}</div>}
        </div>
      </div>
      <svg viewBox="-200 -45 400 90" className="md-svg md-dark" style={{ maxWidth: 560 }}>
        <line x1="-195" y1="0" x2="195" y2="0" stroke="#ffd34d" strokeDasharray="5 4" /><text x="-195" y="-30" fill="#ffd34d" fontSize="9">ekliptika (a Föld pályasíkja) – oldalnézet</text>
        <circle cx="0" cy="0" r="9" fill="#2f6fb4" />
        <circle cx={-110 * Math.cos(th * deg)} cy={-beta * 5} r="5" fill="#d8d4c8" />
        <text x="-195" y="38" fill="#cfe3f5" fontSize="9">A Hold pályája kb. 5°-kal hajlik az ekliptikához: fogyatkozás csak akkor van, ha új- vagy teliholdkor a Hold épp a pályasík közelében jár.</text>
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="A Hold helyzete" min={0} max={359} value={Math.round(th)} onChange={(v) => clk.setT(v)} fmt={(v) => `${v}°`} />
        <Slider label="A holdpálya csomópontjának iránya (az év során változik)" min={0} max={359} value={node} onChange={setNode} fmt={(v) => `${v}°`} />
      </div>
      <p className="md-note">A Hold a Nap fényét veri vissza; a fázisok attól függnek, a megvilágított feléből mennyit látunk. Egy holdhónap kb. 29,5 nap. Próbáld ki: állítsd a csomópont irányát 0°-ra, és nézd meg az újholdat és a teliholdat!</p>
    </div>
  );
}

// ---------------------------------------------------------------- Tengerjárás
export function Arapaly() {
  const [day, setDay] = useState(0);
  const clk = useClock(2.2, 0); // órák
  const moonA = 0;
  const sunA = (day / 29.53) * 360; // a Nap iránya a Holdhoz képest
  const tide = (a) => Math.cos(2 * (a - moonA) * deg) + 0.46 * Math.cos(2 * (a - sunA) * deg);
  const ptA = (clk.t / 24.84) * 360; // a part menti pont a Holdhoz képest 24 h 50 p alatt fordul körbe
  const water = useMemo(() => {
    const pts = []; for (let j = 0; j <= 120; j++) { const a = (j / 120) * 360; const r = 70 + 9 * tide(a); pts.push([r * Math.cos(a * deg), -r * Math.sin(a * deg)]); }
    return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`;
  }, [day]);
  const amp = Math.abs(1 + 0.46 * Math.cos(2 * sunA * deg));
  const kind = amp > 1.3 ? 'szökőár (nagy dagály)' : amp < 0.7 ? 'vakár (kis dagály)' : 'közepes';
  const graph = useMemo(() => {
    const pts = []; for (let j = 0; j <= 100; j++) { const hh = (j / 100) * 25; const a = ((clk.t + hh) / 24.84) * 360; pts.push([(j / 100) * 300, 40 - 22 * tide(a)]); }
    return pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  }, [clk.t, day]);
  const px = 66 * Math.cos(ptA * deg), py = -66 * Math.sin(ptA * deg);
  return (
    <div>
      <div className="md-row">
        <svg viewBox="-200 -130 400 260" className="md-svg md-dark" style={{ maxWidth: 420 }}>
          <path d={water} fill="#4a90d9" opacity=".8" /><circle r="62" fill="#5d9b4f" />
          <circle cx={px} cy={py} r="5" fill="#e8590c" stroke="#fff" />
          <circle cx="175" cy="0" r="10" fill="#d8d4c8" /><text x="160" y="24" fill="#cfe3f5" fontSize="10">Hold</text>
          <g transform={`rotate(${-sunA})`}><circle cx="-180" cy="0" r="12" fill="#ffd34d" /></g>
          <text x="-195" y="-115" fill="#cfe3f5" fontSize="10">Két vízdudor: a Hold felőli és az átellenes oldalon (méret eltúlozva)</text>
        </svg>
        <div className="md-side">
          <Readout rows={[['Holdfázis', day < 2 || day > 27.5 ? 'újhold' : Math.abs(day - 14.8) < 2 ? 'telihold' : Math.abs(day - 7.4) < 2 ? 'első negyed' : Math.abs(day - 22.1) < 2 ? 'utolsó negyed' : 'közte'], ['Dagály mérete', kind], ['Vízszint a pontnál', tide(ptA) > 0.3 ? 'dagály' : tide(ptA) < -0.3 ? 'apály' : 'átmenet']]} />
          <svg viewBox="0 0 300 80" className="md-svg" style={{ maxWidth: 300 }}><line x1="0" y1="40" x2="300" y2="40" stroke="#999" strokeDasharray="3 3" /><path d={graph} fill="none" stroke="#1d4f91" strokeWidth="2" /><text x="2" y="76" fontSize="9">most</text><text x="250" y="76" fontSize="9">+25 óra</text></svg>
          <p className="small muted">Vízszint a narancs pontnál a következő 25 órában</p>
        </div>
      </div>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Nap a holdhónapban" min={0} max={29.5} step={0.5} value={day} onChange={setDay} fmt={(v) => `${fmt1(v)}. nap`} />
      </div>
      <p className="md-note">A tengerjárást főként a Hold vonzása okozza: a Hold felőli és az átellenes oldalon dagály, köztük apály van, így egy helyen naponta kétszer van dagály (kb. 12 óra 25 percenként). Újhold és telihold idején a Nap és a Hold hatása összeadódik – <b>szökőár</b>; első és utolsó negyedkor gyengítik egymást – <b>vakár</b>.</p>
    </div>
  );
}
