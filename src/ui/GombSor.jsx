// „Mit tanulnál?”-típusú gombsor: soronként egy címke és kerek gombok.
// Egy gomb: { to } hivatkozás, vagy { onClick } helyben (pl. lecke fül), az aktív gomb kiemelve.
import { Link } from 'react-router-dom';

export default function GombSor({ cim, sorok, className = '' }) {
  const lathato = sorok.map(([c, g]) => [c, g.filter(Boolean)]).filter(([, g]) => g.length);
  if (!lathato.length) return null;
  return (
    <section className={`kh-valaszto ${className}`.trim()} aria-label={cim}>
      <h2 className="kh-h2">{cim}</h2>
      {lathato.map(([c, gombok]) => (
        <div key={c} className="kh-v-sor" role="group" aria-label={c}>
          <span className="kh-v-cim">{c}</span>
          <span className="kh-v-gombok">{gombok.map((g) => (g.to
            ? <Link key={g.label} to={g.to} className="kh-v-gomb" onClick={g.onClick}>{g.label}</Link>
            : <button key={g.label} type="button" className={`kh-v-gomb${g.active ? ' aktiv' : ''}`} aria-pressed={g.active ? 'true' : 'false'} onClick={g.onClick}>{g.label}</button>))}
          </span>
        </div>
      ))}
    </section>
  );
}

// a gyűjtőoldalak sorai: [sorcím, [útvonalak]] – a gomb felirata a funkció címe (Hub FEATURES), ha az látható
export const HUB_SOROK = {
  gyakorlok: [
    ['Tanulási út', ['/tanulasi-ut']],
    ['Érettségi', ['/felkeszito', '/erettsegi-feladatok', '/esszemuhely', '/szobeli', '/szobeli-emelt']],
    ['Térkép', ['/erettsegi-feladatok/topografia', '/topografia']],
    ['Feladatok', ['/feladatok']],
  ],
  jatek: [
    ['Tanóra', ['/osztalymod', '/varfoglalo/osztaly']],
    ['Kaland', ['/hos', '/hosproba', '/tarsas', '/szabaduloszoba']],
    ['Stratégia', ['/varfoglalo', '/tatar', '/birodalom', '/dontes', '/ki-dont', '/arena']],
    ['Kvíz', ['/jatek/villam', '/porgeto', '/vetelkedo', '/kivagyoken', '/toronyostrom', '/idoutazo']],
    ['Nyomozás', ['/nyomozo', '/feltaras']],
  ],
};
