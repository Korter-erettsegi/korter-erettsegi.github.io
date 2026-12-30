# Korabeli fotók (Fortepan)
- **Cél:** korabeli fotó és képelemző kérdés a 20. századi történelem- és a földrajzleckékhez.
- **Próba:** 13 fotó, 9 lecke (1956, Kádár-korszak, árvíz, bauxit, atomenergia, szén, rendszerváltás gazdasága).
- **Megoldás:** `public/data/fortepan.json` (adat) + `src/KorabeliFotok.jsx` (sáv a lecke alján és a KorTér könyvben).
- **Jóváhagyás:** a meglévő `lex_kep_review` táblában, `fp:<képszám>` azonosítóval; új SQL nem kell. Diák csak jóváhagyottat lát.
- **Jogok:** CC BY-SA 3.0; adományozó, képlap- és licenclink minden képnél; a képet nem vágjuk, nem színezzük. Felismerhető magánszemély közeli képe nem kerül be.
- **Elvetett utak:** beágyazott Fortepan-kereső (nem válogatott); feltöltés az Ábratárba (tananyaghoz kötött, nincs licencmező).
- **Képfájlok:** most a Fortepan tárhelyéről töltődnek; a saját másolat később egy helyen (`fotoUrl`) átállítható.
