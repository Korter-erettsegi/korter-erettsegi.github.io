import cv2,numpy as np,subprocess,json,re,sys,os
from concurrent.futures import ThreadPoolExecutor
from seg import seg
TMP='/tmp/ocrc'; os.makedirs(TMP,exist_ok=True)
def ocr(crop,tag,psm=6):
    f=f'{TMP}/{tag}.png'; cv2.imwrite(f,cv2.copyMakeBorder(cv2.resize(crop,None,fx=2.6,fy=2.6,interpolation=cv2.INTER_CUBIC),30,30,30,30,cv2.BORDER_REPLICATE))
    t=subprocess.run(['tesseract',f,'-','-l','hun','--tessdata-dir','/tmp/tess','--psm',str(psm)],capture_output=True,text=True,env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout; os.remove(f)
    t=re.sub(r'[-¬]\n(?=[a-záéíóöőúüű])','',t); return re.sub(r'\s+',' ',t).strip()
UP='A-ZÁÉÍÓÖŐÚÜŰ'; LO='a-záéíóöőúüű'
def clean(t,q=False):
    t=t.replace('„','„').replace(' , ',' „') if 0 else t
    m=re.search(rf'(?<![{LO}{UP}])([„"»]?(?:[{UP}][{LO}]+|A|Az|[IVX]+\.)\s.*)',t)
    t=m.group(1) if m else t
    if q:
        m=re.search(rf'(?<![{LO}{UP}])(?:[{UP}][{LO}]{{2,}}|Mi|Ki|Az)\s.*',t); t=m.group(0) if m else ''
        e=max(t.rfind('?'),t.rfind('!'),t.rfind('.')); t=t[:e+1]
    t=re.sub(rf'([{LO}]{{2,}})- (?!és |vagy |illetve |s )([{LO}]{{2,}})',r'\1\2',t)
    t=re.split(r'\s(?=\S*[|/\\\[\]§€{}_=]|[A-Z]{4,}\s)',t)[0]
    return re.sub(r'\s+([,.?!])',r'\1',t).strip()
def nobox(st):
    bg=np.median(st.reshape(-1,3),axis=0); m=(np.abs(st.astype(np.int16)-bg).max(2)>12).astype(np.uint8)
    d=(cv2.boxFilter(m.astype(np.float32),-1,(17,17))>.8).astype(np.uint8); d=cv2.dilate(d,np.ones((17,17),np.uint8))
    st=st.copy(); st[d>0]=bg; return st
def lines(W):
    L={}
    for q in W: L.setdefault(q['l'],[]).append(q)
    out=[]
    for v in L.values():
        x0=min(q['x'] for q in v);y0=min(q['y'] for q in v);x1=max(q['x']+q['w'] for q in v);y1=max(q['y']+q['h'] for q in v)
        out.append((x0,y0,x1,y1,' '.join(q['t'] for q in v)))
    return sorted(out,key=lambda l:l[1])
def ovl(a0,a1,b0,b1): return max(0,min(a1,b1)-max(a0,b0))
def grow(m,x0,y0,x1,y1,H,Wd):
    # levágott ábra kiterjesztése a legközelebbi tiszta (üres) sávig; ha nincs ilyen 110 képponton belül, marad
    ok=True
    def side(get,lim):
        for d in range(0,lim):
            if get(d).mean()<.015 and get(d+3).mean()<.015: return d
        return None
    for _ in range(2):
        L=side(lambda d:m[y0+4:y1-4,max(0,x0-1-d)],110); R=side(lambda d:m[y0+4:y1-4,min(Wd-1,x1+d)],110)
        if L is None or R is None: ok=False
        x0-=L or 0; x1+=R or 0
        T=side(lambda d:m[max(0,y0-1-d),x0+4:x1-4],60); B=side(lambda d:m[min(H-1,y1+d),x0+4:x1-4],28)
        if T is None or B is None: ok=False
        y0-=T or 0; y1+=B or 0
    return max(0,x0),max(0,y0),min(Wd,x1),min(H,y1),ok
def page(b,p):
    im,S,W=seg(b,p); H,Wd=im.shape[:2]; LN=lines(W)
    boxes=[s for s in S if s['typ']=='szoveg']; figs=[s for s in S if s['typ']=='kep']
    inbox=lambda l:any(s['x']-4<(l[0]+l[2])/2<s['x']+s['w']+4 and s['y']-4<(l[1]+l[3])/2<s['y']+s['h']+4 for s in boxes+figs)
    # kis darabok egyesítése (több részből álló ábra): 40 px-en belüli szomszédok
    ch=True
    while ch:
        ch=False
        for i in range(len(figs)):
            for j in range(i+1,len(figs)):
                A,B=figs[i],figs[j]
                gx=max(A['x'],B['x'])-min(A['x']+A['w'],B['x']+B['w']); gy=max(A['y'],B['y'])-min(A['y']+A['h'],B['y']+B['h'])
                small=min(A['w']*A['h'],B['w']*B['h'])<26000
                if (gx<55 and gy<30 and small) or (gx<0 and gy<0):
                    x=min(A['x'],B['x']);y=min(A['y'],B['y']);A.update(w=max(A['x']+A['w'],B['x']+B['w'])-x,h=max(A['y']+A['h'],B['y']+B['h'])-y,x=x,y=y,merged=True);figs.pop(j);ch=True;break
            if ch:break
    res=[]
    qv=(im[H//30:-H//30:7,20:-20:7].reshape(-1,3)//6).astype(int); kk=qv[:,0]*10000+qv[:,1]*100+qv[:,2]; v,cn=np.unique(kk,return_counts=True); bg=np.median(im[H//30:-H//30:7,20:-20:7].reshape(-1,3)[kk==v[cn.argmax()]],axis=0)
    M=(np.abs(im.astype(np.int16)-bg).max(2)>14)
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    for s in figs:
        x0,y0,x1,y1=s['x'],s['y'],s['x']+s['w'],s['y']+s['h']
        g=grow(M,x0,y0,x1,y1,H,Wd); s['ok']=int(g[4])
        if g[4] and not any(ovl(g[0],g[2],o['x'],o['x']+o['w'])>15 and ovl(g[1],g[3],o['y'],o['y']+o['h'])>15 for o in figs+boxes if o is not s): x0,y0,x1,y1=g[:4]; s['h']=y1-y0
        c=im[s['y']:s['y']+s['h'],s['x']:s['x']+s['w']].astype(int); s['sat']=float((c.max(2)-c.min(2)).mean())
        for t in boxes: # alálógó kérdésdoboz levágása
            if ovl(x0,x1,t['x'],t['x']+t['w'])>0.5*t['w'] and t['y']>y0+0.5*(y1-y0) and t['y']<y1 and t['x']+t['w']>x0: y1=min(y1,t['y']-4)
        if x1-x0<150 or y1-y0<110 or y0<45: continue
        if (x1-x0)*(y1-y0)>0.8*Wd*H: continue
        # ha közvetlenül alatta kérdésdoboz van, a kettő közötti sáv az aláírás
        inside=[t for t in boxes if t['y']>y0+.5*(s['h']) and t['y']-y1<130 and t['y']-y1>=-8 and ovl(x0,x1,t['x'],t['x']+t['w'])>.6*min(x1-x0,t['w']) and t['h']<230]
        if inside:
            t=min(inside,key=lambda t:t['y']); cap=None
            L=[l for l in LN if t['y']-78<l[1] and l[3]<t['y']+6 and ovl(t['x']-5,t['x']+t['w']+5,l[0],l[2])>.8*(l[2]-l[0]) and len(l[4])>5 and l[3]-l[1]<40]
            if t['y']-y1<16 and L: # L alakú kép: az aláírás a befoglaló téglalapon belül van
                y1=int(L[0][1]-8)
            bal=b=='9' and t['x']-x0>120 and abs(t['y']-y1)<40
            if bal or 16<=t['y']-y1:
                ax0,ax1=(t['x']-6,t['x']+t['w']) if b=='9' else (min(x0,t['x']),max(x1,t['x']+t['w']))
                strip=im[max(y1+3,t['y']-14):t['y']+t['h']+8,x0:t['x']-4] if bal else im[y1+3:t['y']-2,max(0,ax0):min(Wd,ax1)]
                c=ocr(nobox(strip),f'{b}{p}{x0}{y0}c')
                q=ocr(im[t['y']+4:t['y']+t['h']-3,max(0,t['x']-(40 if b=='9' else 0)):t['x']+t['w']-4],f'{b}{p}{x0}{y0}q')
                if len(re.findall('[a-záéíóöőúüű]{3,}',c))>=2 and x1-x0>=150 and y1-y0>=110:
                    ins=[w for w in W if x0<w['x']+w['w']/2<x1 and y0<w['y']+w['h']/2<y1 and len(w['t'])>2]
                    res.append(dict(b=int(b),p=int(p),x=x0,y=y0,w=x1-x0,h=y1-y0,c=c,q=q,n=len(ins),flat=s['flat'],ok=s['ok'],sat=round(s['sat']),m=int(bool(s.get('merged'))),side=0)); continue
        # aláírás: alatta, különben mellette
        cand=[l for l in LN if not inbox(l) and l[1]>y1-12 and l[1]<y1+75 and ovl(x0-5,x1+5,l[0],l[2])>0.6*(l[2]-l[0]) and len(l[4])>3]
        cap=[]; last=None
        for l in cand_seq(LN,inbox,x0,x1,y1) if cand else []:
            if last is None or l[1]-last<14: cap.append(l); last=l[3]
            else: break
        side=False
        if not cap:
            sd=[l for l in LN if not inbox(l) and l[1]>y0-6 and l[3]<y1+10 and (0<l[0]-x1<35 or 0<x0-l[2]<35) and l[2]-l[0]<260]
            last=None
            for l in sd:
                if last is None or l[1]-last<14: cap.append(l); last=l[3]
                else: break
            side=True
        if not cap or len(cap)>6: continue
        cx0,cy0,cx1,cy1=min(l[0] for l in cap),cap[0][1],max(l[2] for l in cap),cap[-1][3]
        c=ocr(nobox(im[int(max(0,cy0-5)):int(cy1+6),int(max(0,cx0-6)):int(cx1+8)]),f'{b}{p}{x0}{y0}c')
        # kérdés: a következő szövegdoboz az aláírás alatt
        qs=[t for t in boxes if (t['y']>cy1-10 and t['y']<max(cy1,y1)+70 and ovl(min(x0,cx0),max(x1,cx1),t['x'],t['x']+t['w'])>0.5*min(t['w'],x1-x0)) and t['h']<330 ]
        if not qs: qs=[t for t in boxes if side and t['h']<420 and 0<=t['y']-cy1<60 and ovl(cx0-20,cx1+20,t['x'],t['x']+t['w'])>.5*t['w']]
        q=''
        if qs:
            t=min(qs,key=lambda t:t['y']); q=ocr(im[t['y']+4:t['y']+t['h']-3,max(0,t['x']-(40 if b=='9' else 0)):t['x']+t['w']-4],f'{b}{p}{x0}{y0}q')
        ins=[w for w in W if x0<w['x']+w['w']/2<x1 and y0<w['y']+w['h']/2<y1 and len(w['t'])>2]
        # levágott szélű ábra? a keret körüli sáv ne legyen tele
        g=im[max(0,y0-9):y1+9,max(0,x0-9):x1+9]
        res.append(dict(b=int(b),p=int(p),x=x0,y=y0,w=x1-x0,h=y1-y0,c=c,q=q,n=len(ins),flat=s['flat'],ok=s['ok'],sat=round(s['sat']),m=int(bool(s.get('merged'))),side=int(side)))
    return res
def cand_seq(LN,inbox,x0,x1,y1):
    return [l for l in LN if not inbox(l) and l[1]>y1-12 and l[1]<y1+190 and ovl(x0-5,x1+5,l[0],l[2])>0.6*(l[2]-l[0]) and len(l[4])>3]
if __name__=='__main__':
    pg=[l.split() for l in open('pages.txt')]
    if len(sys.argv)>1: pg=[a.split('-') for a in sys.argv[1:]]
    def go(a):
        try: return page(*a)
        except Exception as e: print(a,repr(e)); return []
    with ThreadPoolExecutor(3) as ex: R=[r for x in ex.map(go,pg) for r in x]
    for r in R: r['c']=clean(r['c']); r['q']=clean(r['q'],True)
    json.dump(R,open('raw.json' if len(sys.argv)==1 else 'rawt.json','w'),ensure_ascii=False,indent=0)
    print(len(R)); 
    if len(sys.argv)>1:
        for r in R: print(r['b'],r['p'],r['w'],r['h'],r['n'],r['flat'],r['m'],r['ok'],r['sat'],'|',r['c'],'|',r['q'])
