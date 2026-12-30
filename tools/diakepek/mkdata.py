import json,re,sys
R=json.load(open('/home/claude/work/raw.json')); A=json.load(open('/home/claude/work/atlasz_kivagas.json'))
try: FIX=json.load(open('/home/claude/work/javitas.json'))
except Exception: FIX={}
ROSSZ=['Brandenburgi kapunál','albán szerb','űrhajós','l ta a','Magyar Köztársaságot','A gazdasági stabilizáció első-','VNANL','írt részarányt','JJ JI','J J J','szlovák egyéb','Történelmi Magyarország területe','A NATO-tagságról','Mire hívja','Egyéb ','őket','j ','i ']
ATIR={'Brit tüntetők Mao Ce-tung IM':'Brit tüntetők Mao Ce-tung képével','Az Amerikai Egyesült Államok':None,'Ausztrál bevándorlásellenes ':'Ausztrál bevándorlásellenes plakát (2014)','Jugoszlávia etnikai viszonya':'Jugoszlávia etnikai viszonyai 1991-ben','Európai Unióhoz való csatlak':'Az Európai Unióhoz való csatlakozásra buzdító plakát a 2003-as népszavazás előtt','Ipari műemlék" egy 1987-es L':'„Ipari műemlék” egy 1987-es Ludas Matyi vicclap címlapján'}; ATIR={k:v for k,v in ATIR.items() if v}
tk={};n=0
for r in R:
    k=f"{r['b']}-{r['p']}-{r['x']}-{r['y']}"; f=FIX.get(k)
    if f==0: continue
    c,q=r['c'],r['q']
    if isinstance(f,list): c,q=f[0],(f[1] if len(f)>1 else q)
    if len(c)<6: continue
    c=re.sub(r'(?<=\d)-(?=\d)','–',c); c=re.sub(r' - ',' – ',c).strip(); q=re.sub(r' - ',' – ',q).strip()
    c=re.sub(r'\s*[—–-]?\s(?:[jlIiA1!]|[a-z]\s?—|——? ?l?|1)$','',c); c=re.sub(r',\s?([^",„]{2,40})"',r' „\1”',c); q=re.sub(r',\s?([^",„]{2,40})"',r' „\1”',q); q=re.sub(r'"([^"]+)"',r'„\1”',q); c=re.sub(r':\s?,(?=[A-ZÁÉ])',': „',c); c=re.sub(r'\s+',' ',c).strip(' ,')
    if not isinstance(f,list) and (c.endswith('?') or len(re.findall('[a-záéíóöőúüű]{3,}',c))<1): continue
    q=q.replace(', tak ','tak '); q=' '.join(s.strip() for s in re.findall(r'[^?!]+[?!]+',q) if re.match(r'\s*[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]*\s',s) and not re.search(r'[|\\{}€§_=<>~@#]|\b[A-Z]{4,}\b|\s[b-df-hj-prt-z]\s|\s[:”"„]\s|„és| e [A-Z]|-\s*[—–,.;]|[a-záéíóöőúüű]-\s(?!és |vagy |illetve )|—|földműad|[a-z]-!',s)); q=re.sub(r'\s+',' ',q).strip()
    c=c.replace('Watesa','Wałęsa').replace('Wojtyta','Wojtyła').replace('Pitsudski','Piłsudski').replace('Andrássykas','Andrássy-kas')
    if not isinstance(f,list) and any(c.startswith(t) for t in ROSSZ): continue
    c=ATIR.get(c[:28],c)
    kind=1 if (r['n']>=4 or r['flat']>.6) else (2 if r['sat']>30 else 0)
    if kind==1 and not r['ok'] and f is None and r['flat']>.4: continue
    tk.setdefault(str(r['b']),{}).setdefault(str(r['p']),[]).append([int(r['x']),int(r['y']),int(r['w']),int(r['h']),kind,c]+([q] if q else [])); n+=1
json.dump({'forras':'Oktatási Hivatal: Történelem 9–12. tankönyv, Történelmi atlasz – kivágási adatok, aláírások és kérdések (gépi kinyerés: tools/diakepek)','tk':tk,'atlasz':A},open('/home/claude/korter-erettsegi.github.io/public/data/diakepek.json','w'),ensure_ascii=False,separators=(',',':'))
print(n,'kép')
P='/home/claude/korter-erettsegi.github.io/public/data/diakepek.json'; D=json.load(open(P))
KI='9-8.0 9-9.1 9-38.0 9-59.2 9-63.0 9-63.1 9-73.0 9-76.0 9-102.0 9-114.0 9-126.0 9-126.1 9-131.0 9-135.0 9-146.1 9-166.0 9-170.0 9-173.1 9-174.1 9-84.1 9-15.2 9-144.0 11-47.0 11-143.1 11-172.0 11-182.0 11-182.1 12-8.1 12-10.1 12-11.0 12-19.0 12-60.2 10-149.0 12-194.0 10-71.0 11-6.0 11-278.0 11-132.0'.split()
FE={'9-9.2':'Mezopotámiai toronytemplom (zikkurat) rekonstrukciós rajza','10-36.0':'A Magyar Királyság és az Oszmán Birodalom erőviszonyai','12-92.1':'Az Amerikai Egyesült Államok és a Szovjetunió katonai szembenállása','11-38.0':'Rudolf főherceg, Ferenc József fia','12-105.0':'Jugoszlávia etnikai viszonyai 1991-ben és a délszláv háború (1991–1995)'}
VAG={'9-32.0':.87,'9-39.1':.86,'9-59.1':.86,'9-15.1':.8,'9-22.0':.8,'9-79.1':.84}
AB='9-7.0 9-8.2 9-16.0 9-18.0 9-27.0 9-29.1 9-31.1 9-33.1 9-35.0 9-43.1 9-44.1 9-68.1 9-79.0 9-84.0 9-95.0 9-98.0 9-105.0 9-111.0 9-121.0 9-124.2 9-126.2 9-160.1 9-161.0 9-162.0 9-163.2 9-167.1 9-169.1 9-174.0 10-24.0 10-70.0 10-97.0 11-109.0 11-264.0 12-129.0 12-136.1 9-141.0 9-142.0 9-168.0 9-140.1'.split()
FO='9-87.0 9-116.0 10-31.0 10-117.1 11-14.0 11-135.0 11-189.0 11-221.0 11-250.0 12-21.1 12-24.0 12-34.1 12-127.0 12-154.0 10-129.0 11-58.0'.split()
for v in D['atlasz'].values():
    if v[4]==0 and v[1]<110: v[1]+=12; v[3]-=12
for b in D['tk']:
    for p in list(D['tk'][b]):
        L=[]
        for i,x in enumerate(D['tk'][b][p]):
            k=f'{b}-{p}.{i}'
            if k in KI: continue
            if k in AB: x[4]=1
            if k in FO: x[4]=0
            if k in FE: x[5]=FE[k]
            if k in VAG: x[2]=int(x[2]*VAG[k])
            L.append(x)
        if L: D['tk'][b][p]=L
        else: del D['tk'][b][p]
json.dump(D,open(P,'w'),ensure_ascii=False,separators=(',',':'))
LK=json.load(open('/home/claude/work/leckek.json')); db=[(sum(len(D['tk'].get(str(t['b']),{}).get(str(p),[])) for t in l['tk'] for p in range(t['p0'],t['p1']+1)),l['label']) for l in LK]
print('végleges',sum(len(L) for b in D['tk'].values() for L in b.values()),'| leckénként min',sorted(db)[:12],'átlag',sum(d for d,_ in db)/len(db))
