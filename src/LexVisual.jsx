// Képes lexikon – egy lexikai rekord képe a jelöléseivel. A szöveget a hívó oldal adja a meglévő lexikonból.
// Négy típus: fogalom, személy, évszám, topográfia. A generált kép mindig ilyenként jelölt; a hiányzó kép nem tanulási hiány.
import { useEffect, useRef, useState } from 'react';
import { useLexImages, LEX_IMG } from './lexImages.js';
import './lexvisual.css';

const LEX_CAT = { 'fogalom': 'fogalom', 'személy': 'szemely', 'évszám': 'evszam', 'topográfia': 'topografia' };
export const catOf = (item) => LEX_CAT[item?.c] || item?.lexCat || item?.category || 'fogalom';

function captionOf(e, cat) {
  return `${alapFelirat(e, cat)}${e.px && e.t !== 'd' ? ` ${e.px}` : ''}`;
}
function alapFelirat(e, cat) {
  if (e.t === 'gis' && ['reference_point', 'regional_label', 'country_outline'].includes(e.mk)) return `Tájékozódási térkép (Natural Earth, 2019, generalizált mai határok). ${e.gn || ''}`;
  if (e.t === 'gis' && e.mk === 'city') return `Statikus referenciatérkép (Natural Earth 1:10m Admin 0/1 v4.1.0, 2019, generalizált): a település pontjelölés; a „Területi körvonal” a vármegye határa, nem a településé. Mai határok, a térhatás grafikai kiemelés, nem magassági modell.`;
  if (e.t === 'gis' && e.mk === 'locality_point') return `Településtérkép (Natural Earth, 2019, generalizált mai határok). ${e.gn || ''}`;
  if (e.t === 'gis') return `Statikus referenciatérkép (Natural Earth 1:10m Admin 0/1 v4.1.0, 2019, generalizált)${e.ms ? ` – ${e.ms}` : ''}. Mai határok, nem történeti és nem jogi határállás; az arany a kiemelt hely vagy terület.`;
  if (e.t === 'tl') return `Idővonal a lexikon évszámából és eseményéből${e.us ? ' – nem méretarányos időmegjelölés' : ' – évekhez kötött skála'}. Szemléltető grafika, nem eseményjelenet.`;
  if (e.t === 'd') return `Sematikus oktatási ábra – nem méretarányos, szakmai ellenőrzés alatt.${e.gn ? ` ${e.gn}` : ''}${e.px ? ` ${e.px}` : ''}`;
  if (e.gn && e.t === 'g') return `Generált, szemléltető illusztráció – nem helyszíni fotó. ${e.gn.replace(/^Generált fotószerű szemléltető illusztráció; nem valódi helyszíni fotó\.\s*/, '')}`.trim();
  if (e.m === 'emlekezet') return 'Szemléltető illusztráció – nem valódi áldozatfotó, nem korabeli dokumentum.';
  if (e.m === 'dokumentacio') return 'Generált szemléltetés – nem korabeli forrás vagy dokumentum.';
  if (cat === 'szemely') return 'Generált illusztráció, nem hiteles arckép.';
  if (cat === 'topografia') return 'Generált, szemléltető helyszínkép / rekonstrukció – nem fotó és nem térkép.';
  return 'Generált, szemléltető illusztráció – nem korabeli forrás.';
}

// a kép forrása: a benne lévő webcímek hivatkozásként
export function Forras({ e }) {
  if (!e?.src) return null;
  return <span className="lv-forras"> Forrás: {e.src.split(/(https?:\/\/[^\s;,]+)/).map((x, i) => (i % 2 ? <a key={i} href={x} target="_blank" rel="noreferrer">{x.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]} ↗</a> : x))}</span>;
}

// a kép az emlékezeti szárnyban nem mutathat valós személyt generált arcképpel
export function visibleImage(e, cat) {
  if (!e?.i) return null;
  if (e.m === 'emlekezet' && cat === 'szemely') return null;
  return `${LEX_IMG}${e.i}.webp`;
}

export function useLexEntry(id) {
  const { map, rev } = useLexImages();
  return [map?.get(id) || null, rev?.get(id) || null, !!map];
}

// kis bélyegkép listákhoz (pl. lexikonlista); kattintásra nagyítható
export function LexThumb({ item }) {
  const [e] = useLexEntry(item.id);
  const cat = catOf(item);
  const src = visibleImage(e, cat);
  const [zoom, setZoom] = useState(false);
  const [bad, setBad] = useState(false);
  if (!src || bad) return null;
  return (
    <>
      <button type="button" className="lv-thumb" onClick={() => setZoom(true)} aria-label={`Kép nagyítása: ${item.t}`}>
        <img src={src} alt="" width="120" height="89" loading="lazy" decoding="async" onError={() => setBad(true)} />
      </button>
      {zoom && <Zoom src={src} alt={altOf(item, cat, e)} caption={<>{captionOf(e, cat)}<Forras e={e} /></>} onClose={() => setZoom(false)} />}
    </>
  );
}

const altOf = (item, cat, e) => `${e?.t === 'gis' ? 'Térkép, kiemelve' : e?.t === 'tl' ? 'Idővonal' : e?.t === 'd' ? 'Ábra' : cat === 'szemely' ? 'Illusztráció a személyhez' : cat === 'evszam' ? 'Eseményillusztráció' : cat === 'topografia' ? 'Helyszínillusztráció' : 'Illusztráció a fogalomhoz'}: ${cat === 'evszam' && item.e ? item.e : item.t}`;

function Zoom({ src, alt, caption, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) { try { d.showModal(); } catch { d.setAttribute('open', ''); } d.querySelector('button.btn')?.focus(); }
    const k = (ev) => { if (ev.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <dialog ref={ref} className="lv-zoom" aria-label={alt} onClose={onClose} onClick={(ev) => { if (ev.target === ref.current) onClose(); }}>
      <figure>
        <img src={src} alt={alt} />
        <figcaption>{caption}</figcaption>
      </figure>
      <button type="button" className="btn btn-sm" onClick={onClose} autoFocus>Bezárás</button>
    </dialog>
  );
}

// teljes képes rész egy kártyában: kép (nagyítható) + jelölés + topográfiai referencia vagy hiány
export function LexVisual({ item, hide = false, showMissing = true }) {
  const [e, rev, ready] = useLexEntry(item.id);
  const [zoom, setZoom] = useState(false);
  const [bad, setBad] = useState(false);
  if (!ready || hide) return null;
  const cat = catOf(item);
  const src = !bad && visibleImage(e, cat);
  const p = e?.p;
  return (
    <div className={`lv lv-${cat}${src ? '' : ' noimg'}`}>
      {src ? (
        <figure className="lv-fig">
          <button type="button" className="lv-imgbtn" onClick={() => setZoom(true)} aria-label={`Kép nagyítása: ${cat === 'evszam' && item.e ? item.e : item.t}`}>
            <img src={src} alt={altOf(item, cat, e)} width="410" height="305" loading="lazy" decoding="async" onError={() => setBad(true)} />
          </button>
          <figcaption>
            {captionOf(e, cat)}<Forras e={e} />
            {e.s === 'r' && ' Azonos tétel képe (újrahasznosítva).'}
            {rev?.status !== 'jovahagyva' && <> <span className="lv-badge">tanári ellenőrzésre vár</span></>}
            {rev?.status === 'javitando' && <> <span className="lv-badge bad">javítandó{rev.note ? `: ${rev.note}` : ''}</span></>}
            {cat === 'szemely' && (!e.t || e.t === 'g') && <><br />Arcfelismerési feladathoz nem használható – ahhoz forrásolt, hiteles ábrázolás kell.</>}
          </figcaption>
        </figure>
      ) : showMissing && (
        <p className="lv-missing small">
          {e?.m === 'emlekezet' && cat === 'szemely' ? 'Az emlékezeti szárnyban valós személyről nem mutatunk generált arcképet; hiteles, forrásolt fénykép később kerülhet ide.'
            : 'Egyedi illusztráció még készül – a tanuláshoz a lenti magyarázat a mérvadó.'}
        </p>
      )}
      {src && <Extras e={e} item={item} />}
      {cat === 'topografia' && (p ? (
        <p className="lv-map small">
          📍 Mai referenciapont: <b>{p.presentName}</b> ({p.lat.toFixed(3)}, {p.lon.toFixed(3)}) – {p.scope}.{' '}
          <a href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=11/${p.lat}/${p.lon}`} target="_blank" rel="noreferrer">Megnyitás az OpenStreetMapen ↗</a>
          {' · '}<a href={p.source} target="_blank" rel="noreferrer">forrás ↗</a>
          <br /><span className="muted">Nem az egykori kiterjedés vagy határ: azt csak hitelesített történelmi térkép mutathatja.</span>
        </p>
      ) : e?.q ? <p className="lv-map small muted">🗺️ {e.t === 'gis' ? 'A fenti statikus térképkártya nem interaktív geometria; történeti kiterjedéshez hitelesített történelmi térkép kell.' : 'Térképi geometria (pont/vonal/terület) ehhez a tételhez még nincs – külön, forrásolt térképi adat készítendő.'}</p> : null)}
      {zoom && src && <Zoom src={src} alt={altOf(item, cat, e)} caption={<>{captionOf(e, cat)}<Forras e={e} /></>} onClose={() => setZoom(false)} />}
    </div>
  );
}

// megőrzött magyarázó ábra, közös kiegészítő látvány és külön megnevezett példák (03-as csomag)
function Extras({ e, item }) {
  const [z, setZ] = useState(null);
  const list = [
    ...(e.cp ? [{ i: e.cp, title: 'Magyarázó ábra', cap: 'Feliratozott, sematikus ábra – a fény-árnyék vagy a rétegek pontos elkülönítéséhez.' }] : []),
    ...(e.vc ? [{ i: e.vc, title: 'Kiegészítő látvány', cap: e.vcn || 'Közös látványillusztráció.' }] : []),
    ...(e.vx || []).map((x) => ({ i: x.i, title: `Példa: ${x.title}`, cap: 'Generált, szemléltető példa.' })),
  ];
  if (!list.length) return null;
  return (
    <div className="lv-extras">
      {list.map((x) => (
        <figure key={x.i + x.title} className="lv-extra">
          <button type="button" className="lv-imgbtn" onClick={() => setZ(x)} aria-label={`${x.title} nagyítása: ${item.t}`}>
            <img src={`${LEX_IMG}${x.i}.webp`} alt={`${x.title}: ${item.t}`} loading="lazy" decoding="async" />
          </button>
          <figcaption><b>{x.title}</b></figcaption>
        </figure>))}
      {z && <Zoom src={`${LEX_IMG}${z.i}.webp`} alt={`${z.title}: ${item.t}`} caption={z.cap} onClose={() => setZ(null)} />}
    </div>
  );
}
