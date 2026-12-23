"""A követelménylista (public/data/lexika.json) összevetése az Oktatási Hivatal listájával.  python3 tools/kovetelmeny/osszevet.py"""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
n = lambda s: re.sub(r'[^\w]|_', '', s.lower())
def keys(t):
    p = re.findall(r'\(([^)]+)\)', t)
    out = {n(t), n(re.sub(r'\([^)]*\)', '', t))} | {n(x) for x in p}
    out |= {n(x) for x in t.split('/')}
    return {x for x in out if x}
lex = [x for x in json.load(open(f'{D}/../../public/data/lexika.json', encoding='utf-8')) if x['s'] == 'foldrajz']
idx = {}
for x in lex:
    for k in keys(x['t']): idx.setdefault(k, []).append(x)
tot = ok = 0
for line in open(f'{D}/oh-2024-foldrajz.txt', encoding='utf-8'):
    if line.startswith('#') or '|' not in line: continue
    sz, l = line.split('|', 1); sz = sz.strip()
    for t in [x.strip() for x in l.split(',')]:
        tot += 1
        h = [x for k in keys(t) for x in idx.get(k, [])]
        if not h: print('HIÁNYZIK', sz, '|', t)
        elif not any(x['l'] == sz for x in h): print('MÁS SZINT', sz, '|', t, [(x['l'], x['t']) for x in h])
        else: ok += 1
print(ok, '/', tot)
