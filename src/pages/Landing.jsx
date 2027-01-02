import InstallButton from '../Install.jsx';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { joinClass } from '../student.js';
import { useAuth } from '../App.jsx';
import { SeasonGreeting } from '../seasons.jsx';
import Galeria, { FunkcioLista, belepes } from '../galeria/Galeria.jsx';
import { FUNKCIOK } from '../galeria/funkciok.js';
import './landing.css';

const APP = 'KorTér';

// vonalas ikonok a bemutatkozó sávhoz (arany körvonal, a téma színét követik)
const IconBooks = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M6 33l20 7 16-9-20-6z" /><path d="M6 33v5l20 7 16-9v-5" /><path d="M8 24l20 7 14-8-20-6z" /><path d="M8 24v5l18 6" />
    <path d="M10 15l20 7 12-7-20-6z" /><path d="M10 15v5l18 6 14-8" />
  </g></svg>
);
const IconTarget = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <circle cx="22" cy="26" r="16" /><circle cx="22" cy="26" r="10" /><circle cx="22" cy="26" r="4" />
    <path d="M22 26L40 8" /><path d="M34 8h6v6" /><path d="M36 4v6h6" />
  </g></svg>
);
const IconTasks = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="6" width="30" height="38" rx="4" /><path d="M18 6v-1h12v4H18z" />
    <path d="M15 18l3 3 5-5" /><path d="M27 19h7" /><path d="M15 29l3 3 5-5" /><path d="M27 30h7" /><path d="M15 39h19" />
  </g></svg>
);
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="lf-arrow"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// előnézeti kártyák: belépés után a kiválasztott részre visznek
const PREVIEW = [
  ['/tanulasi-ut', 'Tanulási út', 'Szintfelmérő, heti terv, napi kvíz', 'Indulás →', 'a Tanulási útra'],
  ['/felkeszito', 'Érettségi felkészítő', 'Heti beosztás a vizsgáig', 'Megnyitás →', 'az érettségi felkészítőhöz'],
  ['/tanulas', 'Leckék időrendben', 'Egyetemes és magyar sáv', 'Megnézem →', 'a leckékhez'],
  ['/tanulasi-ut?resz=szimulacio', 'Érettségi szimuláció', 'Időzítve, pontszámmal', 'Próba →', 'az érettségi szimulációhoz'],
];

export default function Landing() {
  const { setStudent } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const linkCode = (params.get('kod') || '').toUpperCase().slice(0, 16);
  const back = params.get('vissza'); // pl. játéklinkről érkezett, belépés után oda visszük
  const [code, setCode] = useState(linkCode);
  const [nick, setNick] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const backTo = PREVIEW.find(([to]) => to === back)?.[4] || (/^\/geoflow(\/|$)/.test(back || '') ? 'a Földlaborba' : undefined);
  const backFunkcio = !backTo && FUNKCIOK.find((f) => f.ut === back)?.cim;
  const previewUrl = (to) => `/?${new URLSearchParams({ ...(linkCode ? { kod: linkCode } : {}), vissza: to })}`;
  const toLogin = () => {
    document.querySelector('.lf-card')?.scrollIntoView({ block: 'start' });
    document.getElementById(code.trim() ? 'nick' : 'code')?.focus({ preventScroll: true });
  };
  // a galéria tablójáról: belépés után az adott funkció nyílik meg
  const indul = (to) => { navigate(previewUrl(to), { replace: true }); setTimeout(belepes, 50); };

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!code.trim()) return setErr('Írd be az osztálykódot.');
    if (nick.trim().length < 2) return setErr('Adj meg egy legalább 2 betűs becenevet.');
    if (!/^[0-9]{4}$/.test(pin)) return setErr('A PIN 4 számjegy legyen.');
    setBusy(true);
    try {
      setStudent(await joinClass(code, nick, pin));
      if (back && back.startsWith('/')) navigate(back, { replace: true });
      else if (linkCode) navigate('/', { replace: true });
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lf lf-galeriaval">
      <Galeria onIndul={indul} cim="Ismerd meg a múltat!" alcim="Érettségi felkészülés történelemből és földrajzból." mitId="lf-mit-title" mitCim={`Mit kapsz a ${APP}ben?`} />
      <div className="lf-grid" id="lf-belepes">
        <section className="lf-intro" aria-label="Bemutatkozás">
          <ul className="lf-feats">
            <li><IconBooks /><span>Tananyagok</span></li>
            <li><IconTarget /><span>Gyakorlás</span></li>
            <li><IconTasks /><span>Érettségi feladatok</span></li>
          </ul>
          <figure className="lf-hero">
            <img src="./landing-hero.webp" alt="Ókori templom, középkori vár és a budapesti Országház egy régi világtérkép fölött" width="936" height="430" />
          </figure>
        </section>

        <form className="lf-card" onSubmit={submit} aria-labelledby="lf-login">
          <img src="./logo.png" alt={`${APP} logó`} className="lf-logo" width="160" height="160" />
          <h2 id="lf-login" className="lf-card-title">Diák belépés</h2>
          <p className="lf-card-sub">Lépj be az osztályodba!</p>
          {back && <div className="notice small">{backTo ? `Lépj be, és utána egyből ${backTo} viszünk.` : backFunkcio ? `Lépj be, és utána egyből megnyitjuk: ${backFunkcio}.` : 'Lépj be, és utána egyből a játékba viszünk. 🎮'}</div>}
          <label className="lf-label" htmlFor="code">Osztálykód</label>
          <input
            id="code" className="lf-input lf-code" value={code} autoComplete="off" autoCapitalize="characters"
            onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="pl. KT7FQ2" maxLength={16}
          />
          <label className="lf-label" htmlFor="nick">Becenév</label>
          <input
            id="nick" className="lf-input" value={nick} autoComplete="nickname" maxLength={30}
            onChange={(e) => setNick(e.target.value)} placeholder="Beceneved (ne a teljes neved)" autoFocus={Boolean(linkCode)}
          />
          <label className="lf-label" htmlFor="pin">PIN-kód (4 számjegy)</label>
          <input
            id="pin" className="lf-input lf-code" value={pin} inputMode="numeric" autoComplete="off" type="password"
            onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} placeholder="••••" maxLength={4}
          />
          {err && <div className="notice error" role="alert">{err}</div>}
          <button className="lf-btn" disabled={busy}>{busy ? 'Belépés…' : <>Belépés <Arrow /></>}</button>
          <div className="lf-card-foot">
            <InstallButton className="btn btn-sm" />
            <details className="lf-help">
              <summary>Hogyan lépek be?</summary>
              <p>Az osztálykódot a tanárodtól kapod. Első belépéskor te választod a PIN-t: ezzel és a beceneveddel térhetsz vissza, és ez védi a hősödet. Jegyezd meg!</p>
            </details>
          </div>
        </form>
      </div>

        <section className="lf-mit" aria-labelledby="lf-mit-title">
          <h2 id="lf-mit-title">Mit kapsz a KorTérben?</h2>
          <div className="lf-nums">
            <div><b>2</b><span>tantárgy, történelem és földrajz</span></div>
            <div><b>Közép és emelt</b><span>szint az érettségihez</span></div>
            <div><b>Ingyenes</b><span>az iskola diákjainak</span></div>
          </div>
          <ul className="lf-mit-list">
            <li>Leckék időrendben, Cornell-jegyzetekkel és fogalomtárral</li>
            <li>Esszéműhely, forráselemzés és szóbeli tételek gyakorlással</li>
            <li>Térképek, topográfia és atlaszoldalak</li>
            <li>Tanulási út szintfelmérővel, heti tervvel és napi kvízzel</li>
            <li>Játékok és hős, aki a tanulásodból erősödik</li>
          </ul>
          <div className="lf-preview" aria-label="Előnézet a felületről">
            {PREVIEW.map(([to, title, desc, go]) => (
              <Link key={title} to={previewUrl(to)} className="lf-preview-card" onClick={toLogin}><b>{title}</b><span>{desc}</span><em>{go}</em></Link>
            ))}
          </div>
        </section>
      <FunkcioLista onIndul={indul} />
      <SeasonGreeting />
    </div>
  );
}
