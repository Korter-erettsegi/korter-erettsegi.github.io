// Egy lecke tartalma a választott vizsgaszinten. Középszinten az „Emelt szint:” jelű pontok, a pontokon belüli
// emelt rész, az emelt szintű kérdések és az emelt szintű lexikai elemek is kimaradnak. Emelt szinten minden látszik.
const EM = /^\s*(?:\*\*)?Emelt szint/i;
const emelt = (s) => EM.test(String(s || ''));
// „… Emelt szint: …”, „… Emelt szinten: …” a pont végéig, és a mondaton belüli „, emelt szinten …” tagmondat
const vag = (s) => String(s || '').replace(/,\s*emelt szinten [^.;]*(?=[.;])/g, '').replace(/\s*(?:\*\*)?Emelt szint(?:en)?\s*(?::.*)?$/s, '').trim();
const pontok = (l) => (l || []).filter((p) => !emelt(p)).map(vag).filter(Boolean);

// az ág évszáma is eltűnik, ha csak a kimaradt emelt szintű részben szerepelt
const agEv = (b) => { const y = String(b.when || '').match(/\d{1,4}/)?.[0]; return !y || new RegExp(`(?<!\\d)${y}(?!\\d)`).test([b.label, ...b.items.map((i) => i.x || i.t)].join(' ')) ? b : { ...b, when: '' }; };

export function leckeSzinten(ch, level, lex) {
  if (!ch || level === 'emelt') return ch;
  const L = new Map(); for (const x of lex || []) { const k = x.t.toLowerCase(); if (L.get(k) !== 'kozep') L.set(k, x.l); }
  const kozep = (n, l) => (l || L.get(String(n || '').toLowerCase()) || 'kozep') === 'kozep';
  const ki = { ...ch };
  if (ch.outline) ki.outline = ch.outline.filter((o) => !emelt(o.h)).map((o) => ({ ...o, points: pontok(o.points) })).filter((o) => o.points.length);
  if (ch.steps) {
    ki.steps = ch.steps.filter((s) => !emelt(s.title)).map((s) => {
      const o = (ch.outline || []).find((x) => x.h === s.title);
      const van = /Emelt szint/i.test(s.text || '');
      return { ...s, text: !van ? s.text : o ? pontok(o.points).join(' ') : vag(s.text), check: (s.check || []).filter((q) => q.lvl !== 'emelt' && !/emelt szint/i.test(q.q)) };
    }).filter((s) => s.text);
  }
  if (ch.mindmap?.branches) {
    ki.mindmap = { ...ch.mindmap, branches: ch.mindmap.branches.filter((b) => !emelt(b.label)).map((b) => ({ ...b, items: (b.items || []).filter((i) => !emelt(i.t) && !emelt(i.x)).map((i) => ({ ...i, t: vag(i.t), x: vag(i.x) })) })).filter((b) => b.items.length).map(agEv) };
  }
  if (ch.causes) ki.causes = ch.causes.filter((c) => c.l !== 'emelt' && !emelt(c.cause) && !emelt(c.effect));
  if (ch.dates) ki.dates = ch.dates.filter((d) => d.lvl !== 'emelt' && d.l !== 'emelt' && !emelt(d.e));
  if (ch.concepts) ki.concepts = ch.concepts.filter((c) => kozep(c.t, c.l));
  if (ch.people) ki.people = ch.people.filter((c) => kozep(c.n, c.l));
  if (ch.places) ki.places = ch.places.filter((c) => kozep(c.n, c.l));
  if (ch.quiz) ki.quiz = ch.quiz.filter((q) => q.lvl !== 'emelt');
  if (ch.summaryK) ki.summary = ch.summaryK;
  if (ch.cornell?.rows) ki.cornell = jegyzetSzinten(ch.cornell, level);
  return ki;
}

// folyó szöveg vagy markdown: soronként esik ki az „Emelt szint:” jelű rész, és az így jelölt címhez tartozó szakasz
export function szovegSzinten(t, level) {
  if (!t || level === 'emelt') return t;
  let ki = 0;
  return String(t).split('\n').filter((sor) => {
    const h = sor.match(/^(#{1,6})\s+(.*)$/);
    if (h) { if (ki && h[1].length > ki) return false; ki = emelt(h[2]) ? h[1].length : 0; return !ki; }
    return !ki && !emelt(sor.replace(/^\s*[-*•]\s*/, ''));
  }).map(vag).join('\n');
}

// PDF-ből kinyert szakaszok: az „Emelt szint” című szakasz és az így kezdődő bekezdés marad ki
export const szakaszSzinten = (secs, level) => (!secs || level === 'emelt' ? secs : secs.filter((x) => !emelt(x.h)).map((x) => ({ ...x, paras: (x.paras || []).filter((p) => !emelt(p.t)) })));

export function jegyzetSzinten(c, level) {
  if (!c?.rows || level === 'emelt') return c;
  const kerdes = (q) => (Array.isArray(q) ? q.filter((x) => !/emelt szint/i.test(x)) : /emelt szint/i.test(q || '') ? '' : q);
  return { ...c, summary: c.summaryK || c.summary, rows: c.rows.filter((r) => r.html != null || !emelt(r.cue)).map((r) => ({ ...r, q: kerdes(r.q), notes: pontok(r.notes) })).filter((r) => r.html != null || r.notes.length) };
}
