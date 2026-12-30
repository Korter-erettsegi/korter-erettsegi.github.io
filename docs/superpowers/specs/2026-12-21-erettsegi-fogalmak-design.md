# Érettségi fogalmak – „tudom” jelzés, ami idővel halványul

KorTér és TöriFlow, 2026. 12. 21. Jóváhagyta: GEra (chatben, „Ok”).

## Miért
A diák lássa, hogy az érettségi követelmények elemeiből mennyit tud, és ne csak egyszer tanulja meg őket,
hanem májusig megtartsa: amit régen ismételt, az halványul, és jelzi, hogy át kell nézni.

## Célok
- Új oldal: **Érettségi fogalmak** (`/erettsegi-fogalmak`), a Hub „Tanulok” csoportjában.
- Kategóriák: **fogalmak, személyek, topográfia, évszámok** (a `public/data/lexika.json` elemei) és
  **tananyag** = témák (`tm`): egy téma akkor „tudott”, ha elemeinek legalább 80%-a friss vagy halványuló.
- Áttekintő kártyák kategóriánként: „84 / 210 tudja, ebből 12 halványul, 5 lejárt”, sávval.
- Elemlista szín + átlátszóság szerint: friss (zöld) → halványul (sárgás, áttetsző) → lejárt (szürke, „Ismételd át!”).
- Felidéző kártya: a név látszik, a magyarázat rejtve; „Mutasd” után „Tudtam” / „Nem tudtam”.
  - Tudtam: dobozszint +1, időzítés újraindul. Nem tudtam: vissza az elejére (nem tudott).
- „Ismétlés” gomb: a lejárt és halványuló elemekből 20-as kör.
- Szűrők: tantárgy (globális SubjectSwitcher), közép/emelt, témakör (`tk`).
- Tanári nézet: osztály választásával a legtöbb diáknál halványuló/lejárt 20 elem + diákonkénti összesítő.
- Jutalom: lejárt vagy halványuló elem sikeres ismétléséért `hero.earn('ismetles', id)` (a meglévő védelemmel).

## Nem célok
- Nincs minden elemhez külön kvízkérdés (önértékelés felidézés után).
- Nincs MI-hívás.

## Időzítés (elfelejtési görbe)
Doboz-intervallumok napban: 1, 3, 7, 14, 30, 60 (a 6. doboz után 60 marad).
`kor = (most − utolsó ismétlés) / intervallum`:
- `kor < 0,5` → friss (átlátszóság 1)
- `0,5 ≤ kor < 1` → halványul (átlátszóság 1 → 0,45 lineárisan)
- `kor ≥ 1` → lejárt (0,35, szürke)

## Tárolás
- Supabase tábla `lex_memory (owner uuid, item text, box int, last_at timestamptz)`, PK (owner, item).
  `owner` = osztálytag (`class_members.id`, tokenből) – TöriFlow-ban egyéni fióknál `auth.uid()`.
- RPC-k: `lexmem_my(p_token)`, `lexmem_mark(p_token, p_item, p_ok)`, tanárnak `lexmem_class(p_class)`.
- Kliens: `localStorage` gyorsítótár; ha az RPC nincs telepítve (SQL még nem futott), csak helyben ment.
- Új SQL fájl: `supabase/67_fogalom_memoria.sql` (KorTér), `supabase/78_fogalom_memoria.sql` (TöriFlow) – a tanár futtatja.

## Megközelítések
1. **Supabase + helyi gyorsítótár (választott)**: gépek között is megmarad, tanár is látja; SQL futtatás kell.
2. Csak localStorage: nincs SQL, de telefonon/gépen más, tanár nem látja.
3. A meglévő `study_progress` bővítése: az anyag-fejezetekhez kötött, nem illik a lexikaelemekhez.

## Építőnek hagyva
Kinézet a meglévő `kt-*` UI-készlettel; a logika külön, tesztelhető modulban (`src/lexMemory.js`).
Mindkét repóba ugyanaz a kód kerül.
