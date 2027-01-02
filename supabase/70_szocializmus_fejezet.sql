-- A szocializmus és a munkásmozgalom leckéje (6.7.1) a „6. A polgári átalakulás…” tananyag vázlatában.
-- A jegyzet, a leckeanyag és a szöveg a repóban van (public/data/cornell, lecke, szoveg, 1300-as kulcs).
-- Csak akkor szúr be, ha a vázlatnak pontosan hat fejezete van. Többször is lefuttatható.
update public.material_digests
   set data = jsonb_set(data, '{chapters}', (data -> 'chapters') || $kt$[{
     "idx": 6, "from": 1848, "to": 1914, "pages": "24–25", "scope": "egyetemes",
     "title": "6.7. A szocializmus eszméje (marxizmus) és a munkásmozgalom",
     "summary": "Az ipari munkásság kiszolgáltatottsága, az utópista szocialisták, Marx és Engels elmélete, a szakszervezetek, az Internacionálék és a szociáldemokrácia kialakulása.",
     "keywords": ["szocializmus", "marxizmus", "munkásmozgalom", "szociáldemokrácia", "keresztényszocializmus"],
     "subs": [{"num": "6.7.1", "from": 1848, "to": 1914, "scope": "egyetemes",
       "label": "6.7.1. A szocializmus eszméje (marxizmus) és a munkásmozgalom",
       "title": "A szocializmus eszméje (marxizmus) és a munkásmozgalom"}]
   }]$kt$::jsonb)
 where material_id = 'df58b809-b365-4a86-96f1-a0133156b17d'
   and jsonb_array_length(data -> 'chapters') = 6;
