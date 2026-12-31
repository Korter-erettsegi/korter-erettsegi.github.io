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
  const zar = Object.assign(document.createElement('button'), { type: 'button', className: 'lb-zar', textContent: 'Panel le' }); b.append(zar); zar.onclick = () => { b.classList.remove('m-jobb', 'm-bal'); dispatchEvent(new Event('resize')); };
  const be = (v) => { b.classList.toggle('lb-be', v); fo.textContent = v ? 'Gombok ki' : 'Irányítás'; fo.setAttribute('aria-expanded', v); try { localStorage.setItem('gf.lebego', v ? '1' : '0'); } catch { /* nem kötelező */ } };
  fo.onclick = () => be(!b.classList.contains('lb-be'));
  // nyomva tartva folyamatosan mozog
  let k = null, u = 0; const kor = (t) => { if (!k) return; T[k](Math.min(.05, (t - u) / 1000 || .016)); u = t; requestAnimationFrame(kor); };
  for (const d of [pad, osz]) {
    d.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (!T[g]) return; e.preventDefault(); try { e.target.closest('button').setPointerCapture(e.pointerId); } catch { /* egérnél nem kell */ } k = g; u = performance.now(); T[g](.09); requestAnimationFrame(kor); });
    for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(v, () => { k = null; });
    d.addEventListener('contextmenu', (e) => e.preventDefault()); d.addEventListener('click', (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (E[g]) E[g](); else if (T[g] && e.detail === 0) T[g](.25); });
  }
  // az alsó sávok (menü, idősáv, tananyagléptető) fölé kerülnek a gombok
  const helyez = () => { let a = 12; for (const q of ['.mob', '#time', '#lepes', '#also', '#abra', '#foly', '#szel', '#tn']) { const x = document.querySelector(q); if (!x) continue; const r = x.getBoundingClientRect(); if (r.height && r.width > innerWidth * .5 && r.bottom > innerHeight * .8) a = Math.max(a, innerHeight - r.top + 10); } const pn = document.querySelector(b.classList.contains('m-bal') ? '#bal' : '#jobb'), lp = document.querySelector('#lepes'); if (pn) { const t = lp && lp.offsetHeight ? Math.min(lp.getBoundingClientRect().top, pn.getBoundingClientRect().top) : pn.getBoundingClientRect().top; zar.style.bottom = `${innerHeight - t + 8}px`; } b.style.setProperty('--lb-also', `${Math.min(a, innerHeight * .55)}px`); };
  const allit = () => { b.classList.toggle('lebeg', ERINT || innerWidth <= 860); helyez(); }; allit(); addEventListener('resize', allit); setInterval(helyez, 300); new MutationObserver(helyez).observe(b, { attributes: true, attributeFilter: ['class'] });
  document.querySelector('#jel')?.addEventListener('click', (e) => e.currentTarget.classList.toggle('nyit'));
  let v = '1'; try { v = localStorage.getItem('gf.lebego') ?? '1'; } catch { /* nem kötelező */ } be(v !== '0'); window.LEBEGO = { T, E, lep };
}
const var_ = setInterval(() => { if (window.TT || window.TEREP || (window.__gf && !document.querySelector('#boot') && document.querySelector('#b-less'))) { clearInterval(var_); indul(); } }, 150);
