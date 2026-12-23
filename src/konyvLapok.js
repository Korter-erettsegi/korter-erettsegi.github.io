// A digitális könyv lapjainak sorrendje: borító, tartalomjegyzék, majd fejezetenként egy lap témakör és altéma szerint.
// Egy lecke több altémához is tartozhat: a könyvben egyszer szerepel, a tartalomjegyzék mindegyiknél ugyanarra a lapra mutat.
export function konyvLapok(topics, lessons, subj) {
  const sajat = (lessons || []).filter((l) => l.subject === subj);
  const lapok = [{ kind: 'cover' }, { kind: 'toc' }];
  const hol = new Map(); // leckekulcs → lap sorszáma
  const add = (lesson, topic, sub) => {
    if (!hol.has(lesson.key)) { hol.set(lesson.key, lapok.length); lapok.push({ kind: 'chapter', topic, lesson, helyek: [] }); }
    if (sub) lapok[hol.get(lesson.key)].helyek.push({ topic, sub });
    return { lesson, lap: hol.get(lesson.key) };
  };
  const tartalom = topics.map((topic) => ({
    topic,
    subs: topic.subs.map((sub) => ({ sub, fejezetek: sajat.filter((l) => l.subs.includes(sub.id)).map((l) => add(l, topic, sub)) })),
  }));
  // a követelmény altémáihoz nem sorolt leckék sem maradnak ki
  const tovabbi = sajat.filter((l) => !hol.has(l.key)).map((l) => add(l, null, null));
  return { lapok, tartalom, tovabbi };
}

// a fejezet helye a követelményekben, témakörönként egy sor (egy lecke több témakörhöz is tartozhat)
export function helySorok(helyek) {
  const t = new Map();
  for (const { topic, sub } of helyek) { if (!t.has(topic)) t.set(topic, []); t.get(topic).push(`${sub.num}. ${sub.title}`); }
  return [...t].map(([topic, subs]) => [`${topic.num}. ${topic.title}`, ...subs].join(' · '));
}

// melyik irányba lapoz a kattintás: a lap jobb fele előre (1), a bal fele vissza (-1)
export const lapozasIrany = (x, bal, szelesseg) => (x >= bal + szelesseg / 2 ? 1 : -1);

export const fejezetCim = (label) => String(label || '').replace(/^\s*[\dIVX]+(?:[.\d–-]|[IVX](?=[.\d]))*\.?\s+(?=\S)/, '').trim() || String(label || '');
