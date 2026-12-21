# Érettségi fogalmak (halványuló „tudom”) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Új „Érettségi fogalmak” oldal, ahol a diák látja, mennyi lexikaelemet tud, és a „tudom” jelzés idővel halványul.

**Architecture:** Tiszta logikai modul (`src/lexMemory.js`) számolja az állapotot; egy React hook (`src/useLexMemory.js`) tölti/menti Supabase RPC-n át, localStorage-tartalékkal; egy oldal (`src/pages/ErettsegiFogalmak.jsx`) rajzolja. Ugyanez kerül a TöriFlow repóba.

**Tech Stack:** React 18, react-router 6, Vite, Supabase (plpgsql RPC), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-21-erettsegi-fogalmak-design.md`

## Global Constraints
- Intervallumok (nap): `[1, 3, 7, 14, 30, 60]`; 6. doboz fölött 60.
- Állapot: `kor < 0.5` friss; `0.5 ≤ kor < 1` halványul (átlátszóság 1 → 0.45 lineárisan); `kor ≥ 1` lejárt (0.35).
- Téma „tudott”, ha elemeinek ≥ 80%-a friss vagy halványuló.
- Ismétlési kör: legfeljebb 20 elem, lejártak előbb (legrégebbi elöl), aztán halványulók.
- Minden felirat magyarul.
- SQL fájl: KorTér `supabase/67_fogalom_memoria.sql`, TöriFlow `supabase/78_fogalom_memoria.sql`.

## Review Focus
1. Az SQL még nincs lefuttatva → az oldal működik, helyben ment, egy sorban jelzi: „A haladás csak ezen az eszközön mentődik”.
2. Tanár (nem előnézetben) nyitja meg → nincs saját adat, a tanári nézet jelenik meg.
3. `last_at` a jövőben (óraeltérés) → friss, nem negatív/NaN átlátszóság.
4. Ismeretlen elemazonosító a tárolóban (lexika változott) → kimarad a számlálásból.
5. Gyors dupla kattintás „Tudtam”-ra → egy dobozlépés (a kártya a válasz után azonnal továbblép).

---

### Task 1: Logikai modul

**Files:**
- Create: `src/lexMemory.js`
- Test: `tests/lexmemory.test.mjs`

**Interfaces:**
- Produces:
  - `INTERVALS: number[]`
  - `stateOf(rec: {box:number,last:number}|undefined, now:number) -> {status:'uj'|'friss'|'halvanyul'|'lejart', opacity:number, age:number}`
  - `applyAnswer(rec|undefined, ok:boolean, now:number) -> {box,last}|null` (ok=false → `null`, azaz törlendő)
  - `summarize(items:LexItem[], mem:Record<string,rec>, now) -> {total, known, fading, due}` (known = friss+halványul+lejárt)
  - `topicSummary(items, mem, now) -> {total, known}` (`tm` szerint csoportosítva, 80%-szabály)
  - `reviewQueue(items, mem, now, limit=20) -> LexItem[]`

- [ ] **Step 1: Teszt** – `tests/lexmemory.test.mjs`, `const D = 86400000`:
  - `stateOf(undefined, 0).status === 'uj'`
  - `stateOf({box:0,last:0}, 0.4*D).status === 'friss'`, `.opacity === 1`
  - `stateOf({box:0,last:0}, 0.75*D)` → `'halvanyul'`, opacity ≈ 0.725 (±0.01)
  - `stateOf({box:0,last:0}, 1*D)` → `'lejart'`, 0.35
  - `stateOf({box:1,last:0}, 2*D).status === 'halvanyul'` (3 napos intervallum)
  - `stateOf({box:9,last:0}, 59*D).status === 'halvanyul'`
  - `stateOf({box:0,last:5*D}, 0).status === 'friss'` (jövőbeli last)
  - `applyAnswer(undefined, true, 7)` → `{box:0,last:7}`; `applyAnswer({box:2,last:0}, true, 9)` → `{box:3,last:9}`; `applyAnswer({box:2,last:0}, false, 9) === null`
  - `summarize`: 3 elem, mem egy friss, egy lejárt, egy ismeretlen id-vel → `{total:3, known:2, fading:0, due:1}`
  - `topicSummary`: tm `A` 5 elemből 4 friss → known 1; tm `B` 5-ből 3 → known 0
  - `reviewQueue`: 25 lejárt elem → hossza 20, első a legrégebbi `last`
- [ ] **Step 2:** `npm test -- tests/lexmemory.test.mjs` → FAIL (nincs modul)
- [ ] **Step 3:** Implementáld a fenti szignatúrákat.
- [ ] **Step 4:** `node --test tests/lexmemory.test.mjs` → PASS
- [ ] **Step 5:** Commit `Érettségi fogalmak: halványulási logika`

### Task 2: Adatbázis

**Files:**
- Create: `supabase/67_fogalom_memoria.sql`; Modify: `README.md` (új „1x” lépés: futtasd le)

**Interfaces:**
- Produces RPC-k:
  - `lexmem_my(p_token uuid default null) returns json` → `[{item, box, last_at}]`
  - `lexmem_mark(p_token uuid, p_item text, p_ok boolean) returns json` → `{box, last_at}` vagy `{deleted:true}`
  - `lexmem_class(p_class uuid) returns json` → `[{member_id, nickname, item, box, last_at}]` (csak `is_teacher()`)

- [ ] **Step 1:** Tábla `lex_memory(owner uuid, item text, box int not null default 0, last_at timestamptz not null default now(), primary key(owner,item))`, RLS bekapcsolva, policy nélkül (csak security definer RPC-k érik el).
- [ ] **Step 2:** Owner feloldás: `p_token` nem null → `_member_by_token(p_token).id`; különben `auth.uid()`; ha mindkettő null → `raise exception 'Nincs belépve.'`.
- [ ] **Step 3:** `lexmem_mark`: ok → upsert `box = coalesce(box+1, 0)` (új sor: 0), `last_at = now()`; nem ok → delete. Ne lépjen dobozt, ha az utolsó jelölés < 5 mp-e volt (dupla kattintás).
- [ ] **Step 4:** `grant execute ... to anon, authenticated` (a `lexmem_class` csak authenticated).
- [ ] **Step 5:** Commit `Érettségi fogalmak: adatbázis`

### Task 3: Tároló hook

**Files:**
- Create: `src/useLexMemory.js`

**Interfaces:**
- Consumes: Task 1 `applyAnswer`; Task 2 RPC-k; `getStudent()` (`src/student.js`), `supabase` (`src/supabase.js`)
- Produces: `useLexMemory() -> {mem: Record<id,{box,last}>, ready:boolean, localOnly:boolean, answer(id:string, ok:boolean):void}`

- [ ] **Step 1:** localStorage kulcs `kortar-lexmem:<memberId|'local'>`; betöltéskor azonnal ebből, aztán `lexmem_my`. Szerverhiba „function … does not exist” → `localOnly=true`.
- [ ] **Step 2:** `answer`: optimista helyi frissítés `applyAnswer`-rel, mentés localStorage-be, majd `lexmem_mark` (ha nem localOnly). Szerverválasz `last_at`-ját visszaírja.
- [ ] **Step 3:** `npm run build` → hiba nélkül. Commit.

### Task 4: Oldal, útvonal, menü

**Files:**
- Create: `src/pages/ErettsegiFogalmak.jsx`; Modify: `src/App.jsx` (lazy import + `<Route path="/erettsegi-fogalmak">`), `src/pages/Hub.jsx` (sor a `'tanulok'` csoportba: `'🧠', 'Érettségi fogalmak', 'Mennyit tudsz a követelményekből? Ami halványul, azt ismételd át.'`; ICON: `'fogalomtar'`), `src/styles.css` (`.lm-*` osztályok)

**Interfaces:**
- Consumes: Task 1 összes exportja; Task 3 `useLexMemory`; `loadLexikaAll`, `levelMatch`, `CATEGORIES` (`src/data.js`); `useSubject`, `SubjectSwitcher`; `useHero().earn`; `useAuth()` (`isTeacher`, `preview`)

- [ ] **Step 1:** Fejléc + SubjectSwitcher + szint (közép / közép+emelt) + témakör-választó.
- [ ] **Step 2:** Öt kártya: Fogalmak, Személyek, Topográfia, Évszámok (`summarize` kategóriánként), Tananyag (`topicSummary`); sáv + „X / Y tudja · Z halványul · W lejárt”. Kártyára kattintva szűr.
- [ ] **Step 3:** Elemlista: csempék `style={{opacity}}`, osztály `lm-friss|lm-halvanyul|lm-lejart|lm-uj`; lejártnál „Ismételd át!” címke.
- [ ] **Step 4:** Felidéző kártya (modal): név (+`e`), „Mutasd” → `x` magyarázat, „Tudtam” / „Nem tudtam”. Válasz után gombok tiltva, következő elem. Ha a válasz előtt az állapot halványul/lejárt és ok → `earn('ismetles', id, null, 'ismétlésért 🔁')`.
- [ ] **Step 5:** „Ismétlés (N)” gomb → `reviewQueue` kör a kártyán; vége után összegzés.
- [ ] **Step 6:** `localOnly` esetén `notice` sor: „A haladás most csak ezen az eszközön mentődik.”
- [ ] **Step 7:** `npm run build` + `npm test` zöld; böngészőben (vite preview) végignézni: jelölés, halványulás (kézzel régi `last` a localStorage-ben). Commit.

### Task 5: Tanári nézet

**Files:**
- Modify: `src/pages/ErettsegiFogalmak.jsx` (TeacherView komponens); a `ClassPicker` (`src/ClassPicker.jsx`) használatával

**Interfaces:**
- Consumes: `lexmem_class`; Task 1 `stateOf`

- [ ] **Step 1:** Ha `isTeacher && !preview`: osztályválasztó; táblázat diákonként (tudott / halványul / lejárt), alatta „Leginkább halványuló elemek” top 20 (a halványuló+lejárt diákok száma szerint).
- [ ] **Step 2:** Build zöld, commit.

### Task 6: TöriFlow

**Files:** a `/home/claude/toriflow` repóban ugyanazok; SQL neve `supabase/78_fogalom_memoria.sql`, és bekerül a `00_TELJES_toriflow.sql` végére is.

- [ ] **Step 1:** Fájlok átmásolása, App/Hub/styles módosítások kézzel ugyanígy (a két App.jsx eltér).
- [ ] **Step 2:** Egyéni fiókos (nem osztálytag) diáknál `p_token = null` → `auth.uid()` szerint ment.
- [ ] **Step 3:** `npm test` + `npm run build` zöld; commit.

### Task 7: Ellenőrzés és közzététel
- [ ] Tesztek, build mindkét repóban; képernyőkép az oldalról.
- [ ] Push `main`-re (ez élesít) csak GEra jóváhagyásával; az SQL-t GEra futtatja a Supabase SQL Editorban.
