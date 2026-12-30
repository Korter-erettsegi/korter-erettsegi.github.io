import json,re,cv2,numpy as np,os
from fextract import words,R
P=R+'data/diakepek.json'; D=json.load(open(P)); RR=json.load(open('fraw.json')); J=json.load(open('fjavit.json')) if os.path.exists('fjavit.json') else {}
out={}; n=0; last=None
for r in RR:
    k=os.path.basename(r['f'])[:-5]+'|'+r['k']; f=J.get(k)
    if f==0: continue
    if last!=r['f']: im=cv2.imread(R+r['f']); W=words(os.path.basename(r['f'])[:-5]); last=r['f']
    x,y,w,h=r['x'],r['y'],r['w'],r['h']
    if isinstance(f,list): x,y,w,h=f
    c=re.sub(r'\s+',' ',r['c']).strip(' .'); c=re.sub(r'(?<=\w) (?=ü g)','',c); c=re.sub(r'(?<=\d)-(?=\d)','–',c)
    c=c.replace('ﬁ','fi').replace('ﬂ','fl').split(' Forrás:')[0]
    if c[:1].islower(): continue
    q=r['q'].replace('ﬁ','fi').replace('ﬂ','fl'); nums=set(re.findall(r'\d+\.\d+',q))
    if len(nums)>1: q=''
    q=re.sub(r'\s*\(\s*\d+\.\d+\.?\s*(?:ábra|táblázat|térkép|kép)?\s*\)','',q); q=re.sub(r'\b([Aa])z? \d+\.\d+\.?\s*(ábr|térkép|táblázat|kép|diagram|grafikon)',lambda m:('A' if m.group(1)=='A' else 'a')+('z ' if m.group(2)=='ábr' else ' ')+m.group(2),q)
    if re.search(r'\d+\.\d+\.',q) or len(q)<15 or re.search('szemelvény|oldal|táblázatok?at',q) or re.search(r'[a-zá-ű]- [a-zá-ű]',q): q=''
    q=q[:1].upper()+q[1:]
    cr=im[y:y+h,x:x+w]; ch=(cr.astype(int).max(2)-cr.astype(int).min(2)).mean(); wn=sum(1 for z in W if x<z['x']+z['w']/2<x+w and y<z['y']+z['h']/2<y+h and len(z['t'])>2 and z['c']>55)
    v=(cr[::3,::3].reshape(-1,3)//12).astype(int); _,cn=np.unique(v[:,0]*10000+v[:,1]*100+v[:,2],return_counts=True); flat=np.sort(cn)[::-1][:4].sum()/len(v)
    kind=1 if wn>=3 or flat>.45 else (2 if ch>28 else 0)
    out.setdefault(r['f'],[]).append([x,y,w,h,kind,c]+([q] if q else [])); n+=1
KI='10-1-1-2.0 10-1-3-2.1 10-1-7-1.0 10-2-4-3.1 10-3-4-2.1 10-4-1-1.1 10-4-3-2.1 10-4-4-3.0 10-4-7-4.1 11-1-3-1.0 11-3-5-6-4.2 11-4-4-2.0 11-5-1-1.0 11-5-1-1.1 11-5-1-2.3 11-5-4-1.1 11-6-3-4-3.0 11-7-5-1.1 11-8-1-1.1 11-8-7-2.0 9-1-4-1.0 9-3-3-1.0 9-3-6-1.0 9-3-7-1.0 9-3-8-1.1 9-4-7-2.3 9-5-3-3.1 9-5-8-9-2.2 9-6-1-1.1 9-6-2-1.0 9-4-5-2.0 11-2-5-6-2.0'.split()
FEL={'10-3-5-6-1.0':.08,'10-4-3-4.1':.22,'10-4-6-1.1':.45,'10-5-6-4.0':.13,'9-2-5-1.1':.17,'9-2-2-2.2':.27,'9-4-4-2.0':.25,'9-4-7-1.1':.1,'9-5-2-1.0':.2,'9-5-11-1.0':.14,'9-5-12-3.0':.07,'9-7-4-2.2':.2,'11-4-6-1.0':.4,'9-1-1-1.0':.07,'9-1-6-1.0':.07,'10-1-4-2.0':.08,'10-1-8-2.1':.12}
for p in list(out):
    b=os.path.basename(p)[:-5]; L=[]; im=None
    for i,x in enumerate(out[p]):
        k=f'{b}.{i}'
        if k in KI: n-=1; continue
        if k in FEL:
            im=cv2.imread(R+p); cr=im[x[1]:x[1]+x[3],x[0]:x[0]+x[2]].astype(int); sz=cr.std(1).mean(1); a=max(0,int((FEL[k]-.06)*x[3])); e=int((FEL[k]+.06)*x[3]); t=a+int(np.argmin(sz[a:e]+abs(np.arange(a,e)-FEL[k]*x[3])*.02)); x[1]+=t; x[3]-=t
        L.append(x)
    if L: out[p]=L
    else: del out[p]
D['fold']=out; D['forras']='Oktatási Hivatal: Történelem 9–12., Földrajz 9–11. tankönyv, Történelmi atlasz – kivágási adatok, aláírások és kérdések (tools/diakepek)'
json.dump(D,open(P,'w'),ensure_ascii=False,separators=(',',':')); print(n,'földrajzi kép,',sum(len(x)>6 for l in out.values() for x in l),'kérdéssel')
