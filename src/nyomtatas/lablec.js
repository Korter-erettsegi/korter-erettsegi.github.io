// TöriFlow-jelölés a nyomtatott lapokon: minden oldal alján logó és elérhetőség, a nyomtatás végén kis QR-kód.
// Idegen anyagra (tankönyvi oldal és szöveg, atlasztérkép, feltöltött fájl) nem kerül: az ilyen rész saját, jelöletlen lapra kerül.
// A KorTérben és a TöriFlow-ban ugyanez a fájl van.
import { LOGO, QR_MERET, QR_UT } from './jel.js';
import './nyomtatas.css';

export const WEB = 'toriflow.hu';
export const EMAIL = 'toriflow.info@gmail.com';

// részek, amelyek mindig idegen anyagot mutatnak
const IDEGEN = '[data-idegen], .atlas-maps, .konyv-abrak[open], .tk-pages, .pdfp-pages';
// a KorTér tárhelyén ezekben a mappákban van a tankönyvek, az atlasz és a feltöltött tananyagok képe
const IDEGEN_KEP = /\/(?:functions\/v1\/fajl|storage\/v1\/object\/public\/[\w-]+)\/(?:[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)\//i;
export const idegenKep = (src) => IDEGEN_KEP.test(String(src || ''));
const TOMB = '.ws-item, .cn-figs'; // ha ebben van idegen kép, csak ez a rész marad jelöletlen
const LAPOK = '.sz-psheet, .konyv-print-lap, .szo-kidolgozas'; // laponként tördelt nyomtatásnál a QR-kód az utolsó lapra kerül, nem külön oldalra
const REJTETT = '.no-print, .konyv-noprint, .szo-noprint, .konyv-oldalszam, script, style';

export function lablecCss() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="78mm" height="8mm" viewBox="0 0 78 8"><image xlink:href="${LOGO}" href="${LOGO}" x="0" y=".5" width="7" height="7"/><g font-family="Arial, Helvetica, sans-serif" fill="#444"><text x="9" y="3.5" font-size="2.9"><tspan font-weight="bold">TöriFlow</tspan> · ${WEB}</text><text x="9" y="6.9" font-size="2.5" fill="#666">${EMAIL}</text></g></svg>`;
  const kep = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const doboz = 'border-top: .2mm solid #bbb; vertical-align: top; padding-top: 2mm; margin-bottom: 4mm;';
  const ures = 'content: none;';
  return `@page { margin: 13mm 14mm 20mm; @bottom-left { content: ${kep}; width: 80%; text-align: left; ${doboz} } @bottom-right { content: counter(page); width: 20%; text-align: right; font: 9pt Arial, sans-serif; color: #666; ${doboz} } }
@page konyv { margin: 16mm 16mm 20mm; @bottom-center { ${ures} } }
@page idegen { margin: 13mm 14mm 20mm; @bottom-left { ${ures} } @bottom-right { ${ures} } @bottom-center { content: counter(page); font: 9pt Arial, sans-serif; color: #666; } }`;
}

// a papírra kerülő rész; null: ide nem kell jelölés
function celpont() {
  const b = document.body;
  if (b.classList.contains('iv-printing')) return null; // kivágható játékkártyák
  if (b.classList.contains('sz-printing')) return document.querySelector('.sz-print');
  for (const s of ['.cny', '.emelt-konyv-oldal .konyv-print', '.konyv-szoveg', '.konyv-lap', '.ws-sheet', '.hp-cert', '.szo-oldal', '.pp-wrap', '.container.page', 'main', '#root']) {
    const el = document.querySelector(s); if (el) return el;
  }
  return null;
}

function zaro() {
  const d = document.createElement('div');
  d.className = 'ny-zaro';
  d.innerHTML = `<svg viewBox="0 0 ${QR_MERET} ${QR_MERET}" shape-rendering="crispEdges" role="img" aria-label="QR-kód"><path d="${QR_UT}" fill="#000"/></svg><span><b>TöriFlow</b><br>${WEB}<br>${EMAIL}</span>`;
  return d;
}

const latszik = (el) => el.nodeType === 1 && !el.matches(REJTETT) && (el.textContent.trim() !== '' || !!el.querySelector('img, svg, canvas'));
// van-e még nyomtatandó tartalom az elem után a kijelölt részen belül
function vanUtana(el, cel) {
  for (let x = el; x && x !== cel; x = x.parentElement) for (let s = x.nextElementSibling; s; s = s.nextElementSibling) if (latszik(s)) return true;
  return false;
}

let vissza = [];
export function lablecLe() { vissza.forEach((f) => f()); vissza = []; }
export function lablecFel() {
  lablecLe();
  const cel = celpont();
  if (!cel) return;
  const jelol = (el) => { if (el.hasAttribute('data-idegen')) return; el.setAttribute('data-idegen', ''); vissza.push(() => el.removeAttribute('data-idegen')); };
  let tiszta = true;
  cel.querySelectorAll('img').forEach((k) => {
    if (!idegenKep(k.getAttribute('src')) || k.closest(IDEGEN) || k.closest('.no-print')) return;
    const t = k.closest(TOMB); if (t) jelol(t); else tiszta = false;
  });
  if (!tiszta) return; // nem választható külön: az egész nyomtatás jelöletlen
  const idegenek = [...cel.querySelectorAll(IDEGEN)].filter((x) => !x.parentElement.closest(IDEGEN));
  // a könyvben a fejezet címe a tankönyvi szöveggel együtt marad, nem kerül külön lapra
  const elso = idegenek[0];
  const szovegElol = !!elso?.matches('.tt-wrap') && cel.matches('.konyv-szoveg');
  if (szovegElol) for (let s = elso.previousElementSibling; s; s = s.previousElementSibling) jelol(s);
  if (idegenek.length && !cel.matches('.cny') && ![...cel.querySelectorAll('*')].some((x) => !x.children.length && x.textContent.trim() && !x.closest(`${IDEGEN}, ${REJTETT}`))) return; // csak idegen anyag van rajta
  const st = document.createElement('style'); st.textContent = lablecCss(); document.head.append(st); vissza.push(() => st.remove());
  const z = zaro(); const utolso = idegenek.at(-1);
  if (utolso && !vanUtana(utolso, cel)) { if (!(szovegElol && utolso === elso)) utolso.before(z); } else ([...cel.querySelectorAll(LAPOK)].at(-1) || cel).append(z);
  vissza.push(() => z.remove());
}

export function lablecIndit() {
  new Image().src = LOGO; // előre dekódolva, hogy az első nyomtatáson is ott legyen
  window.addEventListener('beforeprint', lablecFel);
  window.addEventListener('afterprint', lablecLe);
}
