"""Válogatott történelmi források a leckékhez és az esszékhez: tools/forrasok/*.txt → public/data/forrasok.json, forraskulcs.json
A repó gyökeréből: python3 tools/forrasok/build.py"""
import json, re
def read(name):
    out, cur = {}, None
    for n, l in enumerate(open(f'tools/forrasok/{name}.txt', encoding='utf-8'), 1):
        l = l.strip()
        if not l or l.startswith('//'): continue
        if l[0] == '#':
            cur = l[1:].split('|')[0].strip()
            assert cur not in out, f'{name}:{n} kétszer szerepel'
            out[cur] = []
            continue
        assert re.match(r'[0-9a-f-]{36}( |$)', l), f'{name}:{n} hibás sor'
        i = l[:36]
        assert i not in out[cur], f'{name}:{n} ismétlődő forrás'
        out[cur].append(i)
    return out
leckek, esszek = read('leckek'), read('esszek')
cim = {l[:36]: l[37:].strip() for l in open('tools/forrasok/cimek.txt', encoding='utf-8') if l[:2] != '//' and l.strip()}
# a leckéhez illő esszéfeladatok: legalább három közös forrás (kétforrásos feladatnál kettő)
lecke_essze = {}
for k, src in leckek.items():
    r = [(len(set(src) & set(e)), i) for i, e in esszek.items()]
    r = [i for n, i in sorted(r, key=lambda x: (-x[0], x[1])) if n >= min(3, len(esszek[i]))][:4]
    if r: lecke_essze[k] = r
json.dump({'leckek': leckek, 'esszek': esszek, 'cim': cim, 'leckeEssze': lecke_essze}, open('public/data/forrasok.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# javítókulcs: azonosító → [tényrögzítés, megállapítás]
kulcs = {}
for n, l in enumerate(open('tools/forrasok/kulcs.txt', encoding='utf-8'), 1):
    if l[:2] == '//' or not l.strip(): continue
    p = l.rstrip('\n').split('|')
    assert len(p) == 3 and len(p[0]) == 36 and p[1] and p[2] and p[0] not in kulcs, f'kulcs:{n} hibás sor'
    kulcs[p[0]] = [f'Rögzíti, hogy {p[1]}.', f'Megállapítja, hogy {p[2]}.']
hiany = {i for e in esszek.values() for i in e} - set(kulcs)
assert not hiany, f'nincs javítókulcs: {hiany}'
json.dump(kulcs, open('public/data/forraskulcs.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(kulcs), 'forráshoz van javítókulcs; a leckék forrásai közül', sum(i in kulcs for l in leckek.values() for i in l), '/', sum(map(len, leckek.values())))
print(len(leckek), 'lecke,', len(esszek), 'esszé,', len(lecke_essze), 'leckéhez van esszéfeladat')
