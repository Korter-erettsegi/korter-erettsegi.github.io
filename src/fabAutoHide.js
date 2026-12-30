// Lebegő gombok (Vissza, Szobám, Üzenőfal, Mentor) automatikus elrejtése:
// lefelé görgetéskor kicsúsznak a képből, felfelé görgetéskor vagy az oldal tetején visszajönnek.
// Minden görgethető részt figyel (az ablakot és a belső görgető dobozokat is).
const PANELS = '.dock-panel, .mentor-panel, .room-dock-panel, .modal-back';
const last = new WeakMap();

function onScroll(e) {
  const el = e.target === document ? document.scrollingElement : e.target;
  if (!el || !(el instanceof Element)) return;
  if (el.closest(PANELS)) return; // a felugró panelek belső görgetése nem számít
  if (el.scrollHeight - el.clientHeight < 80) return; // alig görgethető doboz
  const y = el.scrollTop;
  const prev = last.has(el) ? last.get(el) : y;
  last.set(el, y);
  const d = y - prev;
  const body = document.body.classList;
  if (y < 40 || d < -6) body.remove('fabs-hide');
  else if (d > 6) body.add('fabs-hide');
}

document.addEventListener('scroll', onScroll, { capture: true, passive: true });
// oldalváltáskor mindig látszódjanak
window.addEventListener('hashchange', () => document.body.classList.remove('fabs-hide'));
