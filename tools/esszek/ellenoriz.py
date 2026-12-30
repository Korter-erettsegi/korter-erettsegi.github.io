# A mintaesszék ellenőrzése: szóhatár (2024-es vizsgaleírás), minden T/E kulcselem és elég forrás jelölve, tény + megállapítás párban.
# Futtatás: python3 tools/esszek/ellenoriz.py
import json,sys
L={('kozep','rovid'):(100,130),('kozep','hosszu'):(210,260),('emelt','rovid'):(110,130),('emelt','hosszu'):(240,290),('emelt','komplex'):(290,340)}
def nsrc(G,e): return len(G.get(e['id'],[]))
def problems(e,G):
    w=len(' '.join(s['text'] for s in e['essay']).split()); lo,hi=L[(e['level'],e['kind'])]
    p=[]
    if not lo<=w<=hi: p.append(f'szó {w} ({lo}-{hi})')
    used={}
    for s in e['essay']:
        for m in s['marks']: used.setdefault(m,set()).add(s['tick'])
    for r in e['E']:
        if r['label'] not in used: p.append(r['label']+' hiányzik')
        elif not {1,2}<=used[r['label']]: p.append(r['label']+' pár hiányos')
    for r in e['T']:
        if r['label'] not in used: p.append(r['label']+' hiányzik')
    n=nsrc(G,e); uf=[k for k in used if k.startswith('F')]
    need=min(n, 2 if e['kind']=='rovid' else 3)
    if len(uf)<need: p.append(f'forrás {len(uf)}/{n}')
    for k in uf:
        if not {1,2}<=used[k]: p.append(k+' pár hiányos')
    return w,p
if __name__=='__main__':
    import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','data')
    if len(sys.argv)<3: sys.argv[1:]=[R+'/esszek.json',R+'/forrasok.json']
    d=json.load(open(sys.argv[1])); G=json.load(open(sys.argv[2]))['esszek']
    bad=0
    for e in d:
        w,p=problems(e,G)
        if p: bad+=1; print(e['id'],e['level'],e['kind'],w,'; '.join(p))
    print('hibás:',bad,'/',len(d))
