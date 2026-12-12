// Közös elemek a modellekhez: csúszka, lejátszás-gomb, animációs óra, kapcsoló.
import { useEffect, useRef, useState } from 'react';

export function Slider({ label, value, min, max, step = 1, onChange, unit = '', fmt }) {
  return (
    <label className="md-slider">
      <span className="md-sl-top"><span>{label}</span><b>{fmt ? fmt(value) : `${value}${unit}`}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Seg({ value, options, onChange }) {
  return (
    <div className="seg seg-sm md-seg">
      {options.map(([k, l]) => <button key={k} type="button" className={value === k ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}

export function PlayBtn({ playing, onClick }) {
  return <button type="button" className="btn btn-sm btn-primary" onClick={onClick}>{playing ? '❚❚ Megállít' : '▶ Lejátszás'}</button>;
}

// Animációs óra: lejátszáskor másodpercenként `rate` egységgel növeli az értéket (képkockánként frissít).
export function useClock(rate, initial = 0) {
  const [t, setT] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const last = useRef(0);
  useEffect(() => {
    if (!playing) return undefined;
    last.current = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.1, (now - last.current) / 1000);
      last.current = now;
      setT((x) => x + dt * rate);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, rate]);
  return { t, setT, playing, setPlaying, toggle: () => setPlaying((p) => !p) };
}

export const deg = Math.PI / 180;
export const fmt1 = (v) => v.toLocaleString('hu-HU', { maximumFractionDigits: 1 });
export const fmt0 = (v) => Math.round(v).toLocaleString('hu-HU');

// Egyszerű leolvasó doboz: [címke, érték] párok
export function Readout({ rows }) {
  return (
    <div className="md-readout">
      {rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
    </div>
  );
}
