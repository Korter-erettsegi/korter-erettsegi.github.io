-- =====================================================================
-- KorTér – Birodalom 4.3: közös, folyamatosan fejlődő stratégiai világok (1–32 játékos és gépi ellenfelek)
-- Csak új, bv_ kezdetű táblákat és függvényeket hoz létre, meglévőhöz nem nyúl. Többször is lefuttatható.
-- Minden szabály a szerveren fut: a böngésző csak kér és megjelenít. Visszavonás: a fájl végén.
-- Nyersanyagok sorrendje mindenhol: 1 élelem, 2 fa, 3 kő, 4 fém, 5 pénz. Az arany külön egyenleg. Kutatás: gaz, ved, all, kul, alt (általános).
-- =====================================================================
begin;

create table if not exists public.bv_world (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  host_member uuid references public.class_members(id) on delete set null,
  title text not null,
  s jsonb not null,                       -- beállítások: tipus, camp, teams, rounds, rival, topics, szint
  state text not null default 'lobby' check (state in ('lobby', 'running', 'paused', 'ended')),
  round int not null default 0,
  next_at timestamptz,
  fast_until timestamptz,                 -- eddig „órai” tempó (20 mp/kör), utána „otthoni” (30 perc/kör)
  result jsonb,
  created_at timestamptz not null default now(),
  touched_at timestamptz not null default now()
);
create index if not exists bv_world_class on public.bv_world(class_id, state);

create table if not exists public.bv_town (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.bv_world(id) on delete cascade,
  member_id uuid references public.class_members(id) on delete cascade,
  bot smallint,                            -- null = ember, 1 kezdő, 2 közepes, 3 haladó, 4 mester
  teacher boolean not null default false,
  name text not null, town text not null, empire text, named boolean not null default false, color int not null, team int,
  tile int,
  pop int not null default 40, trust int not null default 74,
  res int[] not null default '{105,115,85,32,55}',
  kp jsonb not null default '{"gaz":0,"ved":0,"all":0,"kul":0,"alt":0}',
  b jsonb not null default '[{"p":5,"b":"hall","l":1},{"p":9,"b":"house","l":1},{"p":2,"b":"farm","l":1},{"p":4,"b":"wood","l":1},{"p":7,"b":"stone","l":1},{"p":10,"b":"storage","l":1}]',
  q jsonb not null default '[]',           -- építkezések: [{"p","b","l","left"}]; közterület: p = -1 (fal), -2 (tér)
  tech text[] not null default '{}',
  fort int not null default 0, square int not null default 1, guard int not null default 0,
  tax text not null default 'normal', loc text not null default 'village', gov text not null default 'league',
  power text not null default 'balanced', tribute text not null default 'none',
  loc_at int not null default -99, gov_at int not null default -99, prog_at int not null default -99, envoy_at int not null default -99,
  auto boolean not null default false,     -- ha a játékos kéri: távollétében a tanács olcsó építkezéseket indít
  seen int not null default 0, seen_at timestamptz,
  event text, event_at int, events text[] not null default '{}',
  gold int not null default 10,             -- arany: tanulásból, aranybányából és lassú alapbevételből; nem adható át, nem rabolható
  spur int not null default 0,              -- ⚡ lendület: új feladat helyes megoldásáért 1 jár (legfeljebb 3); egy gyorsítás 1-be kerül
  disc text,                               -- érvényes anyagkedvezmény kutatási ága
  plan jsonb not null default '[]',        -- sorba tett építkezések: [{"b","p"}] vagy [{"k":"wall"}]
  style text, buy_at int not null default -9, push_at int not null default -99, hit_at int not null default -99, aid_at int not null default -99,
  m jsonb not null default '{"g":0,"i":0,"b":0,"d":0,"k":0}',   -- mutatók 0–100: gazdaság, igazgatás, bizalom, diplomácia, tudás
  tg int not null default 0, tk int not null default 0,          -- eddig jóváírt tanulási arany és kutatási pont
  learned int not null default 0, wrong int not null default 0, sync_at timestamptz not null default now(), last_key text, last_msg text,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  unique (world_id, member_id), unique (world_id, tile)
);
create table if not exists public.bv_tile (
  world_id uuid not null references public.bv_world(id) on delete cascade,
  n int not null, hq int not null, hr int not null, kind text not null, name text not null,
  owner uuid references public.bv_town(id) on delete set null, safe_until int not null default 0,
  push_by uuid references public.bv_town(id) on delete set null, push_at int, push_ok boolean,   -- a legutóbbi határvita (a térképen felvonuló csapat)
  primary key (world_id, n)
);
create table if not exists public.bv_pact (
  world_id uuid not null references public.bv_world(id) on delete cascade,
  a uuid not null references public.bv_town(id) on delete cascade,
  c uuid not null references public.bv_town(id) on delete cascade,
  ok boolean not null default false, at_round int not null default 0,
  primary key (a, c)
);
create table if not exists public.bv_offer (
  id bigint generated always as identity primary key,
  world_id uuid not null references public.bv_world(id) on delete cascade,
  a uuid not null references public.bv_town(id) on delete cascade,
  target uuid references public.bv_town(id) on delete cascade,
  give int not null, give_n int not null, want int not null, want_n int not null, until int not null
);
create table if not exists public.bv_log (
  id bigint generated always as identity primary key,
  world_id uuid not null references public.bv_world(id) on delete cascade,
  town uuid references public.bv_town(id) on delete cascade,   -- null: mindenki látja
  round int not null, txt text not null
);
create index if not exists bv_log_w on public.bv_log(world_id, id desc);
-- Jutalomnapló. Egy igazolt megoldás (attempt) az egész KorTérben egyszer, egy feladat (ref) egy világban, időszakonként egyszer fizet.
create table if not exists public.bv_earn (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.class_members(id) on delete cascade,
  town uuid not null references public.bv_town(id) on delete cascade,
  src text not null, attempt text not null, ref text not null, win date not null,
  gold int not null, kp int not null, branch text not null, at timestamptz not null default now(),
  unique (member_id, src, attempt), unique (town, src, ref, win)
);
-- melyik világ kapja a KorTér többi moduljában szerzett jutalmat (az utoljára megnyitott)
create table if not exists public.bv_active (
  member_id uuid primary key references public.class_members(id) on delete cascade,
  world_id uuid not null references public.bv_world(id) on delete cascade, since timestamptz not null default now()
);
-- beadott esszé: csak a tanár elfogadása után fizet
create table if not exists public.bv_essay (
  id bigint generated always as identity primary key,
  world_id uuid not null references public.bv_world(id) on delete cascade, town uuid not null references public.bv_town(id) on delete cascade,
  title text not null, body text not null, state text not null default 'pending' check (state in ('pending', 'accepted', 'returned')), note text, paid boolean not null default false, at timestamptz not null default now()
);
create table if not exists public.bv_ask (
  town uuid primary key references public.bv_town(id) on delete cascade,
  ref text not null, kind text not null, branch text not null, data jsonb not null, attempt uuid not null default gen_random_uuid(),
  at timestamptz not null default now(), open boolean not null default true
);

alter table public.bv_world enable row level security; alter table public.bv_town enable row level security;
alter table public.bv_tile enable row level security;  alter table public.bv_pact enable row level security;
alter table public.bv_offer enable row level security; alter table public.bv_log enable row level security;
alter table public.bv_earn enable row level security;  alter table public.bv_ask enable row level security;
alter table public.bv_active enable row level security; alter table public.bv_essay enable row level security;
revoke all on public.bv_world, public.bv_town, public.bv_tile, public.bv_pact, public.bv_offer, public.bv_log, public.bv_earn, public.bv_ask, public.bv_active, public.bv_essay from anon, authenticated;
grant all on public.bv_world, public.bv_town, public.bv_tile, public.bv_pact, public.bv_offer, public.bv_log, public.bv_earn, public.bv_ask, public.bv_active, public.bv_essay to service_role;

-- ---------- Szabálykönyv (a böngésző is ezt kapja meg) ----------
create or replace function public._bv_rules() returns jsonb language sql immutable as $$ select $j${
"b":{
 "hall":{"n":"Igazgatási udvar","lv":["Közösségi ház","Igazgatási udvar","Városi tanácsház","Tartományi központ"],"d":"A tanácskozás és az igazgatás központja. Szintje adja az építőcsoportok számát.","c":[0,35,18,0,8],"t":2,"w":1,"e":[0,0,0,0,5],"one":true,"br":"all"},
 "house":{"n":"Lakóház","d":"Lakóhelyet ad. A népesség csak elég élelemmel és lakóhellyel nő.","c":[0,22,10,0,2],"t":2,"w":0,"h":20,"br":"gaz"},
 "farm":{"n":"Gazdaság","d":"A művelt földek adják a közösség élelmét.","c":[0,25,8,0,3],"t":2,"w":4,"e":[22,0,0,0,0],"br":"gaz"},
 "wood":{"n":"Fatelep","d":"Faanyag az építkezésekhez.","c":[0,15,8,0,3],"t":2,"w":3,"e":[0,13,0,0,0],"br":"gaz"},
 "stone":{"n":"Kőfejtő","d":"Építőkő. Hegyvidéken többet ad.","c":[0,18,6,0,3],"t":2,"w":3,"e":[0,0,10,0,0],"br":"gaz"},
 "metal":{"n":"Ércbánya","d":"A szerszám- és fegyverkészítés alapja.","c":[0,23,15,0,5],"t":2,"w":3,"e":[0,0,0,7,0],"br":"gaz"},
 "storage":{"n":"Magtár","d":"Növeli a tárolható készletet.","c":[0,23,10,0,2],"t":2,"w":0,"cap":90,"br":"gaz"},
 "market":{"n":"Piac","d":"Bevétel, árucsere és ajánlatok a többi településnek.","c":[0,30,17,0,8],"t":2,"w":2,"e":[0,0,0,0,8],"hall":2,"br":"gaz"},
 "workshop":{"n":"Kovácsműhely","d":"Kézműves bevétel. Szintenként 2 fémet használ el minden termeléskor.","c":[0,28,15,6,4],"t":2,"w":2,"e":[0,0,0,0,11],"in":2,"br":"gaz"},
 "mill":{"n":"Malom","d":"A terményfeldolgozás javítja az ellátást.","c":[0,40,22,5,8],"t":3,"w":2,"e":[14,0,0,0,0],"hall":2,"br":"gaz"},
 "watch":{"n":"Őrtorony","d":"Biztonság, és itt állítható fel őrség.","c":[0,26,30,4,8],"t":3,"w":1,"def":12,"hall":2,"br":"ved"},
 "goldmine":{"n":"Aranybánya","lv":["Aranymosó","Aranybánya","Mélybánya","Kincstári bánya"],"d":"Aranyat termel ki. Az arany gyorsításra és anyagvásárlásra való; a gyorsításhoz feladatot is meg kell oldani.","c":[0,42,34,10,18],"t":4,"w":2,"au":1,"one":true,"hall":2,"br":"gaz"},
 "culture":{"n":"Templom és iskola","d":"Oktatás, kultúra, közösségi élet: növeli a bizalmat.","c":[0,32,28,0,10],"t":3,"w":1,"tr":1,"hall":2,"br":"kul"}},
"wall":[null,{"n":"Vesszőkerítés","c":[0,20,0,0,0],"t":2,"hall":1},{"n":"Fapalánk","c":[0,45,8,0,5],"t":4,"hall":1},{"n":"Kőfal","c":[0,25,75,8,18],"t":8,"hall":2}],
"square":[null,null,{"n":"Közösségi tér","c":[0,25,15,0,8],"t":3,"hall":1},{"n":"Városi főtér","c":[0,20,40,0,15],"t":5,"hall":2}],
"guard":[5,0,0,6,7],"annex":[20,35,20,0,20],
"kinds":{"mezo":{"n":"Szántóföld","y":[6,0,0,0,0]},"erdo":{"n":"Erdő","y":[0,5,0,0,0]},"hegy":{"n":"Hegyvidék","y":[0,0,4,0,0]},"erc":{"n":"Érclelőhely","y":[0,0,0,3,0]},"rev":{"n":"Átkelőhely","y":[0,0,0,0,4]},"folyo":{"n":"Folyóvölgy","y":[3,0,0,0,2]}},
"loc":{
 "village":{"n":"Falugyűlés","d":"A közösség együtt dönt a közös ügyekről.","law":"Falugyűlés, helyi szokás","ex":"Falubíró, elöljárók","ct":"Falubíró","hall":1,"tr":1,"m":0,"def":0,"fee":0},
 "elders":{"n":"Vének tanácsa","d":"Tapasztalt vezetők döntenek. Olcsó, de kevesen szólnak bele.","law":"Vének és szokás","ex":"Elöljárók","ct":"Vének tanácsa","hall":1,"tr":0,"m":1,"def":2,"fee":4,"not":["reform"]},
 "estate":{"n":"Földesúri igazgatás","d":"A birtokos és tisztjei szervezik a munkát és az igazgatást.","law":"Földesúri rendelkezés, országos jog","ex":"Birtokos tisztjei","ct":"Úriszék","hall":2,"tr":-1,"m":3,"def":4,"fee":9,"not":["reform"]},
 "town":{"n":"Városi tanács","d":"A kiváltságok és a helyi tanács segítik a kereskedelmet.","law":"Városi tanács, városi jog","ex":"Bíró és tanács","ct":"Városi bíróság","hall":2,"mk":true,"tr":2,"m":2,"def":0,"fee":12},
 "patrician":{"n":"Patrícius tanács","d":"A leggazdagabb polgárok irányítanak. Erős kereskedelem, szűk részvétel.","law":"Kiváltságos tanács","ex":"Városi bíró és tanács","ct":"Városi bíróság","hall":2,"mk":true,"tr":0,"m":3,"def":1,"fee":12,"not":["reform"]},
 "civic":{"n":"Polgári önkormányzat","d":"Választott képviselők döntenek. A választójog még nem volt általános.","law":"Választott képviselők","ex":"Polgármester és hivatal","ct":"Állami bíróság","hall":2,"mk":true,"tr":2,"m":1,"def":1,"fee":12,"only":["reform"]}},
"gov":{
 "league":{"n":"Települési szövetség","d":"A falvak megtartják önállóságukat, küldöttek egyeztetnek.","law":"Küldöttek","ex":"Szövetségi tanács","ct":"Helyi bíróságok","min":1,"hall":1,"tr":0,"m":0,"def":0,"cap":2,"cost":0},
 "principality":{"n":"Fejedelemség","d":"A fejedelem és az előkelők fogják össze a területet.","law":"Fejedelem és tanácsa","ex":"Fejedelmi tisztségviselők","ct":"Fejedelmi és helyi fórumok","min":2,"hall":2,"tr":0,"m":2,"def":3,"cap":3,"cost":14,"only":["free"]},
 "monarchy":{"n":"Központosított monarchia","d":"Az uralkodó erős igazgatással tartja össze a területet.","law":"Uralkodó és tanácsa","ex":"Kinevezett tisztviselők","ct":"Királyi és helyi bíróságok","min":2,"hall":2,"tr":-1,"m":3,"def":5,"cap":3,"cost":18,"not":["reform"]},
 "estates":{"n":"Rendi monarchia","d":"Az uralkodó megosztja a döntéseket a kiváltságos rendekkel. A többségnek nincs képviselete.","law":"Uralkodó és rendi gyűlés","ex":"Uralkodó, hivatalok","ct":"Királyi és rendi fórumok","min":2,"hall":2,"tr":1,"m":1,"def":2,"cap":4,"cost":18},
 "republic":{"n":"Városszövetségi köztársaság","d":"A városok küldöttei közösen döntenek. Nem jelent általános választójogot.","law":"Küldöttek gyűlése","ex":"Választott tanács","ct":"Helyi és szövetségi fórum","min":3,"hall":3,"mk":true,"tr":2,"m":1,"def":0,"cap":5,"cost":24,"only":["free"]},
 "absolut":{"n":"Abszolút monarchia","d":"Az uralkodó a rendek nélkül, hivatalaival kormányoz.","law":"Uralkodói rendelet","ex":"Központi hivatalok","ct":"Központi és helyi bíróságok","min":3,"hall":3,"tr":-2,"m":5,"def":7,"cap":5,"cost":28,"only":["free"]},
 "constitutional":{"n":"Alkotmányos monarchia","d":"A király hatalmát alkotmány és képviselet korlátozza.","law":"Országgyűlés","ex":"Felelős kormány","ct":"Független bíróságok","min":2,"hall":3,"mk":true,"tr":2,"m":2,"def":1,"cap":5,"cost":24,"only":["reform"]},
 "parliamentary":{"n":"Parlamentáris köztársaság","d":"Választott államfő, a parlamentnek felelős kormány. Magyarországon a reformkorban nem létezett: összehasonlító modell.","law":"Választott parlament","ex":"Felelős kormány","ct":"Független bíróságok","min":3,"hall":3,"mk":true,"tr":3,"m":1,"def":1,"cap":5,"cost":28,"only":["reform"]}},
"tech":{
 "nyomasos":{"n":"Háromnyomásos gazdálkodás","br":"gaz","c":4,"e":"+15% élelem","d":"A föld egyharmada pihen, a többin őszi és tavaszi vetés van: nő a termés."},
 "ceh":{"n":"Céhszervezet","br":"gaz","c":6,"e":"+25% műhely- és piaci bevétel","d":"A céh szabályozza a minőséget, az árat és a mesterré válást."},
 "hitel":{"n":"Váltó és hitel","br":"gaz","c":8,"e":"+4 pénz termelésenként, olcsóbb vásárlás","d":"A váltóval nem kell pénzt szállítani, a hitel nagyobb üzletet enged."},
 "kovar":{"n":"Kővárépítés","br":"ved","c":4,"e":"a fal olcsóbb (−25%) és fele idő alatt kész","d":"A tatárjárás után IV. Béla kővárak építésére ösztönzött, mert a kővárak jobban ellenálltak."},
 "banderium":{"n":"Szervezett őrség","br":"ved","c":6,"e":"őrségenként +3 biztonság a portyázók ellen","d":"A fizetett, felszerelt csapat megbízhatóbb, mint az alkalmi fegyveres."},
 "bastya":{"n":"Olaszbástyás erőd","br":"ved","c":8,"e":"+15 biztonság a portyázók ellen","d":"A 16. századi ágyúk ellen alacsony, vastag falú, sarokbástyás erődöket építettek."},
 "irasbeli":{"n":"Kancellária, írásbeliség","br":"all","c":4,"e":"+1 igazgatási kapacitás","d":"Az oklevél nyomot hagy: a jogok és adók számon kérhetők."},
 "jog":{"n":"Írott városjog","br":"all","c":6,"e":"+1 bizalom folyamatosan","d":"A leírt kiváltság megvéd az önkénytől, és vonzza a betelepülőket."},
 "hivatal":{"n":"Szakképzett hivatalnokok","br":"all","c":8,"e":"+2 igazgatási kapacitás","d":"A jogban járatos, fizetett tisztviselő a központtól függ, nem a helyi uraktól."},
 "iskola":{"n":"Káptalani iskola","br":"kul","c":4,"e":"gyorsabb népességnövekedés","d":"A középkorban az egyházi iskolák adták az írástudók nagy részét."},
 "nyomda":{"n":"Könyvnyomtatás","br":"kul","c":6,"e":"minden helyes válasz +1 kutatási pont","d":"Gutenberg után a könyv olcsóbb lett, a tudás gyorsabban terjedt."},
 "egyetem":{"n":"Egyetem","br":"kul","c":8,"e":"+8% minden termelés","d":"Az első magyarországi egyetemet Nagy Lajos alapította Pécsett, 1367-ben."}},
"camp":{
 "free":{"n":"Szabad birodalomépítés","y":"középkori–kora újkori modell","res":[105,115,85,32,55],"pop":40,"trust":74},
 "tatar":{"n":"Újjáépítés a tatárjárás után","y":"1242 utáni modell","res":[78,100,85,32,55],"pop":34,"trust":64},
 "hunyadi":{"n":"A Hunyadiak kora","y":"15. századi modell","res":[105,115,85,48,75],"pop":40,"trust":79},
 "reform":{"n":"A reformkor","y":"19. századi modell","res":[105,125,95,32,90],"pop":40,"trust":75}},
"events":{
 "flood":{"at":8,"n":"Árvízveszély","d":"A folyó vízszintje megemelkedett. Hogyan készülsz?","o":[{"n":"Tartalék és gátépítés","c":[6,12,4,0,0],"tr":5,"x":"A megelőzés drágább, de csökkenti a kockázatot."},{"n":"Megőrzöm a készleteket","c":[0,0,0,0,0],"tr":-3,"x":"Most olcsóbb, de nő a bizonytalanság."}]},
 "tax":{"at":32,"n":"Adó és közösség","d":"Új fejlesztésre kellene pénz, de a lakók már érzik a terheket.","o":[{"n":"Mérsékelt adó, lassabb beruházás","c":[0,0,0,0,4],"tr":6,"x":"A mérsékelt teher erősíti a bizalmat."},{"n":"Rövid ideig magasabb adó","c":[0,0,0,0,-14],"tr":-5,"x":"A több bevételnek társadalmi ára van."}]},
 "trade":{"at":46,"n":"A vásár biztonsága","d":"A kereskedők csak karbantartott, biztonságos úton jönnek.","o":[{"n":"Közös útfenntartás","c":[0,15,8,0,0],"tr":6,"x":"A kereskedelemhez út és együttműködés kell."},{"n":"Elhalasztom","c":[0,0,0,0,0],"tr":-3,"x":"A megtakarítás csak rövid távú."}]},
 "tatar":{"at":18,"camp":"tatar","n":"Újjáépítés vagy védelem?","d":"A pusztulás után egyszerre kellene lakóhely, tartalék és védelem.","o":[{"n":"Lakóhelyek és ellátás","c":[8,15,0,0,0],"tr":8,"x":"Az újrakezdés feltétele a megélhetés."},{"n":"A védelem előkészítése","c":[0,0,-10,0,0],"tr":1,"x":"A kő a falhoz jól jön, de enni is kell."}]},
 "hunyadi":{"at":18,"camp":"hunyadi","n":"Bevételek és terhek","d":"A zsoldossereg és az udvar pénzbe kerül. Honnan legyen?","o":[{"n":"Megállapodás a hozzájárulásról","c":[0,0,0,0,10],"tr":9,"x":"A kiszámítható teher könnyebben viselhető."},{"n":"Rendkívüli hadiadó","c":[0,0,0,0,-15],"tr":-5,"x":"Mátyás is szedett rendkívüli hadiadót: sok pénzt hozott, sok elégedetlenséget is."}]},
 "reform":{"at":18,"camp":"reform","n":"Mire költsünk először?","d":"Út és vasút kösse össze a térséget, vagy a helyi műhelyek erősödjenek?","o":[{"n":"Közlekedési beruházás","c":[0,0,10,0,12],"tr":9,"x":"A jobb út nagyobb piacot jelent."},{"n":"Helyi tartalék","c":[0,-8,0,0,0],"tr":1,"x":"Biztonságosabb, de nem köti össze a térséget."}]}},
"learn":{"fogalom":[4,1],"evszam":[4,1],"valaszt":[5,1],"krono":[7,2],"terkep":[7,2],"forras":[12,4],"essze":[18,6]},
"lvf":[1,1.8,3,4.6],"spend":{"speed":[8,1],"disc":2,"buy":[5,10]},"w":{"g":30,"i":20,"b":15,"d":15,"k":20},"fast":20,"slow":1800
}$j$::jsonb $$;

-- ---------- Segédek ----------
create or replace function public._bv_say(p_w uuid, p_round int, p_town uuid, p_txt text) returns void language sql security definer set search_path = public as $$
  insert into public.bv_log(world_id, town, round, txt) values (p_w, p_town, p_round, left(p_txt, 240));
$$;
create or replace function public._bv_lv(b jsonb, p_id text) returns int language sql immutable as $$
  select coalesce(max((x->>'l')::int), 0) from jsonb_array_elements(b) x where x->>'b' = p_id;
$$;
create or replace function public._bv_price(c jsonb, p_l int, p_f numeric default 1) returns int[] language sql immutable as $$
  select array_agg(round(v::numeric * (array[1, 1.8, 3, 4.6])[p_l] * p_f)::int order by i) from jsonb_array_elements_text(c) with ordinality u(v, i);
$$;
create or replace function public._bv_can(res int[], c int[]) returns boolean language sql immutable as $$
  select res[1] >= c[1] and res[2] >= c[2] and res[3] >= c[3] and res[4] >= c[4] and res[5] >= c[5];
$$;
create or replace function public._bv_sub(res int[], c int[]) returns int[] language sql immutable as $$
  select array[res[1] - c[1], res[2] - c[2], res[3] - c[3], res[4] - c[4], res[5] - c[5]];
$$;
create or replace function public._bv_need(res int[], c int[]) returns void language plpgsql immutable as $$
declare nev text[] := '{élelem,fa,kő,fém,pénz}'; h text := '';
begin
  for i in 1..5 loop if res[i] < c[i] then h := h || case when h = '' then '' else ', ' end || (c[i] - res[i]) || ' ' || nev[i]; end if; end loop;
  if h <> '' then raise exception 'Még hiányzik: %.', h; end if;
end $$;
create or replace function public._bv_friend(p_a public.bv_town, p_c public.bv_town) returns boolean language sql stable security definer set search_path = public as $$
  select p_a.id = p_c.id or (p_a.team is not null and p_a.team = p_c.team)
    or exists (select 1 from public.bv_pact where ok and ((a = p_a.id and c = p_c.id) or (a = p_c.id and c = p_a.id)));
$$;

-- A település mérlege egy körre
create or replace function public._bv_calc(t public.bv_town, r jsonb,
  out net int[], out gross int[], out cap int, out housing int, out work int, out used int, out free int,
  out sec int, out sec0 int, out dtrust int, out admin int, out vill int, out allies int) language plpgsql stable security definer set search_path = public as $$
declare x record; d jsonb; l int; g numeric[] := '{0,0,0,0,0}'; metal int := t.res[4]; um int := 0; def int := 0; ctr int := 0; f numeric; k text; i int; mult numeric;
  lo jsonb := r->'loc'->t.loc; go jsonb := r->'gov'->t.gov; y int[] := '{0,0,0,0,0}'; nb int := 0; hall int := 1; act int;
begin
  used := 0; housing := 30; cap := 110;
  for x in select e->>'b' id, (e->>'l')::int l from jsonb_array_elements(t.b) e loop
    d := r->'b'->x.id; l := x.l; nb := nb + 1; f := 1 + (l - 1) * .65;
    if (d->>'w')::int > 0 then used := used + (d->>'w')::int + l - 1; end if;
    housing := housing + coalesce((d->>'h')::int, 0) * l; cap := cap + coalesce((d->>'cap')::int, 0) * l;
    def := def + coalesce((d->>'def')::int, 0) * l; ctr := ctr + coalesce((d->>'tr')::int, 0) * l;
    if x.id = 'hall' then hall := l; end if;
    if d ? 'in' then
      if metal < (d->>'in')::int * l then continue; end if;
      metal := metal - (d->>'in')::int * l; um := um + (d->>'in')::int * l;
    end if;
    if d ? 'e' then
      mult := f * case when x.id in ('workshop', 'market') and 'ceh' = any(t.tech) then 1.25 else 1 end;
      for i in 1..5 loop g[i] := g[i] + (d->'e'->>(i - 1))::numeric * mult; end loop;
    end if;
  end loop;
  work := floor(t.pop * .5)::int;
  if used > work and used > 0 then for i in 1..5 loop g[i] := g[i] * work / used; end loop; end if;
  select kind into k from public.bv_tile where world_id = t.world_id and n = t.tile;
  i := case k when 'mezo' then 1 when 'folyo' then 1 when 'erdo' then 2 when 'hegy' then 3 when 'erc' then 4 when 'rev' then 5 end;
  if i is not null then g[i] := g[i] * 1.25; end if;
  if 'nyomasos' = any(t.tech) then g[1] := g[1] * 1.15; end if;
  vill := 0;
  for x in select (r->'kinds'->kind->'y') yy, count(*)::int n from public.bv_tile where world_id = t.world_id and owner = t.id and n <> t.tile group by kind loop
    vill := vill + x.n; for i in 1..5 loop y[i] := y[i] + (x.yy->>(i - 1))::int * x.n; end loop;
  end loop;
  for i in 1..5 loop g[i] := g[i] + y[i]; if 'egyetem' = any(t.tech) then g[i] := g[i] * 1.08; end if; end loop;
  housing := housing + vill * 5;
  select count(*) into allies from public.bv_pact p where p.ok and (p.a = t.id or p.c = t.id);
  if t.team is not null then allies := allies + (select count(*) - 1 from public.bv_town o where o.world_id = t.world_id and o.team = t.team); end if;
  allies := least(allies, 3);
  g[5] := g[5] + case t.tax when 'high' then 5 when 'low' then 0 else 2 end + (lo->>'m')::int + (go->>'m')::int
    + (array[0, 1, 3])[t.square] + vill * case t.tribute when 'high' then 3 when 'moderate' then 1 else 0 end + case when 'hitel' = any(t.tech) then 4 else 0 end;
  gross := array[floor(g[1]), floor(g[2]), floor(g[3]), floor(g[4]), floor(g[5])]::int[];
  act := least(t.guard, floor(t.res[1] / 2.0)::int, t.res[5]);
  net := array[gross[1] - ceil(t.pop * .28)::int - t.guard * 2, gross[2], gross[3], gross[4] - um, gross[5] - nb / 4 - t.guard - greatest(t.fort - 1, 0)];
  free := greatest(0, work - used - t.guard - coalesce((select sum(case when (e->>'p')::int < 0 then 2 else 1 end) from jsonb_array_elements(t.q) e), 0)::int);
  sec := 18 + def + (array[0, 6, 18, 35])[t.fort + 1] + act * (case when 'banderium' = any(t.tech) then 10 else 7 end) + hall * 4 + t.trust / 5 + allies * 5
    + (lo->>'def')::int + (go->>'def')::int + case when t.power = 'central' then 3 else 0 end + case when 'bastya' = any(t.tech) then 15 else 0 end;
  sec0 := sec - case when 'bastya' = any(t.tech) then 15 else 0 end - case when 'banderium' = any(t.tech) then act * 3 else 0 end;
  admin := (go->>'cap')::int + hall - 1 + case when 'irasbeli' = any(t.tech) then 1 else 0 end + case when 'hivatal' = any(t.tech) then 2 else 0 end;
  dtrust := case when t.trust < 50 then 2 when t.trust < 62 then 1 when t.trust >= 90 then -3 when t.trust >= 80 then -2 when t.trust >= 70 then -1 else 0 end - vill / 4 - t.pop / 150
    + case t.tax when 'high' then -3 when 'low' then 1 else 0 end + least(2, ctr) + (lo->>'tr')::int + (go->>'tr')::int + t.square - 1
    + case t.power when 'local' then 1 when 'central' then -1 else 0 end - case when t.tribute = 'high' then 1 else 0 end
    + case when 'jog' = any(t.tech) then 1 else 0 end - 2 * greatest(0, vill + 1 - admin);
  if t.res[1] + net[1] < 0 then dtrust := -4; end if;
end $$;

-- nyers mutatók; a kör végén világon belül 0–100-ra arányítjuk
create or replace function public._bv_raw(t public.bv_town, c_gross int[], c_vill int, c_allies int, c_net1 int) returns numeric[] language sql immutable as $$
  select array[
    c_gross[1] + 1.2 * c_gross[2] + 1.4 * c_gross[3] + 2.2 * c_gross[4] + 2 * c_gross[5] + (t.res[1] + t.res[2] + t.res[3] + 2 * t.res[4] + 2 * t.res[5]) / 30.0,
    5 * coalesce((select sum((e->>'l')::int) from jsonb_array_elements(t.b) e), 0) + 10 * t.fort + 10 * t.square + t.pop / 4.0,
    t.trust + case when c_net1 >= 0 then 20 else 0 end + least(30, t.res[1] / 10.0),
    10 + 10 * c_vill + 8 * c_allies,
    0]::numeric[];
$$;
-- határvita ereje
create or replace function public._bv_push(t public.bv_town) returns int language sql immutable as $$
  select t.guard * 11 + t.trust / 2 + public._bv_lv(t.b, 'hall') * 6;
$$;

-- ---------- Térkép ----------
-- A mezők a közös tájképhez igazodnak (tools/birodalom43/taj.py): [eredeti, tükrözött] × 5 méret: [oszlop, sor, típusok]
create or replace function public._bv_taj() returns jsonb language sql immutable as $$ select /*TAJ*/'[[[8,6,"eeefmecheeemrmhcermrmmmrmmmrmmmhemmmrmmcemmemmhh"],[10,8,"eeeefechhceemeemmehheemfrrmmehmrmmfmmmreemmmrmmmmeemmfmmmmchemmmmrmmhceemmemmchh"],[13,11,"eeeeeeeeeceheeeemefmmmechheeeeefemmmecheemmfmmrmeeheemrmmrfmmmmreemmmmffmmmmeeemmmmrmmmmmhceemmfmmmmmchheemmmfrmmmmcheemmmefmmmhhceeeeeeemmhchh"],[17,13,"eeeeffefeeeecehcheeemeeefmmmeechheeeeemeefmmmmmhchheeeemfmeemmmeehchfmemmefrmrmmmmmecemmrmmmfemmmmmreeeemmmmmefmmmmmmmeemmmmmrmmmmmmmhhceeemmfmmmmmmmechheemmmfffmemmmhhcheemmmmmmrmmmmmhhceeemmmmememmhhchheeeeeeeeeeemchhch"],[19,16,"eeeeeefefeeeeheehecfeeeefeefemehcehcfefeeeemefeemmmmehhcheeefeeefmemmmeeehhcfeeemmfeeemmmeeecheeeemmefemmrmmmmmeceemmmrmmfrfmmmmmmmheemmmmmmmffmmmmmrmmmmmmmmmmmffmmmmmmeeeeemmmmmrmmmmmmmmhhceeemmmfmmmmmmmmhchheeemmeffmmemmechhcheemmmmmmfrmmmmmehhceeemmmmmefemmmmhchheeeeemmmfmemmmchhcheeeeeeeeeemechhchhc"]],[[8,6,"chhmeeeehemmemeehrmrrmrmcmmmrmmehcmmrmmehhmmmmee"],[10,8,"eheeefefeehcemmfeeeehhemrmfmeemrmmfrmrmeemmmmmrmmmhhmmmmfmeechmmmrmmmehchmmemeee"],[13,11,"chheheefefeeehchemmeeemeefhhcemmefeeeeechemmrmefmeeeemmmmmmrmmrmmermmmmfmmmmmechmmmmmrmmmmehchmmmmmfmmeehhcmmmrfmmmmechhmmmfmmmeeehchhmeeemeeee"],[17,13,"cehceheeefefeeeeffcheeemmfeeemeeefhhchemmmmefeeeeeechheemmeeefemeeefechemmmrmmefmmeeeemrmmmmmfrmmmrmmeeemmmmmmffmmmmmmehcmmmmmmmrmmmmmeehhchmmmmmmmfmmmeechhcmmmemffmmmeeehchmmmmmremmmmmmehhchmmmefemmmeeeechhchhemeeeeeeeee"],[19,16,"cehceheeeeefeeeeeeeechhehemmffeefeeefehhcheemmmmefemmeeefchecemmmmmfeeeefeeefchheemmmeemfmmeeeehecemmmrmmmffmmmemfeemmmmmmmefrmmmrmmmmmrmmmmmmfemmmmmmeeeeemmmmmmmffmmmmmmechhmmmmmmmrmmmmmmeehchhemmmmmmmffmmeeehhchhmmmmmfffmmeeeechhcmmmmmmfmmmmmmmehchhmmmmmrmmmmmeeeehhchhcmmeefmmmmeeeechhchhmemeeeeeeeeee"]]]'::jsonb $$;
create or replace function public._bv_map(p_w uuid, p_n int) returns void language plpgsql security definer set search_path = public as $$
declare lay int := case when p_n <= 4 then 0 when p_n <= 8 then 1 when p_n <= 14 then 2 when p_n <= 22 then 3 else 4 end; fl int := floor(random() * 2)::int; t jsonb; cols int; nm text[];
  pre text[] := '{Tölgy,Hajnal,Arany,Érc,Füzes,Nyír,Kő,Holló,Szarvas,Ezüst,Róka,Som,Gyertyán,Vörös,Fehér,Sas,Juhar,Méhes,Nádas,Hárs,Bükk,Farkas}';
  suf text[] := '{zug,szirt,falva,telek,mező,vár,halom,kút,hida,hely,patak,liget,domb,szeg,völgy}';
begin
  t := public._bv_taj()->fl->lay; cols := (t->>0)::int;
  select array_agg(a || s order by random()) into nm from unnest(pre) a, unnest(suf) s where not (a = 'Érc' and s in ('patak', 'liget'));
  insert into public.bv_tile(world_id, n, hq, hr, kind, name)
  select p_w, i + 1, i % cols - (i / cols) / 2, i / cols, case substr(t->>2, i + 1, 1) when 'm' then 'mezo' when 'e' then 'erdo' when 'h' then 'hegy' when 'c' then 'erc' when 'r' then 'rev' else 'folyo' end, nm[i + 1]
  from generate_series(0, cols * (t->>1)::int - 1) i;
  update public.bv_world set s = bv_world.s || jsonb_build_object('lay', lay, 'flip', fl, 'seed', floor(random() * 1000000000)::bigint) where id = p_w;
end $$;
create or replace function public._bv_dist(q1 int, r1 int, q2 int, r2 int) returns int language sql immutable as $$
  select (abs(q1 - q2) + abs(r1 - r2) + abs(q1 + r1 - q2 - r2)) / 2;
$$;
-- a többi központtól a lehető legtávolabbi szabad mező
create or replace function public._bv_place(p_w uuid, p_t uuid) returns void language plpgsql security definer set search_path = public as $$
declare k int; nm text;
begin
  select z.n, z.name into k, nm from (
    select c.n, c.name, c.kind, c.hr, coalesce((select min(public._bv_dist(c.hq, c.hr, h.hq, h.hr)) from public.bv_town o join public.bv_tile h on h.world_id = p_w and h.n = o.tile where o.world_id = p_w), 99) d
    from public.bv_tile c where c.world_id = p_w and c.owner is null) z
  order by least(z.d, 4) - case when z.kind in ('hegy', 'erc') then .5 else 0 end - case when z.hr = 0 then .3 else 0 end desc, random() limit 1;
  if k is null then raise exception 'A térképen már nincs szabad hely.'; end if;
  update public.bv_town set tile = k, town = case when named then town else nm end where id = p_t returning town into nm;
  update public.bv_tile set owner = p_t, name = nm where world_id = p_w and n = k;
end $$;

-- ---------- Cselekvések (ember és gép ugyanazokkal a szabályokkal) ----------
create or replace function public._bv_do(w public.bv_world, p_id uuid, act text, p jsonb, r jsonb) returns text
language plpgsql security definer set search_path = public as $$
#variable_conflict use_variable
declare t public.bv_town%rowtype; o public.bv_town%rowtype; c record; c2 record; d jsonb; l int; cost int[]; k int; id text; x jsonb; j jsonb; camp text := w.s->>'camp'; tl public.bv_tile%rowtype;
  fr public.bv_offer%rowtype; n int; i int; br text; a int; b int; have int;
begin
  select * into t from public.bv_town where bv_town.id = p_id for update;
  c := public._bv_calc(t, r);

  if act = 'build' then
    id := p->>'b'; k := (p->>'p')::int; d := r->'b'->id;
    if d is null or k is null or k not between 0 and 15 then raise exception 'Érvénytelen telek.'; end if;
    select e into x from jsonb_array_elements(t.b) e where (e->>'p')::int = k;
    if x is not null and x->>'b' <> id then raise exception 'A telken másik épület áll.'; end if;
    l := coalesce((x->>'l')::int, 0) + 1;
    if l > 4 then raise exception 'Ez az épület már a legfejlettebb.'; end if;
    if l = 1 and (d->>'one')::boolean and public._bv_lv(t.b, id) > 0 then raise exception 'Ebből csak egy épülhet.'; end if;
    if exists (select 1 from jsonb_array_elements(t.q) e where (e->>'p')::int = k) then raise exception 'Ezen a telken már építkeznek.'; end if;
    if jsonb_array_length(t.q) >= least(3, public._bv_lv(t.b, 'hall')) then raise exception 'Minden építőcsoport dolgozik. Fejleszd az igazgatási udvart!'; end if;
    if public._bv_lv(t.b, 'hall') < coalesce((d->>'hall')::int, 1) then raise exception 'Ehhez %. szintű igazgatási udvar kell.', d->>'hall'; end if;
    if c.free < 1 and (d->>'w')::int > 0 then raise exception 'Nincs szabad munkaerő. Építs lakóházat, és várd meg, amíg nő a népesség!'; end if;
    cost := public._bv_price(d->'c', l);
    if t.disc = d->>'br' then cost := array(select case when v > 0 then greatest(1, round(v * .9))::int else 0 end from unnest(cost) with ordinality u(v, o) order by o); t.disc := null; end if;
    perform public._bv_need(t.res, cost); n := (d->>'t')::int + 2 * (l - 1);
    update public.bv_town set res = public._bv_sub(t.res, cost), disc = t.disc, q = t.q || jsonb_build_object('p', k, 'b', id, 'l', l, 'left', n, 't', n, 'c', to_jsonb(cost)) where bv_town.id = p_id;
    return 'Elindult az építkezés.';

  elsif act = 'public' then
    k := case p->>'k' when 'wall' then -1 when 'square' then -2 end; if k is null then raise exception 'Ismeretlen építkezés.'; end if;
    l := case when k = -1 then t.fort else t.square end + 1; d := r->(p->>'k')->l;
    if d is null then raise exception 'Már a legmagasabb szinten van.'; end if;
    if exists (select 1 from jsonb_array_elements(t.q) e where (e->>'p')::int = k) then raise exception 'Ez már épül.'; end if;
    if jsonb_array_length(t.q) >= least(3, public._bv_lv(t.b, 'hall')) then raise exception 'Minden építőcsoport dolgozik.'; end if;
    if public._bv_lv(t.b, 'hall') < (d->>'hall')::int then raise exception 'Ehhez %. szintű igazgatási udvar kell.', d->>'hall'; end if;
    if c.free < 2 then raise exception 'Két szabad munkás kell hozzá.'; end if;
    cost := public._bv_price(d->'c', 1, case when k = -1 and 'kovar' = any(t.tech) then .75 else 1 end); perform public._bv_need(t.res, cost);
    n := case when k = -1 and 'kovar' = any(t.tech) then (d->>'t')::int / 2 else (d->>'t')::int end;
    update public.bv_town set res = public._bv_sub(t.res, cost), q = t.q || jsonb_build_object('p', k, 'b', p->>'k', 'l', l, 'left', n, 't', n, 'c', to_jsonb(cost)) where bv_town.id = p_id;
    return 'Elindult a közös építkezés.';

  elsif act = 'cancel' then
    select e into x from jsonb_array_elements(t.q) e where (e->>'p')::int = (p->>'p')::int;
    if x is null then raise exception 'Itt nem folyik építkezés.'; end if;
    cost := public._bv_price(x->'c', 1, -.5);
    update public.bv_town set res = public._bv_sub(t.res, cost), q = coalesce((select jsonb_agg(e) from jsonb_array_elements(t.q) e where e <> x), '[]') where bv_town.id = p_id;
    return 'Az építkezés leállt, a költség fele visszajött.';

  elsif act = 'plan' then
    if jsonb_array_length(t.plan) >= 6 then raise exception 'Legfeljebb hat építkezést tehetsz sorba.'; end if;
    if p ? 'k' and p->>'k' in ('wall', 'square') then j := jsonb_build_object('k', p->>'k');
    elsif r->'b' ? (p->>'b') and (p->>'p')::int between 0 and 15 then j := jsonb_build_object('b', p->>'b', 'p', (p->>'p')::int);
      if exists (select 1 from jsonb_array_elements(t.b || t.q) e where (e->>'p')::int = (p->>'p')::int and e->>'b' <> p->>'b') then raise exception 'A telken másik épület áll.'; end if;
    else raise exception 'Érvénytelen telek.'; end if;
    update public.bv_town set plan = t.plan || j where bv_town.id = p_id; return 'Sorba tettük. Elindul, amint van rá csapat, munkás és készlet.';
  elsif act = 'unplan' then
    update public.bv_town set plan = t.plan - (p->>'i')::int where bv_town.id = p_id; return 'Kivettük a sorból.';

  elsif act = 'speed' then   -- 8 arany + 1 megoldott feladat: legalább 4 körös munka egyszer, legfeljebb 25%-kal rövidül
    select e into x from jsonb_array_elements(t.q) e where (e->>'p')::int = (p->>'p')::int;
    if x is null then raise exception 'Itt nem folyik építkezés.'; end if;
    if (x->>'t')::int < 4 then raise exception 'Ez rövid munka, hamar elkészül, nem kell gyorsítani.'; end if;
    if x ? 's' then raise exception 'Ezt a munkát már gyorsítottad.'; end if;
    n := least((x->>'t')::int / 4, (x->>'left')::int - 1); if n < 1 then raise exception 'Mindjárt elkészül, nem kell gyorsítani.'; end if;
    if t.gold < 8 then raise exception 'Ehhez 8 arany kell. Bányászd ki, vagy oldj meg feladatot!'; end if;
    if t.spur < 1 then raise exception 'A gyorsításhoz előbb oldj meg egy feladatot!'; end if;
    update public.bv_town set gold = gold - 8, spur = spur - 1,
      q = (select jsonb_agg(case when e = x then e || jsonb_build_object('left', (e->>'left')::int - n, 's', true) else e end) from jsonb_array_elements(t.q) e) where bv_town.id = p_id;
    return format('A tudás gyorsít: %s idővel hamarabb elkészül.', public._bv_ido(w, n));

  elsif act = 'disc' then   -- 2 kutatási pont: 10% anyagkedvezmény a következő, ebbe az ágba tartozó építkezésre
    br := p->>'br'; if br not in ('gaz', 'ved', 'all', 'kul') then raise exception 'Ismeretlen ág.'; end if;
    if t.disc is not null then raise exception 'Már van egy felhasználatlan kedvezményed.'; end if;
    a := least(2, (t.kp->>br)::int); b := 2 - a; if b > (t.kp->>'alt')::int then raise exception 'Ehhez 2 kutatási pont kell.'; end if;
    update public.bv_town set disc = br, kp = t.kp || jsonb_build_object(br, (t.kp->>br)::int - a) || jsonb_build_object('alt', (t.kp->>'alt')::int - b) where bv_town.id = p_id; return 'A következő ide tartozó épület 10%-kal kevesebb anyagba kerül.';
  elsif act = 'goldbuy' then   -- 5 arany: 10 fa vagy 10 kő, körönként egyszer
    i := (p->>'r')::int; if i not in (2, 3) then raise exception 'Aranyért csak fát vagy követ vehetsz.'; end if;
    if t.buy_at = w.round then raise exception 'Most vásároltál aranyért. A következő termelés után megint lehet.'; end if; if t.gold < 5 then raise exception 'Ehhez 5 arany kell.'; end if;
    if t.res[i] + 10 > c.cap then raise exception 'Nem fér a raktárba.'; end if; t.res[i] := t.res[i] + 10;
    update public.bv_town set res = t.res, gold = gold - 5, buy_at = w.round where bv_town.id = p_id; return 'Megérkezett a 10 egység.';

  elsif act = 'tech' then
    id := p->>'id'; d := r->'tech'->id; if d is null then raise exception 'Ismeretlen kutatás.'; end if;
    if id = any(t.tech) then raise exception 'Ezt már ismeritek.'; end if;
    select key into br from jsonb_each(r->'tech') where value->>'br' = d->>'br' and (value->>'c')::int < (d->>'c')::int and not key = any(t.tech) order by (value->>'c')::int limit 1;
    if br is not null then raise exception 'Előbb ezt kutasd ki: %.', r->'tech'->br->>'n'; end if;
    br := d->>'br'; n := (d->>'c')::int; a := least(n, (t.kp->>br)::int); b := n - a;
    if b > (t.kp->>'alt')::int then raise exception 'Még % kutatási pont hiányzik.', b - (t.kp->>'alt')::int; end if;
    update public.bv_town set tech = t.tech || id, kp = t.kp || jsonb_build_object(br, (t.kp->>br)::int - a) || jsonb_build_object('alt', (t.kp->>'alt')::int - b) where bv_town.id = p_id;
    perform public._bv_say(w.id, w.round, null, t.town || ' új ismerete: ' || (d->>'n') || '.');
    return (d->>'n') || ': ' || (d->>'e') || '.';

  elsif act = 'guard' then
    if (p->>'n')::int < 0 then
      if t.guard < 1 then raise exception 'Nincs őrség.'; end if;
      update public.bv_town set guard = guard - 1 where bv_town.id = p_id; return 'Egy őrségi csapat visszatért dolgozni.';
    end if;
    if public._bv_lv(t.b, 'watch') < 1 then raise exception 'Őrtorony kell hozzá.'; end if;
    if t.guard >= 8 then raise exception 'Legfeljebb 8 csapat állhat fel.'; end if;
    if c.free < 1 then raise exception 'Nincs szabad munkaerő.'; end if;
    cost := public._bv_price(r->'guard', 1); perform public._bv_need(t.res, cost);
    update public.bv_town set guard = guard + 1, res = public._bv_sub(t.res, cost) where bv_town.id = p_id; return 'Új őrségi csapat állt szolgálatba.';

  elsif act = 'set' then
    id := p->>'v';
    if p->>'k' = 'tax' and id in ('low', 'normal', 'high') then
      if id = 'high' and t.trust < 70 and (t.gov in ('estates', 'republic', 'constitutional', 'parliamentary') or t.loc in ('town', 'civic')) then raise exception 'A képviselők csak 70%% bizalom felett szavazzák meg a magas adót.'; end if;
      update public.bv_town set tax = id where bv_town.id = p_id;
    elsif p->>'k' = 'power' and id in ('local', 'balanced', 'central') then
      if id = 'central' and t.gov in ('league', 'republic') then raise exception 'Ez a szövetségi forma nem enged központosítást.'; end if;
      update public.bv_town set power = id where bv_town.id = p_id;
    elsif p->>'k' = 'tribute' and id in ('none', 'moderate', 'high') then
      if c.vill < 1 then raise exception 'Előbb csatlakozzon egy falu.'; end if;
      if id = 'high' and t.gov in ('league', 'republic', 'constitutional', 'parliamentary') then raise exception 'A képviselők nem szavazzák meg ezt a terhet.'; end if;
      update public.bv_town set tribute = id where bv_town.id = p_id;
    elsif p->>'k' = 'auto' then update public.bv_town set auto = (id = 'be') where bv_town.id = p_id;
    else raise exception 'Nem állítható.'; end if;
    return 'Beállítva.';

  elsif act in ('loc', 'gov') then
    id := p->>'id'; d := r->act->id; if d is null then raise exception 'Nem választható.'; end if;
    if id = (case act when 'loc' then t.loc else t.gov end) then raise exception 'Most is ez működik.'; end if;
    if (d ? 'only' and not (d->'only') ? camp) or (d ? 'not' and (d->'not') ? camp) then raise exception 'Ehhez a korhoz nem illik.'; end if;
    if public._bv_lv(t.b, 'hall') < (d->>'hall')::int then raise exception 'Ehhez %. szintű igazgatási udvar kell.', d->>'hall'; end if;
    if (d->>'mk')::boolean and public._bv_lv(t.b, 'market') < 1 then raise exception 'Működő piac kell hozzá.'; end if;
    if act = 'gov' and c.vill + 1 < (d->>'min')::int then raise exception 'Legalább % település kell hozzá.', d->>'min'; end if;
    n := case act when 'loc' then 6 - (w.round - t.loc_at) else 8 - (w.round - t.gov_at) end;
    if n > 0 then raise exception 'Az előző átalakítás óta kevés idő telt el: várj még ennyit: %.', public._bv_ido(w, n); end if;
    if t.trust < 50 then raise exception 'Legalább 50%% bizalom kell a változáshoz.'; end if;
    cost := array[0, 0, 0, 0, (d->>case act when 'loc' then 'fee' else 'cost' end)::int]; perform public._bv_need(t.res, cost);
    if act = 'loc' then update public.bv_town set loc = id, loc_at = w.round, res = public._bv_sub(t.res, cost) where bv_town.id = p_id;
    else
      update public.bv_town set gov = id, gov_at = w.round, res = public._bv_sub(t.res, cost),
        power = case when id in ('league', 'republic') and power = 'central' then 'balanced' else power end,
        tribute = case when id in ('league', 'republic', 'constitutional', 'parliamentary') and tribute = 'high' then 'moderate' else tribute end where bv_town.id = p_id;
      perform public._bv_say(w.id, w.round, null, t.town || ' új államformája: ' || (d->>'n') || '.');
    end if;
    return (d->>'n') || ' lépett életbe.';

  elsif act = 'program' then
    if w.round - t.prog_at < 5 then raise exception 'Nemrég volt közös program. Várj még egy kicsit!'; end if;
    perform public._bv_need(t.res, '{0,0,0,0,10}');
    if p->>'k' = 'food' then update public.bv_town set res = public._bv_sub(t.res, '{-5,0,0,0,10}'), trust = least(100, trust + 3), prog_at = w.round where bv_town.id = p_id;
    else update public.bv_town set res = public._bv_sub(t.res, '{0,-4,-4,0,10}'), prog_at = w.round where bv_town.id = p_id; end if;
    return 'A közös program elindult.';

  elsif act = 'market' then
    i := (p->>'r')::int; n := (p->>'n')::int;
    if i not between 1 and 4 or n not between 1 and 20 then raise exception 'Érvénytelen mennyiség.'; end if;
    if public._bv_lv(t.b, 'market') < 1 then raise exception 'Előbb építs piacot.'; end if;
    if p->>'d' = 'buy' then
      l := case when 'hitel' = any(t.tech) then 2 else 3 end;
      if t.res[5] < n * l then raise exception '% pénz kell hozzá.', n * l; end if;
      if t.res[i] + n > c.cap then raise exception 'Nem fér a raktárba.'; end if;
      t.res[5] := t.res[5] - n * l; t.res[i] := t.res[i] + n;
    else
      if t.res[i] < n then raise exception 'Nincs ennyi készleted.'; end if;
      if t.res[5] + n > c.cap then raise exception 'Nem fér több pénz a kincstárba. Bővítsd a magtárat!'; end if;
      t.res[i] := t.res[i] - n; t.res[5] := t.res[5] + n;
    end if;
    update public.bv_town set res = t.res where bv_town.id = p_id; return 'A csere megtörtént.';

  elsif act in ('annex', 'push') then
    select * into tl from public.bv_tile where world_id = w.id and bv_tile.n = (p->>'n')::int for update;
    if not found then raise exception 'Nincs ilyen mező.'; end if;
    if not exists (select 1 from public.bv_tile m where m.world_id = w.id and m.owner = t.id and public._bv_dist(m.hq, m.hr, tl.hq, tl.hr) = 1) then raise exception 'Csak a területeddel szomszédos falu választható.'; end if;
    if act = 'annex' then
      if tl.owner is not null then raise exception 'Ez a falu már tartozik valakihez.'; end if;
      if public._bv_lv(t.b, 'hall') < 2 or public._bv_lv(t.b, 'market') < 1 then raise exception '2. szintű igazgatási udvar és piac kell hozzá.'; end if;
      if t.trust < 55 then raise exception 'Legalább 55%% bizalom kell: a falu csak jól működő közösséghez csatlakozik.'; end if;
      cost := public._bv_price(r->'annex', 1, 1 + .25 * c.vill); perform public._bv_need(t.res, cost);
      update public.bv_town set res = public._bv_sub(t.res, cost) where bv_town.id = p_id;
      update public.bv_tile set owner = t.id, safe_until = w.round + 12 where world_id = w.id and bv_tile.n = tl.n;
      perform public._bv_say(w.id, w.round, null, tl.name || ' csatlakozott: ' || t.town || ' területe nőtt.');
      return tl.name || ' csatlakozott hozzád.';
    end if;
    -- határvita más játékos falujáért
    if not coalesce((w.s->>'rival')::boolean, false) then raise exception 'Ebben a világban nincs határvita.'; end if;
    if tl.owner is null or tl.owner = t.id then raise exception 'Ez a falu nem másé.'; end if;
    select * into o from public.bv_town where bv_town.id = tl.owner for update;
    if o.tile = tl.n then raise exception 'A központi település nem foglalható el.'; end if;
    if public._bv_friend(t, o) then raise exception 'Szövetségessel nem vitázhatsz a határon.'; end if;
    if w.round < public._bv_prot(w) then raise exception 'Kezdővédelem: határvita még % múlva lehetséges.', public._bv_ido(w, public._bv_prot(w) - w.round); end if;
    if w.round - t.push_at < 3 then raise exception 'Nemrég vitattál határt. Várj egy kicsit a következővel!'; end if;
    if o.hit_at = w.round then raise exception 'Épp most vitatták a határát. Próbáld kicsit később!'; end if;
    if o.score < t.score * .6 then raise exception '% sokkal gyengébb nálad: a kisebb településeket szabály védi.', o.town; end if;
    if tl.safe_until > w.round then raise exception 'Itt nemrég rendeződött a határ: még % nyugalom.', public._bv_ido(w, tl.safe_until - w.round); end if;
    if t.guard < 2 then raise exception 'Legalább 2 őrségi csapat kell hozzá.'; end if;
    perform public._bv_need(t.res, '{15,0,0,0,25}');
    update public.bv_town set push_at = w.round where bv_town.id = t.id; update public.bv_town set hit_at = w.round where bv_town.id = o.id;
    c2 := public._bv_calc(o, r); a := public._bv_push(t); b := c2.sec0;
    update public.bv_tile set safe_until = w.round + 12, owner = case when a > b then t.id else owner end, push_by = t.id, push_at = w.round, push_ok = a > b where world_id = w.id and bv_tile.n = tl.n;
    if a > b then
      update public.bv_town set res = public._bv_sub(t.res, '{15,0,0,0,25}'), trust = greatest(0, trust - 5) where bv_town.id = p_id;
      update public.bv_town set trust = greatest(0, trust - 3) where bv_town.id = o.id;
      perform public._bv_say(w.id, w.round, null, format('Határvita: %s átkerült %s fennhatósága alá (%s : %s).', tl.name, t.town, a, b));
      return format('%s hozzád került (%s : %s). A lakók bizalma csökkent.', tl.name, a, b);
    end if;
    update public.bv_town set res = public._bv_sub(t.res, '{15,0,0,0,25}'), trust = greatest(0, trust - 4), guard = guard - 1 where bv_town.id = p_id;
    perform public._bv_say(w.id, w.round, null, format('Határvita: %s megtartotta %s falut (%s : %s).', o.town, tl.name, a, b));
    return format('Nem sikerült: %s védelme erősebb volt (%s : %s).', o.town, a, b);

  elsif act = 'pact' then
    select * into o from public.bv_town where bv_town.id = (p->>'to')::uuid and world_id = w.id;
    if not found or o.id = t.id then raise exception 'Nincs ilyen település.'; end if;
    if p->>'k' = 'break' then
      delete from public.bv_pact where (bv_pact.a = t.id and bv_pact.c = o.id) or (bv_pact.a = o.id and bv_pact.c = t.id);
      if not found then raise exception 'Nincs köztetek szövetség.'; end if;
      update public.bv_town set trust = greatest(0, trust - 5) where bv_town.id = p_id;
      perform public._bv_say(w.id, w.round, null, t.town || ' felbontotta a szövetséget: ' || o.town || '.');
      return 'A szövetség megszűnt. Az egyoldalú lépés 5 bizalomba került.';
    elsif p->>'k' = 'no' then delete from public.bv_pact where bv_pact.a = o.id and bv_pact.c = t.id and not ok; return 'Elutasítottad.';
    end if;
    if o.team is not null and o.team = t.team then raise exception 'Egy csapatban vagytok, már szövetségesek.'; end if;
    if public._bv_lv(t.b, 'hall') < 2 then raise exception '2. szintű igazgatási udvar kell a diplomáciához.'; end if;
    if exists (select 1 from public.bv_pact where ok and ((bv_pact.a = t.id and bv_pact.c = o.id) or (bv_pact.a = o.id and bv_pact.c = t.id))) then raise exception 'Már szövetségesek vagytok.'; end if;
    select count(*) into n from public.bv_pact where ok and (bv_pact.a = t.id or bv_pact.c = t.id);
    if n >= 3 then raise exception 'Legfeljebb három szövetségesed lehet.'; end if;
    if exists (select 1 from public.bv_pact where bv_pact.a = o.id and bv_pact.c = t.id) then
      select count(*) into n from public.bv_pact where ok and (bv_pact.a = o.id or bv_pact.c = o.id);
      if n >= 3 then raise exception 'Neki már három szövetségese van.'; end if;
      update public.bv_pact set ok = true, at_round = w.round where bv_pact.a = o.id and bv_pact.c = t.id;
      perform public._bv_say(w.id, w.round, null, t.town || ' és ' || o.town || ' szövetséget kötött.');
      return 'Létrejött a szövetség.';
    end if;
    insert into public.bv_pact(world_id, a, c, at_round) values (w.id, t.id, o.id, w.round) on conflict do nothing;
    perform public._bv_say(w.id, w.round, o.id, t.town || ' szövetséget ajánl.');
    return 'Elküldted az ajánlatot.';

  elsif act = 'offer' then
    i := (p->>'give')::int; k := (p->>'want')::int; a := (p->>'give_n')::int; b := (p->>'want_n')::int;
    if i not between 1 and 5 or k not between 1 and 5 or i = k or a not between 1 and 60 or b not between 1 and 60 then raise exception 'Érvénytelen ajánlat.'; end if;
    if a > b * 4 or b > a * 4 then raise exception 'Az arány legfeljebb 1:4 lehet.'; end if;
    if public._bv_lv(t.b, 'market') < 1 then raise exception 'Előbb építs piacot.'; end if;
    select count(*) into n from public.bv_offer f where f.a = t.id; if n >= 3 then raise exception 'Egyszerre három ajánlatod lehet.'; end if;
    if t.res[i] < a then raise exception 'Nincs ennyi készleted.'; end if;
    if p->>'to' is not null and not exists (select 1 from public.bv_town z where z.id = (p->>'to')::uuid and z.world_id = w.id and z.id <> t.id) then raise exception 'Nincs ilyen település.'; end if;
    t.res[i] := t.res[i] - a; update public.bv_town set res = t.res where bv_town.id = p_id;
    insert into public.bv_offer(world_id, a, target, give, give_n, want, want_n, until) values (w.id, t.id, (p->>'to')::uuid, i, a, k, b, w.round + 15);
    return 'Az ajánlat kikerült a vásárra.';

  elsif act in ('take', 'recall') then
    select * into fr from public.bv_offer f where f.id = (p->>'id')::bigint and f.world_id = w.id for update;
    if not found then raise exception 'Ez az ajánlat már nem él.'; end if;
    if act = 'recall' then
      if fr.a <> t.id then raise exception 'Ez nem a te ajánlatod.'; end if;
      t.res[fr.give] := t.res[fr.give] + fr.give_n; update public.bv_town set res = t.res where bv_town.id = p_id; delete from public.bv_offer f where f.id = fr.id; return 'Visszavontad az ajánlatot.';
    end if;
    if fr.a = t.id or (fr.target is not null and fr.target <> t.id) then raise exception 'Ez az ajánlat nem neked szól.'; end if;
    if t.res[fr.want] < fr.want_n then raise exception 'Nincs ennyi készleted.'; end if;
    t.res[fr.want] := t.res[fr.want] - fr.want_n; t.res[fr.give] := t.res[fr.give] + fr.give_n;
    update public.bv_town set res = t.res where bv_town.id = p_id;
    select * into o from public.bv_town where bv_town.id = fr.a for update; o.res[fr.want] := o.res[fr.want] + fr.want_n;
    update public.bv_town set res = o.res where bv_town.id = o.id; delete from public.bv_offer f where f.id = fr.id;
    perform public._bv_say(w.id, w.round, o.id, t.town || ' elfogadta az ajánlatodat.');
    return 'Megkötöttétek az üzletet.';

  elsif act = 'event' then
    if t.event is null then raise exception 'Most nincs döntési helyzet.'; end if;
    d := r->'events'->t.event; x := d->'o'->((p->>'i')::int); if x is null then raise exception 'Nincs ilyen döntés.'; end if;
    cost := public._bv_price(x->'c', 1); perform public._bv_need(t.res, cost);
    update public.bv_town set res = public._bv_sub(t.res, cost), trust = least(100, greatest(0, trust + (x->>'tr')::int)), event = null where bv_town.id = p_id;
    perform public._bv_say(w.id, w.round, t.id, (d->>'n') || ' – ' || (x->>'n') || '. ' || (x->>'x'));
    return x->>'x';
  end if;
  raise exception 'Ismeretlen művelet.';
end $$;

-- ennyi kör valódi ideje, emberi formában
create or replace function public._bv_ido(w public.bv_world, n int) returns text language sql stable as $$
  select case when s < 60 then s || ' másodperc' when s < 3600 then round(s / 60.0) || ' perc' else round(s / 3600.0, 1)::text || ' óra' end
  from (select greatest(n, 1) * case when (w.s->>'rounds')::int > 0 or w.fast_until > now() then (w.s->>'tick')::int else 1800 end s) z;
$$;
create or replace function public._bv_prot(w public.bv_world) returns int language sql immutable as $$
  select case when (w.s->>'rounds')::int > 0 then greatest(3, least(25, (w.s->>'rounds')::int / 4)) else 25 end;
$$;
create or replace function public._bv_try(w public.bv_world, p_id uuid, act text, p jsonb, r jsonb) returns boolean language plpgsql security definer set search_path = public as $$
begin perform public._bv_do(w, p_id, act, p, r); return true; exception when raise_exception then return false; end $$;

-- parancskeret: körönként legfeljebb p_max sikeres parancs
create or replace function public._bv_tc(p_cmd int, p_max int, w public.bv_world, p_id uuid, act text, p jsonb, r jsonb) returns int language sql volatile security definer set search_path = public as $$
  select case when p_cmd >= p_max then 0 when public._bv_try(w, p_id, act, p, r) then 1 else 0 end;
$$;
-- ---------- Gépi döntés (nincs ingyen nyersanyag: ugyanaz a _bv_do fut) ----------
-- p_lvl: 1 kezdő, 2 közepes, 3 haladó, 4 mester; 0 = a távol lévő játékos tanácsa (csak épít)
create or replace function public._bv_bot(w public.bv_world, p_id uuid, p_lvl int, r jsonb) returns void language plpgsql security definer set search_path = public as $$
#variable_conflict use_variable
declare t public.bv_town%rowtype; o public.bv_town%rowtype; c record; c2 record; want text; l int; k int; hall int; cost int[]; i int; n int; x record; ok boolean; miss int; price int; best text; f public.bv_offer%rowtype; v numeric[] := '{1,1.2,1.4,2.2,2}'; cnt int; kind text; cmd int := 0; mx int := (array[1, 1, 1, 2, 2])[p_lvl + 1]; sd text; sty text; alt text;
begin
  select * into t from public.bv_town where id = p_id; sty := coalesce(t.style, 'gazdasag');
  for st in 1..2 loop
    if cmd >= mx then return; end if; sd := coalesce(w.s->>'seed', '0') || ':' || w.round || ':' || t.color || ':' || st || ':';
    select * into t from public.bv_town where id = p_id; c := public._bv_calc(t, r); hall := public._bv_lv(t.b, 'hall');
    if st = 1 and t.event is not null and p_lvl > 0 then
      if p_lvl = 1 or not public._bv_try(w, p_id, 'event', '{"i":0}', r) then perform public._bv_try(w, p_id, 'event', '{"i":1}', r); end if;
      select * into t from public.bv_town where id = p_id;
    end if;
    if st = 1 and p_lvl >= 3 and t.gold >= 5 and least(t.res[2], t.res[3]) < 45 and cmd < mx and public._bv_try(w, p_id, 'goldbuy', jsonb_build_object('r', case when t.res[2] <= t.res[3] then 2 else 3 end), r) then
      cmd := cmd + 1; select * into t from public.bv_town where id = p_id;
    end if;
    if p_lvl = 0 and least(t.res[1], t.res[2], t.res[3]) < 45 then return; end if;   -- költségkeret: tartalékot hagy
    -- 1) építkezés: a legsürgősebb szűk keresztmetszet
    if jsonb_array_length(t.q) < least(3, hall) then
      cnt := jsonb_array_length(t.b);
      select coalesce(sum(case when e->>'b' = 'house' then 1 else 0 end), 0) into n from jsonb_array_elements(t.q) e;
      want := case
        when c.net[1] < 2 and not exists (select 1 from jsonb_array_elements(t.q) e where e->>'b' in ('farm', 'mill')) then case when p_lvl >= 3 and hall >= 2 and public._bv_lv(t.b, 'mill') = 0 and t.res[4] >= 5 then 'mill' else 'farm' end
        when (t.pop >= c.housing - 2 or c.free < 3) and n = 0 and c.housing < t.pop + 25 then 'house'
        when hall < 2 then 'hall' when public._bv_lv(t.b, 'market') = 0 then 'market'
        when p_lvl >= 2 and public._bv_lv(t.b, 'metal') = 0 then 'metal'
        when p_lvl <> 1 and (sty = 'vedelem' or w.round > 12) and public._bv_lv(t.b, 'watch') = 0 then 'watch'
        when t.fort < (case when p_lvl = 1 then 1 else 2 end) then 'wall'
        when public._bv_lv(t.b, 'culture') = 0 then 'culture'
        when p_lvl >= 3 and public._bv_lv(t.b, 'workshop') = 0 then 'workshop'
        when p_lvl >= 3 and public._bv_lv(t.b, 'goldmine') = 0 and cnt + jsonb_array_length(t.q) < 15 then 'goldmine'
        when p_lvl >= 2 and public._bv_lv(t.b, 'storage') < 2 then 'storage'
        when p_lvl >= 2 and t.square < 2 then 'square'
        when p_lvl >= 3 and hall < 3 then 'hall'
        when p_lvl >= 2 and t.fort = 2 and t.res[3] > 60 then 'wall'
        when p_lvl >= 3 and public._bv_lv(t.b, 'storage') < 3 and hall >= 3 then 'storage'
        when p_lvl >= 4 and hall < 4 then 'hall'
        when p_lvl >= 3 and t.square < 3 then 'square' when p_lvl >= 3 and cnt + jsonb_array_length(t.q) < 15 and t.res[5] > 60 then (array['workshop', 'market', 'farm', 'stone'])[1 + w.round % 4] else null end;
      if want not in ('wall', 'square', 'house', 'farm') and exists (select 1 from jsonb_array_elements(t.q) e where e->>'b' = want) then want := null; end if;
      if want = 'house' and cnt + jsonb_array_length(t.q) >= 16 and not exists (select 1 from jsonb_array_elements(t.b) e where e->>'b' = 'house' and (e->>'l')::int < 4) then want := null; end if;
      if want is null then  -- fejlesztés ott, ahol a legnagyobb a hiány
        select e->>'b' into want from jsonb_array_elements(t.b) e where (e->>'l')::int < 4 and (e->>'b' <> 'storage' or p_lvl >= 3) and not exists (select 1 from jsonb_array_elements(t.q) z where z->>'p' = e->>'p') and (e->>'b' <> 'hall' or p_lvl >= 3) and (p_lvl <> 1 or (e->>'l')::int < 3)
          order by (e->>'l')::int * case when p_lvl >= 3 then case e->>'b' when 'market' then case sty when 'keresk' then .45 else .6 end when 'workshop' then case sty when 'gazdasag' then .5 else .6 end when 'culture' then .8 when 'wood' then .7 when 'stone' then .7 when 'watch' then 1.5 when 'storage' then 1.3 when 'house' then .8 else 1 end else 1 end, md5(sd || (e->>'p')) limit 1;
      end if;
      if want in ('wall', 'square') then ok := cmd < mx and public._bv_try(w, p_id, 'public', jsonb_build_object('k', want), r); cost := public._bv_price(r->want->(case want when 'wall' then t.fort else t.square end + 1)->'c', 1);
      elsif want is not null then
        -- új telek vagy szintemelés
        select (e->>'p')::int, (e->>'l')::int into k, l from jsonb_array_elements(t.b) e where e->>'b' = want and (e->>'l')::int < 4
          and not exists (select 1 from jsonb_array_elements(t.q) z where z->>'p' = e->>'p') order by (e->>'l')::int limit 1;
        select count(*) into n from jsonb_array_elements(t.b) e where e->>'b' = want;
        if (k is null and (n = 0 or want in ('house', 'farm', 'wood', 'workshop', 'market'))) or (want in ('farm', 'house', 'wood') and n < 3 and l >= 2 and cnt < 14) then
          select g into k from generate_series(0, 15) g where not exists (select 1 from jsonb_array_elements(t.b || t.q) z where (z->>'p')::int = g) order by g limit 1; l := 0;
        end if;
        ok := cmd < mx and k is not null and public._bv_try(w, p_id, 'build', jsonb_build_object('b', want, 'p', k), r); cost := public._bv_price(r->'b'->want->'c', coalesce(l, 0) + 1);
      else ok := true; want := null; end if;
      if ok and want is not null then cmd := cmd + 1; end if;
      -- mester: ha a kívánt építkezés négy körön túl lenne csak fizethető, közben a leghasznosabb elérhetőt indítja
      if not ok and p_lvl = 4 and cost is not null and exists (select 1 from generate_series(1, 5) g where t.res[g] + 4 * greatest(0, c.net[g]) < cost[g]) then
        select e->>'b', (e->>'p')::int into alt, k from jsonb_array_elements(t.b) e where (e->>'l')::int < 4 and e->>'b' in ('market', 'workshop', 'wood', 'stone', 'farm', 'house', 'storage') and public._bv_can(t.res, public._bv_price(r->'b'->(e->>'b')->'c', (e->>'l')::int + 1))
          order by (e->>'l')::int * case e->>'b' when 'market' then .6 when 'workshop' then .6 else 1 end, (e->>'p')::int limit 1;
        if alt is not null then n := public._bv_tc(cmd, mx, w, p_id, 'build', jsonb_build_object('b', alt, 'p', k), r); cmd := cmd + n; ok := n > 0; end if;
      end if;
      -- 2) haladó és mester: a hiányzó nyersanyagot megveszi, a fölösleget eladja
      if not ok and p_lvl >= 3 and public._bv_lv(t.b, 'market') > 0 and cost is not null then
        select * into t from public.bv_town where id = p_id; price := 0;
        for i in 1..4 loop price := price + greatest(0, cost[i] - t.res[i]) * 3; end loop;
        if price > 0 and price + cost[5] <= t.res[5] * (case when p_lvl = 4 then 1 else .5 end) then
          for i in 1..4 loop miss := least(20, cost[i] - t.res[i]); if miss > 0 then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'market', jsonb_build_object('r', i, 'n', miss, 'd', 'buy'), r); end if; end loop;
        else
          for i in 1..4 loop if t.res[i] > c.cap * .8 and t.res[i] > cost[i] + 20 then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'market', jsonb_build_object('r', i, 'n', 15, 'd', 'sell'), r); end if; end loop;
        end if;
      end if;
    end if;
    if p_lvl = 0 then return; end if;
    select * into t from public.bv_town where id = p_id;
    -- 3) terjeszkedés a kapacitás határáig, a hiányzó nyersanyag felé
    if p_lvl >= 2 and hall >= 2 and t.trust >= 60 and c.vill + 1 < least(c.admin, case p_lvl when 2 then 3 when 3 then 5 else 99 end + case when sty = 'tartomany' then 1 else 0 end) then
      i := (select g from generate_series(1, 5) g order by c.gross[g] * v[g] / (array[2, 1.2, 1, .7, 1.3])[g] limit 1);
      select b.n into k from public.bv_tile b where b.world_id = w.id and b.owner is null
        and exists (select 1 from public.bv_tile m where m.world_id = w.id and m.owner = t.id and public._bv_dist(m.hq, m.hr, b.hq, b.hr) = 1)
        order by case when p_lvl >= 3 then -((r->'kinds'->b.kind->'y'->>(i - 1))::int) else 0 end, md5(sd || b.n) limit 1;
      if k is not null then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'annex', jsonb_build_object('n', k), r); end if;
    end if;
    -- 4) őrség
    if c.free > 4 and c.net[1] > 4 and c.net[5] > 3 and t.guard < (case when p_lvl = 4 then case when c.sec < 58 + (w.round + 4) / 4 then 8 else 0 end else (array[0, 1, 3])[p_lvl] end + case when sty = 'vedelem' and p_lvl > 1 then 1 else 0 end) then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'guard', '{"n":1}', r); end if;
    -- 5) kormányzás, adó
    if p_lvl >= 2 and t.loc = 'village' then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'loc', jsonb_build_object('id', case when p_lvl = 2 then 'elders' else 'town' end), r); end if;
    if p_lvl >= 3 then
      select key into best from jsonb_each(r->'gov') g where g.key <> t.gov and (g.value->>'cap')::int > (r->'gov'->t.gov->>'cap')::int and (g.value->>'min')::int <= c.vill + 1 and (g.value->>'hall')::int <= hall
        and not (g.value ? 'only' and not (g.value->'only') ? (w.s->>'camp')) and not (g.value ? 'not' and (g.value->'not') ? (w.s->>'camp'))
        order by (g.value->>'cap')::int * 10 + (g.value->>'tr')::int * 3 + (g.value->>'m')::int desc limit 1;
      if best is not null then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'gov', jsonb_build_object('id', best), r); end if;
      if t.trust > 86 and t.tax <> 'high' then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'set', '{"k":"tax","v":"high"}', r);
      elsif t.trust < 66 and t.tax = 'high' then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'set', '{"k":"tax","v":"normal"}', r); end if;
      if c.vill > 0 and t.tribute = 'none' then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'set', '{"k":"tribute","v":"moderate"}', r); end if;
      if t.trust < 58 and t.res[5] > 30 then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'program', '{"k":"food"}', r); end if;
    end if;
    if st > 1 then continue; end if;
    -- 6) kereskedelem: méltányos ajánlatot elfogad, fölöslegből ajánl
    if p_lvl >= 2 then
      select * into t from public.bv_town where id = p_id;
      for f in select * from public.bv_offer z where z.world_id = w.id and z.a <> p_id and (z.target is null or z.target = p_id) order by z.target nulls last limit 4 loop
        if f.give_n * v[f.give] * (case when t.res[f.give] < c.cap * .35 then 1.3 else .9 end) >= f.want_n * v[f.want] * (case when t.res[f.want] > c.cap * .6 then .75 else 1.1 end)
          and t.res[f.want] - f.want_n > 12 then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'take', jsonb_build_object('id', f.id), r); exit; end if;
      end loop;
      if w.round % (case when sty = 'keresk' then 3 else 6 end) = 0 and substr(md5(sd || 'ajanlat'), 1, 1) < '8' then
        select g into i from generate_series(1, 4) g where t.res[g] > c.cap * .6 order by t.res[g] desc limit 1; select g into k from generate_series(1, 5) g where t.res[g] < c.cap * .3 order by t.res[g] limit 1;
        if i is not null and k is not null then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'offer', jsonb_build_object('give', i, 'give_n', 20, 'want', k, 'want_n', greatest(5, round(20 * v[i] / v[k])::int)), r); end if;
      end if;
      -- 7) diplomácia
      for x in select a from public.bv_pact where bv_pact.c = p_id and not bv_pact.ok loop
        if p_lvl < 4 or (select score from public.bv_town where id = x.a) >= t.score * .7 then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'pact', jsonb_build_object('to', x.a), r); else delete from public.bv_pact where a = x.a and bv_pact.c = p_id; end if;
      end loop;
      if w.round % 15 = 0 and c.allies < p_lvl - 1 then
        select z.id into o.id from public.bv_town z where z.world_id = w.id and z.id <> p_id and (t.team is null or z.team is distinct from t.team)
          and not exists (select 1 from public.bv_pact q where (q.a = p_id and q.c = z.id) or (q.a = z.id and q.c = p_id)) order by case when p_lvl = 4 then -z.score else 0 end, md5(sd || z.color) limit 1;
        if o.id is not null then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'pact', jsonb_build_object('to', o.id), r); end if;
      end if;
    end if;
    -- 8) határvita: csak ha a várható eredmény kedvező
    if p_lvl >= 3 and (w.s->>'rival')::boolean and w.round >= public._bv_prot(w) and t.guard >= 2 and t.trust > 65 and w.round % (case p_lvl when 4 then 6 else 12 end) = 0 and c.vill + 1 < c.admin then
      for x in select b.n, b.owner from public.bv_tile b join public.bv_town z on z.id = b.owner where b.world_id = w.id and b.owner <> p_id and z.tile <> b.n and b.safe_until <= w.round
          and exists (select 1 from public.bv_tile m where m.world_id = w.id and m.owner = p_id and public._bv_dist(m.hq, m.hr, b.hq, b.hr) = 1) limit 4 loop
        select * into o from public.bv_town where id = x.owner; c2 := public._bv_calc(o, r);
        if not public._bv_friend(t, o) and public._bv_push(t) > c2.sec0 + (case p_lvl when 4 then 4 else 15 end) then cmd := cmd + public._bv_tc(cmd, mx, w, p_id, 'push', jsonb_build_object('n', x.n), r); exit; end if;
      end loop;
    end if;
  end loop;
end $$;

-- sorba tett építkezés indítása; ami már nem építhető, kikerül a sorból
create or replace function public._bv_plan(w public.bv_world, p_id uuid, r jsonb) returns void language plpgsql security definer set search_path = public as $$
declare pl jsonb; x jsonb; m text; kesz boolean;
begin
  for i in 1..3 loop
    select plan into pl from public.bv_town where id = p_id; x := pl->0; if x is null then return; end if; kesz := false;
    begin perform public._bv_do(w, p_id, case when x ? 'k' then 'public' else 'build' end, x, r); kesz := true;
    exception when raise_exception then get stacked diagnostics m = message_text;
      if m like 'A telken%' or m like 'Ez az épület%' or m like 'Ebből csak%' or m like 'Már a leg%' or m like 'Érvénytelen%' then kesz := true; perform public._bv_say(w.id, w.round, p_id, 'Kikerült a sorból: ' || m); end if;
    end;
    if not kesz then return; end if; update public.bv_town set plan = plan - 0 where id = p_id;
  end loop;
end $$;
-- Rangsor: 30% gazdaság, 20% település és igazgatás, 15% bizalom és ellátás, 15% diplomácia, 20% igazolt tudás (0–1000 pont)
create or replace function public._bv_rate(w public.bv_world, raws jsonb) returns void language sql security definer set search_path = public as $$
  with a as (select t.id, t.tg, t.tk, (raws->t.id::text->>0)::numeric g, (raws->t.id::text->>1)::numeric i, (raws->t.id::text->>2)::numeric b, (raws->t.id::text->>3)::numeric d from public.bv_town t where t.world_id = w.id and raws ? t.id::text),
  x as (select a.*, greatest(max(g) over (), 1) mg, greatest(max(i) over (), 1) mi, greatest(max(b) over (), 1) mb, greatest(max(d) over (), 1) md,
      case when (w.s->>'rounds')::int > 0 and (w.s->>'capk')::int > 0 then (w.s->>'capk')::numeric else greatest(max(tk) over (), 15) end mk from a),
  y as (select id, round(100 * g / mg) g, round(100 * i / mi) i, round(100 * b / mb) b, round(100 * d / md) d, least(100, round(100 * tk / mk)) k from x)
  update public.bv_town t set m = jsonb_build_object('g', y.g, 'i', y.i, 'b', y.b, 'd', y.d, 'k', y.k), score = round(3 * y.g + 2 * y.i + 1.5 * y.b + 1.5 * y.d + 2 * y.k) from y where t.id = y.id;
$$;

-- ---------- Egy kör ----------
create or replace function public._bv_round(w public.bv_world, r jsonb) returns void language plpgsql security definer set search_path = public as $$
declare t public.bv_town%rowtype; c record; e record; i int; risk int; loss int; nb jsonb; done text; raws jsonb := '{}'; mxr int := coalesce((w.s->>'rounds')::int, 0);
  sc numeric := case when mxr between 1 and 89 then mxr / 90.0 else 1 end; dl int := case when mxr between 1 and 89 then greatest(2, mxr / 6) else 15 end;
begin
  for e in select f.* from public.bv_offer f where f.world_id = w.id and f.until <= w.round order by f.id loop
    update public.bv_town set res[e.give] = res[e.give] + e.give_n where id = e.a; delete from public.bv_offer where id = e.id;
  end loop;
  for t in select * from public.bv_town where world_id = w.id and tile is not null order by color for update loop
    c := public._bv_calc(t, r);
    -- termelés: a raktárhatár csak a termelést fogja meg, a feladattal szerzett készlet fölötte is megmarad
    for i in 1..5 loop
      t.res[i] := case when c.net[i] >= 0 then greatest(t.res[i], least(c.cap, t.res[i] + c.net[i])) else greatest(0, t.res[i] + c.net[i]) end;
    end loop;
    if w.round % 4 = 0 then t.gold := t.gold + 1; end if;
    if w.round % 3 = 0 then t.gold := t.gold + public._bv_lv(t.b, 'goldmine'); end if;   -- aranybánya: 3 körönként szintenként 1 arany
    if t.res[1] = 0 and t.pop <= 30 and w.round - t.aid_at >= 10 then   -- újrakezdési segítség
      t.res[1] := 40; t.aid_at := w.round; if t.bot is null then perform public._bv_say(w.id, w.round, t.id, 'A szomszédos falvak 40 élelmet küldtek az újrakezdéshez.'); end if;
    end if;
    if t.res[1] = 0 and c.net[1] < 0 then t.pop := greatest(12, t.pop - 2);
    elsif t.trust >= 45 and t.pop < c.housing then t.pop := least(c.housing, t.pop + case when 'iskola' = any(t.tech) then 2 else 1 end + (w.round % 2)); end if;
    if c.net[5] < 0 and t.res[5] = 0 and t.guard > 0 then t.guard := t.guard - 1; perform public._bv_say(w.id, w.round, t.id, 'Elfogyott a zsold, egy őrségi csapat hazament.'); end if;
    t.trust := least(100, greatest(0, t.trust + greatest(-6, least(3, c.dtrust))));
    if t.trust < 20 and c.vill > 0 and w.round % 6 = 0 then
      update public.bv_tile set owner = null where world_id = w.id and n = (select n from public.bv_tile where world_id = w.id and owner = t.id and n <> t.tile order by md5(coalesce(w.s->>'seed', '0') || w.round || n) limit 1);
      perform public._bv_say(w.id, w.round, null, t.town || ' egyik faluja kivált: a lakók elvesztették a bizalmukat.');
    end if;
    -- építkezések
    if jsonb_array_length(t.q) > 0 then
      nb := '[]';
      for e in select (x->>'p')::int p, x->>'b' b, (x->>'l')::int l, (x->>'left')::int - 1 lf, x job from jsonb_array_elements(t.q) x loop
        if e.lf > 0 then nb := nb || (e.job || jsonb_build_object('left', e.lf)); continue; end if;
        if e.p = -1 then t.fort := e.l; done := r->'wall'->e.l->>'n'; elsif e.p = -2 then t.square := e.l; done := r->'square'->e.l->>'n';
        else
          t.b := coalesce((select jsonb_agg(x) from jsonb_array_elements(t.b) x where (x->>'p')::int <> e.p), '[]') || jsonb_build_object('p', e.p, 'b', e.b, 'l', e.l);
          done := coalesce(r->'b'->e.b->'lv'->>(e.l - 1), r->'b'->e.b->>'n') || ' (' || e.l || '. szint)';
        end if;
        if t.bot is null then perform public._bv_say(w.id, w.round, t.id, 'Elkészült: ' || done || '.'); end if;
      end loop;
      t.q := nb;
    end if;
    -- közbiztonság: a kockázat az idővel nő
    if w.round >= 16 and w.round % 12 = 0 then
      risk := least(100, 50 + w.round / 4) - c.sec;
      if risk > 0 then
        loss := least(t.res[5], 4 + risk / 4); t.res[5] := t.res[5] - loss; t.trust := greatest(0, t.trust - 2 - risk / 20);
        if t.bot is null then perform public._bv_say(w.id, w.round, t.id, format('Portyázók zavarták meg a kereskedelmet: %s pénz veszett el. A biztonságod %s, legalább %s kellett volna.', loss, c.sec, c.sec + risk)); end if;
      elsif t.bot is null then perform public._bv_say(w.id, w.round, t.id, 'Az őrség és a falak távol tartották a portyázókat.'); end if;
    end if;
    -- döntési helyzetek: nem állítják meg a világot; határidőre semleges alapmegoldás
    if t.event is not null and w.round - t.event_at >= dl then
      perform public._bv_say(w.id, w.round, t.id, (r->'events'->t.event->>'n') || ': lejárt a határidő, minden marad a régiben.'); t.event := null;
    elsif t.event is null then
      select key into done from jsonb_each(r->'events') z where round((z.value->>'at')::int * sc) <= w.round and not z.key = any(t.events) and coalesce(z.value->>'camp', w.s->>'camp') = w.s->>'camp' order by (z.value->>'at')::int limit 1;
      if done is not null then t.event := done; t.event_at := w.round; t.events := t.events || done; end if;
    end if;
    raws := raws || jsonb_build_object(t.id::text, to_jsonb(public._bv_raw(t, c.gross, c.vill, c.allies, c.net[1])));
    update public.bv_town set pop = t.pop, trust = t.trust, res = t.res, b = t.b, q = t.q, fort = t.fort, square = t.square, guard = t.guard, gold = t.gold, aid_at = t.aid_at, event = t.event, event_at = t.event_at, events = t.events where id = t.id;
    -- a játékos által sorba tett építkezés
    if jsonb_array_length(t.plan) > 0 then perform public._bv_plan(w, t.id, r); end if;
  end loop;
  perform public._bv_rate(w, raws);
  -- gépek; és a tanács, ha a játékos legalább 6 köre nincs itt
  for t in select * from public.bv_town where world_id = w.id and tile is not null order by md5(coalesce(w.s->>'seed', '0') || ':' || color || ':' || w.round) loop
    if t.bot is not null then if w.round % (array[4, 2, 1, 1])[t.bot] = 0 then perform public._bv_bot(w, t.id, t.bot, r); end if;
    elsif t.auto and w.round - t.seen >= 6 and w.round % 3 = 0 then perform public._bv_bot(w, t.id, 0, r); end if;
  end loop;
  if w.round % 20 = 0 then delete from public.bv_log where world_id = w.id and round < w.round - 120; end if;
end $$;

create or replace function public._bv_finish(p_w uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.bv_world set state = 'ended', next_at = null, result = (select jsonb_build_object(
      'towns', (select jsonb_agg(jsonb_build_object('id', t.id, 'name', t.name, 'town', t.town, 'empire', t.empire, 'bot', t.bot, 'team', t.team, 'score', t.score, 'm', t.m) order by t.score desc) from public.bv_town t where t.world_id = p_w),
      'teams', (select jsonb_agg(z order by (z->>'score')::int desc) from (select jsonb_build_object('team', team, 'score', round(avg(score))) z from public.bv_town where world_id = p_w and team is not null group by team) q)))
   where id = p_w and state <> 'ended';
end $$;

-- A következő kör ideje. Időre menő és órai tempóban s.tick mp; otthon 30 perc, csak 7 és 20 óra között (vagy egyáltalán nem); kézi módban nincs.
create or replace function public._bv_next(w public.bv_world, p_from timestamptz) returns timestamptz language plpgsql stable as $$
declare tk int := coalesce((w.s->>'tick')::int, 20); n timestamptz; l timestamp;
begin
  if tk = 0 then return 'infinity'; end if;
  if (w.s->>'rounds')::int > 0 or p_from < coalesce(w.fast_until, '-infinity') then return p_from + make_interval(secs => tk); end if;
  if w.s->>'home' = 'ki' then return 'infinity'; end if;
  n := p_from + interval '30 minutes'; l := n at time zone 'Europe/Budapest';
  if extract(hour from l) >= 20 then n := (date_trunc('day', l) + interval '1 day 7 hours') at time zone 'Europe/Budapest'; elsif extract(hour from l) < 7 then n := (date_trunc('day', l) + interval '7 hours') at time zone 'Europe/Budapest'; end if;
  return n;
end $$;
-- A világóra: nincs külön ütemező, a legközelebbi hívás (bárkié) pótolja pontosan az eltelt köröket, világonkénti zárral.
-- Otthoni tempóban legfeljebb 26 kör (egy nap) pótolható. Hívásonként legfeljebb ~1,2 mp munka, a maradék a következő híváskor.
create or replace function public._bv_tick(p_w uuid) returns public.bv_world language plpgsql security definer set search_path = public as $$
declare w public.bv_world%rowtype; r jsonb; t0 timestamptz := clock_timestamp(); mx int;
begin
  select * into w from public.bv_world where id = p_w;
  if w.state <> 'running' or w.next_at > now() then return w; end if;
  select * into w from public.bv_world where id = p_w for update;
  if w.state <> 'running' or w.next_at > now() then return w; end if;
  r := public._bv_rules(); mx := coalesce((w.s->>'rounds')::int, 0);
  if mx = 0 and w.next_at > coalesce(w.fast_until, '-infinity') and w.next_at < now() - interval '1 day' then w.next_at := now() - interval '1 day'; end if;
  while w.next_at <= now() and clock_timestamp() - t0 < interval '1.2 seconds' loop
    w.round := w.round + 1;
    perform public._bv_round(w, r);
    if mx > 0 and w.round >= mx then
      update public.bv_world set round = w.round where id = p_w; perform public._bv_finish(p_w); select * into w from public.bv_world where id = p_w; return w;
    end if;
    w.next_at := public._bv_next(w, w.next_at);
  end loop;
  update public.bv_world set round = w.round, next_at = w.next_at where id = p_w;
  return w;
end $$;

-- ---------- Tanulás ----------
-- Igazolt értékelések: kizárólag olyan eredmény, amelyet a KorTér szervere maga értékelt. A böngésző által bejelentett
-- tevékenység (pl. Korpörgető, „Kész az esszém”) nem szerepel benne, mert nem ellenőrizhető.
create or replace function public._bv_verified(p_m uuid, p_from timestamptz, p_to timestamptz) returns table(src text, attempt text, ref text, knd text, units int, at timestamptz) language sql stable security definer set search_path = public as $$
  select 'forras', a.id::text, a.source_id::text, 'forras', 1, a.created_at from public.source_attempts a where a.member_id = p_m and a.created_at > p_from and a.created_at <= p_to and a.max > 0 and a.score >= .6 * a.max
  union all select 'kviz', a.id::text, a.assignment_id::text, 'valaszt', least(a.score, 5)::int, a.finished_at from public.quiz_attempts a where a.member_id = p_m and a.finished_at > p_from and a.finished_at <= p_to and a.score > 0
  union all select 'szobeli', a.id::text, a.topic_id::text, 'forras', 1, a.created_at from public.oral_attempts a where a.member_id = p_m and a.created_at > p_from and a.created_at <= p_to and a.score >= 60
  union all select 'hosproba', q.id::text, q.source_id, 'valaszt', 1, q.answered_at from public.hp_q q where q.member_id = p_m and q.answered_at > p_from and q.answered_at <= p_to and q.correct
  union all select 'torony', g.id::text, g.id::text, 'valaszt', least(g.k, 3)::int, g.finished_at from public.ladder_games g where g.member_id = p_m and g.finished_at > p_from and g.finished_at <= p_to and g.k > 0
  union all select 'arena', p.id::text, p.arena_id::text, 'valaszt', least(p.correct, 3)::int, a.finished_at from public.arena_players p join public.arenas a on a.id = p.arena_id where p.member_id = p_m and a.finished_at > p_from and a.finished_at <= p_to and p.correct > 0
$$;
-- Jóváírás a kereten belül; visszaadja a ténylegesen kapott [arany, kutatás] értéket. A hívó zárolja a települést.
create or replace function public._bv_credit(p_id uuid, p_src text, p_attempt text, p_ref text, p_g int, p_k int, p_br text, p_at timestamptz) returns int[] language plpgsql security definer set search_path = public as $$
declare t public.bv_town%rowtype; s jsonb; w date; g int; k int; ug int; uk int; cg int; ck int;
begin
  select * into t from public.bv_town where id = p_id for update; select bv_world.s into s from public.bv_world where id = t.world_id;
  w := case when (s->>'rounds')::int > 0 then date '2000-01-01' else (p_at at time zone 'Europe/Budapest')::date end;   -- időre menő: egy keret; hosszú kampány: napi keret
  cg := coalesce((s->>'capg')::int, 0); ck := coalesce((s->>'capk')::int, 0);
  select coalesce(sum(gold), 0), coalesce(sum(kp), 0) into ug, uk from public.bv_earn where town = p_id and win = w;
  g := case when cg > 0 then greatest(0, least(p_g, cg - ug)) else p_g end; k := case when ck > 0 then greatest(0, least(p_k, ck - uk)) else p_k end;
  insert into public.bv_earn(member_id, town, src, attempt, ref, win, gold, kp, branch, at) values (t.member_id, p_id, p_src, p_attempt, p_ref, w, g, k, p_br, p_at) on conflict do nothing;
  if not found then return null; end if;   -- ezt már jóváírtuk
  update public.bv_town set gold = bv_town.gold + g, tg = tg + g, tk = tk + k, kp = kp || jsonb_build_object(p_br, (kp->>p_br)::int + k) where id = p_id;
  return array[g, k];
end $$;
create or replace function public._bv_sync(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare t public.bv_town%rowtype; h record; r jsonb := public._bv_rules()->'learn'; ex int; v int[]; sg int := 0; sk int := 0; n int := 0; upto timestamptz := clock_timestamp();
begin
  select * into t from public.bv_town where id = p_id for update; if t.member_id is null then return; end if; ex := case when 'nyomda' = any(t.tech) then 1 else 0 end;
  for h in select * from public._bv_verified(t.member_id, t.sync_at, upto) order by at limit 60 loop
    v := public._bv_credit(p_id, h.src, h.attempt, h.ref, (r->h.knd->>0)::int * h.units, (r->h.knd->>1)::int * h.units + ex, 'alt', h.at);
    if v is not null then sg := sg + v[1]; sk := sk + v[2]; n := n + 1; end if;
  end loop;
  update public.bv_town set sync_at = upto, learned = learned + n where id = p_id;
  if n > 0 then perform public._bv_say(t.world_id, (select round from public.bv_world where id = t.world_id), p_id, format('Igazolt feladatmegoldás (%s): +%s arany, +%s kutatási pont.', n, sg, sk) || case when sg = 0 and sk = 0 then ' A mostani jutalomkereted betelt.' else '' end); end if;
end $$;
-- A diák ezt a világot nyitotta meg: innentől ide érkezik a többi modulban szerzett jutalom
create or replace function public._bv_focus(p_m uuid, p_w uuid, p_t uuid) returns void language plpgsql security definer set search_path = public as $$
declare a public.bv_active%rowtype; o uuid;
begin
  select * into a from public.bv_active where member_id = p_m;
  if a.world_id is distinct from p_w then
    if a.world_id is not null then select t.id into o from public.bv_town t join public.bv_world w on w.id = t.world_id where t.world_id = a.world_id and t.member_id = p_m and w.state in ('running', 'paused'); if o is not null then perform public._bv_sync(o); end if; end if;
    insert into public.bv_active(member_id, world_id) values (p_m, p_w) on conflict (member_id) do update set world_id = excluded.world_id, since = now();
    update public.bv_town set sync_at = clock_timestamp() where id = p_t;
  end if;
  perform public._bv_sync(p_t);
end $$;

create or replace function public._bv_caller(p_token uuid, p_w uuid, out w public.bv_world, out m public.class_members, out t public.bv_town, out host boolean) language plpgsql security definer set search_path = public as $$
begin
  select * into w from public.bv_world where id = p_w; if not found then raise exception 'Nincs ilyen világ.'; end if;
  if p_token is not null then
    m := public._member_by_token(p_token); if m.class_id <> w.class_id then raise exception 'Ez a világ egy másik osztályé.'; end if;
    select * into t from public.bv_town where world_id = p_w and member_id = m.id;
    if w.s->>'tipus' = 'solo' and t.id is null then raise exception 'Ez valaki saját világa.'; end if;
    host := coalesce(w.host_member = m.id, false) or m.is_teacher;
  else if not public.is_teacher() then raise exception 'Lépj be újra.'; end if; host := true; end if;
end $$;

-- a leírásból kitakarja magát a kifejezést (kis- és nagybetűvel is)
create or replace function public._bv_rejt(p_x text, p_t text, p_n int default 170) returns text language sql immutable as $$
  select case when length(v) > p_n then left(v, p_n) || '…' else v end from (select replace(replace(replace(coalesce(p_x, ''), p_t, '…'), lower(left(p_t, 1)) || substr(p_t, 2), '…'), upper(left(p_t, 1)) || substr(p_t, 2), '…') v) z;
$$;
-- p_kind: 'típus' vagy 'típus:tárgy' (tortenelem, foldrajz); a világ beállítása (s.targy) felülírja
create or replace function public.bv_ask(p_token uuid, p_world uuid, p_branch text, p_kind text) returns json language plpgsql security definer set search_path = public as $$
declare c record; pr public.bv_ask%rowtype; it public.lexikon%rowtype; q text; ans text; wrong text[]; opts text[]; ci int; knd text; rf text; tms text[]; tks text[]; ys int[]; ids text[]; later boolean; tries int := 0; rw jsonb; sj text := nullif(split_part(p_kind, ':', 2), ''); tf text[]; lx text;
begin
  c := public._bv_caller(p_token, p_world); if (c.t).id is null then raise exception 'Csak játékos kérhet feladatot.'; end if; p_kind := split_part(p_kind, ':', 1);
  if p_branch not in ('gaz', 'ved', 'all', 'kul') or p_kind not in ('fogalom', 'evszam', 'krono', 'terkep', 'leiras') then raise exception 'Ismeretlen feladat.'; end if;
  sj := case when (c.w).s->>'targy' in ('tortenelem', 'foldrajz') then (c.w).s->>'targy' when sj in ('tortenelem', 'foldrajz') then sj when (c.w).s->>'targy' = 'vegyes' and p_kind not in ('evszam', 'krono') and random() < .5 then 'foldrajz' else 'tortenelem' end;
  if sj = 'foldrajz' and p_kind in ('evszam', 'krono') then raise exception 'Földrajzból most nincs több ilyen feladat. Válassz másik típust!'; end if; lx := case sj when 'foldrajz' then 'f%' else 't%' end;
  select * into pr from public.bv_ask where town = (c.t).id;
  if found and pr.open and pr.branch = p_branch and pr.kind = p_kind and split_part(pr.ref, ':', 2) like lx then return json_build_object('q', pr.data->>'q', 'o', pr.data->'o', 'kind', pr.kind, 'branch', pr.branch, 'gold', pr.data->'g', 'kp', pr.data->'k'); end if;
  if found and now() - pr.at < interval '2 seconds' then raise exception 'Egy pillanat…'; end if;
  tks := array(select tema.v from jsonb_array_elements_text(coalesce((c.w).s->'topics', '[]')) tema(v) where exists (select 1 from public.lexikon l where l.s = sj and l.tk = tema.v));   -- csak a tárgyhoz tartozó témák
  tms := case p_branch
    when 'ved' then array['A magyar nép eredete és az Árpád-kor', 'A török hódoltság kora Magyarország', 'Hódító birodalmak', 'A forradalom és a szabadságharc']
    when 'all' then array['A középkori Magyar Királyság fénykora', 'Civilizáció és államszervezet az ókorban', 'A felvilágosodás kora', 'Magyarország a 18. században', 'A dualizmus kora', 'A rendszerváltoztatás folyamata', 'Magyarország a 21. században']
    when 'gaz' then array['A középkori Európa', 'A középkori Magyar Királyság fénykora', 'A kora újkor', 'Az új eszmék és az iparosodás kora', 'A reformkor', 'A dualizmus kora']
    else array['Vallások az ókorban', 'A középkori Európa', 'A kora újkor', 'A felvilágosodás kora', 'A reformkor', 'A nemzetállamok születése és a szocialista eszmék megjelenése'] end;
  if sj = 'foldrajz' then   -- a kutatási ághoz illő földrajzi témakörök; topográfiából bármi jöhet
    tms := null; if cardinality(tks) = 0 and p_kind <> 'terkep' then tf := case p_branch when 'gaz' then '{6.}' when 'ved' then '{3.,10.}' when 'all' then '{1.,5.}' else '{2.,4.}' end::text[]; end if;
  end if;
  loop
    tries := tries + 1; if tries > 12 then raise exception 'Ehhez a témához most nincs több ilyen feladat. Válassz másik típust!'; end if;
    if tries > 4 then tms := null; tf := null; end if; if tries > 8 then tks := '{}'; end if;
    if p_kind = 'krono' then
      select array_agg(d.e order by d.o), array_agg(d.y order by d.o), array_agg(d.id order by d.o) into opts, ys, ids from (
        select z.*, random() o from (select distinct on (l.y) l.id, l.e, l.y from public.lexikon l where l.s = 'tortenelem' and l.c = 'évszám' and l.y is not null and l.e is not null and l.id like 't%'
          and (cardinality(tks) = 0 or l.tk = any(tks)) and (cardinality(tks) > 0 or tms is null or l.tm = any(tms)) and (coalesce((c.w).s->>'szint', 'kozep') = 'mind' or l.l = 'kozep')
          and not exists (select 1 from public.lex_memorial x where x.id = l.id) order by l.y, random()) z order by random() limit 4) d;
      if coalesce(cardinality(opts), 0) < 4 then continue; end if;
      later := random() < .4; ci := 0; for i in 2..4 loop if (later and ys[i] > ys[ci + 1]) or (not later and ys[i] < ys[ci + 1]) then ci := i - 1; end if; end loop;
      q := case when later then 'Melyik történt a legkésőbb?' else 'Melyik történt a legkorábban?' end; rf := 'krono:' || ids[ci + 1]; ans := opts[ci + 1] || ' (' || (select l.t from public.lexikon l where l.id = ids[ci + 1]) || ')';
    else
      select l.* into it from public.lexikon l where l.s = sj and l.id like lx and (tf is null or split_part(l.tk, ' ', 1) = any(tf)) and (case p_kind when 'evszam' then l.c = 'évszám' and l.e is not null when 'terkep' then l.c = 'topográfia' else l.c in ('fogalom', 'személy') end)
        and (cardinality(tks) = 0 or l.tk = any(tks)) and (cardinality(tks) > 0 or tms is null or l.tm = any(tms)) and (coalesce((c.w).s->>'szint', 'kozep') = 'mind' or l.l = 'kozep')
        and not exists (select 1 from public.lex_memorial x where x.id = l.id)
        order by exists (select 1 from public.bv_earn e where e.town = (c.t).id and e.src = 'tudas' and e.ref = p_kind || ':' || l.id), random() limit 1;
      if not found then continue; end if;
      if p_kind = 'leiras' then   -- fordítva: a névhez kell a leírást megtalálni
        q := case when it.c = 'személy' then 'Ki volt ő: ' else 'Mit jelent: ' end || it.t || '?';
        select array_agg(z.d) into wrong from (select distinct on (w.v) public._bv_rejt(l.x, l.t) d from unnest(public._lex_wrong(it.id, 't', 3, '')) w(v) join public.lexikon l on l.s = it.s and l.c = it.c and l.t = w.v and l.x is not null order by w.v, l.id) z;
        ans := public._bv_rejt(it.x, it.t); if coalesce(cardinality(wrong), 0) < 3 or ans = any(wrong) then continue; end if;
      else
      if p_kind = 'evszam' then q := 'Mikor történt: ' || it.e || '?'; else q := (case when it.c = 'személy' then 'Kire illik a leírás? ' when p_kind = 'terkep' then 'Melyik helyre illik a leírás? ' else 'Melyik fogalomra illik a leírás? ' end) || public._bv_rejt(it.x, it.t, 260); end if;
      ans := it.t; wrong := public._lex_wrong(it.id, 't', 3, q); if coalesce(cardinality(wrong), 0) < 3 then continue; end if;
      end if;
      select array_agg(v order by random()) into opts from unnest(wrong || ans) v; select i - 1 into ci from unnest(opts) with ordinality u(v, i) where v = ans limit 1; rf := p_kind || ':' || it.id;
    end if;
    exit;
  end loop;
  rw := public._bv_rules()->'learn'->(case p_kind when 'leiras' then 'fogalom' else p_kind end);
  if exists (select 1 from public.bv_earn where town = (c.t).id and src = 'tudas' and ref = rf and win in (date '2000-01-01', public._today())) then rw := '[0,0]'; end if;   -- ugyanarra ebben az időszakban nincs újabb jutalom
  insert into public.bv_ask(town, ref, kind, branch, data) values ((c.t).id, rf, p_kind, p_branch, jsonb_build_object('q', q, 'o', to_jsonb(opts), 'c', ci, 'a', ans, 'g', rw->0, 'k', rw->1))
    on conflict (town) do update set ref = excluded.ref, kind = excluded.kind, branch = excluded.branch, data = excluded.data, attempt = gen_random_uuid(), at = now(), open = true;
  return json_build_object('q', q, 'o', opts, 'kind', p_kind, 'branch', p_branch, 'gold', rw->0, 'kp', rw->1);
end $$;

create or replace function public.bv_answer(p_token uuid, p_world uuid, p_choice int) returns json language plpgsql security definer set search_path = public as $$
declare c record; q public.bv_ask%rowtype; t public.bv_town%rowtype; ok boolean; was boolean := false; v int[]; g int := 0; k int := 0; av public.avatars%rowtype;
begin
  c := public._bv_caller(p_token, p_world);
  select * into t from public.bv_town where id = (c.t).id for update;
  select * into q from public.bv_ask where town = t.id and open for update; if not found then raise exception 'Nincs nyitott feladatod.'; end if;
  if (c.w).state = 'ended' then raise exception 'A játék véget ért.'; end if;
  update public.bv_ask set open = false, at = now() where town = t.id;
  ok := p_choice = (q.data->>'c')::int;
  if ok then
    g := (q.data->>'g')::int; k := (q.data->>'k')::int; was := g > 0;
    if was then
      v := public._bv_credit(t.id, 'tudas', q.attempt::text, q.ref, g, k + case when 'nyomda' = any(t.tech) then 1 else 0 end, q.branch, now()); g := coalesce(v[1], 0); k := coalesce(v[2], 0);
    end if;
    update public.bv_town set learned = learned + 1, spur = case when was then least(3, spur + 1) else spur end where id = t.id;
    -- a KorTér-hős is kap érte, feladatonként egyszer
    if was and not exists (select 1 from public.hero_ledger where member_id = t.member_id and source = 'birodalom' and ref = 'v43:' || q.ref) then
      select * into av from public.avatars where member_id = t.member_id for update;
      if found then perform public._hero_grant(public._decay(av), 1, 'birodalom', 'ismeret', 'v43:' || q.ref, null); end if;
    end if;
  else update public.bv_town set wrong = wrong + 1 where id = t.id; end if;
  return json_build_object('ok', ok, 'correct', (q.data->>'c')::int, 'answer', q.data->>'a', 'gold', g, 'kp', k, 'branch', q.branch, 'cap', was and g = 0 and k = 0,
    'x', case when q.kind <> 'krono' then (select left(l.x, 300) from public.lexikon l where l.id = split_part(q.ref, ':', 2)) end);
end $$;

create or replace function public.bv_essay_send(p_token uuid, p_world uuid, p_title text, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare c record; n int;
begin
  c := public._bv_caller(p_token, p_world); if (c.t).id is null or (c.w).state not in ('running', 'paused') then raise exception 'Esszét futó játékban adhatsz be.'; end if;
  if length(btrim(coalesce(p_title, ''))) < 3 then raise exception 'Add meg az esszé címét!'; end if;
  if length(btrim(coalesce(p_body, ''))) not between 300 and 12000 then raise exception 'Az esszé legalább 300, legfeljebb 12 000 karakter legyen.'; end if;
  select count(*) into n from public.bv_essay where town = (c.t).id and state = 'pending'; if n >= 2 then raise exception 'Két esszéd már értékelésre vár.'; end if;
  if exists (select 1 from public.bv_essay where town = (c.t).id and lower(title) = lower(btrim(p_title)) and state <> 'returned') then raise exception 'Ezt az esszét már beadtad.'; end if;
  insert into public.bv_essay(world_id, town, title, body) values (p_world, (c.t).id, left(btrim(p_title), 120), btrim(p_body)); return json_build_object('ok', true);
end $$;
-- a tanár látja a beadott esszéket (a diák csak a sajátját, a bv_state-ben)
create or replace function public.bv_essays(p_token uuid, p_world uuid) returns json language plpgsql security definer set search_path = public as $$
declare c record;
begin
  c := public._bv_caller(p_token, p_world); if not (public.is_teacher() or coalesce((c.m).is_teacher, false)) then raise exception 'Csak tanár nézheti meg.'; end if;
  return coalesce((select json_agg(json_build_object('id', e.id, 'name', t.name, 'title', e.title, 'body', e.body, 'state', e.state, 'note', e.note, 'paid', e.paid) order by (e.state <> 'pending'), e.id) from public.bv_essay e join public.bv_town t on t.id = e.town where e.world_id = p_world), '[]'::json);
end $$;

-- ---------- Világok kezelése ----------
create or replace function public._bv_join(w public.bv_world, m public.class_members, p_team int) returns uuid language plpgsql security definer set search_path = public as $$
declare t uuid; n int; tm int := null; tn int := coalesce((w.s->>'teams')::int, 0); cp jsonb := public._bv_rules()->'camp'->(w.s->>'camp');
begin
  select id into t from public.bv_town where world_id = w.id and member_id = m.id; if t is not null then return t; end if;
  if w.state = 'ended' then raise exception 'Ez a játék már véget ért.'; end if;
  select count(*) into n from public.bv_town where world_id = w.id and bot is null; if n >= 32 then raise exception 'A világ megtelt (32 játékos).'; end if;
  select count(*) into n from public.bv_town where world_id = w.id; if n >= 40 then raise exception 'A világ megtelt (40 település).'; end if;
  if tn > 1 then tm := case when p_team between 1 and tn then p_team else (select g from generate_series(1, tn) g order by (select count(*) from public.bv_town z where z.world_id = w.id and z.team = g), g limit 1) end; end if;
  insert into public.bv_town(world_id, member_id, teacher, name, town, color, team, pop, trust, res, seen, seen_at)
    values (w.id, m.id, coalesce(m.is_teacher, false), m.nickname, m.nickname, coalesce((select max(color) + 1 from public.bv_town where world_id = w.id), 0), tm, (cp->>'pop')::int, (cp->>'trust')::int, public._bv_price(cp->'res', 1), w.round, now()) returning id into t;
  if w.state <> 'lobby' then perform public._bv_place(w.id, t); perform public._bv_say(w.id, w.round, null, m.nickname || ' új települést alapított.'); end if;
  return t;
end $$;
create or replace function public._bv_addbot(w public.bv_world, p_lvl int, p_team int default null, p_style text default null) returns void language plpgsql security definer set search_path = public as $$
declare n int; nm text; cp jsonb := public._bv_rules()->'camp'->(w.s->>'camp'); tn int := coalesce((w.s->>'teams')::int, 0); tm int;
begin
  if p_lvl not between 1 and 4 then raise exception 'Ismeretlen nehézség.'; end if;
  select count(*) into n from public.bv_town where world_id = w.id and bot is not null; if n >= 12 then raise exception 'Legfeljebb 12 gépi ellenfél lehet.'; end if;
  if p_style is null or p_style not in ('gazdasag', 'keresk', 'vedelem', 'tartomany') then p_style := (array['gazdasag', 'keresk', 'vedelem', 'tartomany'])[1 + n % 4]; end if;
  select count(*) into n from public.bv_town where world_id = w.id; if n >= 40 then raise exception 'A világ megtelt (40 település).'; end if;
  select v into nm from unnest('{Ispán,Nádor,Tárnokmester,Kancellár,Soltész,Kenéz,Alispán,Városbíró,Kalmár,Céhmester,Várnagy,Íródeák,Révész,Bán,Vajda,Kamaraispán,Országbíró,Harminczados,Prépost,Udvarbíró,Szolgabíró,Molnármester,Pallér,Sáfár,Erdőóvó,Bányamester,Hídmester,Vásárbíró,Diák,Szekeres,Hajósmester,Kertész}'::text[]) v
    where not exists (select 1 from public.bv_town z where z.world_id = w.id and z.name = v || ' 🤖') order by random() limit 1;
  if tn > 1 then tm := coalesce(p_team, (select g from generate_series(1, tn) g order by (select count(*) from public.bv_town z where z.world_id = w.id and z.team = g), g limit 1)); end if;
  insert into public.bv_town(world_id, bot, style, name, town, color, team, pop, trust, res) values (w.id, p_lvl, p_style, nm || ' 🤖', nm, coalesce((select max(color) + 1 from public.bv_town where world_id = w.id), 0), tm, (cp->>'pop')::int, (cp->>'trust')::int, public._bv_price(cp->'res', 1));
end $$;

create or replace function public.bv_create(p_token uuid, p_class uuid, p jsonb) returns uuid language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; cls uuid; w public.bv_world%rowtype; tip text := p->>'tipus'; b jsonb; mins int; s jsonb; n int; tk int;
begin
  if p_token is not null then m := public._member_by_token(p_token); cls := m.class_id;
  else if not public.is_teacher() then raise exception 'Lépj be újra.'; end if; cls := p_class; if cls is null then raise exception 'Válassz osztályt.'; end if; end if;
  if tip not in ('solo', 'kozos') or (tip = 'solo' and m.id is null) then raise exception 'Ismeretlen játékmód.'; end if;
  if not public._bv_rules()->'camp' ? (p->>'camp') then raise exception 'Ismeretlen korszak.'; end if;
  if m.id is not null and not coalesce(m.is_teacher, false) then
    select count(*) into n from public.bv_world where host_member = m.id and state <> 'ended'; if n >= 3 then raise exception 'Egyszerre három futó világod lehet. Előbb zárj le egyet!'; end if;
  end if;
  mins := coalesce((p->>'perc')::int, 0); if mins <> 0 then mins := greatest(10, least(90, mins)); end if; tk := coalesce((p->>'tick')::int, 20); if tk not in (20, 60, 120) then tk := 20; end if;
  s := jsonb_build_object('tipus', tip, 'camp', p->>'camp', 'rounds', mins * 60 / greatest(tk, 20), 'tick', tk, 'home', case when p->>'home' = 'ki' then 'ki' else 'nappal' end, 'capg', greatest(0, least(999, coalesce((p->>'capg')::int, 40))), 'capk', greatest(0, least(999, coalesce((p->>'capk')::int, 15))), 'teams', case when tip = 'solo' then 0 else greatest(0, least(8, coalesce((p->>'teams')::int, 0))) end,
    'rival', coalesce((p->>'rival')::boolean, true), 'szint', case when p->>'szint' = 'mind' then 'mind' else 'kozep' end, 'topics', coalesce(p->'topics', '[]'), 'targy', case when p->>'targy' in ('tortenelem', 'foldrajz') then p->>'targy' else 'vegyes' end);
  if s->>'teams' = '1' then s := s || '{"teams":0}'; end if;
  insert into public.bv_world(class_id, host_member, title, s) values (cls, m.id, left(coalesce(nullif(btrim(p->>'title'), ''), case when tip = 'solo' then 'Saját birodalom' else 'Osztálybirodalom' end), 50), s) returning * into w;
  if m.id is not null then
    perform public._bv_names(w, public._bv_join(w, m, null), (case when coalesce(btrim(p->>'town'), '') <> '' then jsonb_build_object('town', p->>'town') else '{}' end) || jsonb_build_object('empire', coalesce(p->>'empire', '')));
  end if;
  for b in select * from jsonb_array_elements(coalesce(p->'bots', '[]')) limit 12 loop perform public._bv_addbot(w, (b#>>'{}')::int, null, p->>'style'); end loop;
  if tip = 'solo' then perform public._bv_start(w.id); end if;
  return w.id;
end $$;
create or replace function public._bv_start(p_w uuid) returns void language plpgsql security definer set search_path = public as $$
declare t record; n int;
begin
  select count(*) into n from public.bv_town where world_id = p_w; if n < 2 then raise exception 'Legalább két település kell. Adj hozzá gépi ellenfelet, vagy várj még játékost!'; end if;
  perform public._bv_map(p_w, n);
  for t in select id from public.bv_town where world_id = p_w order by random() loop perform public._bv_place(p_w, t.id); end loop;
  update public.bv_town z set seen = 0, sync_at = now() where z.world_id = p_w;
  update public.bv_world set state = 'running', round = 0, next_at = now() + make_interval(secs => (s->>'tick')::int), fast_until = now() + interval '45 minutes' where id = p_w;
  perform public._bv_say(p_w, 0, null, 'Megalakultak a települések. Kezdődik az építkezés!');
end $$;

-- Nevek: 2–24 betű, szám, szóköz, kötőjel; a település neve egy világban egyedi. Üres birodalomnév törli a nevet.
create or replace function public._bv_names(w public.bv_world, p_t uuid, p jsonb) returns void language plpgsql security definer set search_path = public as $$
declare t public.bv_town%rowtype; v text; pat text := '^[A-Za-z0-9ÁÉÍÓÖŐÚÜŰáéíóöőúüű][A-Za-z0-9ÁÉÍÓÖŐÚÜŰáéíóöőúüű .-]{1,23}$';
begin
  select * into t from public.bv_town where id = p_t and world_id = w.id for update; if not found then raise exception 'Nincs ilyen település.'; end if;
  if p ? 'town' then
    v := regexp_replace(btrim(coalesce(p->>'town', '')), '\s+', ' ', 'g'); if v !~ pat then raise exception 'A név 2–24 betűből, számból állhat, szóközzel vagy kötőjellel.'; end if;
    if exists (select 1 from public.bv_town z where z.world_id = w.id and z.id <> p_t and lower(z.town) = lower(v)) or exists (select 1 from public.bv_tile z where z.world_id = w.id and z.n is distinct from t.tile and lower(z.name) = lower(v)) then raise exception 'Ilyen nevű település már van ezen a térképen.'; end if;
    update public.bv_town set town = v, named = true where id = p_t; update public.bv_tile set name = v where world_id = w.id and n = t.tile;
  end if;
  if p ? 'empire' then
    v := regexp_replace(btrim(coalesce(p->>'empire', '')), '\s+', ' ', 'g'); if v <> '' and v !~ pat then raise exception 'A név 2–24 betűből, számból állhat, szóközzel vagy kötőjellel.'; end if;
    update public.bv_town set empire = nullif(v, '') where id = p_t;
  end if;
end $$;

-- p_act: name, join, leave, team, bot, unbot, start, pause, resume, fast, slow, end, delete
create or replace function public.bv_admin(p_token uuid, p_world uuid, p_act text, p jsonb default '{}') returns json language plpgsql security definer set search_path = public as $$
declare c record; w public.bv_world%rowtype; e public.bv_essay%rowtype; v int[];
begin
  select * into w from public.bv_world where id = p_world for update; c := public._bv_caller(p_token, p_world);
  if p_act = 'join' then
    if (c.m).id is null then raise exception 'Játékhoz válaszd az „Én is játszom” lehetőséget.'; end if;
    if w.state in ('running', 'paused') and not exists (select 1 from public.bv_tile where world_id = w.id and owner is null) then raise exception 'A térkép megtelt.'; end if;
    perform public._bv_join(w, c.m, (p->>'team')::int); return json_build_object('ok', true);
  elsif p_act = 'leave' then
    if w.state <> 'lobby' then raise exception 'A játék már elindult: a településedet a tanács viszi tovább.'; end if;
    delete from public.bv_town where world_id = w.id and member_id = (c.m).id; return json_build_object('ok', true);
  elsif p_act = 'team' then
    if w.state <> 'lobby' or (p->>'team')::int not between 1 and (w.s->>'teams')::int then raise exception 'Csapatot csak a kezdés előtt választhatsz.'; end if;
    update public.bv_town set team = (p->>'team')::int where world_id = w.id and id = coalesce(case when c.host then (p->>'town')::uuid end, (c.t).id); return json_build_object('ok', true);
  end if;
  if p_act = 'name' then   -- a sajátját bárki, másét (nem odaillő név esetén) csak a játék vezetője
    if w.state = 'ended' then raise exception 'A játék véget ért.'; end if;
    perform public._bv_names(w, coalesce(case when c.host then (p->>'id')::uuid end, (c.t).id), p); return json_build_object('ok', true);
  end if;
  if not c.host then raise exception 'Ezt csak a játék vezetője teheti.'; end if;
  if p_act = 'bot' then if w.state <> 'lobby' then raise exception 'Gépi ellenfél csak a kezdés előtt adható hozzá.'; end if; perform public._bv_addbot(w, (p->>'lvl')::int, null, p->>'style');
  elsif p_act = 'unbot' then if w.state <> 'lobby' then raise exception 'A játék már elindult.'; end if; delete from public.bv_town where world_id = w.id and id = (p->>'town')::uuid and (bot is not null or member_id is distinct from (c.m).id);
  elsif p_act = 'start' then if w.state <> 'lobby' then raise exception 'A játék már elindult.'; end if; perform public._bv_start(w.id);
  elsif p_act = 'pause' then update public.bv_world set state = 'paused' where id = w.id and state = 'running';
  elsif p_act = 'resume' then update public.bv_world set state = 'running', next_at = now() + interval '10 seconds', fast_until = now() + interval '45 minutes' where id = w.id and state = 'paused';
  elsif p_act = 'fast' then update public.bv_world set fast_until = now() + interval '45 minutes', next_at = least(next_at, now() + interval '10 seconds') where id = w.id and state = 'running';
  elsif p_act = 'rule' then   -- futás közben is állítható szabályok
    update public.bv_world set s = s || jsonb_strip_nulls(jsonb_build_object('rival', (p->>'rival')::boolean, 'capg', case when p ? 'capg' then greatest(0, least(999, (p->>'capg')::int)) end, 'capk', case when p ? 'capk' then greatest(0, least(999, (p->>'capk')::int)) end, 'topics', p->'topics')) where id = w.id and state <> 'ended';
  elsif p_act = 'essay' then
    if not (public.is_teacher() or coalesce((c.m).is_teacher, false)) then raise exception 'Esszét csak tanár értékelhet.'; end if;
    select * into e from public.bv_essay where id = (p->>'id')::bigint and world_id = w.id and state = 'pending' for update; if not found then raise exception 'Ezt az esszét már értékelted.'; end if;
    if (p->>'ok')::boolean and w.state <> 'ended' then v := public._bv_credit(e.town, 'essze', e.id::text, lower(e.title), 18, 6, 'alt', now()); if v is not null then update public.bv_town set learned = learned + 1 where id = e.town; end if; end if;
    update public.bv_essay set state = case when (p->>'ok')::boolean then 'accepted' else 'returned' end, note = left(p->>'note', 600), paid = v is not null where id = e.id;
    perform public._bv_say(w.id, w.round, e.town, 'Az esszédet ' || case when (p->>'ok')::boolean then 'elfogadták' else 'javításra visszakaptad' end || ': ' || e.title || case when v is not null then format(' (+%s arany, +%s kutatási pont)', v[1], v[2]) when (p->>'ok')::boolean then '. A lezárt játék eredménye már nem változik.' else '.' end);
  elsif p_act = 'slow' then if (w.s->>'rounds')::int > 0 then raise exception 'Ez időre menő játék: szünetet tarthatsz benne.'; end if; w.fast_until := now(); update public.bv_world set fast_until = now(), next_at = public._bv_next(w, now()) where id = w.id;
  elsif p_act = 'end' then if w.state = 'lobby' then raise exception 'A játék még nem indult el.'; end if; perform public._bv_finish(w.id);
  elsif p_act = 'delete' then
    if not (w.state in ('lobby', 'ended') or w.s->>'tipus' = 'solo') then raise exception 'Előbb zárd le a játékot.'; end if; delete from public.bv_world where id = w.id; return json_build_object('deleted', true);
  else raise exception 'Ismeretlen művelet.'; end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.bv_list(p_token uuid, p_class uuid default null) returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; cls uuid;
begin
  if p_token is not null then m := public._member_by_token(p_token); cls := m.class_id; else if not public.is_teacher() then raise exception 'Lépj be újra.'; end if; cls := p_class; end if;
  return coalesce((select json_agg(z) from (select w.id, w.title, w.s, w.state, w.round, w.created_at, (w.fast_until > now()) fast,
      coalesce((select h.nickname from public.class_members h where h.id = w.host_member), 'Tanár') host, (w.host_member = m.id) mine,
      (select count(*) from public.bv_town t where t.world_id = w.id) n, (select count(*) from public.bv_town t where t.world_id = w.id and t.bot is null) people,
      exists (select 1 from public.bv_town t where t.world_id = w.id and t.member_id = m.id) joined
    from public.bv_world w where w.class_id = cls and (w.s->>'tipus' <> 'solo' or exists (select 1 from public.bv_town t where t.world_id = w.id and t.member_id = m.id))
    order by (w.state = 'ended'), w.created_at desc limit 40) z), '[]'::json);
end $$;

-- A világ állapota: a saját település teljesen, a többi csak nyilvános adatokkal
create or replace function public.bv_state(p_token uuid, p_world uuid, p_full boolean default false) returns json language plpgsql security definer set search_path = public as $$
declare c record; w public.bv_world%rowtype; t public.bv_town%rowtype; k record; r jsonb := public._bv_rules();
begin
  c := public._bv_caller(p_token, p_world); w := c.w;
  -- saját, hosszú játék: amíg a diák a KorTérben van, órai tempó
  if w.state = 'running' and w.s->>'tipus' = 'solo' and coalesce(w.fast_until, '-infinity') < now() + interval '40 minutes' then
    perform public._bv_tick(p_world); update public.bv_world set fast_until = now() + interval '45 minutes', next_at = least(next_at, now() + make_interval(secs => (s->>'tick')::int)) where id = p_world and state = 'running';
  end if;
  w := public._bv_tick(p_world);
  if (c.t).id is not null then
    if w.state <> 'ended' then
      update public.bv_town set seen = w.round, seen_at = now() where id = (c.t).id and (seen <> w.round or seen_at is null or seen_at < now() - interval '15 seconds');
      if w.state <> 'lobby' then perform public._bv_focus((c.t).member_id, w.id, (c.t).id); end if;
    end if;
    select * into t from public.bv_town where id = (c.t).id; k := public._bv_calc(t, r);
  end if;
  return json_build_object('id', w.id, 'title', w.title, 's', w.s, 'state', w.state, 'round', w.round, 'next_in', case when w.next_at = 'infinity' then null else greatest(0, extract(epoch from w.next_at - now())) end, 'prot', public._bv_prot(w),
    'len', case when (w.s->>'rounds')::int > 0 or w.fast_until > now() then (w.s->>'tick')::int else 1800 end, 'host', c.host, 'teacher', (c.m).id is null, 'cls', case when c.host then w.class_id end, 'result', w.result,
    'rules', case when p_full then r end,
    'map', case when p_full then (select json_agg(json_build_array(z.n, z.hq, z.hr, z.kind, z.name) order by z.n) from public.bv_tile z where z.world_id = w.id) end,
    'own', (select json_object_agg(z.n, z.owner) from public.bv_tile z where z.world_id = w.id and z.owner is not null),
    'safe', (select json_object_agg(z.n, z.safe_until) from public.bv_tile z where z.world_id = w.id and z.safe_until > w.round),
    'moves', coalesce((select json_agg(json_build_array(z.n, z.push_by, z.push_ok, z.push_at)) from public.bv_tile z where z.world_id = w.id and z.push_by is not null and z.push_at > w.round - 4), '[]'::json),
    'names', (select json_object_agg(z.n, z.name) from public.bv_tile z join public.bv_town o on o.id = z.owner and o.tile = z.n and o.named where z.world_id = w.id),
    'towns', coalesce((select json_agg(json_build_object('id', o.id, 'name', o.name, 'town', o.town, 'empire', o.empire, 'guard', o.guard, 'color', o.color, 'team', o.team, 'bot', o.bot, 'teacher', o.teacher, 'tile', o.tile, 'score', o.score, 'pop', o.pop, 'gov', o.gov, 'fort', o.fort,
        'style', case when o.bot is not null then o.style end, 'm', o.m, 'learned', case when c.host or o.id = t.id then o.learned end, 'tg', case when c.host then o.tg end, 'tk', case when c.host then o.tk end, 'sec', case when w.state = 'lobby' then 0 else (public._bv_calc(o, r)).sec0 end, 'on', o.bot is null and o.seen_at > now() - interval '60 seconds',
        'wrong', case when c.host then o.wrong end) order by o.score desc, o.joined_at) from public.bv_town o where o.world_id = w.id), '[]'::json),
    'me', case when t.id is not null then (to_jsonb(t) - '{world_id,member_id,sync_at,last_key,last_msg,push_at,hit_at,aid_at,seen,seen_at,joined_at}'::text[]) || jsonb_build_object('net', k.net, 'cap', k.cap, 'housing', k.housing, 'work', k.work, 'used', k.used, 'free', k.free, 'sec', k.sec, 'dtrust', k.dtrust, 'admin', k.admin, 'vill', k.vill, 'push', public._bv_push(t), 'risk', least(100, 50 + w.round / 4)) end,
    'cap', case when t.id is not null then (select json_build_array(coalesce(sum(e.gold), 0), coalesce(sum(e.kp), 0)) from public.bv_earn e where e.town = t.id and e.win = case when (w.s->>'rounds')::int > 0 then date '2000-01-01' else public._today() end) end,
    'essays', case when t.id is not null then (select json_agg(json_build_object('title', e.title, 'state', e.state, 'note', e.note) order by e.id desc) from public.bv_essay e where e.town = t.id) end,
    'wait', case when c.host then (select count(*) from public.bv_essay e where e.world_id = w.id and e.state = 'pending') end,
    'pacts', coalesce((select json_agg(json_build_array(p.a, p.c, p.ok)) from public.bv_pact p where p.world_id = w.id and (p.ok or p.a = t.id or p.c = t.id)), '[]'::json),
    'offers', coalesce((select json_agg(json_build_object('id', f.id, 'a', f.a, 'to', f.target, 'give', f.give, 'give_n', f.give_n, 'want', f.want, 'want_n', f.want_n, 'left', f.until - w.round) order by f.id desc) from public.bv_offer f where f.world_id = w.id and (f.target is null or f.target = t.id or f.a = t.id)), '[]'::json),
    'log', coalesce((select json_agg(json_build_array(z.round, z.txt, z.town is not null) order by z.id desc) from (select * from public.bv_log g where g.world_id = w.id and (g.town is null or g.town = t.id) order by g.id desc limit 30) z), '[]'::json));
end $$;

create or replace function public.bv_act(p_token uuid, p_world uuid, p_act text, p jsonb default '{}', p_key text default null) returns json language plpgsql security definer set search_path = public as $$
declare c record; w public.bv_world%rowtype; msg text;
begin
  perform 1 from public.bv_world where id = p_world for update;   -- egyszerre egy művelet világonként
  c := public._bv_caller(p_token, p_world); if (c.t).id is null then raise exception 'Nem vagy ennek a világnak a játékosa.'; end if;
  if p_key is not null and (c.t).last_key = p_key then return json_build_object('msg', (c.t).last_msg, 'state', public.bv_state(p_token, p_world)); end if;   -- megismételt kérés nem von le kétszer
  w := public._bv_tick(p_world);
  if w.state <> 'running' then raise exception '%', case w.state when 'paused' then 'Szünet van: a játék vezetője indítja újra.' when 'ended' then 'A játék véget ért.' else 'A játék még nem indult el.' end; end if;
  msg := public._bv_do(w, (c.t).id, p_act, coalesce(p, '{}'), public._bv_rules());
  if p_key is not null then update public.bv_town set last_key = left(p_key, 60), last_msg = msg where id = (c.t).id; end if;
  return json_build_object('msg', msg, 'state', public.bv_state(p_token, p_world));
end $$;

-- Jogosultság: a belső függvények kívülről nem hívhatók
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (p.proname like '\_bv\_%' or p.proname like 'bv\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n like 'bv\_%' then execute format('grant execute on function %s to anon, authenticated', f.s); end if;
  end loop;
end $$;
commit;

-- Visszavonás (minden 4.3-as játékállást töröl):
--   drop table if exists public.bv_essay, public.bv_active, public.bv_ask, public.bv_earn, public.bv_log, public.bv_offer, public.bv_pact, public.bv_tile, public.bv_town, public.bv_world cascade;
--   és a bv_ / _bv_ kezdetű függvények törlése.
