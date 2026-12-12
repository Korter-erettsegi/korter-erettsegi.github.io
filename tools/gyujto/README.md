# KorTér Gyűjtő

Asztali program (Windows): egy mappa és almappái összes .pptx diasorából kigyűjti a képi és szöveges forrásokat,
az ábrákat/diagramokat és a diák szövegét, korszakokra bontja, és korszakonként egy feltölthető
`KorTer_csomag_<korszak>_<dátum>.zip` csomagot készít (`manifest.json` + `images/` + opcionálisan `decks/`),
valamint egy `attekintes_<dátum>.html` áttekintést.

- Letöltés: a GitHub „Releases” oldalán (`KorTerGyujto.exe`), automatikusan készül (`.github/workflows/gyujto.yml`).
- Feltöltés a KorTér-be: Diasorok → 📥 Diasorok feltöltése → 📦 KorTér-csomag.
- Parancssorból: `python korter_gyujto.py BEMENET [KIMENET] [--diasorok]`
