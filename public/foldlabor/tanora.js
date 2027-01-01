// GeoClass tanári mód a GeoFlow Földlaborhoz és a Magyarország terepasztalhoz.
// A feladatok a GeoFlow Pro fejlesztési csomag lessonSets listájából és a 11. évfolyam tanmenetéből valók. A réteg a térkép saját kapcsolóival vált.
// Mezők: téma, cím, kérdés, segítség, [jó, rossz, rossz], rétegek
const VILAG = [
  ['Domborzat', 'A Föld domborzata', 'Miben különbözik a szárazföldi és az óceáni domborzat?', 'Figyeld a hegységeket, a mélytengeri árkokat és az óceáni hátságokat.', ['Az óceánfenéknek is változatos domborzata van.', 'Az óceánfenék teljesen sík, a szárazföld tagolt.', 'Csak a kontinenseken van domborzat.'], ['relief_classes']],
  ['Kőzetburok', 'Lemeztektonika', 'Hol gyakoriak a földrengések és a vulkánok?', 'Vizsgáld meg a lemezhatárok elhelyezkedését.', ['A lemezszegélyek közelében.', 'Kizárólag az Egyenlítőn.', 'Kizárólag a sarkvidéken.'], ['plate_bounds', 'earthquakes', 'volcanoes']],
  ['Légkör', 'Légköri mozgások', 'Miért melegszik különböző mértékben a Föld felszíne?', 'Figyeld meg a napsugárzás beesési szögét.', ['A beesési szög és a felszín tulajdonságai eltérnek.', 'Mindenhol ugyanannyi energia érkezik a Napból.', 'Csak a tengerszint feletti magasság számít.'], ['temp_air']],
  ['Vízburok', 'Óceánok és tengerek', 'Mi mozgatja a felszíni tengeráramlásokat?', 'Gondolj az uralkodó szelekre és a Föld forgására.', ['Többek között a szél.', 'Csak a folyók.', 'Kizárólag a vulkánok.'], ['ocean_currents']],
  ['Csillagászat', 'Nappal és éjszaka', 'Mi okozza a nappalok és éjszakák váltakozását?', 'Kövesd a Föld tengely körüli mozgását.', ['A Föld forgása.', 'A Hold fogyása.', 'A bolygók eltűnése.'], ['daynight']],
  ['Éghajlat', 'Éghajlati övezetek', 'Miért követik egymást övekben az éghajlatok?', 'Hasonlítsd össze az Egyenlítő és a sarkok vidékét.', ['A napsugarak beesési szöge a sarkok felé csökken.', 'A sarkok távolabb vannak a Naptól, mint az Egyenlítő.', 'A tengerek a sarkok felé egyre sósabbak.'], ['climate']]];
const HAZA = [
  ['Táj és földtan', 'Hazánk nagytájai', 'Melyik nagytájhoz tartozik a Nyírség?', 'Keresd Magyarország északkeleti részén.', ['Az Alföldhöz.', 'A Kisalföldhöz.', 'A Dunántúli-középhegységhez.'], ['nagytaj']],
  ['Földtörténet', 'A Pannon-medence', 'Milyen folyamatok járultak hozzá a mai medence kialakulásához?', 'Gondolj a süllyedésre, az üledékfelhalmozódásra és a folyóvízi munkára.', ['Süllyedés, üledékképződés és erózió.', 'Kizárólag jégképződés.', 'Kizárólag szélerózió.'], ['pannon']],
  ['Éghajlat', 'Magyarország éghajlata', 'Mely hatások alakítják hazánk éghajlatát?', 'Gondolj földrajzi helyzetünkre és a medence domborzatára.', ['Kontinentális, óceáni és mediterrán hatások is.', 'Kizárólag sarkvidéki hatások.', 'Csak a tengerszint feletti magasság.'], ['hatas']],
  ['Időjárás', 'Időjárási frontok', 'Mit jelent a hidegfront?', 'Milyen légtömeg nyomul a meleg levegő helyére?', ['Hidegebb levegő nyomul a melegebb helyére.', 'A Nap távolabb kerül a Földtől.', 'A meleg levegő rásiklik a hidegebbre.'], ['m_hideg']],
  ['Környezet és vizek', 'Vízgazdálkodás', 'Miért fontos a vízvisszatartás az aszályos területeken?', 'A táj vízkészletének időbeli eloszlására gondolj.', ['Segíthet mérsékelni a vízhiányt.', 'Mindig megszünteti az összes aszályt.', 'Nincs hatása a talaj vízkészletére.'], ['vizhiany']],
  ['Energia', 'Energiai adottságaink', 'Miért gazdag Magyarország termálvízben?', 'Vékony földkéreg, nagy geotermikus gradiens.', ['A kéreg vékonyabb, a mélyben gyorsabban nő a hőmérséklet.', 'Sok működő tűzhányó melegíti fel a talajvizet.', 'A folyók nyáron felmelegítik a felszín alatti vizeket.'], ['energia']],
  ['Gazdaság', 'A gazdaság területi különbségei', 'Hol a legmagasabb az egy főre jutó GDP?', 'A legsötétebb zöld a legfejlettebb.', ['Budapesten és az északnyugati megyékben.', 'A keleti határ menti megyékben.', 'A Dél-Dunántúlon.'], ['gdp']],
  ['Észak-Alföld', 'Az Észak-Alföldi régió', 'Melyik három megye alkotja az Észak-Alföldi régiót?', 'Kattints a régióra a térképen.', ['Hajdú-Bihar, Jász-Nagykun-Szolnok, Szabolcs-Szatmár-Bereg.', 'Bács-Kiskun, Békés, Csongrád-Csanád.', 'Borsod-Abaúj-Zemplén, Heves, Nógrád.'], ['regio']],
  ['Közlekedés', 'Közlekedésföldrajz', 'Mi jellemzi a hazai út- és vasúthálózatot?', 'Figyeld meg, hol futnak össze a vonalak.', ['Sugaras szerkezetű, Budapest a központja.', 'Négyzethálós, egyenletes sűrűségű.', 'A Balaton körül futnak össze a fővonalak.'], ['kozl']],
  ['Turizmus', 'Turisztikai térségek', 'Hol töltik a legtöbb vendégéjszakát Budapest után?', 'Keresd a legnagyobb tavunkat.', ['A Balaton térségében.', 'A Bodrogközben.', 'Az Őrségben.'], ['turizmus']]];

function indul(HU) {
  const L = HU ? HAZA : VILAG, b = document.body, st = { i: 0, v: null, seg: 0, be: 0 };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const sor = L.map((f) => { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } return o; });
  const sav = Object.assign(document.createElement('nav'), { id: 'tn-temak' }), p = Object.assign(document.createElement('aside'), { id: 'tn' }); sav.setAttribute('aria-label', 'Tanórai témakörök'); p.setAttribute('aria-live', 'polite'); b.append(sav, p);
  const fel = HU ? document.querySelector('.top') : document.querySelector('#top');
  const reteg = (l) => {
    if (HU) return window.TEREP.mutat(l[0]);
    const alap = ['terrain', 'bathymetry', 'borders', 'capitals', 'lakes'], on = window.__gf.S.on; for (const k of [...on]) if (!alap.includes(k) && !l.includes(k)) window.__gf.toggle(k, false); for (const k of l) if (!on.has(k)) window.__gf.toggle(k, true);
  };
  const rajz = () => {
    const f = L[st.i]; const t = fel.getBoundingClientRect(); sav.style.top = `${t.bottom}px`; p.style.top = `${t.bottom + 68}px`;
    sav.innerHTML = `<button data-i="-1">Rétegtár</button>${L.map((x, i) => `<button data-i="${i}" aria-pressed="${i === st.i}">${esc(x[0])}</button>`).join('')}<button class="fe" data-fe>Feladat</button>`;
    p.innerHTML = `<small>Tanórai feladat</small><h2>${esc(f[1])}</h2><p class="kerd">${esc(f[2])}</p><div class="sor2"><button data-k="seg">${st.seg ? 'Segítség elrejtése' : 'Segítség'}</button><button data-k="adat">Térkép adatai</button></div>${st.seg ? `<p class="seg">${esc(f[3])}</p>` : ''}${sor[st.i].map((o) => `<button class="val${st.v !== null && (o === 0 && st.v === 0 ? ' jo' : o === st.v ? ' nemjo' : '') || ''}" data-v="${o}">${esc(f[4][o])}</button>`).join('')}${st.v !== null ? `<p class="seg">${st.v === 0 ? 'Helyes válasz.' : 'Nem ez a helyes. Gondold át a segítség alapján, és próbáld újra.'}</p>` : ''}<div class="sor2"><button data-k="kov">Következő témakör</button></div>`;
  };
  // a feladat csak a „Feladat” gombra jön elő (lebego.js), témaváltáskor a térkép marad szabadon
  const tema = (i, marad) => { Object.assign(st, { i, v: null, seg: 0 }); b.classList.remove('adatlap', 'fiok'); if (!marad) b.classList.add('tn-le'); reteg(L[i][5]); rajz(); };
  const valt = (be) => { st.be = be; if (b.classList.contains('present')) document.querySelector('#b-present')?.click(); b.classList.toggle('osztaly', be); b.classList.remove('adatlap', 'fiok'); g.setAttribute('aria-pressed', be); g.querySelector('.txt').textContent = be ? 'Kilépés a tanári módból' : 'Tanári mód'; if (be) tema(st.i); dispatchEvent(new Event('resize')); setTimeout(() => dispatchEvent(new Event('resize')), 80); try { localStorage.setItem('gf.tanari', be ? '1' : ''); } catch { /* nem kötelező */ } };
  sav.onclick = (e) => { const i = e.target.dataset.i; if (i === undefined) return; +i < 0 ? b.classList.toggle('fiok') : tema(+i); };
  p.onclick = (e) => { const d = e.target.dataset; if (d.v !== undefined) st.v = +d.v; else if (d.k === 'seg') st.seg ^= 1; else if (d.k === 'kov') return tema((st.i + 1) % L.length, 1); else if (d.k === 'adat') return b.classList.add('adatlap'); else return; rajz(); };
  // térképre kattintva a térkép saját adatlapja jön elő, a témagomb hozza vissza a feladatot
  let le = null; document.addEventListener('pointerdown', (e) => { le = e.target.tagName === 'CANVAS' ? [e.clientX, e.clientY] : null; if (le) b.classList.remove('fiok'); }, true); document.addEventListener('pointerup', (e) => { if (st.be && le && Math.hypot(e.clientX - le[0], e.clientY - le[1]) < 7) b.classList.add('adatlap'); }, true);
  const g = Object.assign(document.createElement('button'), { type: 'button', className: HU ? 'b' : 'btn desk' }); g.innerHTML = '<span class="txt">Tanári mód</span>'; g.setAttribute('aria-pressed', false); g.onclick = () => valt(!st.be);
  if (HU) fel.append(g); else { const r = document.querySelector('#b-present'); if (r) { for (const x of ['title', 'aria-label']) r.setAttribute(x, 'Kivetítő: panelek nélküli nézet'); const t = r.querySelector('.txt'); if (t) t.textContent = 'Kivetítő'; } fel.append(g); }
  addEventListener('resize', () => st.be && rajz());
  const q = new URLSearchParams(location.search), r = q.get('r'); let t = 0; try { t = localStorage.getItem('gf.tanari') === '1'; } catch { /* nem kötelező */ } if (t) valt(true); if (HU && r) window.TEREP.mutat(r); if (HU) document.addEventListener('click', (e) => { if (st.be && e.target.closest('.top [data-m=tan],.top [data-m=gyak],.top [data-m=metszet]')) b.classList.add('adatlap'); });
  window.TANORA = { valt, tema, L };
}
document.body.classList.add('gl');
const var_ = setInterval(() => { const HU = !!window.TEREP; if (HU || (window.__gf && !document.querySelector('#boot') && document.querySelector('#b-less'))) { clearInterval(var_); indul(HU); } }, 120);
