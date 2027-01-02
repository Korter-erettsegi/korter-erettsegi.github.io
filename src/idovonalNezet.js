// A Leckék oldal történelmi nézeteinek közös, felülettől független logikája.

// középszinten az emelt szóbeli témakörei kimaradnak, emelt szinten minden lecke látszik
export const szintSzuro = (leckek, szint, emeltE) => (szint === 'emelt' ? leckek : leckek.filter((c) => !emeltE(c)));

// leckék korszakonként (a kezdő évük szerint), időrendben, az üres korszakok nélkül
export function korszakCsoportok(leckek, korszakok) {
  const ki = korszakok.map(([, szin, nev]) => ({ nev, szin, leckek: [] }));
  for (const c of leckek) ki[korszakok.findIndex(([meddig]) => c.from < meddig)]?.leckek.push(c);
  ki.forEach((g) => g.leckek.sort((a, b) => a.from - b.from || a.to - b.to));
  return ki.filter((g) => g.leckek.length);
}
