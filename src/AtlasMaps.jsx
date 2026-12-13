// A Történelmi atlasz (OH-TOR912ATL) térképei az alfejezetnél: oldalanként egy kép, rajta a térképek betűjelei és címei.
import { useState } from 'react';

const abs = (src) => new URL(src, document.baseURI).href;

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
      {open && (
        <div className="atlas-view" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className="atlas-view-bar" onClick={(e) => e.stopPropagation()}>
            <span>{open.items.map((m) => `${m.ref}: ${m.title}`).join(' · ')}</span>
            <span><a href={abs(open.src)} target="_blank" rel="noreferrer">Megnyitás új lapon</a> <button type="button" className="btn btn-sm" onClick={() => setOpen(null)}>✕ Bezárás</button></span>
          </div>
          <img src={abs(open.src)} alt="" onClick={(e) => e.stopPropagation()} className={open.items[0].rot ? 'rot90' : ''} />
        </div>
      )}
    </section>
  );
}
