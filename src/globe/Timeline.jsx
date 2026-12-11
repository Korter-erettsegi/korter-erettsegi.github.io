import { useRef } from 'react';

// Szakaszonként lineáris időskála: a sűrű korszakok több helyet kapnak.
// stops: [[érték, arány 0..1], ...] növekvő értékkel
export function makeScale(stops) {
  const to = (v) => {
    if (v <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      const [v1, p1] = stops[i], [v0, p0] = stops[i - 1];
      if (v <= v1) return p0 + ((v - v0) / (v1 - v0)) * (p1 - p0);
    }
    return stops[stops.length - 1][1];
  };
  const from = (p) => {
    if (p <= stops[0][1]) return stops[0][0];
    for (let i = 1; i < stops.length; i++) {
      const [v1, p1] = stops[i], [v0, p0] = stops[i - 1];
      if (p <= p1) return v0 + ((p - p0) / (p1 - p0)) * (v1 - v0);
    }
    return stops[stops.length - 1][0];
  };
  return { to, from };
}

/**
 * Idősáv korszaksávokkal és eseményjelekkel.
 * bands: [{ from, to, label, color }]  (alsó sor: subBands, ha van)
 * events: [{ id, t, t1, level, title }]
 * ticks: [{ t, label }]
 */
export default function Timeline({ scale, bands, subBands, events, selectedId, onSelect, ticks, cursor }) {
  const bar = useRef(null);
  const dragging = useRef(false);

  const pickAt = (clientX) => {
    const rect = bar.current.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    // a kurzorhoz vízszintesen legközelebbi esemény
    let best = null, bd = Infinity;
    events.forEach((e) => {
      const d = Math.abs(scale.to(e.t) - p);
      if (d < bd) { bd = d; best = e; }
    });
    if (best && best.id !== selectedId) onSelect(best.id);
  };

  const pct = (v) => `${(scale.to(v) * 100).toFixed(3)}%`;

  // Sűrű időszakokban az eseményjelek több sorba kerülnek, hogy ne takarják egymást
  const LANES = 4, GAP = 0.0075;
  const lanes = new Map();
  const last = Array(LANES).fill(-1);
  events.forEach((e) => {
    const p = scale.to(e.t);
    let lane = last.findIndex((x) => x < p - GAP);
    if (lane === -1) lane = last.indexOf(Math.min(...last));
    last[lane] = p;
    lanes.set(e.id, lane);
  });
  const sel = events.find((e) => e.id === selectedId);

  return (
    <div className="tl">
      <div
        className="tl-bar"
        ref={bar}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); pickAt(e.clientX); }}
        onPointerMove={(e) => { if (dragging.current) pickAt(e.clientX); }}
        onPointerUp={() => { dragging.current = false; }}
        role="slider"
        aria-label="Idősáv"
        aria-valuetext={sel ? `${sel.date}: ${sel.title}` : ''}
        tabIndex={0}
        onKeyDown={(e) => {
          const i = events.findIndex((x) => x.id === selectedId);
          if (e.key === 'ArrowRight' && i < events.length - 1) { e.preventDefault(); onSelect(events[i + 1].id); }
          if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); onSelect(events[i - 1].id); }
        }}
      >
        <div className="tl-bands">
          {bands.map((b) => (
            <div key={b.label} className="tl-band" title={b.label}
              style={{ left: pct(b.from), width: `calc(${pct(b.to)} - ${pct(b.from)})`, background: b.color }}>
              <span>{b.label}</span>
            </div>
          ))}
        </div>
        {subBands && (
          <div className="tl-bands tl-sub">
            {subBands.map((b) => (
              <div key={b.label} className="tl-band" title={b.label}
                style={{ left: pct(b.from), width: `calc(${pct(b.to)} - ${pct(b.from)})`, background: b.color }}>
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="tl-events">
          {events.map((e) => (
            <button
              key={e.id}
              className={`tl-ev ${e.level === 'emelt' ? 'emelt' : ''} ${e.id === selectedId ? 'on' : ''} ${e.hu ? 'hu' : ''}`}
              style={{ left: pct(e.t), top: `${12 + lanes.get(e.id) * 12}px` }}
              title={`${e.date} – ${e.title}`}
              tabIndex={-1}
              onPointerDown={(ev) => { ev.stopPropagation(); onSelect(e.id); }}
            />
          ))}
          {sel && sel.t1 != null && (
            <div className="tl-span" style={{ left: pct(sel.t), width: `calc(${pct(sel.t1)} - ${pct(sel.t)})` }} />
          )}
        </div>
        {cursor != null && <div className="tl-cursor" style={{ left: pct(cursor) }} />}
      </div>
      <div className="tl-ticks">
        {ticks.map((t) => (
          <span key={t.label} style={{ left: pct(t.t) }}>{t.label}</span>
        ))}
      </div>
    </div>
  );
}
