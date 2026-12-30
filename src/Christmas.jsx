// Karácsonyi díszítés a kezdőlapra (december 1. – január 6. között jelenik meg magától)
import { useMemo } from 'react';

export function isChristmasSeason(d = new Date()) {
  const m = d.getMonth(), day = d.getDate();
  return m === 11 || (m === 0 && day <= 6);
}

// Hulló hó (tisztán CSS, nem terheli a gépet)
export function Snow({ count = 40 }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    size: 3 + Math.random() * 5,
    dur: 7 + Math.random() * 9,
    delay: -Math.random() * 16,
    drift: (Math.random() * 40 - 20).toFixed(0),
    op: 0.5 + Math.random() * 0.5,
    key: i,
  })), [count]);
  return (
    <div className="xmas-snow" aria-hidden="true">
      {flakes.map((f) => (
        <span key={f.key} style={{
          left: `${f.left}%`, width: f.size, height: f.size, opacity: f.op,
          animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, '--drift': `${f.drift}px`,
        }} />
      ))}
    </div>
  );
}

// Fénylő karácsonyfa villogó égőkkel
const LIGHTS = [
  [100, 62, '#ffd54a'], [84, 80, '#ff5a5a'], [116, 84, '#5ad1ff'],
  [72, 112, '#ffd54a'], [100, 104, '#ff8ae0'], [128, 114, '#7dff8a'],
  [60, 146, '#5ad1ff'], [88, 140, '#ff5a5a'], [114, 146, '#ffd54a'], [140, 142, '#ff8ae0'],
  [50, 180, '#ffd54a'], [76, 176, '#7dff8a'], [104, 182, '#5ad1ff'], [130, 176, '#ff5a5a'], [152, 182, '#ffd54a'],
  [42, 212, '#ff5a5a'], [70, 214, '#ffd54a'], [98, 208, '#ff8ae0'], [126, 214, '#7dff8a'], [158, 210, '#5ad1ff'],
];

export function GlowingTree() {
  return (
    <svg className="xmas-tree" viewBox="0 0 200 260" role="img" aria-label="Fénylő karácsonyfa">
      <defs>
        <radialGradient id="xt-glow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity=".55" />
          <stop offset="100%" stopColor="#fff3b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xt-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2f9e5a" />
          <stop offset="100%" stopColor="#0f5a32" />
        </linearGradient>
        <filter id="xt-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <ellipse cx="100" cy="150" rx="100" ry="110" fill="url(#xt-glow)" className="xmas-tree-halo" />
      <rect x="90" y="222" width="20" height="24" rx="3" fill="#6b3f1f" />
      <path d="M100 34 L150 100 H126 L168 160 H138 L182 226 H18 L62 160 H32 L74 100 H50 Z" fill="url(#xt-green)" />
      <path d="M58 118 Q100 136 142 112 M44 178 Q100 200 158 170 M32 222 Q100 236 172 218"
        stroke="#ffe39a" strokeWidth="2" fill="none" strokeDasharray="3 5" opacity=".8" />
      {LIGHTS.map(([x, y, c], i) => (
        <g key={i} className="xmas-light" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}>
          <circle cx={x} cy={y} r="7" fill={c} filter="url(#xt-blur)" opacity=".8" />
          <circle cx={x} cy={y} r="3.4" fill={c} />
        </g>
      ))}
      <g className="xmas-star">
        <circle cx="100" cy="30" r="16" fill="#ffe066" filter="url(#xt-blur)" opacity=".7" />
        <path d="M100 12 L105 25 L119 25 L108 33 L112 47 L100 39 L88 47 L92 33 L81 25 L95 25 Z" fill="#ffd23f" stroke="#fff6c2" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

// A Mikulás keze (piros kabátujj, fehér prém, fehér kesztyű) egy gömbdíszt tart – a lap széléről nyúl be
export function SantaHand() {
  return (
    <div className="xmas-hand" aria-hidden="true">
      <svg viewBox="0 0 260 300">
        <defs>
          <linearGradient id="sh-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0353b" />
            <stop offset="100%" stopColor="#a3161c" />
          </linearGradient>
          <radialGradient id="sh-ball" cx="38%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ff9aa0" />
            <stop offset="45%" stopColor="#d81f2c" />
            <stop offset="100%" stopColor="#7a0a12" />
          </radialGradient>
        </defs>
        {/* kabátujj a jobb szélről */}
        <path d="M260 40 L150 52 Q138 82 152 112 L260 118 Z" fill="url(#sh-red)" />
        {/* prémszegély */}
        <path d="M156 46 Q132 82 150 120 Q138 124 128 118 Q112 82 134 42 Q146 40 156 46 Z" fill="#fbfbf7" stroke="#e3e3dc" />
        <circle cx="136" cy="60" r="4" fill="#ededE6" /><circle cx="130" cy="86" r="4" fill="#ededE6" /><circle cx="137" cy="108" r="4" fill="#ededE6" />
        {/* kesztyűs kéz */}
        <path d="M128 64 Q96 58 80 70 Q60 70 48 80 Q40 88 52 92 Q68 90 80 92 Q74 104 82 112 Q96 118 112 112 Q126 106 130 96 Z" fill="#ffffff" stroke="#d6d6cf" strokeWidth="1.5" />
        <path d="M80 70 Q66 76 56 84 M84 92 Q92 96 104 94" stroke="#d6d6cf" strokeWidth="1.5" fill="none" />
        {/* hüvelyk- és mutatóujj csípi a zsinórt */}
        <path d="M84 92 Q78 100 86 106 Q94 106 96 98 Z" fill="#ffffff" stroke="#d6d6cf" strokeWidth="1.5" />
        {/* zsinór és gömbdísz */}
        <g className="xmas-bauble">
          <path d="M88 102 L88 168" stroke="#e8c45a" strokeWidth="2" />
          <rect x="79" y="166" width="18" height="12" rx="2" fill="#e8c45a" stroke="#b8902e" />
          <circle cx="88" cy="214" r="38" fill="url(#sh-ball)" />
          <path d="M54 206 Q88 222 122 206" stroke="#ffe39a" strokeWidth="3" fill="none" opacity=".85" />
          <path d="M58 226 Q88 240 118 226" stroke="#ffe39a" strokeWidth="2" fill="none" strokeDasharray="2 5" opacity=".8" />
          <ellipse cx="74" cy="196" rx="9" ry="13" fill="#fff" opacity=".35" transform="rotate(-25 74 196)" />
        </g>
      </svg>
    </div>
  );
}
