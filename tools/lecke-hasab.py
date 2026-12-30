"""A leckefájlok (lines[]) sorrendjének helyreállítása az oldalképek alapján.
A kétszabású tankönyvoldalak sorai a kinyeréskor összekeveredtek. Itt minden szövegsort megkeresünk az oldalkép
szövegfelismerésében (Tesseract TSV), és a helye szerint rendezzük: teljes szélességű sorok között bal, majd jobb hasáb.
A szöveg nem változik, csak a sorok sorrendje és térköze (gap), továbbá a szóközzel széttört szavak forrnak össze, ha a képen egyben állnak.
Futtatás: python3 tools/lecke-hasab.py <tsv mappa> <lista: json<TAB>kép1,kép2…> [--ir]"""
import collections, difflib, glob, json, os, re, statistics, sys
TSV, LISTA = sys.argv[1:3]; IR = '--ir' in sys.argv
N = lambda s: re.sub(r'[^a-záéíóöőúüű0-9]', '', s.lower())

def ocr(kep):
    f = f"{TSV}/{kep.replace('/', '_')}.tsv"
    if not os.path.exists(f): return None
    sor = {}; W = H = 0
    for l in open(f, encoding='utf-8').read().split('\n')[1:]:
        c = l.split('\t')
        if len(c) < 12: continue
        if c[0] == '1': W, H = int(c[8]), int(c[9])
        if c[0] == '5' and N(c[11]): sor.setdefault(tuple(c[2:5]), []).append((int(c[6]), int(c[7]), int(c[6]) + int(c[8]), int(c[7]) + int(c[9]), c[11]))
    return W, H, [(min(w[0] for w in v), statistics.median(w[1] for w in v), max(w[2] for w in v), statistics.median(w[3] for w in v), v) for v in sor.values()]

def helyek(L, o):
    """soronként (x0, y0, x1, y1) vagy None; egy OCR-sorban több kinyert sor is lehet egymás mellett"""
    W, H, S = o; ki = [None] * len(L); foglalt = set()
    kesz = [(i, N(l['t'])) for i, l in enumerate(L)]
    sz = [[(N(w[4]), w) for w in s[4]] for s in S]
    ossz = [''.join(a for a, _ in s) for s in sz]
    for i, t in sorted(kesz, key=lambda x: -len(x[1])):
        if len(t) < 2: continue
        legj = (0, None)
        for k, (s, o_) in enumerate(zip(sz, ossz)):
            if not o_ or abs(len(o_) - len(t)) > max(6, len(t) * .5) and len(o_) < len(t): continue
            # a sor szavainak ablaka, amely a legjobban illik
            for a in range(len(s)):
                j = ''
                for b in range(a, len(s)):
                    j += s[b][0]
                    if len(j) < len(t) * .7: continue
                    if (k, a, b) not in foglalt and not any((k, z) in foglalt for z in range(a, b + 1)):
                        r = 1.0 if j == t else (difflib.SequenceMatcher(None, j, t, autojunk=False).ratio() if len(t) > 3 else 0)
                        # rövid felirat nem lehet egy összefüggő szövegsor közepén álló szó
                        if len(t) < 16 and r > legj[0]:
                            m = 1.1 * (s[a][1][3] - s[a][1][1])
                            if a and s[a][1][0] - s[a - 1][1][2] < m or b + 1 < len(s) and s[b + 1][1][0] - s[b][1][2] < m: r -= .3
                        if r > legj[0]: legj = (r, (k, a, b))
                    if len(j) > len(t) * 1.3: break
        if legj[0] >= (.72 if len(t) > 7 else .86):
            k, a, b = legj[1]; w = [x[1] for x in sz[k][a:b + 1]]
            for z in range(a, b + 1): foglalt.add((k, z))
            ki[i] = (min(x[0] for x in w), statistics.median(x[1] for x in w), max(x[2] for x in w), statistics.median(x[3] for x in w))
    # színes hátterű kiemelt sorkezdet („A savas csapadék.”): a felismerő csak a sor második felét látja
    for i, t in kesz:
        if ki[i] or len(t) < 24: continue
        for k, s in enumerate(sz):
            sz_ = [z for z in range(len(s)) if (k, z) not in foglalt]
            if not sz_ or len(sz_) != len(s): continue
            o_ = ossz[k]
            if len(o_) >= 10 and len(o_) < len(t) and difflib.SequenceMatcher(None, o_, t[-len(o_):], autojunk=False).ratio() > .88:
                w = [x[1] for x in s]; ki[i] = (min(x[0] for x in w), statistics.median(x[1] for x in w), max(x[2] for x in w), statistics.median(x[3] for x in w))
                for z in sz_: foglalt.add((k, z))
                break
    # azonos szövegű sorok (pl. a lecke címe és az azonos alcím): a nagyobb betűs a magasabb helyre
    cs = collections.defaultdict(list)
    for i, t in kesz:
        if ki[i]: cs[t].append(i)
    for v in cs.values():
        if len(v) > 1 and len({L[i]['size'] for i in v}) > 1:
            hely = sorted((ki[i] for i in v), key=lambda r: (r[3] - r[1]) + (r[2] - r[0]) / 10)
            for i, r in zip(sorted(v, key=lambda i: L[i]['size']), hely): ki[i] = r
    return ki

def rendez(L, o):
    W, H, _ = o; h = helyek(L, o)
    jo = [i for i in range(len(L)) if h[i]]
    if len(jo) < .6 * len(L) or len(jo) < 6: return None, len(jo)
    # törzsméret: a legnagyobb betűméret, amelyből összefüggő szöveg (legalább 6 hosszú sor) áll; a feladatok betűje kisebb
    hosszu = [l['size'] for l in L if len(l['t']) > 25 and not re.match(r'\d{1,2}\.\s', l['t'])]
    torzs = max((m for m in hosszu if sum(1 for x in hosszu if abs(x - m) < .4) >= 6), default=statistics.median(hosszu) if hosszu else 11)
    # hasábhatár: ahol a leghosszabb függőleges üres sáv van a törzssorok között, az oldal közepe táján
    T = [h[i] for i in jo if len(L[i]['t']) > 20]
    # a hasábokat a törzsszöveg mutatja; a táblázatok és feladatok más beosztásúak lehetnek
    Tt = [h[i] for i in jo if len(L[i]['t']) > 20 and torzs * .9 < L[i]['size'] < torzs * 1.1 and not re.match(r'\d{1,2}\.\s', L[i]['t'])]
    if len(T) < 8: return None, len(jo)
    for T_ in ([Tt] if len(Tt) >= 10 else []) + [T]:
        legj = (1e9, W / 2)
        for x in range(int(W * .3), int(W * .7), max(4, W // 200)):
            at = sum(1 for r in T_ if r[0] < x - 4 and r[2] > x + 4)
            legj = min(legj, (at + abs(x - W / 2) / W, x))
        hat = legj[1]; at = sum(1 for r in T_ if r[0] < hat - 4 and r[2] > hat + 4)
        b = sum(1 for r in T_ if r[2] <= hat + 4); j = sum(1 for r in T_ if r[0] >= hat - 4)
        if at <= .35 * len(T_) and min(b, j) >= 4: break
    else: return None, len(jo)  # egyhasábos oldal: marad
    # számozott ábracímek a folytatásukkal: külön gyűjtjük, a szöveg folyását nem szakíthatják meg
    abra = []
    for i in sorted(jo, key=lambda i: h[i][1]):
        if L[i]['size'] <= torzs * .9 and re.match(r'\d{1,2}\.\d{1,2}\.\s', L[i]['t']) and i not in abra:
            abra.append(i); u = i
            for k in sorted(jo, key=lambda k: h[k][1]):
                if k not in abra and L[k]['size'] == L[u]['size'] and 0 < h[k][1] - h[u][1] < 1.9 * max(10, h[u][3] - h[u][1]) and abs(h[k][0] - h[u][0]) < .02 * W: abra.append(k); u = k
    jo_ = jo; jo = [i for i in jo if i not in abra]
    # sávok: a teljes szélességű sorok osztják fel az oldalt
    sor = sorted(jo, key=lambda i: h[i][1]); sav = 0; kulcs = {}
    for i in sor:
        r = h[i]; at_ = L[i]['size'] > torzs * .78 and r[0] < hat - .03 * W and r[2] > hat + .03 * W
        if at_: sav += 1; kulcs[i] = (sav, 0, r[1]); sav += 1
        else: kulcs[i] = (sav, 1 if (r[0] + r[2]) / 2 < hat else 2, r[1])
    # az oldal tetején futó lecketím mindkét hasáb elé tartozik
    for i in jo:
        if L[i]['size'] > torzs * 1.6 and h[i][1] < .13 * H: kulcs[i] = (-1, 0, h[i][1])
    # a két hasáb alatt, a következő teljes szélességű sor előtt álló kisebb betűs sor (a keretes rész címe) a hasábok után jön
    for i in jo:
        if kulcs[i][1] == 1 and L[i]['size'] <= torzs * .9:
            jobb = [h[k][3] for k in jo if kulcs[k][:2] == (kulcs[i][0], 2) and L[k]['size'] > torzs * .9]
            if jobb and h[i][1] > max(jobb) and any(kulcs[k][0] > kulcs[i][0] and abs(L[k]['size'] - L[i]['size']) < .3 for k in jo) and not any(kulcs[k][0] == kulcs[i][0] and h[k][1] > h[i][1] and L[k]['size'] > torzs * .9 for k in jo): kulcs[i] = (kulcs[i][0], 3, h[i][1])
    # a helyükön nem talált sorok az eredeti előzőjükkel mennek
    elozo = None; toldal = {}; elotte = {}
    for i in range(len(L)):
        if i in kulcs: elozo = i
        elif i not in abra and i + 1 in kulcs and elozo is not None and len(L[i]['t']) > 25 and VEG.search(L[elozo]['t']) and re.match(r'[a-záéíóöőúüű]', L[i + 1]['t']) and not VEG.search(L[i]['t']): elotte[i + 1] = i  # a következő sorban folytatódik
        elif i not in abra: toldal.setdefault(elozo, []).append(i)
    # ábrák feliratai és térképek nevei: kis betűs, rövid sorok, kérdés és felszólítás nélkül; a lecke végére kerülnek
    rend = list(toldal.get(None, [])); csop = []; felir = list(abra)
    def zar():
        nonlocal csop
        if csop:
            s = ' '.join(L[i]['t'] for i in csop)
            T_ = [L[i]['t'] for i in csop]; u = csop[-1]
            # fogalomsor, összefüggő mondat vagy felsorolás címe: nem ábrafelirat
            szoveg = '|' in s or s.strip() in ('Fogalmak', 'Összefoglaló kérdések, feladatok') or any(len(t) >= 45 and t.endswith('.') for t in T_) or (len(T_) > 1 and any(len(t) > 40 and t.endswith('-') for t in T_)) or (len(T_) == 1 and u + 1 < len(L) and L[u + 1]['size'] == L[u]['size'] and re.match(r'[–-] ', L[u + 1]['t']))
            if not szoveg and not re.search(r'[?!]|^[•●▪■◆►▸➢–-]|^\d{1,2}\.\s', s) and not (len(s) > 45 and re.search(r'[.;:]$', s)) and (statistics.mean(len(L[i]['t']) for i in csop) < 38 or re.match(r'\d{1,2}\.\d{1,2}\.\s', L[csop[0]]['t'])): felir.extend(csop)
            else: rend.extend(csop)
        csop = []
    ut = None
    for i in sorted(kulcs, key=kulcs.get):
        for z in [*([elotte[i]] if i in elotte else []), i, *toldal.get(i, [])]:
            kicsi = L[z]['size'] <= torzs * .9
            tavol = ut in kulcs and z in kulcs and (kulcs[z][1] != kulcs[ut][1] and kulcs[z][1] and kulcs[ut][1] or h[z][1] - h[ut][3] > 1.6 * (h[z][3] - h[z][1]) ) or ut is not None and abs(L[z]['size'] - L[ut]['size']) > .4
            if not kicsi or tavol: zar()
            if kicsi: csop.append(z)
            else: rend.append(z)
            ut = z
    zar()
    # két folyam: a törzsszöveg és a kisebb betűs feladatok; a feladat nem ékelődhet egy félbehagyott mondat közé, és fordítva
    feladat = set(); ut = None
    for n, i in enumerate(rend):
        kov = rend[n + 1] if n + 1 < len(rend) else None
        if L[i]['size'] <= torzs * .9 or (L[i]['size'] < torzs * 1.1 and L[i]['t'].strip() in ('Fogalmak', 'Összefoglaló kérdések, feladatok')): feladat.add(i)
        elif L[i]['size'] < torzs * 1.1 and re.match(r'\d{1,2}\.\s', L[i]['t']) and (kov is not None and L[kov]['size'] <= torzs * .9 or ut in feladat): feladat.add(i)
        ut = i
    vege = lambda i: bool(VEG.search(L[i]['t'])); kis = lambda i: bool(re.match(r'[a-záéíóöőúüű]', L[i]['t']))
    sor2 = []; var = []; ut = None
    for n, i in enumerate(rend):
        if i in feladat:
            var.append(i); continue
        if var:
            kovf = next((k for k in rend[n:] if k in feladat), None)
            # a számozott feladatok az alcím vagy az oldal szövegének végére kerülnek; a példák, kiegészítések akkor kerülnek be, ha itt új mondat kezdődik, és a feladat maga is lezárt
            if L[i]['size'] >= torzs * 1.15 or (not any(re.match(r'\d{1,2}\.\s', L[k]['t']) for k in var) and (ut is None or (vege(ut) or not kis(i)) and not L[ut]['t'].endswith('-')) and (vege(var[-1]) or kovf is None or not kis(kovf))): sor2 += var; var = []
        sor2.append(i); ut = i
    rend = sor2 + var; jo = jo_
    # a „Fogalmak” felirat a fogalomsor elé
    fo = [i for i in rend if L[i]['t'].strip() == 'Fogalmak']; so = [i for i in rend if L[i]['t'].count(' | ') >= 2]
    if len(fo) == 1 and so: rend.remove(fo[0]); rend.insert(rend.index(so[0]), fo[0])
    uj = []
    for n, i in enumerate(rend):
        l = dict(L[i]); l['_f'] = i in feladat
        if n and i in kulcs and rend[n - 1] in kulcs:
            p, q = h[rend[n - 1]], h[i]; mag = max(8, q[3] - q[1])
            # azonos hasáb: valódi sorköz; hasábváltás: a bekezdés folytatódhat
            if kulcs[i][:2] == kulcs[rend[n - 1]][:2]:
                koz = (q[1] - p[1]) / (l['size'] / torzs) / (W / 1000)
                l['_k'] = koz; l['_be'] = q[0] - p[0]
            else: l['gap'] = 1.8 if (i in feladat) != (rend[n - 1] in feladat) else 1
        uj.append(l)
    kozok = [l['_k'] for l in uj if '_k' in l and abs(l['size'] - torzs) < .6]
    alap = statistics.median(kozok) if kozok else 1
    for l in uj:
        if '_k' in l:
            g = l.pop('_k') / alap; be = l.pop('_be')
            l['gap'] = 1 if g < 1.3 else round(max(1.8, g), 2)
            if l['gap'] == 1 and .012 * W < be < .05 * W and re.match(r'[A-ZÁÉÍÓÖŐÚÜŰ„]', l['t']): l['gap'] = 1.8  # behúzás: új bekezdés
    for x, y in zip(uj, uj[1:]):
        if re.fullmatch(r'\d{1,2}\.', x['t']): y['gap'] = max(y['gap'], 1.8)  # a lecke sorszáma külön áll
        if y['t'].strip() in ('Fogalmak', 'Összefoglaló kérdések, feladatok') or x['t'].strip() == 'Fogalmak' or y['t'].count(' | ') >= 2 and '|' not in x['t']: y['gap'] = max(y['gap'], 1.8)
    return (uj, [dict(L[i]) for i in felir]), len(jo)

def szotar(o):
    # az oldalkép szavai és szópárjai: a szóközzel széttört szavak („bakté ri u mai”) összeforrasztásához
    sz = set(); par = set()
    for s in o[2]:
        w = [N(x[4]) for x in s[4]]; sz.update(w); par.update(zip(w, w[1:]))
    return sz, par

ISM = collections.Counter()  # gondozott szövegek szavai: ha minden darab önálló szó, nem forrasztunk (a felismerő is összeírhat szavakat)
for f_ in glob.glob('public/data/cornell/*/*.json') + ['public/data/lexika.json', 'public/data/esszek.json', 'public/data/lexika-alt.json']:
    if os.path.exists(f_): ISM.update(re.findall(r'[a-záéíóöőúüű]+', open(f_, encoding='utf-8').read().lower()))
LEC = collections.Counter()
for f_ in open(LISTA, encoding='utf-8').read().split('\n'):
    if f_: LEC.update(w for l in json.load(open('public/' + f_.split('\t')[0], encoding='utf-8'))['lines'] for w in re.findall(r'(?<=\s)[a-záéíóöőúüű]+(?=[\s.,;])', l['t'].lower()))

def lig(t):
    # „proﬁ t”: az összevont fi/fl betű után a kinyerés szóközt hagyott
    t = re.sub(r'([ﬁﬂﬀ]) (?=[a-záéíóöőúüű])', lambda m: m[1] if not re.match(r'(?:az|és|is|vagy|nem)\b', t[m.end():]) else m[0], t)
    return t.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff')

def egybe(t, sz, par):
    tok = t.split(' '); out = []; i = 0
    while i < len(tok):
        for n in (5, 4, 3, 2):
            d = tok[i:i + n]
            if len(d) < n or not all(d) or any(not re.fullmatch(r'[^\W\d_]+', x) for x in d[1:-1]) or not re.fullmatch(r'[("„]*[^\W\d_]+', d[0]) or not re.match(r'[a-záéíóöőúüű]', d[-1]): continue
            k = [N(x) for x in d]
            if k[0] in ('a', 'az'): continue  # névelő: a felismerő gyakran egybeírja a következő szóval
            if n == 2 and min(map(len, k)) >= 5 and ISM[k[1]] and not ISM[''.join(k)] and LEC[''.join(k)] < 2: continue
            if len(''.join(k)) >= 4 and ''.join(k) in sz and (any(not ISM[x] and LEC[x] < 5 for x in k) or ISM[''.join(k)] or LEC[''.join(k)] > 1) and not any(p in par for p in zip(k, k[1:])):
                out.append(''.join(d)); i += n; break
        else: out.append(tok[i]); i += 1
    return ' '.join(out)

VEG = re.compile(r'[.!?:;…][”"»)]*$')
arva = lambda L: sum(1 for a, b in zip(L, L[1:]) if a['size'] - b['size'] > .6 and len(b['t']) > 25 and re.match(r'[a-záéíóöőúüű](?!\))', b['t']) and not re.match(r'\d{1,2}\.\s', a['t']) and not re.match(r'[^|]*\||[a-záéíóöőúüű .-]{3,35}: ', b['t']))  # cím után mondat közepével induló szöveg
torott = lambda L: arva(L) + sum(1 for a, b in zip(L, L[1:]) if abs(a['size'] - b['size']) < .6 and len(a['t']) > 20 and not re.match(r'[^|]*\||[a-záéíóöőúüű .-]{3,35}: ', b['t']) and ((re.match(r'[a-záéíóöőúüű](?!\))', b['t']) and VEG.search(a['t'])) or (re.match(r'[A-ZÁÉÍÓÖŐÚÜŰ]', b['t']) and a['t'].endswith('-'))))
if __name__ == '__main__':
    be = ki_ = lap = n = szo = 0; naplo = []
    for s in open(LISTA, encoding='utf-8').read().split('\n'):
        if not s: continue
        f, kepek = s.split('\t'); f = 'public/' + f; kepek = kepek.split(','); d = json.load(open(f, encoding='utf-8'))
        uj = []; vegere = []; e = torott(d['lines'])
        for p in sorted({l['page'] for l in d['lines']}):
            L = [l for l in d['lines'] if l['page'] == p]; o = ocr(kepek[p - 1]) if p <= len(kepek) else None
            r = rendez(L, o)[0] if o and o[0] else None; r, fl = r or (None, [])
            # csak akkor cserélünk, ha a mondatok ettől valóban jobban illeszkednek
            if r and torott(r) <= torott(L) and [x['t'] for x in r] != [x['t'] for x in L]: lap += 1; uj += r; vegere += fl
            else: uj += L
        # laphatár: ha a törzsszöveg mondata a következő oldalon folytatódik, a bekezdés vége a lap alji feladatok elé kerül
        z = 1
        while z < len(uj):
            if uj[z]['page'] != uj[z - 1]['page'] and uj[z - 1].get('_f'):
                a = z - 1
                while a >= 0 and uj[a].get('_f'): a -= 1
                b_ = next((k for k in range(z, min(z + 6, len(uj))) if not uj[k].get('_f') and abs(uj[k]['size'] - uj[a]['size']) < .6), None) if a >= 0 else None
                if b_ is not None and (not VEG.search(uj[a]['t'])) and (uj[a]['t'].endswith('-') or re.match(r'[a-záéíóöőúüű]', uj[b_]['t'])):
                    v = b_ + 1
                    while v < len(uj) and v - b_ < 20 and not uj[v].get('_f') and abs(uj[v]['size'] - uj[a]['size']) < .6 and uj[v]['gap'] < 1.5: v += 1
                    resz = [dict(x, page=uj[a]['page']) for x in uj[b_:v]]; resz[0]['gap'] = 1
                    uj = uj[:a + 1] + resz + uj[a + 1:b_] + uj[v:]; z = max(z, b_) + len(resz); continue
            z += 1
        for x in uj: x.pop('_f', None)
        # maradék: félbehagyott mondat, amelynek árva (kisbetűs, lezárt sor után álló) folytatása néhány sorral lejjebb van
        a = 0
        while a < len(uj) - 2:
            x, y = uj[a], uj[a + 1]; a += 1
            if len(x['t']) < 20 or VEG.search(x['t']) or x['size'] > 12.5 or (re.match(r'[a-záéíóöőúüű]', y['t']) and abs(x['size'] - y['size']) < .6): continue
            kot = x['t'].endswith('-'); jel = []
            if not kot: continue  # elválasztás nélkül nem ellenőrizhető, hogy valóban összetartoznak
            for k in range(a + 1, min(a + 26, len(uj))):
                if uj[k]['size'] > 12.5: break
                e_ = uj[k - 1]
                if abs(uj[k]['size'] - x['size']) > .3 or not re.match(r'[a-záéíóöőúüű]{2,}', uj[k]['t']) or re.match(r'[a-záéíóöőúüű -]{3,30}: ', uj[k]['t']) or not (VEG.search(e_['t']) or abs(e_['size'] - x['size']) > .6): continue
                szo_ = (re.search(r'[^\W\d_]*(?=-$)', x['t'])[0] + re.match(r'[a-záéíóöőúüű]+', uj[k]['t'])[0]).lower() if kot else ''
                if not kot or ISM[szo_] or LEC[szo_]: jel.append(k)
            if len(jel) == 1 and (kot or re.search(r'[a-záéíóöőúüű,]$', x['t'])):
                k = jel[0]; v = k + 1
                while v < len(uj) and v - k < 25 and abs(uj[v]['size'] - x['size']) < .3 and uj[v]['gap'] < 1.5: v += 1
                naplo.append((f, x['t'][-40:], uj[k]['t'][:40]))
                resz = [dict(z_, page=x['page']) for z_ in uj[k:v]]; resz[0]['gap'] = 1
                uj = uj[:a] + resz + uj[a:k] + uj[v:]
        if vegere:
            # előbb a számozott ábracímek a folytatásukkal, utána a többi felirat
            cim = []; tobbi = []; hol = tobbi
            for x in vegere:
                if re.match(r'\d{1,2}\.\d{1,2}\.\s', x['t']): hol = cim
                elif hol is cim and not (x['gap'] <= 1.6 and abs(x['size'] - cim[-1]['size']) < .3 and re.match(r'[a-záéíóöőúüű(–]', x['t'])): hol = tobbi
                x['gap'] = 1 if hol is cim and not re.match(r'\d{1,2}\.\d', x['t']) else 2; hol.append(x)
            uj += [{'t': 'Ábrák, képek, térképek feliratai', 'size': 14.0, 'page': uj[-1]['page'], 'gap': 3, 'b': [], 'i': [], 'uj': 1}, *cim, *tobbi]
        assert sorted(x['t'] for x in uj if not x.pop('uj', 0)) == sorted(x['t'] for x in d['lines'])
        uj = [dict(x) for x in uj]
        for p in {l['page'] for l in uj}:
            o = ocr(kepek[p - 1]) if p <= len(kepek) else None
            if not o: continue
            sz, par = szotar(o)
            for l in uj:
                if l['page'] != p: continue
                t = egybe(lig(l['t']), sz, par); szo += t != l['t']; l['t'] = t
                for k in 'bi': l[k] = [egybe(lig(x), sz, par) for x in l.get(k) or []]
        u = torott(uj); be += e; ki_ += u; n += 1
        if IR and [x['t'] for x in uj] != [x['t'] for x in d['lines']]:
            d['lines'] = uj; json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        if '-v' in sys.argv: print(f, e, '→', u)
    print(n, 'lecke,', lap, 'átrendezett oldal, törött sorkapcsolat:', be, '→', ki_, '| javított szavú sor:', szo)
    if '-v' in sys.argv:
        for x in naplo: print('  ', *x, sep=' | ')
