"""A tankönyvekből előre kinyert leckefájlok (public/altort, public/foldrajz… lines[]) kinyerési hibáinak javítása:
Szóközzel széttört szavak összeforrasztása, ha az egyesített szó máshol ép alakban szerepel, a darabok viszont nem önálló szavak; a „ﬁ”, „ﬂ” összevont betűk feloldása.
A sorok sorrendjét a tools/lecke-hasab.py állítja helyre.
Futtatás a repó gyökeréből: python3 tools/lecke-rendez.py [--ir]   (--ir nélkül csak kiírja, mit javítana)"""
import collections, glob, json, re, sys
IR = '--ir' in sys.argv
FAJLOK = [f for f in glob.glob('public/**/*.json', recursive=True) if '"lines"' in open(f, encoding='utf-8').read(20000)]
adat = {f: json.load(open(f, encoding='utf-8')) for f in FAJLOK}
adat = {f: d for f, d in adat.items() if isinstance(d, dict) and isinstance(d.get('lines'), list) and d['lines'] and 't' in d['lines'][0]}
SZO = re.compile(r'[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]+')
nyers = collections.Counter()
for d in adat.values():
    for l in d['lines']: nyers.update(w.lower() for w in SZO.findall(l['t']))
biztos = collections.Counter()  # gondozott szövegek: jegyzetek, lexika, esszék
for f in glob.glob('public/data/cornell/*/*.json') + ['public/data/lexika.json', 'public/data/esszek.json', 'public/data/lexika-alt.json']:
    try: biztos.update(w.lower() for w in SZO.findall(open(f, encoding='utf-8').read()))
    except FileNotFoundError: pass
ismert = lambda w: biztos[w] >= 1 or nyers[w] >= 3
gyakori = lambda w: biztos[w] >= 3 or nyers[w] >= 12
naplo = []
VEGSZO = {'a', 'az', 'is', 'és', 'ha', 'de', 'se', 'te', 'ki', 'be', 'el', 'le', 'meg', 'fel', 'már', 'ott', 'nem'}

def ligatura(t):
    # „proﬁ t”: az összevont fi/fl betű után a kinyerés szóközt hagyott
    t = re.sub(r'([ﬁﬂﬀﬃﬄ]) (?=[a-záéíóöőúüű])', lambda m: m[1] if not re.match(r'(?:az|és|is|vagy|nem)\b', t[m.end():]) else m[0], t)
    return t.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace('ﬃ', 'ffi').replace('ﬄ', 'ffl')

def forraszt(t, hol):
    tok = re.split(r'(\s+)', t); i = 0; out = []
    while i < len(tok):
        kesz = False
        for n in (4, 3, 2):
            r = tok[i:i + 2 * n - 1]
            if len(r) < 2 * n - 1 or any(x != ' ' for x in r[1::2]): continue
            d = r[0::2]
            m0 = re.match(r'^([("„]*)([^\W\d_]+)$', d[0]); mv = re.match(r'^([a-záéíóöőúüű]+)([.,;:!?)”"]*)$', d[-1])
            if not m0 or not mv or any(not re.fullmatch(r'[a-záéíóöőúüű]+', x) for x in d[1:-1]): continue
            resz = [m0[2].lower(), *d[1:-1], mv[1]]; egy = ''.join(resz)
            if resz[0] in ('a', 'az'): continue
            if n == 2 and mv[1] in VEGSZO and not mv[2]: continue
            ritka = [x for x in resz if not gyakori(x)]
            if len(egy) >= 5 and ismert(egy) and ritka and (n > 2 or len(ritka) == 2 or min(len(x) for x in ritka) <= 6 and not ismert(ritka[0])):
                out.append(m0[1] + m0[2] + ''.join(d[1:-1]) + d[-1]); naplo.append((hol, ' '.join(d), out[-1])); i += 2 * n - 1; kesz = True; break
        if not kesz: out.append(tok[i]); i += 1
    return ''.join(out)

for f, d in adat.items():
    for l in d['lines']:
        u = ligatura(l['t'])
        if u != l['t']: naplo.append((f, l['t'], u))
        l['t'] = forraszt(u, f); l['b'] = [forraszt(ligatura(x), f) for x in l.get('b') or []]; l['i'] = [forraszt(ligatura(x), f) for x in l.get('i') or []]
    for a, b in zip(d['lines'], d['lines'][1:]):
        if re.search(r'[a-záéíóöőúüű] -$', a['t']) and re.match(r'[a-záéíóöőúüű]', b['t']): a['t'] = a['t'][:-2] + '-'
    if IR: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(adat), 'fájl,', len(naplo), 'szó')
if not IR:
    for x, n in collections.Counter((a, b) for _, a, b in naplo).most_common(): print(n, x)
