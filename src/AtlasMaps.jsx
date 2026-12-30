// A Történelmi atlasz (OH-TOR912ATL) térképei az alfejezetnél: oldalanként egy kép, rajta a térképek betűjelei és címei.
import { lapCim } from './fajlJegy.js';
import { useState } from 'react';
import PageZoom from './PageZoom.jsx';

const abs = lapCim;

export default function AtlasMaps({ maps }) {
  const [open, setOpen] = useState(null);
  if (!maps?.length) return null;
  // ugyanazon atlaszoldal térképei együtt
  const pages = [];
  maps.forEach((m) => { const p = pages.find((x) => x.src === m.src); if (p) p.items.push(m); else pages.push({ src: m.src, items: [m] }); });
  return (
    <section className="atlas-maps">
      <h3>🗺️ Térkép az atlaszból</h3>
      <div className="atlas-grid">
        {pages.map((p) => (
          <button key={p.src} type="button" className="atlas-card" onClick={() => setOpen(p)}>
            <img src={abs(p.src)} alt={p.items.map((m) => m.title).join('; ')} loading="lazy" style={p.items[0].rot ? { transform: `rotate(${p.items[0].rot}deg)` } : undefined} />
            <span>{p.items.map((m) => <span key={m.ref} className="atlas-t"><b>{m.ref}</b> {m.title}</span>)}</span>
          </button>
        ))}
      </div>
      <p className="small muted">{maps[0].src.includes('atlasz/alt-') ? 'Forrás: Képes történelmi atlasz általános iskolásoknak (NAT 2020), Oktatási Hivatal. A jel a térkép oldalszáma és betűjele az atlaszban.' : maps[0].src.includes('oh-kozep') ? 'Forrás: Földrajzi atlasz középiskolásoknak, Oktatási Hivatal. Az oldalszám az atlasz oldala.' : 'Forrás: Történelmi atlasz középiskolásoknak (OH-TOR912ATL), Oktatási Hivatal. A betűjel a térkép jele az atlasz oldalán.'}</p>
      {open && <PageZoom srcs={[abs(open.src)]} rots={[open.items[0].rot || 0]} captions={[open.items.map((m) => `${m.ref}: ${m.title}`).join(' · ')]} onClose={() => setOpen(null)} />}
    </section>
  );
}
