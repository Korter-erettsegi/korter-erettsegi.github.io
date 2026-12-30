// Terepasztalok: hegységképződés, a folyók munkája, a szél munkája, aprózódás (hőingás), fagyaprózódás.
import { useMemo, useRef, useState } from 'react';
import { Slider, Seg, PlayBtn, useClock, fmt1, fmt0, Readout } from './ui.jsx';

const LAYER_COLS = ['#c9a56b', '#a3b86c', '#d7c49e', '#9d8f7a', '#b98b5e', '#7f7464'];

// ---------------------------------------------------------------- Hegységképződés
export function Hegysegkepzodes() {
  const [type, setType] = useState('gyur');
  const [dir, setDir] = useState('le');
  const clk = useClock(0.12, 0);
  const p = Math.min(1, clk.t);
  const setP = (v) => { clk.setPlaying(false); clk.setT(v); };
  let body;
  if (type === 'gyur') {
    const w = 560 * (1 - 0.4 * p), x0 = 300 - w / 2;
    const up = (x) => 110 * p * Math.exp(-(((x - 300) / 110) ** 2));
    const fold = (x) => 16 * p * Math.sin((x - 300) / 18) * Math.exp(-(((x - 300) / 160) ** 2));
    const yb = (i, x) => 300 - i * 24 - up(x) - fold(x) * (1 + i * 0.15);
    const xs = Array.from({ length: 81 }, (_, k) => x0 + (k / 80) * w);
    body = (
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${xs.map((x) => `${x.toFixed(1)} ${yb(i, x).toFixed(1)}`).join(' L')} L${xs.slice().reverse().map((x) => `${x.toFixed(1)} ${yb(i + 1, x).toFixed(1)}`).join(' L')} Z`} fill={LAYER_COLS[i]} stroke="#6b5a45" strokeWidth=".6" />
        ))}
        <path d={`M${x0} 300 L${x0 + w} 300 L${x0 + w} 330 L${x0} 330 Z`} fill="#8b6f5a" />
        <text x={x0 - 4} y="260" textAnchor="end" fontSize="22">➡</text><text x={x0 + w + 4} y="260" fontSize="22">⬅</text>
        {p > 0.6 && <text x="300" y={300 - 5 * 24 - 110 * p - 14} textAnchor="middle" fontSize="12" fontWeight="700">redők, takarók – gyűrt lánchegység</text>}
        <text x="10" y="20" fontSize="11">Két kontinentális lemez ütközik: a köztük lerakódott üledékrétegek összegyűrődnek és kiemelkednek.</text>
      </g>
    );
  } else if (type === 'alab') {
    const mtn = 70 * p;
    const off = (p * 60) % 30;
    const mag = Array.from({ length: 4 }, (_, k) => { const f = ((p * 3 + k / 4) % 1); return [440 - f * 10, 300 - f * 150]; });
    body = (
      <g>
        <rect x="0" y="0" width="600" height="130" fill="#e4f0fb" />
        <rect x="0" y="130" width="330" height="40" fill="#5b9bd5" opacity=".7" />
        <path d={`M0 170 L300 170 Q330 ${180 + 40 * p} 360 200 L600 ${330} L600 360 L560 360 L330 230 Q300 205 280 195 L0 195 Z`} fill="#6f7f8f" />
        {Array.from({ length: 12 }, (_, k) => <line key={k} x1={k * 30 + off} y1="172" x2={k * 30 + off} y2="193" stroke="#4b5966" strokeWidth="1.5" />)}
        <path d={`M330 130 L370 ${130 - mtn * 0.6} L430 ${130 - mtn} L470 ${130 - mtn * 0.9} L520 ${130 - mtn * 0.5} L600 130 L600 330 L360 205 Q340 190 330 175 Z`} fill="#b98b5e" />
        {p > 0.3 && mag.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={6 + k} fill="#e8590c" opacity=".7" />)}
        {p > 0.45 && <g><path d={`M415 ${130 - mtn} L430 ${118 - mtn} L445 ${130 - mtn} Z`} fill="#8a3b1a" /><circle cx="430" cy={110 - mtn} r={6 + 4 * Math.sin(p * 30)} fill="#888" opacity=".6" /></g>}
        <text x="300" y={190 + 40 * p} textAnchor="middle" fontSize="10" fill="#fff">mélytengeri árok</text>
        <text x="420" y={120 - mtn - 12} textAnchor="middle" fontSize="11" fontWeight="700">vulkáni hegylánc (pl. Andok)</text>
        <text x="480" y="300" fontSize="10" fill="#fff">alábukó óceáni kéreg</text>
        <text x="20" y="160" fontSize="10" fill="#fff">óceáni lemez ➡</text>
        <text x="10" y="20" fontSize="11">Óceáni és kontinentális lemez közeledik: a nehezebb óceáni kéreg alábukik, megolvad, a magma vulkánokat táplál.</text>
      </g>
    );
  } else {
    const dy = 70 * p * (dir === 'le' ? 1 : -1);
    const blk = (xa, xb, d, c) => <path d={`M${xa} ${150 + d} L${xb} ${150 + d} L${xb + 30} 320 L${xa + 30} 320 Z`} fill={c} stroke="#5a4a3a" />;
    const layers = (xa, xb, d) => [0, 1, 2, 3].map((i) => <line key={`${xa}${i}`} x1={xa + 8 * i * 0.2} y1={170 + d + i * 35} x2={xb + 30 * ((i * 35 + 20) / 170)} y2={170 + d + i * 35} stroke="#7a6a55" strokeWidth="1" />);
    body = (
      <g>
        {blk(60, 220, 0, '#b8a07c')}{blk(220, 380, dy, '#c9b08a')}{blk(380, 540, 0, '#b8a07c')}
        {layers(60, 220, 0)}{layers(220, 380, dy)}{layers(380, 540, 0)}
        <line x1="220" y1="140" x2="250" y2="320" stroke="#c0392b" strokeWidth="2" strokeDasharray="6 3" /><line x1="380" y1="140" x2="410" y2="320" stroke="#c0392b" strokeWidth="2" strokeDasharray="6 3" />
        <text x="300" y={140 + dy} textAnchor="middle" fontSize="12" fontWeight="700">{dir === 'le' ? 'árok (lesüllyedt rög)' : 'röghegység (kiemelt rög)'}</text>
        <text x="200" y="335" fontSize="10" fill="#c0392b">vetődés (törésvonal)</text>
        <text x="10" y="20" fontSize="11">A merev, idős kőzettömegek nem gyűrődnek, hanem törésvonalak mentén rögökre darabolódnak.</text>
      </g>
    );
  }
  return (
    <div>
      <svg viewBox="0 0 600 340" className="md-svg" style={{ maxWidth: 640 }}>{body}</svg>
      <div className="md-controls">
        <Seg value={type} onChange={(v) => { setType(v); setP(0); }} options={[['gyur', 'Gyűrődés'], ['alab', 'Alábukás'], ['rog', 'Vetődés, rögösödés']]} />
        {type === 'rog' && <Seg value={dir} onChange={setDir} options={[['le', 'Lesüllyedő rög (árok)'], ['fel', 'Kiemelkedő rög (röghegység)']]} />}
        <PlayBtn playing={clk.playing} onClick={() => { if (clk.t >= 1) clk.setT(0); clk.toggle(); }} />
        <Slider label="Időben előre" min={0} max={1} step={0.01} value={p} onChange={setP} fmt={(v) => `${fmt0(v * 100)}%`} />
      </div>
      <p className="md-note">{type === 'gyur' ? 'Így jöttek létre a fiatal lánchegységek (Alpok, Kárpátok, Himalája): a lemezek ütközésekor a rétegek redőkbe gyűrődnek, egymásra tolódnak (takarók), és kiemelkednek.'
        : type === 'alab' ? 'Közeledő lemezszegélyen az óceáni kéreg a kontinentális alá bukik: előtte mélytengeri árok, a szárazföld peremén vulkáni hegylánc keletkezik, gyakoriak a földrengések.'
          : 'A rögösödés a merev kőzetekből álló területeken jellemző: a kiemelt rögök röghegységek (pl. Harz, Mecsek egyes részei), a lesüllyedtek árkok és medencék (pl. Móri-árok, Rajna-árok).'}</p>
    </div>
  );
}

// ---------------------------------------------------------------- A folyók munkája
export function FolyokMunkaja() {
  const [view, setView] = useState('szakasz');
  const [q, setQ] = useState(50);
  const clk = useClock(1, 0);
  const [age, setAge] = useState(0.2);
  const prof = (u) => 40 + 230 * (1 - Math.pow(1 - u, 2.4)); // hossz-szelvény: fent meredek, lent lapos
  const grains = useMemo(() => Array.from({ length: 40 }, (_, i) => i / 40), []);
  if (view === 'szakasz') {
    return (
      <div>
        <svg viewBox="0 0 600 410" className="md-svg" style={{ maxWidth: 640 }}>
          <rect width="600" height="320" fill="#eef5ec" />
          <path d={`M20 ${prof(0)} ${Array.from({ length: 41 }, (_, k) => { const u = k / 40; return `L${20 + u * 560} ${prof(u)}`; }).join(' ')} L580 320 L20 320 Z`} fill="#b9a27f" />
          <path d={`M20 ${prof(0) - 3} ${Array.from({ length: 41 }, (_, k) => { const u = k / 40; return `L${20 + u * 560} ${prof(u) - 3}`; }).join(' ')}`} fill="none" stroke="#3f86d1" strokeWidth={2 + q / 25} />
          {grains.map((g, i) => { const u = (g + clk.t * (0.02 + q / 2500) * (1 + (i % 3) * 0.3)) % 1; const size = 5 * (1 - u) + 1.2; return <circle key={i} cx={20 + u * 560} cy={prof(u) - 5 - (i % 3)} r={size} fill="#6b5a45" />; })}
          {[[0.2, 'felső szakasz', 'bevágódás, V alakú völgy, nagy esés, durva görgeteg'], [0.48, 'középső szakasz', 'oldalazás, kanyarulatok, szállítás'], [0.85, 'alsó szakasz', 'feltöltés, széles ártér, finom iszap, delta']].map(([u, n, d]) => (
            <g key={n}><text x={20 + u * 560} y={prof(u) - 44} textAnchor="middle" fontSize="12" fontWeight="700">{n}</text><text x={20 + u * 560} y={prof(u) - 30} textAnchor="middle" fontSize="9">{d}</text></g>))}
          <g transform="translate(55 345)"><path d="M0 0 L30 50 L60 0" fill="none" stroke="#5a4a3a" strokeWidth="2" /><path d="M24 40 L36 40 L30 50 Z" fill="#3f86d1" /><text x="30" y="-6" textAnchor="middle" fontSize="9">V-völgy</text></g>
          <g transform="translate(260 345)"><path d="M0 0 Q10 35 40 38 Q70 35 80 0" fill="none" stroke="#5a4a3a" strokeWidth="2" /><path d="M25 34 Q40 40 55 34 Z" fill="#3f86d1" /><text x="40" y="-6" textAnchor="middle" fontSize="9">teknővölgy</text></g>
          <g transform="translate(440 355)"><path d="M0 0 L40 14 L80 14 L120 0" fill="none" stroke="#5a4a3a" strokeWidth="2" /><path d="M52 14 L68 14 L60 20 Z" fill="#3f86d1" /><text x="60" y="-6" textAnchor="middle" fontSize="9">széles ártér</text></g>
        </svg>
        <div className="md-controls">
          <Seg value={view} onChange={setView} options={[['szakasz', 'Szakaszjelleg'], ['kanyar', 'Kanyarulat, morotvató']]} />
          <PlayBtn playing={clk.playing} onClick={clk.toggle} />
          <Slider label="Vízhozam" min={10} max={100} value={q} onChange={setQ} unit="%" />
        </div>
        <Readout rows={[['Munkavégzés', q > 75 ? 'árvíz: nagy szállítás, erős bevágódás' : q < 25 ? 'kisvíz: lerakás (feltöltés) a jellemző' : 'közepes vízállás'], ['Hordalék lefelé', 'egyre kisebb, gömbölyűbb szemcsék']]} />
        <p className="md-note">A folyó munkavégző képessége az eséstől és a vízhozamtól függ. A felső szakaszon a mélyítés (bevágódás) a jellemző, a középsőn az oldalazás és a szállítás, az alsón a lerakás (feltöltés). A hordalék a szállítás során aprózódik és legömbölyödik.</p>
      </div>
    );
  }
  // kanyarulat fejlődése és lefűződése
  const cut = age > 0.82;
  const w = cut ? 0 : 150 * (1 - age / 0.82) + 14;
  const cx = 300, top = 60 + 20 * (1 - age);
  const loop = `M${cx - w / 2} 210 C${cx - w / 2 - 110} 210 ${cx - 170} ${top} ${cx} ${top} C${cx + 170} ${top} ${cx + w / 2 + 110} 210 ${cx + w / 2} 210`;
  const fill = cut ? Math.min(1, (age - 0.82) / 0.18) : 0;
  return (
    <div>
      <svg viewBox="0 0 600 300" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="300" fill="#dfeccf" />
        {!cut && <path d={`M0 210 L${cx - w / 2} 210 ${loop.slice(loop.indexOf('C'))} L600 210`} fill="none" stroke="#3f86d1" strokeWidth="12" strokeLinecap="round" />}
        {cut && <><path d={`M${cx - 6} 210 ${loop.replace(/^M[^C]+/, '').replace(/^C/, 'C')}`.replace(`M${cx - 6} 210 `, `M${cx} 210 `)} fill="none" stroke={`rgba(63,134,209,${1 - fill * 0.55})`} strokeWidth={12 - fill * 4} />
          <path d="M0 210 L600 210" fill="none" stroke="#3f86d1" strokeWidth="12" strokeLinecap="round" />
          <text x={cx} y={top - 12} textAnchor="middle" fontSize="12" fontWeight="700">morotvató (holtág)</text></>}
        {!cut && <><text x={cx} y={top - 14} textAnchor="middle" fontSize="11" fill="#c0392b">külső ív: rombolás – szakadópart</text>
          <text x={cx} y={top + 34} textAnchor="middle" fontSize="11" fill="#8a6b2a">belső ív: lerakás – övzátony</text>
          <path d={`M${cx - 60} ${top + 44} Q${cx} ${top + 20} ${cx + 60} ${top + 44}`} fill="none" stroke="#e7d39a" strokeWidth="10" opacity=".9" /></>}
        <text x="10" y="290" fontSize="10">{cut ? 'Árvízkor a folyó átvágta a keskeny nyakat, a régi kanyarulat lefűződött.' : 'A kanyarulat egyre jobban kiöblösödik, nyaka egyre keskenyebb.'}</text>
      </svg>
      <div className="md-controls">
        <Seg value={view} onChange={setView} options={[['szakasz', 'Szakaszjelleg'], ['kanyar', 'Kanyarulat, morotvató']]} />
        <Slider label="Eltelt idő" min={0} max={1} step={0.01} value={age} onChange={setAge} fmt={(v) => `${fmt0(v * 100)}%`} />
      </div>
      <p className="md-note">A kanyarulat külső ívén a víz gyorsabb, rombol (szakadópart), a belsőn lassabb, lerakja hordalékát (övzátony). Így a kanyarulatok egyre nagyobbak lesznek és vándorolnak. Ha a nyak átszakad, a levágott kanyarulatból <b>morotvató</b> lesz, amely lassan feltöltődik (pl. a Tisza mentén sok ilyen holtág van).</p>
    </div>
  );
}

// ---------------------------------------------------------------- A szél munkája
export function SzelMunkaja() {
  const [v, setV] = useState(10);
  const clk = useClock(1, 0);
  const move = Math.max(0, v - 5); // kb. 5 m/s felett indul a homok
  const dist = useRef(0);
  const last = useRef(0);
  if (clk.t !== last.current) { dist.current += (clk.t - last.current) * move * move * 0.12; last.current = clk.t; }
  const dx = (dist.current % 520);
  const defl = Math.min(40, dist.current * 0.02);
  const dune = (x0) => `M${x0} 260 L${x0 + 150} 190 Q${x0 + 158} 186 ${x0 + 162} 192 L${x0 + 200} 260 Z`;
  return (
    <div>
      <svg viewBox="0 0 600 300" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="300" fill="#fdf3dc" />
        <path d={`M0 ${260 + defl} L600 ${260 + defl} L600 300 L0 300 Z`} fill="#e2c38a" />
        <path d={`M30 ${260 + defl} L30 ${210} L70 ${205} L70 ${260 + defl} Z`} fill="#a77a52" /><path d="M24 206 L76 200 L74 212 L26 216 Z" fill="#7f5a3a" />
        <text x="50" y="196" textAnchor="middle" fontSize="9">tanúhegy</text>
        <path d={dune(120 + dx)} fill="#e8c88f" stroke="#c9a464" />
        {move > 0 && Array.from({ length: 14 }, (_, i) => { const ph = ((clk.t * (0.6 + move / 8) + i / 14) % 1); const x = 100 + dx + ph * 220; const y = 255 - Math.sin(ph * Math.PI * 3) * 12 * Math.abs(Math.sin(ph * Math.PI * 3)); return <circle key={i} cx={x} cy={Math.min(255, y)} r="2" fill="#a8823f" />; })}
        <text x={120 + dx + 40} y="180" fontSize="10">szél felőli lankás oldal</text>
        <text x={120 + dx + 170} y="225" fontSize="10">meredek szélárnyékos oldal</text>
        <text x="300" y="30" fontSize="13">{'→ '.repeat(Math.max(1, Math.round(v / 4)))}szél: {v} m/s</text>
        {defl > 4 && <text x="140" y={285} fontSize="10">defláció: a felszín lepusztul ({fmt0(defl)} egység)</text>}
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Szélsebesség" min={0} max={25} value={v} onChange={setV} unit=" m/s" />
      </div>
      <Readout rows={[['Homokmozgás', move <= 0 ? 'nincs – gyenge szél' : move < 6 ? 'a szemcsék ugrálva haladnak (szaltáció)' : 'erős homokfúvás'], ['A dűne vándorlása', move <= 0 ? 'áll' : 'a szél irányába vándorol']]} />
      <p className="md-note">A szél a laza, száraz, növényzettel nem kötött felszínen dolgozik. Kifújja a finom szemcséket (<b>defláció</b>), a homokkal csiszolja a sziklákat (szélmarás), a homokot pedig dűnékbe (homokbuckákba) halmozza. A dűne szél felőli oldala lankás, a szélárnyékos oldala meredek, ezért a dűne a szél irányába vándorol. Hazánkban a Nyírség és a Duna–Tisza köze futóhomok-buckáit formálta a szél.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Aprózódás (hőingás)
export function Aprozodas() {
  const [amp, setAmp] = useState(40);
  const clk = useClock(1.5, 0);
  const days = Math.floor(clk.t);
  const phase = clk.t % 1;
  const hot = Math.sin(phase * 2 * Math.PI);
  const dmg = days * (Math.max(0, amp - 10) / 30) ** 2; // a kár a hőingás négyzetével nő, 10 °C alatt elhanyagolható
  const cracks = Math.min(9, Math.floor(dmg / 4));
  const flakes = Math.max(0, Math.floor((dmg - 30) / 6));
  const crackPaths = useMemo(() => Array.from({ length: 9 }, (_, i) => { const x = 170 + i * 30 + (i % 2) * 8; return `M${x} 120 L${x + 6} ${140 + (i % 3) * 10} L${x - 4} ${165 + (i % 4) * 8} L${x + 5} ${185 + (i % 2) * 10}`; }), []);
  const surf = hot > 0 ? `rgb(${200 + 55 * hot}, ${120 - 40 * hot}, 80)` : `rgb(${120 + 40 * hot}, ${150 - 20 * hot}, ${190 - 40 * hot})`;
  return (
    <div>
      <svg viewBox="0 0 600 300" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="300" fill={hot > 0 ? '#fff3d6' : '#26324a'} />
        <circle cx={hot > 0 ? 520 : 80} cy="50" r="22" fill={hot > 0 ? '#ffd34d' : '#e6e6f0'} />
        <rect x="0" y="260" width="600" height="40" fill="#c9a56b" />
        <path d={`M150 260 L150 ${120} Q300 ${100 - 3 * hot * amp / 40} 450 120 L450 260 Z`} fill="#9d8f7a" stroke="#5a4a3a" />
        <path d={`M150 ${120} Q300 ${100 - 3 * hot * amp / 40} 450 120`} fill="none" stroke={surf} strokeWidth="8" opacity=".85" />
        {crackPaths.slice(0, cracks).map((d, i) => <path key={i} d={d} fill="none" stroke="#3a2e22" strokeWidth="1.6" />)}
        {Array.from({ length: Math.min(30, flakes) }, (_, i) => <path key={i} d={`M${130 + (i * 37) % 340} ${255 - (i % 3) * 5} l10 -4 l6 6 l-12 3 z`} fill="#8a7b66" />)}
        <text x="10" y="20" fontSize="12" fill={hot > 0 ? '#333' : '#eee'}>{hot > 0 ? 'Nappal: a felszín felmelegszik és kitágul' : 'Éjszaka: a felszín lehűl és összehúzódik'}</text>
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Napi hőingás" min={5} max={50} value={amp} onChange={setAmp} unit=" °C" />
      </div>
      <Readout rows={[['Eltelt napok', fmt0(days)], ['Repedések', cracks], ['Lehullott törmelék', flakes]]} />
      <p className="md-note">A kőzet rossz hővezető: nappal a külső rétege jobban felmelegszik és kitágul, mint a belseje, éjjel pedig gyorsabban hűl. A sokszor ismétlődő tágulás–összehúzódás repedéseket okoz, a kőzet héjasan leválik, szétesik – ez a hőmérséklet-ingadozás okozta <b>aprózódás</b>. A kőzet csak kisebb darabokra esik, anyaga nem változik (ellentétben a mállással). Legerősebb a nagy napi hőingású sivatagokban.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Fagyaprózódás
export function Fagyaprozodas() {
  const [tmin, setTmin] = useState(-6);
  const [tmax, setTmax] = useState(6);
  const clk = useClock(1.2, 0);
  const st = useRef({ last: 0, frozen: false, cycles: 0, width: 4, pieces: 0 });
  const T = tmin + (tmax - tmin) * (0.5 + 0.5 * Math.sin(clk.t * 2 * Math.PI - Math.PI / 2));
  const s = st.current;
  if (clk.t !== s.last) {
    const fz = T < 0;
    if (fz && !s.frozen) { s.cycles += 1; s.width += 1.3; if (s.width > 16) { s.pieces += 1; s.width = 4; } }
    s.frozen = fz; s.last = clk.t;
  }
  const w = s.width + (T < 0 ? 1.5 : 0);
  return (
    <div>
      <svg viewBox="0 0 600 300" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="300" fill={T < 0 ? '#e8f1fb' : '#f3f7ee'} />
        <path d="M100 280 L100 60 L330 40 L330 280 Z" fill="#8f8577" stroke="#5a4a3a" />
        <path d={`M215 50 L${215 + w} 50 L${212 + w * 0.4} 170 L211 170 Z`} fill="#f3f7ee" stroke="#3a2e22" />
        <path d={`M${215 + 1} 90 L${215 + w - 1} 90 L${212 + w * 0.4} 168 L212 168 Z`} fill={T < 0 ? '#e6f4ff' : '#5b9bd5'} stroke={T < 0 ? '#9cc3e6' : 'none'} />
        {T < 0 && <text x={235 + w} y="120" fontSize="11" fill="#1d4f91">jég: kb. 9%-kal nagyobb térfogat → feszíti a repedést</text>}
        <path d={`M330 280 L${330 + 30 + s.pieces * 8} 280 L330 ${280 - Math.min(90, s.pieces * 10)} Z`} fill="#a99c88" />
        {s.pieces > 0 && <text x="350" y="270" fontSize="10">törmeléklejtő</text>}
        <text x="460" y="60" fontSize="28" fontWeight="800" fill={T < 0 ? '#1d4f91' : '#c0392b'}>{fmt1(T)} °C</text>
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Éjszakai minimum" min={-20} max={10} value={tmin} onChange={(v) => { setTmin(v); if (tmax < v) setTmax(v); }} unit=" °C" />
        <Slider label="Nappali maximum" min={tmin} max={20} value={tmax} onChange={setTmax} unit=" °C" />
      </div>
      <Readout rows={[['Fagyás–olvadás ciklusok', s.cycles], ['Leválott kőzetdarabok', s.pieces], ['Hatás', tmin >= 0 ? 'nincs fagyás – nem aprózódik' : tmax <= 0 ? 'tartós fagy – lassú (a jég nem olvad fel újra)' : 'gyors: a hőmérséklet gyakran ingadozik 0 °C körül']]} />
      <p className="md-note">A kőzet repedéseibe beszivárgó víz megfagyva kb. 9%-kal kitágul, és feszíti a repedést. Olvadáskor a víz mélyebbre jut, a következő fagyáskor tovább tágítja – végül a kőzetdarab leválik. A <b>fagyaprózódás</b> ott a leggyorsabb, ahol a hőmérséklet gyakran ingadozik 0 °C körül: a magashegységekben és a mérsékelt övezet telén. A lehulló darabokból a lejtők lábánál törmeléklejtő halmozódik fel.</p>
    </div>
  );
}
