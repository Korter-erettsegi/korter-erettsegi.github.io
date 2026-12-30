// Rövid hangok hangfájl nélkül (WebAudio).
let ac = null;
export function sfx(kind, on = true) {
  if (!on) return; try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime;
    const tone = (f, d, at = 0, type = 'triangle', v = 0.12, f2) => { const o = ac.createOscillator(); const g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + d); o.connect(g); g.connect(ac.destination); o.start(t + at); o.stop(t + at + d); };
    const noise = (d, v = 0.12, f = 700) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate); const c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length); const s = ac.createBufferSource(); const l = ac.createBiquadFilter(); const g = ac.createGain(); l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(l); l.connect(g); g.connect(ac.destination); s.start(t); };
    ({ arany: () => { tone(880, 0.1, 0, 'sine', 0.09); tone(1320, 0.16, 0.07, 'sine', 0.09); }, epit: () => { noise(0.08, 0.2, 1600); setTimeout(() => noise(0.08, 0.2, 1400), 130); }, kovar: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.22, i * 0.09)); }, palank: () => { tone(330, 0.14); tone(440, 0.18, 0.1); }, ment: () => { tone(523, 0.15); tone(659, 0.25, 0.12); },
      eg: () => { noise(0.9, 0.3, 500); tone(150, 0.7, 0, 'sawtooth', 0.08, 60); }, jon: () => { tone(196, 0.5, 0, 'sawtooth', 0.07); tone(262, 0.7, 0.4, 'sawtooth', 0.07); }, all: () => { tone(587, 0.12); tone(784, 0.3, 0.12); }, talal: () => { noise(0.3, 0.35, 900); tone(300, 0.4, 0, 'square', 0.08, 90); }, fagy: () => { [1568, 1319, 1047].forEach((f, i) => tone(f, 0.5, i * 0.16, 'sine', 0.06)); }, kun: () => { tone(440, 0.12, 0, 'square', 0.05); tone(587, 0.2, 0.1, 'square', 0.05); },
      veg: () => { [392, 349, 294, 220].forEach((f, i) => tone(f, 0.4, i * 0.25)); }, tavasz: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.3, i * 0.14)); }, jo: () => tone(784, 0.18), rossz: () => tone(180, 0.25, 0, 'square', 0.06) }[kind] || (() => {}))();
  } catch { /* nincs hang */ }
}
export const wakeSound = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* nincs hang */ } };
