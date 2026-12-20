// Időszakos, visszafogott díszítés a kezdőlapon: a dátumtól függően egy kis ikon és egy rövid üdvözlet.
// Ha éppen nincs ünnepi időszak, null – ilyenkor semmi sem jelenik meg.

const Fenyo = () => {
  // fenyőág tobozokkal és egy piros bogyóval
  const tus = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8; const x = 8 + t * 46; const y = 30 - t * 18;
    const l = 8 - t * 3;
    tus.push(<path key={`a${i}`} d={`M${x} ${y} q-2 -${l * 0.6} -${l * 0.55} -${l}`} />, <path key={`b${i}`} d={`M${x} ${y} q${l * 0.7} ${l * 0.2} ${l} ${l * 0.55}`} />);
  }
  return (
    <svg viewBox="0 0 64 44" aria-hidden="true">
      <g fill="none" stroke="#2F5D34" strokeWidth="1.6" strokeLinecap="round">
        <path d="M5 32 Q30 22 58 10" strokeWidth="2" stroke="#5B3A1E" />
        {tus}
      </g>
      <g fill="#7A4A22" stroke="#5B3A1E" strokeWidth=".8">
        <ellipse cx="24" cy="34" rx="4.2" ry="6" transform="rotate(-20 24 34)" />
        <ellipse cx="32" cy="33" rx="3.6" ry="5.2" transform="rotate(15 32 33)" />
      </g>
      <circle cx="40" cy="26" r="2.6" fill="#B3121C" />
    </svg>
  );
};
const Kokarda = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="17" fill="#2E7D32" /><circle cx="20" cy="20" r="12" fill="#FFFFFF" /><circle cx="20" cy="20" r="7" fill="#C62828" />
  </svg>
);
const Toll = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#C9A042" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M32 6C20 8 12 16 9 30l4-2c2-6 6-11 12-14" /><path d="M9 30l-3 5" /><path d="M14 22h8" />
  </svg>
);
const Nap = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#C9A042" strokeWidth="2" strokeLinecap="round">
    <circle cx="20" cy="20" r="7" fill="#F4D58A" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M20 6v4" transform={`rotate(${a} 20 20)`} />)}
  </svg>
);

export function currentSeason(d = new Date()) {
  const m = d.getMonth() + 1; const day = d.getDate();
  const between = (m1, d1, m2, d2) => (m * 100 + day) >= (m1 * 100 + d1) && (m * 100 + day) <= (m2 * 100 + d2);
  if (m === 12 || (m === 1 && day <= 6)) {
    return (m === 12 && day >= 27) || m === 1
      ? { key: 'ujev', Icon: Fenyo, text: 'Boldog új évet és eredményes felkészülést!' }
      : { key: 'karacsony', Icon: Fenyo, text: 'Boldog karácsonyt és eredményes felkészülést!' };
  }
  if (between(3, 10, 3, 15)) return { key: 'marc15', Icon: Kokarda, text: 'Március 15. – emlékezzünk 1848 hőseire!' };
  if (between(10, 18, 10, 23)) return { key: 'okt23', Icon: Kokarda, text: 'Október 23. – emlékezzünk 1956 hőseire!' };
  if (between(4, 25, 5, 20)) return { key: 'erettsegi', Icon: Toll, text: 'Sikeres érettségit kívánunk!' };
  if (between(6, 21, 8, 31)) return { key: 'nyar', Icon: Nap, text: 'Jó pihenést – a tudás nyáron sem vész el!' };
  if (between(9, 1, 9, 10)) return { key: 'tanevkezdes', Icon: Toll, text: 'Sikeres tanévkezdést!' };
  return null;
}

export function SeasonGreeting() {
  const s = currentSeason();
  if (!s) return null;
  const { Icon } = s;
  return (
    <p className={`lf-season lf-season-${s.key}`}>
      <span className="lf-season-line" aria-hidden="true" />
      <span className="lf-season-icon"><Icon /></span>
      <em>{s.text}</em>
      <span className="lf-season-line" aria-hidden="true" />
    </p>
  );
}
