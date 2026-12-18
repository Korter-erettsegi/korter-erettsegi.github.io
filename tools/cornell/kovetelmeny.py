"""Ellenőrzés: az érettségi követelménylista (public/data/lexika.json) elemei szerepelnek-e a kész jegyzetekben.
python3 tools/cornell/kovetelmeny.py tortenelem-01-okor tortenelem "1. Az ókor"     (utolsó adat: témakör vagy altéma eleje, lehet több is)"""
import json, re, sys
f, subj, *tm = sys.argv[1:]
txt = open(f'tools/cornell/{f}.txt', encoding='utf-8').read()
txt = '\n'.join(l[2:] for l in txt.split('\n') if l[:1] in '-S=?')
low = txt.lower()
def forms(t):
    s = re.sub(r'\s*\([^)]*\)', '', t).strip()
    return [x for x in [t, s, *re.findall(r'\(([^)]+)\)', t)] if len(x) >= 3]
def hit(t):
    for x in forms(t):
        x = x.lower()
        # magyar rag: a szó vége változhat (fa → fá-, a → á)
        stem = re.escape(x[:-1]) + '[' + x[-1] + {'a': 'á', 'e': 'é'}.get(x[-1], '') + ']'
        if re.search(r'(?<![\wáéíóöőúüű])' + stem, low): return True
    return False
L = [x for x in json.load(open('public/data/lexika.json', encoding='utf-8')) if x['s'] == subj and any(x['tk'].startswith(t) or x['tm'].startswith(t) for t in tm)]
miss = [x for x in L if not hit(x['t'])]
print(f'{len(L) - len(miss)} / {len(L)} követelmény szerepel')
for x in miss: print('HIÁNYZIK:', x['t'], f"({x['c']}, {x['l']}; {x['tm']})")
