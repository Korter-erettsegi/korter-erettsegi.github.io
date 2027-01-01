// A lecke összefüggő, magyarázó szövege (public/data/szoveg/<tananyag>/<lecke>.md). Ahol elkészült, a leckeoldal ezzel nyílik.
// Az „Emelt szint:” kezdetű bekezdést középszinten a szovegSzinten kihagyja.
let lista = null;
const ut = (f) => new URL(`data/szoveg/${f}`, document.baseURI);
export async function leckeEssze(mid, key) {
  lista ||= fetch(ut('lista.json')).then((r) => (r.ok ? r.json() : [])).catch(() => { lista = null; return []; });
  if (!(await lista).includes(`${mid}/${key}`)) return null;
  return fetch(ut(`${mid}/${key}.md`)).then((r) => (r.ok ? r.text() : null)).catch(() => null);
}
