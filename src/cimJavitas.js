// Lektorálási címjavítás, 2026-12-23. Csak a megjelenített címet javítja, tartalmat nem töröl.
// A régi, 2017-es felosztású tananyagcímek a hivatalos T01 és T07 közötti rendszerre állnak át.
const CIM_MAP = {
  '1. Az ókor és kultúrája': 'T01 · 1. Az ókor',
  '2. Középkor': 'T02 · 2. A középkor',
  '3. A középkori magyar állam megteremtése és virágkora': 'T02 · 2. A középkor, a magyar állam megteremtése és virágkora',
  '4. Szellemi, társadal i és politikai változások az újkorban': 'T03 · 3. A kora újkor, szellemi, társadalmi és politikai változások',
  '5. Magyarország a Habsburg Birodalomban': 'T03 · 3. A kora újkor, Magyarország a Habsburg Birodalomban',
  '6. A polgári átalakulás, a nemzetállamok és az imperializmus kora': 'T04 · 4. Az újkor, polgári átalakulás, nemzetállamok és imperializmus',
  '7. A polgárosodás kezdetei és kibontakozása Magyarországon': 'T04 · 4. Az újkor, a polgárosodás Magyarországon',
  '8. Az első világháborútól a kétpólusú világ felbomlásáig': 'T05 és T06 · 5. A világháborúk kora és 6. A hidegháború kora',
  '9. Magyarország története az első világháborútól a második világháborús összeomlásig': 'T05 · 5. A világháborúk kora, Magyarország',
  '10. Magyarország 1945-től a rendszerváltásig': 'T06 · 6. A hidegháború kora, Magyarország 1945-től a rendszerváltoztatásig',
  '11. Jelenkor': 'T07 · 7. A jelenkor',
  '12. Állampolgári ismeretek': 'T07 · 7. A jelenkor, 7.2 Politikai intézmények',
  'Mesterséges intelligencia a kutatásban': 'Mesterséges intelligencia a kutatásban (egyetemi anyag, DEMIK)',
};
const NYERS_MAP = {
  '00_emberre_valas_oskor': 'Az emberré válás, őskor',
  '01_okor_kelet_civilizaciok_01_mezopotamia': 'Ókori keleti civilizációk, Mezopotámia',
  '01_okor_kelet_civilizaciok_02_egyiptom': 'Ókori keleti civilizációk, Egyiptom',
  '02_okor_athen_demokracia': 'Athén, a demokrácia kialakulása',
  '03_okor_gorog_civilizacio': 'A görög civilizáció',
  '04_okor_romai_politika': 'Római politika',
  '05_okor_romai_civilizacio': 'A római civilizáció',
  '06_okor_vallasok_zsido_vallas': 'Vallások, a zsidó vallás',
  '07_okor_vallasok_a_keresztenyseg_korai_tortenete': 'Vallások, a kereszténység korai története',
  '08_hodito_birodalmak_a_romai_birodalom_osszeomlasa_es_orokosei': 'Hódító birodalmak, a Római Birodalom összeomlása és örökösei',
};
export function javitottCim(title) {
  const t = (title || '').trim();
  if (CIM_MAP[t]) return CIM_MAP[t];
  if (NYERS_MAP[t]) return NYERS_MAP[t];
  // Nyers fájlnév jellegű földrajz szóbeli címek olvashatóvá tétele
  const f = t.match(/^Földrajz – (\d+)\s+(.+?)\s+javitott.*$/);
  if (f) {
    const szavak = f[2].replace(/_/g, ' ');
    return `Földrajz szóbeli ${f[1]}. tétel, ${szavak}`;
  }
  if (/^OH Foldrajz gyujtemeny/.test(t)) return t.replace('OH Foldrajz gyujtemeny', 'OH Földrajz gyűjtemény');
  if (/^[0-9a-z_]+$/.test(t)) return t.replace(/_/g, ' ');
  return t;
}

// A tananyagok sorrendje: a „T03 · …” címeknél a témakör száma, azon belül előbb az egyetemes, aztán a magyar
// történelem; a többi címnél a cím elején álló szám (ha nincs ilyen, a végére kerül).
export function cimSorszam(title) {
  const t = String(title || '');
  const T = t.match(/^T(\d{2})\b/);
  if (T) return Number(T[1]) + (/magyar/i.test(t) ? 0.5 : 0);
  return parseInt(t, 10) || 99;
}
