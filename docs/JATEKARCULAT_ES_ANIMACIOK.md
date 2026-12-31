# Játékarculat és animált leckék

- `src/games/arculat/`: Atlasz (Várfoglaló térképválasztója), Tudáskerék (Korpörgető), Vártorony (Toronyroham). Csak képek és stílus, minden játék csak a sajátját tölti be. A szabályok, a pontok, a kérdések, a kerék szögei és a térképek nem változtak.
- `public/mozgasban/`: öt animált földrajzlecke, önálló alkalmazás. Útvonal: `/mozgasban/<earthquake|tsunami|tide|meteor|mud>`, belépés: Labor → Animációk (`src/mozgasban.js`). Az eredetihez képest: a lecke a cím végén megadható, a fülek 1–5-ig számozottak, a cunami fejléce „a tenger mozgásai”. A csomag mp4-videói nincsenek a repóban.
