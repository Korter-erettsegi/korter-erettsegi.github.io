// A Cornell-jegyzet papírra tervezett lapja. Nem a képernyőt nyomtatja, hanem a jegyzet adataiból épít rendezett A4-es ívet:
// végig egy vonalban futó két hasáb, minden oldalon ismétlődő fejléc, együtt maradó sorok, a végén összefoglalás.
import { lablecFel } from './lablec.js';

const el = (nev, osztaly, szoveg) => { const e = document.createElement(nev); if (osztaly) e.className = osztaly; if (szoveg != null) e.textContent = szoveg; return e; };
const html = (nev, osztaly, h) => { const e = el(nev, osztaly); e.innerHTML = h || ''; return e; };
const tiszta = (s) => String(s || '').replace(/\*\*/g, '').replace(/^\s*\p{Extended_Pictographic}\uFE0F?\s*/u, '').trim();
const HOSSZU = 1100; // ennél hosszabb sor két oldalra is törhet, a rövidebb egyben marad

// d: { cim, alcim, sorok: [{ cue, q, html }], osszefoglalo (HTML), sajat, idorend: [{ mikor, mi }], kovetelmenyek: [{ cim, elemek: [HTML] }], abrak: Element }
export function cornellIv(d) {
  const lap = el('div', 'cny'); lap.lang = 'hu';
  const fej = el('div', 'cny-fej');
  const cim = el('div', 'cny-cim'); cim.append(el('small', '', ['Cornell-jegyzet', d.alcim].filter(Boolean).join(' · ')), el('h1', '', tiszta(d.cim)));
  const nev = el('div', 'cny-nev'); ['Név', 'Osztály', 'Dátum'].forEach((x) => { const s = el('span', '', `${x}:`); s.append(el('i')); nev.append(s); });
  fej.append(cim, nev); lap.append(fej);

  const t = el('table', 'cny-tabla');
  t.innerHTML = '<colgroup><col style="width:29%"><col></colgroup><thead><tr><th>Kulcsszavak és kérdések</th><th>Jegyzet</th></tr><tr><td></td><td></td></tr></thead>';
  const tb = el('tbody'); t.append(tb);
  for (const s of d.sorok) {
    const tr = el('tr'); const balTd = el('td', 'cny-bal'); const bal = el('div'); balTd.append(bal); const jobb = html('td', 'cny-jobb', s.html);
    bal.append(el('b', '', tiszta(s.cue)));
    String(s.q || '').split('\n').map(tiszta).filter(Boolean).forEach((q) => bal.append(el('p', '', q)));
    if (jobb.textContent.length > HOSSZU) tr.className = 'cny-hosszu';
    tr.append(balTd, jobb); tb.append(tr);
  }
  lap.append(t);

  if (d.osszefoglalo || d.sajat) {
    const o = el('section', 'cny-ossz'); o.append(el('h2', '', 'Összefoglalás'));
    if (d.osszefoglalo) o.append(html('p', '', d.osszefoglalo));
    if (d.sajat) { const p = el('p'); p.append(el('b', '', 'Saját összefoglalóm: '), d.sajat); o.append(p); }
    lap.append(o);
  }
  if (d.idorend?.length) {
    const s = el('section', 'cny-resz'); s.append(el('h2', '', 'Időrend')); const ul = el('ul', 'cny-hasab');
    d.idorend.forEach((x) => { const li = el('li'); li.append(el('b', '', x.mikor), ` ${tiszta(x.mi)}`); ul.append(li); });
    s.append(ul); lap.append(s);
  }
  if (d.kovetelmenyek?.length) {
    const s = el('section', 'cny-resz'); s.append(el('h2', '', 'A lecke érettségi követelményei'));
    d.kovetelmenyek.forEach((k) => { s.append(el('h3', '', k.cim)); const ul = el('ul', 'cny-hasab'); k.elemek.forEach((x) => ul.append(html('li', '', x))); s.append(ul); });
    lap.append(s);
  }
  if (d.abrak) { const a = d.abrak.cloneNode(true); a.querySelectorAll('img').forEach((k) => { k.loading = 'eager'; }); lap.append(a); }
  return lap;
}

export function ivLe() { document.querySelectorAll('body > .cny').forEach((x) => x.remove()); document.body.classList.remove('cny-nyomtat'); }
export function ivFel(d) { ivLe(); const lap = cornellIv(d); document.body.append(lap); document.body.classList.add('cny-nyomtat'); return lap; }

export async function cornellNyomtat(d) {
  const lap = ivFel(d);
  window.addEventListener('afterprint', ivLe, { once: true });
  const kepek = [...lap.querySelectorAll('img')];
  if (kepek.length) await Promise.race([Promise.allSettled(kepek.map((k) => k.decode())), new Promise((r) => { setTimeout(r, 6000); })]);
  await new Promise((r) => { setTimeout(r, 50); });
  window.print();
}

// Ctrl+P-hez: a nyitott jegyzet a gomb nélkül is a rendezett íven nyomtatódik
export function ivCtrlP(adat, kell = () => true) {
  const elott = () => { if (document.querySelector('body > .cny') || !kell()) return; ivFel(adat()); lablecFel(); };
  window.addEventListener('beforeprint', elott); window.addEventListener('afterprint', ivLe);
  return () => { window.removeEventListener('beforeprint', elott); window.removeEventListener('afterprint', ivLe); };
}

// a képernyőn látható követelménylista tartalma, a lenyitható résszel együtt
export const kovetelmenyLista = (gyoker) => [...(gyoker?.querySelectorAll('.req-summary-card') || [])].map((k) => ({ cim: k.querySelector('h4')?.textContent || '', elemek: [...k.querySelectorAll('li')].map((x) => x.innerHTML) }));
