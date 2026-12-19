# Földrajz-tankönyvek ábrái: a képaláírás és a feladat szövege a könyv saját (PDF-ből kinyert) szövegéből, a hely a lapképből
import cv2,numpy as np,csv,json,re,sys,os
from concurrent.futures import ThreadPoolExecutor
R='/home/claude/korter-erettsegi.github.io/public/'; S=1.8
LO='a-záéíóöőúüű'; UP='A-ZÁÉÍÓÖŐÚÜŰ'
def join(ts):
    t=''
    for x in ts:
        x=x.strip()
        t=t[:-1]+x if re.search(rf'[{LO}]\s?-$',t) and re.match(rf'[{LO}]',x) else (t+' '+x if t else x)
    return re.sub(r'\s+',' ',t).strip()
def szoveg(js,page):
    """a lap képaláírásai és feladatai"""
    L=[x for x in js['lines'] if x['page']==page]; C={}; i=0
    while i<len(L):
        m=re.match(r'^(\d+\.\d+)\.\s*(.*)',L[i]['t'])
        if m and L[i]['size']<10.2:
            t=[m.group(2)]; sz=L[i]['size']; b=bool(L[i]['b']); j=i+1
            while j<len(L) and abs(L[j]['size']-sz)<.25 and bool(L[j]['b'])==b and not re.match(r'^\d+\.\d*\.?\s',L[j]['t']) and L[j]['gap']<2.2 and len(t)<5: t.append(L[j]['t']); j+=1
            C.setdefault(m.group(1),re.sub(r'^táblázat\.\s*','',join(t))); i=j
        else: i+=1
    return C
def feladatok(js):
    """a lecke feladatai közül azok, amelyek ábraszámra hivatkoznak"""
    F={}; cur=[]; out=[]
    for x in js['lines']:
        if re.match(r'^\d{1,2}\.\s',x['t']) and not re.match(r'^\d+\.\d',x['t']) or re.match(r'^[a-f]\)\s',x['t']):
            if cur: out.append(join(cur))
            cur=[re.sub(r'^\d{1,2}\.\s*|^[a-f]\)\s*','',x['t'])]
        elif cur and 9<=x['size']<=11.2 and not re.match(r'^\d+\.\d+\.',x['t']): cur.append(x['t'])
        elif cur: out.append(join(cur)); cur=[]
    if cur: out.append(join(cur))
    for t in out:
        t=re.sub(r'^[a-f]\)\s*','',t)
        if len(t)>330 or not re.search(r'[!?]',t): continue
        t=re.sub(r'[^!?]*$','',t)
        for n in re.findall(r'(?<![\d.])(\d+\.\d+)\.?(?=[^\d])',t): F.setdefault(n,re.sub(r'\s+([!?.,])',r'\1',t))
    return F
def words(n):
    W=[]
    for r in csv.DictReader(open(f'/tmp/ocr/f{n}.tsv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
        if r['level']=='5' and r['text'].strip() and float(r['conf'])>20:
            x,y,w,h=[int(r[k])/S for k in('left','top','width','height')]; W.append(dict(x=x,y=y,w=w,h=h,t=r['text'],c=float(r['conf'])))
    return W
def sorok(W):
    W=sorted(W,key=lambda q:q['x']); L=[]
    for q in W:
        for l in L:
            if abs((q['y']+q['h']/2)-(l[-1]['y']+l[-1]['h']/2))<7 and -4<q['x']-(l[-1]['x']+l[-1]['w'])<16: l.append(q); break
        else: L.append([q])
    L.sort(key=lambda l:l[0]['y'])
    return [(l[0]['x'],min(q['y'] for q in l),l[-1]['x']+l[-1]['w'],max(q['y']+q['h'] for q in l),' '.join(q['t'] for q in l),len(l)) for l in L]
def ov(a,b,c,d): return max(0,min(b,d)-max(a,c))
def page(path):
    n=os.path.basename(path)[:-5]; m=re.match(r'(.*)-(\d+)$',n); js=json.load(open(R+os.path.dirname(path)+'/'+m.group(1)+'.json')); pg=int(m.group(2))
    C=szoveg(js,pg); F=feladatok(js); im=cv2.imread(R+path); H,Wd=im.shape[:2]; W=words(n); SL=sorok(W); res=[]; cap=[]
    if not C: return []
    for q in W:
        t=q['t'].strip('.,;:()„”*'); mm=re.match(r'^(\d+)[.,](\d+)',t)
        if mm and q['t'][0] not in '(':
            k=f'{mm.group(1)}.{mm.group(2)}'
            if k in C and not any(c[0]==k for c in cap):
                ln=[l for l in SL if abs(l[0]-q['x'])<6 and abs(l[1]-q['y'])<8]
                if not ln: continue
                l=ln[0]; a=re.sub(r'\W','',l[4].lower()); b=re.sub(r'\W','',(k+C[k]).lower())
                # az aláírás szövege kövesse a számot (a szövegközi hivatkozás nem aláírás)
                if len(set(a[2:12])&set(b[2:12]))<3 or q['x']-l[0]>8: continue
                y=l[3]; x1=l[2]
                for z in SL:
                    if z[1]>y-3 and z[1]-y<9 and abs(z[0]-l[0])<10 and not re.match(r'^\d+\.\d',z[4]): y=z[3]; x1=max(x1,z[2])
                cap.append((k,l[0],l[1],x1,y))
    bg=np.median(im[60:-60:9,12:-12:9].reshape(-1,3),axis=0)
    hely=[]
    for k,x0,y0,x1,y1 in cap:
        # helyi háttér: az aláírás körüli leggyakoribb szín
        P=im[int(max(0,y0-3)):int(y1+4),int(max(0,x0-5)):int(x1+5)].reshape(-1,3); qv=(P//6).astype(int); key=qv[:,0]*10000+qv[:,1]*100+qv[:,2]; v,cn=np.unique(key,return_counts=True); lb=np.median(P[key==v[cn.argmax()]],axis=0)
        d=np.minimum(np.abs(im.astype(np.int16)-lb).max(2),np.abs(im.astype(np.int16)-255).max(2) if lb.min()>225 else 999); J=im.astype(np.int16); arny=(J.min(2)>200)&((J.max(2)-J.min(2))<13); M=((d>13)&~arny).astype(np.uint8)
        # aláírások és folyó szöveg törlése
        for kk,a0,b0,a1,b1 in cap: M[int(max(0,b0-2)):int(b1+3),int(max(0,a0-3)):int(a1+4)]=0
        par=[l for l in SL if l[5]>=3 and l[2]-l[0]>110]
        for l in par:
            near=[z for z in par if z is not l and abs(z[0]-l[0])<14 and 9<abs(z[1]-l[1])<24 and ov(l[0],l[2],z[0],z[2])>.55*(l[2]-l[0])]
            if near: 
                b=im[int(l[1]):int(l[3]),int(l[0]):int(l[2])].reshape(-1,3)
                if (np.abs(b.astype(int)-lb).max(1)<14).mean()>.5 or (b.min(1)>240).mean()>.5: M[int(l[1]-2):int(l[3]+3),int(max(0,l[0]-34)):int(l[2]+4)]=0
        hely.append((k,x0,y0,x1,y1,M))
    for k,x0,y0,x1,y1,M in hely:
        D=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8)); cnt,lab,st,_=cv2.connectedComponentsWithStats(D)
        best=None
        for i in range(1,cnt):
            x,y,w,h,a=st[i]
            if w<90 or h<55 or a<6000 or w>Wd*.97 and h>H*.5: continue
            bot=y+h; o=ov(x-10,x+w+10,x0,x1)
            if o>0.45*min(x1-x0,w) and -14<=y0-bot<60: s=abs(y0-bot)-a/9e4
            elif ov(y,y+h,y0,y1)>.8*(y1-y0) and (0<=x0-(x+w)<45 or 0<=x-x1<45): s=70
            elif o>0.6*min(x1-x0,w) and 0<=y-y1<26: s=90
            else: continue
            if best is None or s<best[0]: best=(s,x,y,x+w,y+h)
        if best is None: continue
        _,a0,b0,a1,b1=best
        # egymás mellett álló ábrák: az aláírások kezdete a határ
        for kk,c0,d0,c1,d1 in cap:
            if kk!=k and abs(d0-y0)<32:
                if c0>x0+60 and c0<a1-40: a1=int(c0-7)
                if c0<x0-60 and x0>a0+40: a0=int(x0-7)
        ma0,mb0,ma1,mb1=a0,b0,a1,b1; szo=lambda x,y,w,h:sum(1 for q in W if x-2<q['x']+q['w']/2<x+w+2 and y-2<q['y']+q['h']/2<y+h+2)
        # kis feliratok, széldarabok hozzávétele
        for _ in range(1):
            for i in range(1,cnt):
                x,y,w,h,a=st[i]
                if a<40 or w*h>1.2*(a1-a0)*(b1-b0): continue
                if (y<mb0-2 or x<ma0-2 or x+w>ma1+2) and szo(x,y,w,h)>=4 and h<45: continue
                if x>ma0-24 and y>mb0-34 and x+w<ma1+24 and y+h<min(b1+16,y0+2 if b1<=y0+14 else 9e9): a0,b0,a1,b1=min(a0,x),min(b0,y),max(a1,x+w),max(b1,y+h)
        for kk,c0,d0,c1,d1 in cap:   # másik aláírás ne essen bele
            if kk!=k and ov(a0,a1,c0,c1)>20 and b0<d0<b1-20 and d1<y0: b0=max(b0,int(d1+4))
        w,h=a1-a0,b1-b0
        if w<110 or h<75 or w*h>.75*H*Wd: continue
        res.append(dict(f=path,k=k,x=int(max(0,a0-2)),y=int(max(0,b0-2)),w=int(min(Wd,a1+2)-max(0,a0-2)),h=int(min(H,b1+2)-max(0,b0-2)),c=C[k],q=F.get(k,'')))
    # két aláírás ugyanarra a képre: a nagyobb egyezésű marad; átfedők közül a kisebb
    return dict(r=res,hiany=[k for k in C if k not in [r['k'] for r in res]],talalt=len(cap))
if __name__=='__main__':
    P=sys.argv[1:] or open('fpages.txt').read().split()
    def go(p):
        try: return page(p)
        except FileNotFoundError: return []
    with ThreadPoolExecutor(2) as e: Q=list(e.map(go,P))
    RR=[r for q in Q if q for r in q['r']]; json.dump(RR,open('fraw.json','w'),ensure_ascii=False,indent=0)
    print(len(RR),'kép; hiányzó aláírás:',sum(len(q['hiany']) for q in Q if q),'| nem talált szöveghely:',sum(len(q['hiany'])+len(q['r'])-q['talalt'] for q in Q if q))
    if len(sys.argv)>1:
        for p,q in zip(P,Q):
            im=cv2.imread(R+p)
            if q:
                print(p,[(r['k'],r['c'][:50],r['q'][:90]) for r in q['r']],'hiány',q['hiany'])
                for r in q['r']: cv2.rectangle(im,(r['x'],r['y']),(r['x']+r['w'],r['y']+r['h']),(0,0,255),6); cv2.putText(im,r['k'],(r['x']+6,r['y']+34),0,1.1,(0,0,255),4)
            cv2.imwrite(f'/tmp/fo_{P.index(p)}.png',cv2.resize(im,(560,780)))
        A=[cv2.imread(f'/tmp/fo_{i}.png') for i in range(len(P))]; A+=[np.full((780,560,3),255,np.uint8)]*(-len(A)%4); cv2.imwrite('/tmp/fo.png',np.vstack([np.hstack(A[i:i+4]) for i in range(0,len(A),4)]))
