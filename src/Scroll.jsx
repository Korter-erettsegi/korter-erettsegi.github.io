// Pergamentekercs keret (saját rajz): két oldalt feltekert vég, piros szalagokkal.
export default function Scroll({ children, className = '' }) {
  return (
    <div className={`scroll ${className}`}>
      <div className="scroll-roll left" aria-hidden="true"><i /><i /></div>
      <div className="scroll-paper">{children}</div>
      <div className="scroll-roll right" aria-hidden="true"><i /><i /></div>
      <Ribbon side="left" />
      <Ribbon side="right" />
    </div>
  );
}

function Ribbon({ side }) {
  return (
    <svg className={`scroll-ribbon ${side}`} viewBox="0 0 90 150" aria-hidden="true">
      <defs>
        <linearGradient id={`rb-${side}`} x1="0" x2="1">
          <stop offset="0" stopColor="#6f1418" />
          <stop offset=".45" stopColor="#b3262c" />
          <stop offset="1" stopColor="#7d171b" />
        </linearGradient>
      </defs>
      <path d="M30 0 C 34 30, 70 40, 66 70 C 62 98, 22 96, 26 120 C 28 134, 44 140, 52 146 L 40 150 C 30 142, 12 134, 12 118 C 12 92, 50 92, 52 70 C 54 48, 18 36, 16 0 Z" fill={`url(#rb-${side})`} />
      <path d="M52 146 L 64 140 L 58 150 Z M40 150 L 34 142 L 46 144 Z" fill="#5c1013" />
      <path d="M26 6 C 30 32, 60 42, 58 68" fill="none" stroke="#e0646a" strokeWidth="1.5" opacity=".45" />
    </svg>
  );
}
