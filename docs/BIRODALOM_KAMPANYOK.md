# Birodalom – történelmi kampányok és rövid szcenáriók (2026-12-18)

A „Birodalom, 2. fejlesztési fázis” csomag beépítése. Az éles alkalmazásban nem volt szcenárióválasztó és rövid modul, ezért mindkettő most került be.

| Útvonal | Tartalom |
|---|---|
| `/birodalom` | új választóoldal (történelem nélküli osztálynál csak a szabad építés) |
| `/birodalom/szabad` | a korábbi szabad építés, változatlanul; tanárnál az osztályok birodalmai |
| `/birodalom/regi` | a régi birodalom, változatlanul |
| `/birodalom/kampany/:id` | `tatar`, `hunyadi`, `reform`: 3 × 3 fejezet, 18 feladat, 18 projekt, 9 döntés |
| `/birodalom/szcenario/:id` | 12 rövid modul: 48 állomásfeladat, 24 korszakpróba, 12 döntés |
| `/birodalom/tar` | épülettár (36) és szereplőtár (31), szűrővel |

## Egyesített csomag (2026-12-19)
- **Képek:** a 36 épület és 31 szereplő, életmódkép átméretezve (`public/assets/korter/birodalom/epulet`, `szereplo`). A kampányok és szcenáriók a saját koruk és helyszínük épületét mutatják, „Mit látsz a képen?” magyarázattal.
- **Térkép:** 12 kivágat, ez az alapnézet. A csomag kézzel rajzolt vázlatai helyett a Natural Earth közkincs adataiból készült: valós partvonal, folyók, domborzat. Korabeli határ nincs rajta. Újrarajzolás: `tools/birodalom_terkepek.py`. Budapest térképe egyszerű vázlat a Duna és a hidak koordinátáival.
- **Hatalom és társadalom:** minden szcenárióban kormányzati háttér, szereplők, szereppárosítás, korszakkérdés, kapcsolódó fogalmak. A csomag kérdéseit újraírtam, mert a rossz válaszok túl könnyen kizárhatók voltak. Tartalom: `src/kampany/korok.js`.
- **Konzultáció:** a döntések előtt az érintettek szólalnak meg, jelölten kitalált mondatokkal. Név szerint ismert történelmi személy szájába nem kerül kitalált mondat; a második világháború és 1956 moduljában egyáltalán nincs ilyen.
- **Új szcenárió:** Végvárak és hódoltsági városok. Mátyás adódöntése háromágú lett.
- **Reflexió:** a végén rövid saját megfogalmazás, csak az eszközön tárolva. A régi mentések tovább működnek.
- **Nem készült el:** többjátékos tanórai szerepjáték, mozgó egységek, időben változó történelmi határok, tanári nézet. A fejlesztési terv ezeket maga is későbbi célnak nevezi.

## Eltérések a csomagtól
- **Képek:** a csomag modern üvegépületet, vályogházat és panelházat használt 15. századi helyszínekhez. Helyettük a KorTér meglévő, korhű épületképei szerepelnek; új kép csak a három terepasztal. (Ezt az egyesített csomag képei felváltották.)
- **Feladatok:** az időrendi kártyákról lekerült az évszám. 20 feladat új válaszokat vagy több elemet kapott, mert a rossz válaszok túl könnyen kizárhatók voltak.
- **Rövid szcenáriók:** az állomások listában vannak, mert a csomag pontjai nem valós helyek voltak.

## Szabályok
- Minden körben van bevétel, így nincs erőforrás-zsákutca. Költség, hatás és hátralévő körök előre látszanak.
- Jutalom: `hero_earn('birodalom', …)`, amit a szerver hivatkozásonként egyszer fizet. A második világháború és az 1956 modulban nincs jutalom.
- Mentés: `korter.birodalom.campaign.v2:<diák>:<kampány>` a böngészőben. Más mentéshez nem nyúl; tiltott tárolásnál figyelmeztet.

## Tesztek
- `npm test`: 36 szabályteszt; mindhárom kampány minden döntési úton, választható projektekkel és nélkülük.
- Böngészőben végigjátszva a 3 kampány és a 12 szcenárió (utánzott szerverrel); 360, 390 és 1440 px; sötét mód, billentyűzet, letiltott mentés.

## Hiányosságok
- A haladás eszközhöz kötött, a tanári nézetben nem látszik. Osztályhoz rendelés, óraidő-változat és feladatstatisztika nincs.
- Valódi telefonon és éles diákbelépéssel nem próbáltuk. A szövegek tanári ellenőrzésre várnak.

## Források
### IV. Béla, tatárjárás és újjáépítés
- Magyar Nemzeti Levéltár: Városbírók és polgármesterek – az 1241–1242-es tatárjárást követő újjáépítés és Zalaegerszeg első írásos említése. https://mnl.gov.hu/mnl/zml/hirek/varosbirok_es_polgarmesterek
- MNM Nemzeti Régészeti Intézet: Visegrád – a fellegvár IV. Béla korában, Laszkarisz Mária támogatásával épült. https://nri.mnm.hu/hirek/kategoria/hirek--egyeb-hirek-11/nisl-nisi-scelerisque-eu-ultrices_1695985287
- Budapest főváros településszerkezeti terve, alátámasztó munkarész, 199. o. – Buda tatárjárás utáni alapítása és városfejlődése. https://archiv.budapest.hu/telepulesrendezesitervek/TSZT/TSZT/TSZT%20hat%C3%A1lyos%202015.03.18.%20-%202017.12.05/II_kotet_Alatamaszto/TSZT_Alatamaszto_munkaresz.pdf

### Hunyadiak
- Magyar Nemzeti Múzeum: Hunyadi Mátyás kora és a Jagellók uralkodása – a reneszánsz és későgótikus udvari művészet. https://mnm.hu/kiallitasok/magyarorszag-tortenete-i-resz/hunyadi-matyas-kora-jagellok-uralkodasa
- Magyar Nemzeti Múzeum: Mátyás király – királlyá választása 1458-ban, reprezentáció, Corvina-könyvtár. https://mnm.hu/sites/default/files/publications/matyas_kiraly.pdf
- Magyar Nemzeti Múzeum: Segítség online oktatáshoz, középkor – Hunyadi János és Nándorfehérvár. https://mnm.hu/muzeum/hirek/segitseg-online-oktatashoz-nonstop-mnm-kozepkor
- Magyar Nemzeti Levéltár: Még egyszer a reneszánszról – Mátyás kori oklevelek, kormányzás és bevételek. https://mnl.gov.hu/bal_menusor/hasznalat/kozmuvelodes/kiallitasok/kiallitasi_celu_iratkolcsonzes/meg_egyszer_a_reneszanszrol.html

### Reformkor
- Magyar Tudományos Akadémia: Hitel, Világ, Stádium (kiállítási katalógus, 2025). https://mta.hu/data/dokumentumok/egyeb_dokumentumok/2025/mta-kiallitasok-katalogus-20251127.pdf
- Országgyűlési Múzeum: Reformkori országgyűlések – feladatlap, 1844. évi nyelvtörvény, áprilisi törvények. https://www.parlament.hu/documents/2833840/5040458/Reformkori%2Bogy2_feladatlap.pdf/968ab4bc-1c09-9c03-a749-d730a53b63e7
- Magyar Nemzeti Levéltár: A váci vasút megnyitására – 1846, Pest–Vác. https://mnl.gov.hu/mnl/pml/hirek/a_vaci_vasut_megnyitasara
- Magyar Nemzeti Levéltár: Száz vasutat, ezeret… – reformkori gazdaság és közlekedés. https://mnl.gov.hu/mnl/tml/hirek/szaz_vasutat_ezeret
- Magyar Nemzeti Levéltár: 3. emelet – az 1849-ben elkészült Lánchíd. https://mnl.gov.hu/mnl/ol/3_emelet
- Országgyűlés: Szabad György, A polgári átalakulás megalapozása 1848–49-ben. https://www.parlament.hu/documents/1779743/1847005/Szabad_Gyorgy_lapozo_UJ.pdf/83580e59-810e-ee0d-cf24-b2d365650a66

