// A történelem sziluettje: piramisok, zikkurat, Parthenón, Colosseum, gótikus dóm, barokk kupola, Országház, gyárkémény, modern város.
// Az oldalak fejlécében díszítésként, halványan jelenik meg.
export default function Skyline({ className = '', labels = false }) {
  const items = [
    [40, 'Gízai piramisok', <path d="M0 80 L34 30 L68 80 Z M46 80 L72 44 L98 80 Z" />],
    [150, 'Zikkurat', <path d="M0 80 V62 H60 V80 Z M8 62 V48 H52 V62 Z M16 48 V36 H44 V48 Z M24 36 V28 H36 V36 Z" />],
    [235, 'Parthenón', <path d="M0 80 V74 H84 V80 Z M4 74 V44 H80 V74 H74 V48 H70 V74 H62 V48 H58 V74 H50 V48 H46 V74 H38 V48 H34 V74 H26 V48 H22 V74 H14 V48 H10 V74 Z M0 44 L42 28 L84 44 Z" />],
    [345, 'Colosseum', <path d="M0 80 V36 Q50 26 100 34 V80 Z" />],
    [470, 'Gótikus dóm', <path d="M0 80 V40 H14 V18 L20 2 L26 18 V40 H40 L52 26 L64 40 V80 Z M64 80 V34 H74 V14 L79 0 L84 14 V34 H90 V80 Z" />],
    [585, 'Török dzsámi', <path d="M0 80 V52 Q22 26 44 52 V80 Z M50 80 V20 L53 8 L56 20 V80 Z" />],
    [660, 'Barokk templom', <path d="M0 80 V44 H70 V80 Z M22 44 V30 Q35 14 48 30 V44 Z M33 18 V8 H37 V18 Z M0 44 L35 36 L70 44 Z" />],
    [760, 'Országház', <path d="M0 80 V48 H40 V30 Q60 4 80 30 V48 H120 V80 Z M58 8 L60 -6 L62 8 Z M6 48 L9 36 L12 48 Z M108 48 L111 36 L114 48 Z" />],
    [905, 'Gyárkémények', <path d="M0 80 V52 L14 44 V52 L28 44 V52 L42 44 V80 Z M48 80 L50 14 H56 L58 80 Z M64 80 L66 26 H71 L73 80 Z" />],
    [1000, 'Modern város', <path d="M0 80 V30 H22 V80 Z M26 80 V10 H44 V80 Z M48 80 V40 H66 V80 Z M70 80 V22 H90 V80 Z" />],
  ];
  return (
    <svg className={`skyline ${className}`} viewBox="0 -10 1100 92" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <path d="M0 80 H1100" stroke="currentColor" strokeWidth="2" />
      {items.map(([x, name, d]) => (
        <g key={name} transform={`translate(${x} 0)`} fill="currentColor">
          <title>{name}</title>
          {d}
          {labels && <text x="0" y="92" fontSize="9">{name}</text>}
        </g>
      ))}
    </svg>
  );
}
