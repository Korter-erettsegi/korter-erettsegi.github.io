// A Modellek oldal katalógusa: csoportok, modellek, kapcsolódó fogalomtár-elemek (lexika.json azonosítók).
import { lazy } from 'react';

const K = () => import('./kozmikus.jsx');
const L = () => import('./legkor.jsx');
const T = () => import('./terepasztal.jsx');
const pick = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));

export const MODEL_GROUPS = [
  ['kozmikus', '🌌 A Föld kozmikus környezete', 'Univerzum, Naprendszer, a Föld alakja és mozgásai, fogyatkozások, tengerjárás'],
  ['legkor', '🌦️ Légkör és éghajlat', 'A légkör szerkezete, szél, frontok, csapadékképződés, éghajlati elemek és övezetek'],
  ['terepasztal', '⛰️ Terepasztalok', 'Hegységképződés, a folyók és a szél munkája, aprózódás, fagyaprózódás'],
];

export const MODELS = [
  { id: 'univerzum', g: 'kozmikus', icon: '🌌', title: 'Az Univerzum léptékei', sub: 'A Földtől a galaxishalmazokig', C: pick(K, 'Univerzum'), lex: ['f144', 'f145', 'f61', 'f57', 'f58', 'f146'] },
  { id: 'naprendszer', g: 'kozmikus', icon: '🪐', title: 'A Naprendszer', sub: 'Bolygópályák, valódi arányok, Kepler-törvények', C: pick(K, 'Naprendszer'), lex: ['f146', 'f60', 'f64', 'f65', 'f66', 'f58'] },
  { id: 'foldalak', g: 'kozmikus', icon: '🌍', title: 'A Föld alakja', sub: 'Gömb, forgási ellipszoid, geoid', C: pick(K, 'FoldAlak'), lex: ['f129', 'f130', 'f104'] },
  { id: 'foldmozgas', g: 'kozmikus', icon: '🔄', title: 'A Föld mozgásai', sub: 'Keringés, forgás, évszakok, delelési magasság, helyi idő', C: pick(K, 'FoldMozgas'), lex: ['f104', 'f106', 'f119', 'f118', 'f122', 'f123', 'f124', 'f135', 'f112', 'f114'] },
  { id: 'fogyatkozas', g: 'kozmikus', icon: '🌒', title: 'Holdfázisok, nap- és holdfogyatkozás', sub: 'Mikor és miért sötétedik el a Nap vagy a Hold?', C: pick(K, 'HoldFogyatkozas'), lex: ['f69', 'f70', 'f67', 'f68', 'f78'] },
  { id: 'arapaly', g: 'kozmikus', icon: '🌊', title: 'Tengerjárás', sub: 'Apály, dagály, szökőár, vakár', C: pick(K, 'Arapaly'), lex: ['f451', 'f452', 'f453', 'f458', 'f459'] },

  { id: 'legkor', g: 'legkor', icon: '🎈', title: 'A légkör szerkezete', sub: 'Rétegek, hőmérséklet, légnyomás a magasság függvényében', C: pick(L, 'LegkorSzerkezet'), lex: ['f318', 'f319', 'f320', 'f321', 'f322', 'f323', 'f324', 'f325', 'f354'] },
  { id: 'szel', g: 'legkor', icon: '💨', title: 'Szél és általános légkörzés', sub: 'Nyomáskülönbség, eltérítő erő, ciklon, passzát', C: pick(L, 'SzelModel'), lex: ['f354', 'f355', 'f105', 'f357', 'f358', 'f361', 'f362', 'f365'] },
  { id: 'frontok', g: 'legkor', icon: '⛈️', title: 'Hideg- és melegfront', sub: 'Mi történik, amikor átvonul egy front?', C: pick(L, 'Frontok'), lex: ['f359', 'f360', 'f369', 'f397', 'f398', 'f399', 'f400', 'f401', 'f403'] },
  { id: 'csapadek', g: 'legkor', icon: '🌧️', title: 'Felhő- és csapadékképződés, főn', sub: 'Emelkedő levegő, harmatpont, bukószél', C: pick(L, 'Csapadek'), lex: ['f384', 'f379', 'f382', 'f385', 'f433', 'f375'] },
  { id: 'eghajlatielemek', g: 'legkor', icon: '🌡️', title: 'Éghajlati elemek', sub: 'Napi járás, hőingás, éghajlati diagram', C: pick(L, 'EghajlatiElemek'), lex: ['f408', 'f340', 'f341', 'f342', 'f343', 'f344', 'f345', 'f346', 'f433'] },
  { id: 'eghajlat', g: 'legkor', icon: '☀️', title: 'A Föld éghajlati övezetei', sub: 'Besugárzás, napsugarak hajlásszöge, szoláris övezetek', C: pick(L, 'FoldEghajlat'), lex: ['f332', 'f676', 'f677', 'f678', 'f135'] },

  { id: 'hegyseg', g: 'terepasztal', icon: '🏔️', title: 'Hegységképződés', sub: 'Gyűrődés, alábukás, vetődés és rögösödés', C: pick(T, 'Hegysegkepzodes'), lex: ['f234', 'f558', 'f189', 'f191', 'f187', 'f239', 'f244', 'f183'] },
  { id: 'folyo', g: 'terepasztal', icon: '🏞️', title: 'A folyók munkája', sub: 'Szakaszjelleg, kanyarulat, morotvató', C: pick(T, 'FolyokMunkaja'), lex: ['f582', 'f584', 'f587', 'f469', 'f580', 'f589', 'f631', 'f632'] },
  { id: 'szelmunka', g: 'terepasztal', icon: '🏜️', title: 'A szél munkája', sub: 'Defláció, szélmarás, vándorló dűnék', C: pick(T, 'SzelMunkaja'), lex: ['f615', 'f616', 'f570'] },
  { id: 'aprozodas', g: 'terepasztal', icon: '🪨', title: 'Aprózódás (hőingás)', sub: 'Nappali tágulás, éjszakai összehúzódás', C: pick(T, 'Aprozodas'), lex: ['f540', 'f541', 'f344'] },
  { id: 'fagy', g: 'terepasztal', icon: '🧊', title: 'Fagyaprózódás', sub: 'A megfagyó víz szétfeszíti a kőzetet', C: pick(T, 'Fagyaprozodas'), lex: ['f540', 'f607', 'f261'] },
];
