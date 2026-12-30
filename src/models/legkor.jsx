// Légkör és éghajlat modelljei: a légkör szerkezete, szél és légkörzés, frontok, csapadékképződés és főn,
// éghajlati elemek (hőmérséklet járása, éghajlati diagram), a Föld éghajlati övezetei (besugárzás).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Slider, Seg, PlayBtn, useClock, deg, fmt1, fmt0, Readout } from './ui.jsx';
import { declination, dayLength } from './kozmikus.jsx';

// ---------------------------------------------------------------- A légkör szerkezete
export function LegkorSzerkezet() {
  const [lat, setLat] = useState(45);
  const [h, setH] = useState(10);
  const tp = 17 - (Math.abs(lat) / 90) * 9; // a troposzféra vastagsága: az Egyenlítőnél ~17, a sarkoknál ~8 km
  const prof = [[0, 15], [tp, 15 - tp * 6.5], [20, 15 - tp * 6.5], [32, -44.5], [47, -2.5], [51, -2.5], [71, -58.5], [85, -86], [100, -78], [110, -33], [120, 87]];
  const T = (z) => { for (let i = 1; i < prof.length; i++) if (z <= prof[i][0]) { const [z0, t0] = prof[i - 1], [z1, t1] = prof[i]; return t0 + ((z - z0) / (z1 - z0)) * (t1 - t0); } return 87; };
  const layer = h <= tp ? 'troposzféra' : h <= 50 ? 'sztratoszféra' : h <= 85 ? 'mezoszféra' : 'termoszféra';
  const X = (t) => 60 + ((t + 100) / 200) * 380, Y = (z) => 380 - (z / 120) * 360;
  const bands = [[0, tp, '#d7ecff', 'Troposzféra'], [tp, 50, '#e6e2ff', 'Sztratoszféra'], [50, 85, '#f2e4f2', 'Mezoszféra'], [85, 120, '#ffe9df', 'Termoszféra']];
  return (
    <div>
      <svg viewBox="0 0 560 400" className="md-svg" style={{ maxWidth: 600 }} onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); const z = (380 - ((e.clientY - r.top) / r.height) * 400) / 3; setH(Math.max(0, Math.min(120, Math.round(z)))); }}>
        {bands.map(([a, b, c, n]) => <g key={n}><rect x="60" y={Y(b)} width="380" height={Y(a) - Y(b)} fill={c} /><text x="446" y={(Y(a) + Y(b)) / 2 + 4} fontSize="12" fontWeight="700">{n}</text></g>)}
        <rect x="60" y={Y(35)} width="380" height={Y(20) - Y(35)} fill="#9ad0a0" opacity=".45" /><text x="66" y={Y(27)} fontSize="10">ózonréteg (kb. 20–35 km)</text>
        <path d={Array.from({ length: 121 }, (_, z) => `${z ? 'L' : 'M'}${X(T(z)).toFixed(1)} ${Y(z).toFixed(1)}`).join(' ')} fill="none" stroke="#c0392b" strokeWidth="2.5" />
        {[-80, -40, 0, 40, 80].map((t) => <g key={t}><line x1={X(t)} y1="20" x2={X(t)} y2="380" stroke="#999" strokeWidth=".4" /><text x={X(t)} y="395" textAnchor="middle" fontSize="10">{t} °C</text></g>)}
        {[0, 20, 40, 60, 80, 100, 120].map((z) => <text key={z} x="54" y={Y(z) + 4} textAnchor="end" fontSize="10">{z} km</text>)}
        <text x="70" y={Y(tp * 0.45)} fontSize="11">☁ felhők, időjárás</text><text x="250" y={Y(10.5)} fontSize="11">✈</text>
        <text x="70" y={Y(80)} fontSize="11">☄ meteorok felizzanak</text><text x="70" y={Y(104)} fontSize="11">🌌 sarki fény</text>
        <line x1="60" x2="440" y1={Y(h)} y2={Y(h)} stroke="#1d4f91" strokeWidth="1.5" strokeDasharray="5 3" /><circle cx={X(T(h))} cy={Y(h)} r="5" fill="#1d4f91" />
      </svg>
      <div className="md-controls">
        <Slider label="Magasság (vagy kattints a rajzra)" min={0} max={120} value={h} onChange={setH} unit=" km" />
        <Slider label="Földrajzi szélesség" min={0} max={90} value={lat} onChange={setLat} unit="°" />
      </div>
      <Readout rows={[['Légköri réteg', layer], ['Hőmérséklet', `${fmt0(T(h))} °C`], ['Légnyomás (kb.)', `${h > 60 ? '< 1' : fmt0(1013 * Math.exp(-h / 8.4))} hPa`], ['A troposzféra vastagsága itt', `kb. ${fmt0(tp)} km`]]} />
      <p className="md-note">A troposzférában a hőmérséklet felfelé 100 méterenként átlagosan 0,65 °C-kal csökken; itt zajlik az időjárás. A sztratoszférában az ózonréteg elnyeli a Nap ultraibolya sugárzását, ezért felfelé melegszik. A légnyomás kb. 5,5 km-enként feleződik.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Szél és légkörzés
export function SzelModel() {
  const [dp, setDp] = useState(20);
  const [cor, setCor] = useState(true);
  const [hem, setHem] = useState('E');
  const clk = useClock(1, 0);
  const parts = useRef(null);
  const L = [180, 170], H = [420, 170], S = 110;
  const field = (x, y) => {
    const gl = (cx, cy, a) => { const dx = x - cx, dy = y - cy, e = a * Math.exp(-(dx * dx + dy * dy) / (S * S)); return [(-2 * dx / (S * S)) * e, (-2 * dy / (S * S)) * e]; };
    const [ax, ay] = gl(L[0], L[1], -1), [bx, by] = gl(H[0], H[1], 1);
    let vx = -(ax + bx), vy = -(ay + by); // a nagyobb nyomás felől a kisebb felé
    if (cor) { const a = (hem === 'E' ? 70 : -70) * deg; // É-on jobbra, D-en balra térít (képernyőn y lefelé nő)
      const c = Math.cos(a), s = Math.sin(a); [vx, vy] = [vx * c - vy * s, vx * s + vy * c]; }
    return [vx, vy];
  };
  if (!parts.current) parts.current = Array.from({ length: 140 }, (_, i) => [((i * 97) % 600), ((i * 53) % 340), 0]);
  const k = 1800 * (dp / 20);
  parts.current.forEach((p) => { const [vx, vy] = field(p[0], p[1]); p[0] += vx * k * 0.016; p[1] += vy * k * 0.016; p[2] += 1;
    if (p[0] < 0 || p[0] > 600 || p[1] < 0 || p[1] > 340 || p[2] > 260 || Math.hypot(p[0] - L[0], p[1] - L[1]) < 8) { p[0] = Math.random() * 600; p[1] = Math.random() * 340; p[2] = 0; } });
  void clk.t; // képkockánként újrarajzol
  const arrows = [];
  for (let x = 30; x < 600; x += 45) for (let y = 25; y < 340; y += 45) { const [vx, vy] = field(x, y); const m = Math.hypot(vx, vy); if (m < 1e-5) continue; const l = Math.min(18, m * 9000 * (dp / 20)); arrows.push([x, y, (vx / m) * l, (vy / m) * l]); }
  return (
    <div>
      <svg viewBox="0 0 600 340" className="md-svg" style={{ maxWidth: 640 }}>
        <defs><marker id="wa" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#1d4f91" /></marker></defs>
        {[30, 60, 90].map((r) => <g key={r}><circle cx={L[0]} cy={L[1]} r={r} fill="none" stroke="#c0392b" strokeWidth=".8" /><circle cx={H[0]} cy={H[1]} r={r} fill="none" stroke="#1d4f91" strokeWidth=".8" /></g>)}
        <text x={L[0]} y={L[1] + 8} textAnchor="middle" fontSize="26" fontWeight="800" fill="#c0392b">A</text><text x={L[0]} y={L[1] + 24} textAnchor="middle" fontSize="10">alacsony nyomás (ciklon)</text>
        <text x={H[0]} y={H[1] + 8} textAnchor="middle" fontSize="26" fontWeight="800" fill="#1d4f91">M</text><text x={H[0]} y={H[1] + 24} textAnchor="middle" fontSize="10">magas nyomás (anticiklon)</text>
        {arrows.map(([x, y, dx, dy], i) => <line key={i} x1={x} y1={y} x2={x + dx} y2={y + dy} stroke="#1d4f91" strokeWidth="1.2" markerEnd="url(#wa)" opacity=".75" />)}
        {parts.current.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="1.6" fill="#555" opacity=".6" />)}
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Légnyomás-különbség" min={2} max={40} value={dp} onChange={setDp} unit=" hPa" />
        <label className="check"><input type="checkbox" checked={cor} onChange={(e) => setCor(e.target.checked)} /> Eltérítő erő (Coriolis)</label>
        <Seg value={hem} onChange={setHem} options={[['E', 'Északi félteke'], ['D', 'Déli félteke']]} />
      </div>
      <p className="md-note">A szél a magasabb légnyomású hely felől az alacsonyabb felé fúj, annál erősebben, minél nagyobb a nyomáskülönbség. A Föld forgása miatti eltérítő erő az északi félgömbön jobbra, a délin balra téríti: ezért a ciklon az északi félgömbön az óramutatóval ellentétesen, befelé örvénylik, az anticiklon az óramutató irányában, kifelé.</p>
      <h4 className="md-h">Az általános légkörzés</h4>
      <Legkorzes />
    </div>
  );
}

function Legkorzes() {
  const clk = useClock(0.25, 0);
  const belts = [[90, 'sarki magas nyomás', '#1d4f91'], [60, 'mérsékelt övi alacsony nyomás', '#c0392b'], [30, 'térítői magas nyomás', '#1d4f91'], [0, 'egyenlítői alacsony nyomás', '#c0392b'], [-30, 'térítői magas nyomás', '#1d4f91'], [-60, 'mérsékelt övi alacsony nyomás', '#c0392b']];
  const winds = [[75, -1, 'sarki keleti szelek'], [45, 1, 'nyugati szelek'], [15, -1, 'északkeleti passzát'], [-15, -1, 'délkeleti passzát'], [-45, 1, 'nyugati szelek'], [-75, -1, 'sarki keleti szelek']];
  const R = 140, cx = 300, cy = 165;
  const off = (clk.t % 1) * 24;
  return (
    <div>
      <svg viewBox="0 0 700 330" className="md-svg" style={{ maxWidth: 720 }}>
        <circle cx={cx} cy={cy} r={R} fill="#cfe6f7" stroke="#5a7896" />
        {belts.map(([f, n, c]) => { const y = cy - R * Math.sin(f * deg), w = R * Math.cos(f * deg);
          return <g key={`${f}${n}`}><line x1={cx - w} y1={y} x2={cx + w} y2={y} stroke={c} strokeWidth="2" opacity=".7" /><text x={cx + R + 8} y={y + 4} fontSize="10" fill={c}>{f >= 0 ? `${f}° É` : `${-f}° D`} – {n}</text></g>; })}
        {winds.map(([f, dir, n]) => { const y = cy - R * Math.sin(f * deg), w = R * Math.cos(f * deg) * 0.8; const eq = f > 0 ? 1 : -1; // a passzátok az Egyenlítő felé tartanak
          return [-0.5, 0, 0.5].map((s, i) => { const x0 = cx + s * w + ((dir * off) % 20); const dy = (f === 15 || f === -15) ? eq * 6 : (f === 45 || f === -45 ? -eq * 6 : eq * 5);
            return <line key={`${n}${i}`} x1={x0 - dir * 16} y1={y - dy} x2={x0 + dir * 16} y2={y + dy} stroke="#e8590c" strokeWidth="2" markerEnd="url(#wa2)" />; }); })}
        <defs><marker id="wa2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#e8590c" /></marker></defs>
        {winds.map(([f, , n]) => <text key={`${n}${f}`} x={cx - R - 8} y={cy - R * Math.sin(f * deg) + 4} textAnchor="end" fontSize="10" fill="#7a3207">{n} →</text>)}
      </svg>
      <PlayBtn playing={clk.playing} onClick={clk.toggle} />
      <p className="md-note">Az Egyenlítőnél a felmelegedő levegő felemelkedik (egyenlítői alacsony nyomás, sok csapadék), a térítők környékén leszáll (térítői magas nyomás, sivatagok). A felszínen a térítőktől az Egyenlítő felé a <b>passzátszelek</b>, a mérsékelt övben a <b>nyugati szelek</b>, a sarkvidéken a sarki keleti szelek fújnak. A nyomásövek az év során a Nappal együtt északra-délre vándorolnak.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Frontok
export function Frontok() {
  const [type, setType] = useState('hideg');
  const clk = useClock(0.06, 0.35);
  const pos = ((clk.t % 1.3) - 0.15); // a front helyzete 0..1 között halad balról jobbra
  const fx = 60 + pos * 480;
  const station = 360;
  const cold = type === 'hideg';
  // a hideg levegő ék alakja
  const wedge = cold
    ? `M${fx - 170} 300 L${fx - 170} 120 Q${fx - 40} 130 ${fx} 300 Z`
    : `M${fx + 260} 300 L${fx + 260} 150 Q${fx + 80} 260 ${fx} 300 Z`;
  const rel = station - fx; // >0: a front még nem érte el az állomást
  const now = cold
    ? (rel > 60 ? ['meleg, párás levegő', 'gomolyfelhők gyűlnek'] : rel > -40 ? ['heves zápor, zivatar, viharos szél', 'zivatarfelhő (cumulonimbus)'] : ['lehűlés, kitisztul az ég', 'élénk, hűvös szél'])
    : (rel > 240 ? ['hideg levegő, magas pehelyfelhők', 'pehely- és fátyolfelhők'] : rel > 0 ? ['tartós, csendes eső', 'rétegfelhő (nimbostratus)'] : ['felmelegedés, enyhe idő', 'szakadozott felhőzet']);
  return (
    <div>
      <svg viewBox="0 0 600 320" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="300" fill={cold ? '#fff2e0' : '#e4f0fb'} />
        <path d={wedge} fill={cold ? '#9fc7ec' : '#9fc7ec'} opacity=".85" />
        <text x={cold ? Math.max(20, fx - 160) : Math.min(470, fx + 120)} y="290" fontSize="12" fontWeight="700" fill="#1d4f91">hideg levegő</text>
        <text x={cold ? Math.min(480, fx + 40) : Math.max(20, fx - 150)} y="290" fontSize="12" fontWeight="700" fill="#b0461a">meleg levegő</text>
        {cold ? (
          <g transform={`translate(${fx + 10} 0)`}>
            <path d="M-30 200 Q-40 120 -10 90 Q0 40 40 50 Q80 30 90 70 Q120 90 100 130 Q110 190 80 200 Z" fill="#f3f3f5" stroke="#8a8f99" />
            <path d="M-20 52 L110 40" stroke="#8a8f99" strokeWidth="6" strokeLinecap="round" />
            {[0, 15, 30, 45, 60].map((x) => <line key={x} x1={x} y1="205" x2={x - 8} y2="295" stroke="#3f86d1" strokeWidth="2" />)}
          </g>
        ) : (
          <g>
            {[[fx + 230, 50, 'pehelyfelhő'], [fx + 160, 85, 'fátyolfelhő'], [fx + 90, 135, 'lepelfelhő'], [fx + 30, 185, 'rétegfelhő']].map(([x, y, n]) => (
              <g key={n}><ellipse cx={x} cy={y} rx="55" ry="10" fill="#f3f3f5" stroke="#8a8f99" /><text x={x} y={y + 22} textAnchor="middle" fontSize="9">{n}</text></g>))}
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={fx + 5 + i * 9} y1="198" x2={fx + i * 9} y2="295" stroke="#3f86d1" strokeWidth="1.2" />)}
          </g>
        )}
        <line x1={fx} y1="300" x2={fx} y2="306" stroke="#333" />
        <rect x="0" y="300" width="600" height="20" fill="#6b8e4e" />
        <g transform={`translate(${station} 300)`}><rect x="-9" y="-18" width="18" height="18" fill="#c98a5a" /><path d="M-12 -18 L0 -30 L12 -18 Z" fill="#8a4a2a" /><text y="15" textAnchor="middle" fontSize="9" fill="#fff">állomás</text></g>
        <text x="10" y="18" fontSize="11">{cold ? 'A hideg levegő ék alakban a meleg alá nyomul, és gyorsan felemeli.' : 'A meleg levegő lassan felsiklik a hideg levegő lapos ékére.'}</text>
      </svg>
      <div className="md-controls">
        <Seg value={type} onChange={(v) => { setType(v); clk.setT(0.35); }} options={[['hideg', 'Hidegfront'], ['meleg', 'Melegfront']]} />
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
      </div>
      <Readout rows={[['Az állomáson most', now[0]], ['Felhőzet', now[1]]]} />
      <p className="md-note">{cold
        ? 'Hidegfront: a betörő hideg levegő meredeken emeli fel a meleget, ezért gomolyfelhők, zivatarfelhők, rövid, heves záporok és viharos szél kísérik; átvonulása után lehűl és kitisztul az idő.'
        : 'Melegfront: a meleg levegő lassan siklik fel a hidegre; érkezését napokkal korábban magas pehely- és fátyolfelhők jelzik, majd széles sávban tartós, csendes eső esik; utána felmelegszik az idő.'}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Csapadékképződés és főn
export function Csapadek() {
  const [t0, setT0] = useState(20);
  const [td, setTd] = useState(10);
  const [H, setH] = useState(2500);
  const clk = useClock(0.12, 0);
  const lcl = Math.max(0, 125 * (t0 - td)); // kondenzációs szint (m), közelítés
  const tTop = H <= lcl ? t0 - H / 100 : t0 - lcl / 100 - ((H - lcl) * 0.5) / 100;
  const tEnd = tTop + H / 100;
  const s = clk.t % 1; // 0..1 a parcella útja
  const X = (u) => 40 + u * 520, Y = (z) => 300 - (z / 4500) * 260;
  const mtn = (u) => (u < 0.3 ? 0 : u < 0.5 ? ((u - 0.3) / 0.2) * H : u < 0.7 ? ((0.7 - u) / 0.2) * H : 0);
  const z = mtn(s) + 80;
  const tNow = s <= 0.5 ? (mtn(s) <= lcl ? t0 - mtn(s) / 100 : t0 - lcl / 100 - ((mtn(s) - lcl) * 0.5) / 100) : tTop + (H - mtn(s)) / 100;
  const cloud = H > lcl;
  return (
    <div>
      <svg viewBox="0 0 600 320" className="md-svg" style={{ maxWidth: 640 }}>
        <rect width="600" height="320" fill="#eaf4fc" />
        {cloud && Array.from({ length: 7 }, (_, i) => { const zc = lcl + ((H - lcl) * (i + 0.5)) / 7; const u = 0.3 + (zc / H) * 0.2; const r = Math.max(16, Math.min(40, (H - lcl) / 60));
          return <ellipse key={`c${i}`} cx={X(u) - r * 0.7} cy={Y(zc) - 4} rx={r * 1.3} ry={r * 0.75} fill="#fff" stroke="#b8c4d0" />; })}
        {cloud && Array.from({ length: 10 }, (_, i) => { const zc = lcl + ((H - lcl) * (i + 0.5)) / 10; const u = 0.3 + (zc / H) * 0.2; const x = X(u) - 30;
          return <line key={`r${i}`} x1={x} y1={Y(lcl) + 6} x2={x - 6} y2={Y(Math.max(0, mtn((x - 6 - 40) / 520))) - 2} stroke="#3f86d1" strokeWidth="1.3" />; })}
        <path d={`M${X(0)} 300 L${X(0.3)} 300 L${X(0.5)} ${Y(H)} L${X(0.7)} 300 L${X(1)} 300 L${X(1)} 320 L${X(0)} 320 Z`} fill="#8a6b4a" />
        <line x1={X(0)} x2={X(1)} y1={Y(lcl)} y2={Y(lcl)} stroke="#555" strokeDasharray="5 4" /><text x={X(0)} y={Y(lcl) - 4} fontSize="10">kondenzációs szint (felhőalap) ≈ {fmt0(lcl)} m</text>
        <circle cx={X(s)} cy={Y(z)} r="9" fill="#e8590c" stroke="#fff" /><text x={X(s) + 12} y={Y(z) + 4} fontSize="11" fontWeight="700">{fmt1(tNow)} °C</text>
        <text x={X(0.02)} y="292" fontSize="11">→ szél</text>
        <text x={X(0.08)} y="40" fontSize="10">szél felőli oldal: emelkedés, hűlés, felhő, csapadék</text>
        <text x={X(0.53)} y="60" fontSize="10">szélárnyékos oldal: leszálló, felmelegedő, száraz főn</text>
      </svg>
      <div className="md-controls">
        <PlayBtn playing={clk.playing} onClick={clk.toggle} />
        <Slider label="Hőmérséklet a hegy lábánál" min={0} max={35} value={t0} onChange={(v) => { setT0(v); if (td > v) setTd(v); }} unit=" °C" />
        <Slider label="Harmatpont" min={-10} max={t0} value={td} onChange={setTd} unit=" °C" />
        <Slider label="A hegység magassága" min={500} max={4000} step={100} value={H} onChange={setH} unit=" m" />
      </div>
      <Readout rows={[['Felhőképződés', cloud ? `kb. ${fmt0(lcl)} m-től` : 'nincs (a levegő nem hűl a harmatpontig)'], ['Hőmérséklet a csúcson', `${fmt1(tTop)} °C`], ['Hőmérséklet a túloldali lábnál', `${fmt1(tEnd)} °C`], ['Különbség (főnhatás)', `${tEnd - t0 > 0 ? '+' : ''}${fmt1(tEnd - t0)} °C`]]} />
      <p className="md-note">A felemelkedő levegő kitágul és hűl: amíg nem telített, 100 méterenként kb. 1 °C-kal. Amikor eléri a <b>harmatpontot</b>, a pára a kicsapódási magokon vízcseppekké sűrűsödik: felhő, majd csapadék lesz. Ekkor a felszabaduló hő miatt már csak kb. 0,5 °C-kal hűl 100 méterenként. A hegy túloldalán leszálló, száraz levegő 100 méterenként 1 °C-kal melegszik: ez a meleg, száraz bukószél a <b>főn</b>.</p>
    </div>
  );
}

// ---------------------------------------------------------------- Éghajlati elemek
const CLIMS = {
  kont: ['Mérsékelt övi, mérsékelten szárazföldi (pl. Kárpát-medence)', [-1, 1, 6, 11, 16, 19, 21, 21, 16, 11, 5, 1], [35, 32, 35, 42, 60, 70, 55, 55, 45, 40, 50, 45]],
  ocean: ['Óceáni (pl. Nyugat-Európa partvidéke)', [5, 5, 7, 9, 13, 16, 18, 18, 15, 12, 8, 6], [80, 60, 60, 55, 55, 55, 60, 65, 65, 80, 85, 85]],
  medit: ['Mediterrán (télen esős)', [8, 9, 11, 14, 18, 22, 25, 25, 22, 17, 13, 9], [80, 75, 65, 60, 35, 15, 10, 20, 65, 110, 110, 95]],
  szav: ['Szavanna (nyáron esős, forró övezet)', [26, 27, 28, 28, 27, 25, 24, 25, 26, 27, 27, 26], [5, 10, 30, 80, 140, 180, 200, 200, 150, 70, 15, 5]],
  sivatag: ['Forró övezeti sivatag', [15, 17, 20, 25, 29, 32, 33, 33, 31, 26, 21, 16], [3, 2, 3, 1, 1, 0, 0, 0, 0, 1, 2, 3]],
  tajga: ['Hideg mérsékelt, szélsőségesen szárazföldi (tajga)', [-38, -33, -20, -5, 7, 16, 19, 15, 6, -8, -27, -36], [8, 6, 5, 8, 15, 30, 40, 38, 22, 15, 12, 9]],
};
const HM = ['J', 'F', 'M', 'Á', 'M', 'J', 'J', 'A', 'Sz', 'O', 'N', 'D'];

export function EghajlatiElemek() {
  const [tmin, setTmin] = useState(12);
  const [tmax, setTmax] = useState(27);
  const [c, setC] = useState('kont');
  const daily = (hh) => { const x = ((hh - 5) / 24) * 2 * Math.PI; // min hajnalban (~5 óra), max kora délután (~14 óra)
    const w = hh >= 5 && hh <= 14 ? Math.sin(((hh - 5) / 9) * Math.PI / 2) : hh > 14 ? Math.cos(((hh - 14) / 15) * Math.PI / 2) : Math.cos(((hh + 10) / 15) * Math.PI / 2); void x;
    return tmin + (tmax - tmin) * Math.max(0, w); };
  const avg = Array.from({ length: 24 }, (_, i) => daily(i + 0.5)).reduce((a, b) => a + b, 0) / 24;
  const [name, T, P] = CLIMS[c];
  const tAvg = T.reduce((a, b) => a + b, 0) / 12, pSum = P.reduce((a, b) => a + b, 0);
  const ty = (t) => 150 - t * 3.2, py = (p) => 150 - (p / 2) * 3.2; // klímadiagram: 10 °C ~ 20 mm
  return (
    <div>
      <h4 className="md-h">A hőmérséklet napi járása</h4>
      <svg viewBox="0 0 600 200" className="md-svg" style={{ maxWidth: 640 }}>
        {[0, 6, 12, 18, 24].map((hh) => <g key={hh}><line x1={40 + hh * 22} y1="15" x2={40 + hh * 22} y2="175" stroke="#ccc" /><text x={40 + hh * 22} y="190" textAnchor="middle" fontSize="10">{hh} óra</text></g>)}
        <path d={Array.from({ length: 97 }, (_, i) => { const hh = i / 4; return `${i ? 'L' : 'M'}${(40 + hh * 22).toFixed(1)} ${(170 - (daily(hh) + 10) * 3.4).toFixed(1)}`; }).join(' ')} fill="none" stroke="#c0392b" strokeWidth="2.5" />
        <line x1="40" x2="568" y1={170 - (avg + 10) * 3.4} y2={170 - (avg + 10) * 3.4} stroke="#1d4f91" strokeDasharray="6 4" /><text x="572" y={174 - (avg + 10) * 3.4} fontSize="10" textAnchor="end" fill="#1d4f91">napi közép</text>
      </svg>
      <div className="md-controls">
        <Slider label="Napi legalacsonyabb hőmérséklet" min={-20} max={30} value={tmin} onChange={(v) => { setTmin(v); if (tmax < v) setTmax(v); }} unit=" °C" />
        <Slider label="Napi legmagasabb hőmérséklet" min={tmin} max={45} value={tmax} onChange={setTmax} unit=" °C" />
      </div>
      <Readout rows={[['Napi középhőmérséklet', `${fmt1(avg)} °C`], ['Napi hőingás', `${fmt0(tmax - tmin)} °C`]]} />
      <p className="md-note">A legalacsonyabb hőmérséklet napkelte körül, a legmagasabb kora délután mérhető, mert a felszín addig több hőt kap, mint amennyit kisugároz. A <b>napi hőingás</b> a legmagasabb és legalacsonyabb érték különbsége: sivatagban és derült időben nagy, tengerparton és felhős időben kicsi.</p>
      <h4 className="md-h">Éghajlati diagram</h4>
      <select className="input" value={c} onChange={(e) => setC(e.target.value)}>{Object.entries(CLIMS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select>
      <svg viewBox="0 0 600 260" className="md-svg mt-s" style={{ maxWidth: 640 }}>
        <line x1="60" x2="540" y1={ty(0)} y2={ty(0)} stroke="#888" />
        {[-40, -20, 0, 20, 40].map((t) => <text key={t} x="54" y={ty(t) + 4} textAnchor="end" fontSize="10" fill="#c0392b">{t} °C</text>)}
        {[0, 40, 80, 120, 160, 200].map((p) => <text key={p} x="546" y={py(p) + 4} fontSize="10" fill="#1d4f91">{p} mm</text>)}
        {P.map((p, i) => <rect key={i} x={66 + i * 39.5} y={py(p)} width="28" height={Math.max(0, ty(0) - py(p))} fill="#5b9bd5" opacity=".75" />)}
        <path d={T.map((t, i) => `${i ? 'L' : 'M'}${80 + i * 39.5} ${ty(t)}`).join(' ')} fill="none" stroke="#c0392b" strokeWidth="2.5" />
        {HM.map((m, i) => <text key={i} x={80 + i * 39.5} y="252" textAnchor="middle" fontSize="10">{m}</text>)}
      </svg>
      <Readout rows={[['Évi középhőmérséklet', `${fmt1(tAvg)} °C`], ['Évi közepes hőingás', `${fmt0(Math.max(...T) - Math.min(...T))} °C`], ['Évi csapadékösszeg', `kb. ${fmt0(pSum)} mm`], ['Legcsapadékosabb hónap', ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'][P.indexOf(Math.max(...P))]]]} />
      <p className="md-note">Jellegzetes, kerekített (szemléltető) értékek – nem egy konkrét állomás mért adatsora. Az <b>évi közepes hőingás</b> a legmelegebb és a leghidegebb hónap középhőmérsékletének különbsége: a tengertől távolodva nő (óceáni → szárazföldi éghajlat).</p>
    </div>
  );
}

// ---------------------------------------------------------------- A Föld éghajlati övezetei (besugárzás)
export function FoldEghajlat() {
  const [lat, setLat] = useState(47.5);
  const [n, setN] = useState(172);
  const dec = declination(n);
  const h = Math.max(0, 90 - Math.abs(lat - dec));
  const phi = lat * deg, d = dec * deg;
  const x = -Math.tan(phi) * Math.tan(d);
  const H0 = x <= -1 ? Math.PI : x >= 1 ? 0 : Math.acos(x);
  const Q = (H0 * Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.sin(H0)) / Math.PI; // napi besugárzás az egyenlítői napéjegyenlőséghez viszonyítva (=1/π)
  const rel = Q * Math.PI;
  const zone = Math.abs(lat) < 23.44 ? 'forró övezet' : Math.abs(lat) < 66.56 ? 'mérsékelt övezet' : 'hideg övezet';
  const beamW = 60, spread = h > 0.5 ? beamW / Math.sin(h * deg) : 999;
  const R = 120, cx = 140, cy = 150;
  return (
    <div>
      <div className="md-row">
        <svg viewBox="0 0 300 300" className="md-svg" style={{ maxWidth: 300 }}>
          <circle cx={cx} cy={cy} r={R} fill="#e9f2ea" stroke="#5a7896" />
          {[[66.56, 90, '#cfe3f5'], [23.44, 66.56, '#cfe8c8'], [-23.44, 23.44, '#fbd9a6'], [-66.56, -23.44, '#cfe8c8'], [-90, -66.56, '#cfe3f5']].map(([a, b, c2]) => {
            const ya = cy - R * Math.sin(a * deg), yb = cy - R * Math.sin(b * deg);
            return <rect key={a} x={cx - R} y={yb} width={2 * R} height={ya - yb} fill={c2} clipPath="url(#gl)" />; })}
          <defs><clipPath id="gl"><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
          <line x1={cx - R * Math.cos(lat * deg)} x2={cx + R * Math.cos(lat * deg)} y1={cy - R * Math.sin(lat * deg)} y2={cy - R * Math.sin(lat * deg)} stroke="#e8590c" strokeWidth="2.5" />
          <text x="10" y="20" fontSize="10">hideg · mérsékelt · forró övezet</text>
        </svg>
        <svg viewBox="0 0 300 220" className="md-svg" style={{ maxWidth: 320 }}>
          <rect x="0" y="170" width="300" height="50" fill="#8a6b4a" />
          {h > 0.5 && <g transform={`rotate(${-(90 - h)} 150 170)`}><rect x={150 - beamW / 2} y="10" width={beamW} height="160" fill="#ffd34d" opacity=".55" /></g>}
          {h > 0.5 && <line x1={150 - Math.min(140, spread / 2)} x2={150 + Math.min(140, spread / 2)} y1="171" y2="171" stroke="#e8590c" strokeWidth="5" />}
          <text x="8" y="16" fontSize="10">Ugyanaz a napsugárnyaláb {h > 0.5 ? `${fmt1(spread / beamW)}× akkora felületre jut` : 'nem éri el a felszínt'}</text>
        </svg>
      </div>
      <div className="md-controls">
        <Slider label="Földrajzi szélesség" min={-90} max={90} step={0.5} value={lat} onChange={setLat} fmt={(v) => `${fmt1(Math.abs(v))}° ${v >= 0 ? 'É' : 'D'}`} />
        <Slider label="Nap az évben" min={1} max={365} value={n} onChange={setN} fmt={(v) => `${v}. nap`} />
      </div>
      <Readout rows={[['Szoláris éghajlati övezet', zone], ['Delelési magasság', h > 0 ? `${fmt1(h)}°` : 'a Nap nem kel fel'], ['Nappal hossza', `${fmt1(dayLength(lat, dec))} óra`], ['Napi besugárzás (Egyenlítő, napéjegyenlőség = 100%)', `${fmt0(rel * 100)}%`]]} />
      <p className="md-note">Minél kisebb szögben érkeznek a napsugarak, annál nagyobb felületen oszlik el ugyanaz az energia, és annál hosszabb az út a légkörben. Ezért csökken a felmelegedés az Egyenlítőtől a sarkok felé: így alakulnak ki a <b>szoláris éghajlati övezetek</b> (forró, mérsékelt, hideg). A valódi éghajlati övezeteket ezen felül a tengertől való távolság, a domborzat és a tengeráramlások is alakítják.</p>
    </div>
  );
}
