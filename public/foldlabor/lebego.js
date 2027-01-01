// Lebegő irányítógombok telefonra és táblára. Mindhárom térképmotor OrbitControlsát kezeli: mozgatás, nagyítás, forgatás, döntés, alapnézet.
const ERINT = matchMedia('(pointer:coarse)').matches || innerWidth <= 860;
const sv = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const G = { fel: ['Mozgatás felfelé', sv('M12 19V5M6 11l6-6 6 6')], bal: ['Mozgatás balra', sv('M19 12H5M11 6l-6 6 6 6')], alap: ['Alapnézet', sv('M4 11l8-7 8 7M6 10v9h12v-9')], jobb: ['Mozgatás jobbra', sv('M5 12h14M13 6l6 6-6 6')], le: ['Mozgatás lefelé', sv('M12 5v14M6 13l6 6 6-6')] };
const O = { plusz: ['Nagyítás', sv('M12 5v14M5 12h14')], minusz: ['Kicsinyítés', sv('M5 12h14')], fb: ['Forgatás balra', sv('M4 4v5h5M4.6 9A8 8 0 1 1 4 13')], fj: ['Forgatás jobbra', sv('M20 4v5h-5M19.4 9A8 8 0 1 0 20 13')], dont: ['Döntés, laposabb nézet', sv('M3 17l5-9h13l-5 9z')], sik: ['Felülnézet', '2D'] };

function indul() {
  const TT = window.TT, HU = window.TEREP, GF = window.__gf, M = TT || HU || GF.E, ctl = M.ctl, cam = M.cam, b = document.body, V = cam.position.constructor;
  // a kamera a célpont körül gömbi koordinátákban: r távolság, p dőlés, a irány
  const lep = (f) => { const t = ctl.target, v = cam.position.clone().sub(t); let r = v.length(), p = Math.acos(Math.min(1, v.y / r)), a = Math.atan2(v.x, v.z); const s = { r, p, a, dx: 0, dz: 0 }; f(s); r = Math.min(ctl.maxDistance, Math.max(ctl.minDistance, s.r)); p = Math.min(Math.min(1.45, ctl.maxPolarAngle), Math.max(Math.max(.001, ctl.minPolarAngle), s.p)); t.x += s.dx; t.z += s.dz; cam.position.set(t.x + r * Math.sin(p) * Math.sin(s.a), t.y + r * Math.cos(p), t.z + r * Math.sin(p) * Math.cos(s.a)); ctl.update(); ctl.dispatchEvent({ type: 'change' }); };
  const golyo = () => !!(GF && GF.E.globe);
  const megy = (x, y, dt) => lep((s) => { if (golyo()) { s.a += x * dt * .9; s.p -= y * dt * .7; return; } const d = s.r * dt * .62; s.dx = (x * Math.cos(s.a) - y * Math.sin(s.a)) * d; s.dz = (-x * Math.sin(s.a) - y * Math.cos(s.a)) * d; });
  const T = { fel: (d) => megy(0, 1, d), le: (d) => megy(0, -1, d), bal: (d) => megy(-1, 0, d), jobb: (d) => megy(1, 0, d), plusz: (d) => lep((s) => { s.r *= 1 - 1.1 * d; }), minusz: (d) => lep((s) => { s.r *= 1 + 1.3 * d; }), fb: (d) => lep((s) => { s.a += 1.1 * d; }), fj: (d) => lep((s) => { s.a -= 1.1 * d; }), dont: (d) => lep((s) => { s.p += .8 * d; }) };
  const kat = (q) => document.querySelector(q)?.click();
  const E = { alap: () => (TT ? (TT.st.orsz ? TT.kozelit(TT.st.orsz.g) : TT.alapnez()) : HU ? kat('#nesz') : kat('#tools [title^="Alapnézet"]')), sik: () => (TT ? TT.sikba() : HU ? kat('#nsik') : kat('#tools [title^="Felülnézet"]')) };
  if (GF && !TT && !HU) O.eszk = ['Térkép eszközei: földgömb, metszet, nevek, színezés', sv('M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6')], E.eszk = () => b.classList.toggle('lb-eszk');
  if (!TT) O.abr = ['Tankönyvi ábrák, atlaszlapok', sv('M4 5h7v14H4zM13 5h7v14h-7zM6 9h3M15 9h3M15 13h3')], E.abr = () => window.ABRAK?.();
  const doboz = (cls, l, n) => { const d = Object.assign(document.createElement('div'), { className: cls }); d.setAttribute('role', 'group'); d.setAttribute('aria-label', n); d.innerHTML = Object.entries(l).map(([k, [c, i]]) => `<button type="button" data-g="${k}" aria-label="${c}" title="${c}">${i}</button>`).join(''); b.append(d); return d; };
  const pad = doboz('lb-pad', G, 'A térkép mozgatása'), osz = doboz('lb-osz', O, 'Nagyítás és forgatás');
  const fo = Object.assign(document.createElement('button'), { type: 'button', className: 'lb-fo' }); b.append(fo);
  // a panel becsukása: enélkül telefonon nem látszana, hogyan jutsz vissza a térképhez
  const zar = Object.assign(document.createElement('button'), { type: 'button', className: 'lb-zar' }); b.append(zar);
  const be = (v) => { b.classList.toggle('lb-be', v); fo.textContent = v ? 'Gombok ki' : 'Irányítás'; fo.setAttribute('aria-expanded', v); try { localStorage.setItem('gf.lebego', v ? '1' : '0'); } catch { /* nem kötelező */ } };
  fo.onclick = () => be(!b.classList.contains('lb-be'));
  // nyomva tartva folyamatosan mozog
  let k = null, u = 0; const kor = (t) => { if (!k) return; T[k](Math.min(.05, (t - u) / 1000 || .016)); u = t; requestAnimationFrame(kor); };
  for (const d of [pad, osz]) {
    d.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (!T[g]) return; e.preventDefault(); try { e.target.closest('button').setPointerCapture(e.pointerId); } catch { /* egérnél nem kell */ } k = g; u = performance.now(); T[g](.09); requestAnimationFrame(kor); });
    for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(v, () => { k = null; });
    d.addEventListener('contextmenu', (e) => e.preventDefault()); d.addEventListener('click', (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (E[g]) E[g](); else if (T[g] && e.detail === 0) T[g](.25); });
  }
  // telefon: álló (allo) vagy fekvő (fek) elrendezés; a panel és a sávok közti szabad térképrészt a motorok is innen kérdezik
  if (GF) b.classList.add('gf'); osz.style.setProperty('--lb-k', Math.ceil(Object.keys(O).length / 2));
  // a GeoFlow alapnézetének távolsága a térképkeret arányából; ha a tanuló már ráközelített, a nagyítás marad
  const illo = () => Math.max(4.6, 8.25 / cam.aspect); let gfm = GF ? illo() : 0;
  const lat = (q) => { const x = document.querySelector(q); if (!x || getComputedStyle(x).display === 'none') return null; const r = x.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const panel = () => { if (!tel()) { for (const q of ['#tn', '#jobb', '#right']) { const r = lat(q); if (r) return [q, r]; } return null; } for (const q of ['#tn', '#left.open', '#right.open', '#bal', '#jobb']) { const r = lat(q); if (r) return [q, r]; } return null; };
  const tel = () => b.classList.contains('allo') || b.classList.contains('fek');
  window.SZABAD = () => {
    const fek = b.classList.contains('fek'), z = { x0: 0, x1: innerWidth, y0: 0, y1: innerHeight }, p = panel();
    for (const q of ['.top', '#top', '#tn-temak', '#temak', '#ido', ...(fek ? ['#lepes'] : [])]) { const r = lat(q); if (r && r.top < innerHeight / 2) z.y0 = Math.max(z.y0, r.bottom); }
    if (p) fek ? (z.x1 = Math.min(z.x1, p[1].left)) : (z.y1 = Math.min(z.y1, p[1].top));
    for (const q of ['.mob', '#time', '#abra', '#foly', '#szel', ...(fek ? [] : ['#lepes', '#also'])]) { const r = lat(q); if (r && r.top > innerHeight * .25 && r.width > innerWidth * .4) z.y1 = Math.min(z.y1, r.top); }
    z.a = z.y1; if (!fek && b.classList.contains('lb-be')) z.y1 -= p ? 48 : 94; else if (fek && p && b.classList.contains('lb-be')) z.y1 -= 46; z.y1 = Math.max(z.y1, z.y0 + 60); return z;
  };
  zar.setAttribute('aria-label', 'Panel bezárása'); zar.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  // tanári mód: a feladat csak a témasáv „Feladat” gombjára nyílik, és ugyanazzal vagy az ✕-szel csukható
  const latszik = () => { const p = panel()?.[0]; return p === '#tn' || (!!TT && p === '#jobb' && !!document.querySelector('#jobb [data-f=kov]')); };
  const feladat = (be) => { document.querySelectorAll('#left.open,#right.open').forEach((x) => x.classList.remove('open')); b.classList.remove('adatlap', 'm-bal', 'm-jobb', 'fiok'); if (TT) TT.feladatNyit(be); else b.classList.toggle('tn-le', !be); helyez(); dispatchEvent(new Event('resize')); };
  zar.onclick = () => { if (b.classList.contains('osztaly')) return feladat(0); document.querySelectorAll('#left.open,#right.open').forEach((x) => x.classList.remove('open')); b.classList.remove('m-jobb', 'm-bal', 'fiok'); helyez(); };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-fe]')) feladat(!latszik()); else if (TT && e.target.closest('#temak [data-t]')) helyez(); });
  let elozo = '', all = ''; const tesz = (c, v) => { if (b.classList.contains(c) !== !!v) b.classList.toggle(c, !!v); }, val = (k, v) => { if (b.style.getPropertyValue(k) !== v) b.style.setProperty(k, v); };
  // a „Feladat” gomb állapota és az ✕ helye a nyitott panel sarkában
  const gomb = () => { const f = document.querySelector('[data-fe]'), v = String(latszik()), r = panel()?.[1]; if (f && f.getAttribute('aria-pressed') !== v) f.setAttribute('aria-pressed', v); if (r) { zar.style.top = `${r.top + 6}px`; zar.style.bottom = 'auto'; zar.style.right = `${Math.max(8, innerWidth - r.right + 8)}px`; } };
  const helyez = () => {
    const w = innerWidth, h = innerHeight, fek = h <= 520 && w > h * 1.15, allo = !fek && w <= (GF ? 860 : 820); tesz('fek', fek); tesz('allo', allo);
    if (!fek && !allo) { for (const c of ['lb-panel', 'lb-szuk']) tesz(c, 0); gomb();
      // nagy érintőképernyő (tábla, táblagép): a gombok a panelek közé, a térkép fölé kerülnek
      let x = 0, y = w, al = h; for (const q of ['#bal', '#left']) { const r = lat(q); if (r && r.left < w / 3) x = Math.max(x, r.right); } for (const q of ['#jobb', '#tn', '#right']) { const r = lat(q); if (r && r.right > w * .7) y = Math.min(y, r.left); } for (const q of ['#also', '#jel', '#time', '#abra', '#szel', '#foly']) { const r = lat(q); if (r && r.bottom > h * .8) al = Math.min(al, r.top); }
      val('--lb-bal', `${Math.round(x + 10)}px`); val('--lb-jobb', `${Math.round(w - y + 10)}px`); val('--lb-also', `${Math.round(h - al + 10)}px`); tesz('szeles', 1); tesz('lb-csuk', b.classList.contains('osztaly') && panel()); return; }
    tesz('szeles', 0);
    const p = panel(); tesz('lb-panel', p); tesz('lb-csuk', p); gomb();
    if (fek) { const c = lat('.top h1'); if (c) val('--mob-x', `${Math.round(c.right + 8)}px`); }
    const z = window.SZABAD(), r = panel()?.[1]; val('--lb-also', `${Math.round(h - z.a + 5)}px`); val('--lb-jobb', `${fek ? Math.round(w - z.x1) : 0}px`); val('--lb-panelh', `${r && !fek ? Math.round(h - r.top) : 0}px`); tesz('lb-szuk', z.a - z.y0 < 105);
    
    const m = [z.x0, z.x1, z.y0, z.y1].map(Math.round).join(), a = fek ? 'f' : 'a'; if (m !== elozo) { elozo = m; dispatchEvent(new Event('resize')); if (GF && !TT && !HU) meretez(); } if (a !== all) { if (all || !GF) setTimeout(() => E.alap(), 120); all = a; }
  };
  const meretez = () => setTimeout(() => { const u = illo(), v = cam.position.distanceTo(ctl.target) / gfm; if (Math.abs(u - gfm) > .1 && !golyo() && v > .8 && v < 1.25) lep((s) => { s.r = u; }); gfm = u; }, 80);
  const allit = () => { b.classList.toggle('lebeg', ERINT || innerWidth <= 860 || innerHeight <= 520); helyez(); }; allit(); addEventListener('resize', allit); setInterval(helyez, 300); new MutationObserver(helyez).observe(b, { attributes: true, attributeFilter: ['class'] });
  document.querySelector('#jel')?.addEventListener('click', (e) => e.currentTarget.classList.toggle('nyit'));
  let v = '1'; try { v = localStorage.getItem('gf.lebego') ?? '1'; } catch { /* nem kötelező */ } be(v !== '0'); window.LEBEGO = { T, E, lep };
}
const var_ = setInterval(() => { if (window.TT || window.TEREP || (window.__gf && !document.querySelector('#boot') && document.querySelector('#b-less'))) { clearInterval(var_); indul(); } }, 150);
