# Óradiasor (PowerPoint) leckéből

Hely: Tanári felület → Diasor készítése → „Leckéből, képekkel és forrásokkal”.

**Miből áll össze** (nincs MI-hívás, semmit nem ír az adatbázisba):
- kézzel írt jegyzet (`public/data/cornell`), feldolgozott fejezet (`material_chapters`), érettségi lexikon
- tankönyvi képek, ábrák aláírással és kérdéssel, atlasztérképek egyenként kivágva: `public/data/diakepek.json` (csak koordináták; a kép a meglévő `tortk/` és `atlasz/` lapokból készül a böngészőben)
- kézzel válogatott források (`forrasok.json`), megoldás a jegyzetrovatban (`forraskulcs.json`)
- lexikon-illusztrációk; a „javítandó” jelölésűek nem kerülnek be, a dián „mai illusztráció” felirat áll

**Kód:** `src/oradia/valogat.js` (válogatás), `deck.js` (tördelés + pptx; az előnézet ugyanabból készül), `betolt.js`, `OraDiasor.jsx`. Teszt: `tests/oradia.test.mjs`.

**Képadat újragyártása:** `tools/diakepek` (OCR → `extract.py` → `javit.py` kézi javítások → `mkdata.py`). A szkriptek útvonalai a készítéskori munkakönyvtárra mutatnak.

**Ismert korlát:** a tankönyvi képek a 1100 képpont széles oldalakból valók, nagyon nagy kivetítésen lágyabbak. A gépi felolvasásból maradhat elírás. Az 5–8. osztályos történelemhez még nincs kész jegyzet és képkivágás.

**Földrajz:** 524 tankönyvi ábra a `fold` kulcs alatt (`focr.sh` → `fextract.py` → `fmk.py`); az aláírás és a feladat szövege a könyv saját szövegéből való, nem gépi felolvasásból.

**Kérdések, ok–következmény:** ha a leckéhez nincs feldolgozott fejezet, a `potKviz` az érettségi lexikonból, az `okPar` a kész jegyzet mondataiból állítja össze őket, MI nélkül.
