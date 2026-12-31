// Az üzenőfal tiszta (szerver nélkül is tesztelhető) szabályai.
export const KATEGORIAK = {
  general: { nev: 'Közlemény', jel: 'K' }, task: { nev: 'Feladat', jel: 'F' }, deadline: { nev: 'Határidő', jel: 'H' },
  event: { nev: 'Esemény', jel: 'E' }, system: { nev: 'Rendszerüzenet', jel: 'R' },
};
const sima = (s) => String(s ?? '').toLocaleLowerCase('hu').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// a régi, tárgy nélküli üzenetek is olvashatók
export const cimE = (m) => m.subject || 'Tanári üzenet';
// a kiemeltek elöl, azon belül a legfrissebb elöl
export const rendez = (l) => [...l].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.at) - new Date(a.at) || b.id - a.id);
export const olvasatlanok = (l, olvasott) => l.filter((m) => !m.deleted && !olvasott.has(m.id)).length;

export function kozlemenySzuro(l, { mappa = 'mind', ker = '', cimzett = '', kat = '' } = {}) {
  const q = sima(ker).trim();
  return rendez(l.filter((m) => {
    if (mappa === 'archiv' ? !m.archived : m.archived) return false;
    if (mappa === 'idozitett' ? !m.scheduled : mappa !== 'archiv' && m.scheduled) return false;
    if (mappa === 'kiemelt' && !m.pinned) return false;
    if (cimzett && m.targets?.length && !m.targets.includes(cimzett)) return false;
    if (kat && (m.category || 'general') !== kat) return false;
    return !q || sima(`${cimE(m)} ${m.body}`).includes(q);
  }));
}

// a datetime-local mező helyi időt vár
export const helyiIdo = (d) => { const k = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${k(d.getMonth() + 1)}-${k(d.getDate())}T${k(d.getHours())}:${k(d.getMinutes())}`; };

// az űrlap első hibája, vagy üres szöveg
export function ervenyes(u, most = Date.now()) {
  if (!u.all && !u.targets.length) return 'Válassz legalább egy címzettet.';
  if (!u.subject.trim()) return 'Add meg az üzenet tárgyát.';
  if (!u.body.trim()) return 'Az üzenet szövege nem lehet üres.';
  if (u.ido && !(new Date(u.mikor).getTime() > most)) return 'Az időzítéshez jövőbeli időpontot válassz.';
  return '';
}
