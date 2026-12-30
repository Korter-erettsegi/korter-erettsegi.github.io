// Időszalag (korszakhatárok, szakaszok, kormányok, események) és időrendi gondolattérkép a jegyzethez.
const yl = (y) => (y < 0 ? `Kr. e. ${-y}` : String(y));
const span = (p) => (p.from === p.to ? yl(p.from) : `${yl(p.from)}–${yl(p.to)}`);

// ha a Mentor még nem készített időszalagot: az évszámokból és a fejezet idősávjából
export function periodsOf(ch, meta) {
  if (ch?.periods?.length) return ch.periods;
  const ev = (ch?.dates || []).filter((d) => Number.isFinite(Number(d.year))).map((d) => ({ label: d.e, from: Number(d.year), to: Number(d.year), kind: 'esemeny' }));
  const f = meta?.from ?? ch?.from; const t = meta?.to ?? ch?.to;
  const base = Number.isFinite(f) && Number.isFinite(t) && t > f ? [{ label: meta?.title || ch?.title || 'A fejezet időszaka', from: f, to: t, kind: 'korszak' }] : [];
  return base.concat(ev);
}

const LANES = [['korszak', 'Korszak'], ['szakasz', 'Szakaszok'], ['kormany', 'Kormányok, uralkodók'], ['esemeny', 'Események']];

export function Timeline({ periods }) {
  const ps = (periods || []).filter((p) => Number.isFinite(p.from));
  if (ps.length < 2) return null;
  let min = Math.min(...ps.map((p) => p.from)); let max = Math.max(...ps.map((p) => p.to ?? p.from));
  if (max - min < 4) { min -= 2; max += 2; }
  const pad = (max - min) * 0.03; min -= pad; max += pad;
  const X = (y) => `${((y - min) / (max - min)) * 100}%`;
  const W = (p) => `${Math.max(0.6, (((p.to ?? p.from) - p.from) / (max - min)) * 100)}%`;
  // évtized-/évszázadjelölők
  const len = max - min; const stepY = len > 400 ? 100 : len > 120 ? 20 : len > 40 ? 10 : len > 15 ? 5 : 1;
  const ticks = []; for (let y = Math.ceil(min / stepY) * stepY; y <= max; y += stepY) ticks.push(y);
  return (
    <div className="tl2" aria-label="Időszalag">
      <b className="tl2-title">🕰️ Időszalag</b>
      {LANES.map(([k, name]) => {
        const items = ps.filter((p) => p.kind === k);
        if (!items.length) return null;
        // egymást átfedő sávok külön sorba
        const rows = [];
        // a keskeny sáv neve a sáv mellé kerül, ezért a helyét is lefoglaljuk
        const narrow = (q) => ((q.to ?? q.from) - q.from) / len < 0.16;
        const end = (q) => (q.kind === 'esemeny' ? q.from + len * 0.13 : narrow(q) ? q.from + len * 0.2 : (q.to ?? q.from));
        for (const p of items) {
          const r = rows.find((row) => row.every((q) => end(q) <= p.from || end(p) <= q.from));
          if (r) r.push(p); else rows.push([p]);
        }
        return (
          <div key={k} className={`tl2-lane tl2-${k}`}>
            <span className="tl2-name">{name}</span>
            <div className="tl2-track">
              {rows.map((row, ri) => (
                <div key={ri} className="tl2-row">
                  {row.map((p, j) => (k === 'esemeny'
                    ? <span key={j} className="tl2-ev" style={{ left: X(p.from) }} title={`${span(p)} – ${p.label}${p.x ? `: ${p.x}` : ''}`}><i /><em>{yl(p.from)}</em><small>{p.label}</small></span>
                    : narrow(p)
                      ? <span key={j} className="tl2-nar" style={{ left: X(p.from) }} title={`${p.label} (${span(p)})${p.x ? ` – ${p.x}` : ''}`}><i className="tl2-dot" /><span><b>{p.label}</b><small>{span(p)}</small></span></span>
                      : <span key={j} className="tl2-bar" style={{ left: X(p.from), width: W(p) }} title={`${p.label} (${span(p)})${p.x ? ` – ${p.x}` : ''}`}><b>{p.label}</b><small>{span(p)}</small></span>))}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <div className="tl2-axis"><span className="tl2-name" /><div className="tl2-track">{ticks.map((y) => <span key={y} style={{ left: X(y) }}>{yl(y)}</span>)}</div></div>
      {['szakasz', 'kormany'].map((k) => {
        const it = ps.filter((p) => p.kind === k);
        return it.length ? <p key={k} className="tl2-list"><b>{k === 'kormany' ? 'Kormányok, vezetők:' : 'Szakaszok:'}</b> {it.map((p) => `${p.label} (${span(p)})`).join(' · ')}</p> : null;
      })}
    </div>
  );
}

export function mindmapOf(ch, meta) {
  if (ch?.mindmap?.branches?.length) return ch.mindmap;
  const br = (ch?.outline || []).slice(0, 6).map((o) => ({ label: o.h, cat: 'politika', items: (o.points || []).slice(0, 5).map((t) => ({ t: String(t).replace(/\*\*/g, '') })) }));
  if (!br.length) return null;
  const f = meta?.from; const t = meta?.to;
  return { center: `${ch.title}${Number.isFinite(f) && Number.isFinite(t) ? ` (${yl(f)}–${yl(t)})` : ''}`, branches: br, links: [] };
}
