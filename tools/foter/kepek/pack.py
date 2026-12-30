import cv2, numpy as np, os, json, glob
from PIL import Image,ImageEnhance
B='public/assets/korter/birodalom43/'; O='public/assets/korter/foter/'; os.makedirs(O,exist_ok=True)
for f in glob.glob(O+'*'): os.remove(f)
D='demo/'; S='spr/'; M={}
def rd(p): 
    i=cv2.imread(p,-1) if p.endswith('.png') else cv2.cvtColor(np.array(Image.open(p).convert('RGBA')),cv2.COLOR_RGBA2BGRA); return i
def clean(i,skirt=True):
    a=(i[...,3]>60).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(a,np.ones((5,5))))
    if n>2:
        k=1+st[1:,4].argmax(); big=st[k,4]
        for q in range(1,n):
            if st[q,4]<big*.06: i[...,3][l==q]=0
    ys,xs=np.where(i[...,3]>25); i=i[ys.min():ys.max()+1,xs.min():xs.max()+1].copy()
    if skirt:   # a fuves talp szelenek lagy, egyenetlen elmosasa: belesimul a terepbe
        h,w=i.shape[:2]; p=cv2.copyMakeBorder(i,14,14,14,14,cv2.BORDER_CONSTANT,value=(0,0,0,0)); al=p[...,3]; d=cv2.distanceTransform((al>110).astype(np.uint8),cv2.DIST_L2,5)
        hsv=cv2.cvtColor(p[...,:3],cv2.COLOR_BGR2HSV); g=((hsv[...,0]>22)&(hsv[...,0]<60)&(hsv[...,1]>55)).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),3)
        n=cv2.GaussianBlur(np.random.default_rng(1).normal(size=al.shape).astype(np.float32),(0,0),3); n/=n.std()
        yy=np.linspace(0,1,al.shape[0])[:,None]; low=np.clip((yy-.45)/.2,0,1)
        f=np.clip((d+n*2.2-1)/9,0,1); k=np.clip(g*1.7,0,1)*low; p[...,3]=(al*(1-k+k*f)).astype(np.uint8); i=p[14:-14,14:-14]
    return i
def save(n,i,q=86,maxw=None):
    if maxw and i.shape[1]>maxw: i=cv2.resize(i,(maxw,round(i.shape[0]*maxw/i.shape[1])),interpolation=cv2.INTER_AREA)
    if i.ndim==3 and i.shape[2]==4: im=Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA))
    else: im=Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGR2RGB))
    im.save(O+n+'.webp',quality=q,method=4); M[n]=[i.shape[1],i.shape[0]]
for f in ('house','storage','metal','market','hall','workshop','watch'):
    for l in (1,2,3,4):
        if (f,l) in (('hall',3),('hall',4)): continue
        i=rd(f'{D}{f}_{l}.png')
        if f=='market' and l==2: i[:,355:,3]=0
        i=clean(i)
        if (i[:,0,3]>60).sum()>25: r=np.clip((np.arange(i.shape[1])-1+3*np.sin(np.arange(i.shape[0])/9.)[:,None])/16,0,1); i[...,3]=(i[...,3]*r).astype(np.uint8)   # szelen levagott kep
        save(f'{f}_{l}',i)
for f in ('house','farm','hall'):
    for l in (1,2,3,4): 
        i=rd(f'{D}build_{f}_{l}.png'); i[:20,:,3]=0 if not (f=='hall' and l>2) else i[:20,:,3]; save(f'ep_{f}_{l}',clean(i))
save('templom',clean(rd(D+'church.png')))
for n,o in (('e_hall','hall_3'),('e_culture2','apatsag'),('e_wood','wood'),('e_stone','stone'),('e_gold','gold'),('e_mill4','mill_1'),('mill','mill_3'),('e_mill1','ep_mill_1'),('e_mill2','ep_mill_2'),('e_mill3','ep_mill_3'),('e_watch1','ep_watch_1'),('e_watch2','ep_watch_2'),('e_watch3','ep_watch_3'),('apartment','berhaz'),('factory','gyar'),('guild','megyehaza'),('szeker','szeker'),('hut','hut')): save(o,clean(rd(B+n+'.webp')))
def paste(c,i,x,y,w):
    h=round(i.shape[0]*w/i.shape[1]); i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32); y-=h
    r=c[y:y+h,x:x+w]; a=i[...,3:]/255; b=r[...,3:]/255; o=a+b*(1-a); r[...,:3]=np.where(o>0,(i[...,:3]*a+r[...,:3]*b*(1-a))/np.maximum(o,1e-4),0); r[...,3:]=o*255
def field(i):   # levagott csempeszel helyett szabalytalan folt
    i=clean(i.copy(),False); h,w=i.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; n=cv2.GaussianBlur(np.random.default_rng(2).normal(size=(h,w)).astype(np.float32),(0,0),4); n/=n.std()
    d=1-(abs(xx-w/2)/(w/2)+abs(yy-h*.47)/(h*.5)); top=yy<h*.45; a=np.clip((d-.02+n*.02)/.07,0,1); a=np.where(top,1,a); i[...,3]=(i[...,3]*a).astype(np.uint8); return i
def halk(i,sa=.72,v=.95):
    h=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); h[...,1]*=sa; h[...,2]*=v; i=i.copy(); i[...,:3]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR); return i
fa,orc,hut,ag=halk(field(rd(B+'farm.webp'))),field(rd(B+'orchard.webp')),clean(rd(B+'hut.webp')),rd(S+'agyas.png'); s1,s2=clean(rd(D+'storage_1.png')),clean(rd(D+'storage_2.png')); h1=clean(rd(D+'house_1.png'))
for l,L in {1:[(h1,20,190,230),(ag,190,250,200)],2:[(h1,10,185,220),(fa,160,290,250)],3:[(h1,0,190,200),(s1,215,160,130),(fa,130,300,270)],4:[(s2,10,185,200),(orc,225,200,195),(fa,110,305,260)]}.items():
    c=np.zeros((320,430,4),np.float32); [paste(c,*x) for x in L]; save(f'farm_{l}',clean(c.astype(np.uint8),False))
# latvanytervbol kivagott elemek
p=rd(S+'palota.png'); c=np.zeros((p.shape[0]+12,p.shape[1],4),np.float32); c[:p.shape[0]]=p; b=rd(S+'bokor.png')[:-9]; 

R=cv2.imread('latvanyterv.png')   # a takart bal also sarok potlasa a torony sajat falabol
def ki(box): x0,y0,x1,y1=box; r=cv2.resize(R[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(r,1.35,cv2.GaussianBlur(r,(0,0),1.6),-.35,0)
t=ki((941,622,979,664)); m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32([(12,196),(84,196),(84,322),(60,318),(12,296)])],1); ph=c[...,3]
ox=10; 
for yy in range(196,324):
    sy=(yy-196)%t.shape[0]
    for xx in range(12,84):
        if m[yy,xx] and ph[yy,xx]<200: a=ph[yy,xx]/255; c[yy,xx,:3]=c[yy,xx,:3]*a+t[sy,min(t.shape[1]-1,xx-ox)]*(1-a); c[yy,xx,3]=255
for x,y,w in ((2,312,46),(34,330,40),(70,338,36)): paste(c,b,x,y,w)
save('palota',c.astype(np.uint8),88)
k=rd(S+'katedralis.png'); c=np.zeros((k.shape[0]+10,k.shape[1]+10,4),np.float32); c[:k.shape[0],:k.shape[1]]=k
for x,y,w in ((158,444,44),(196,440,50),(240,436,52),(6,424,34)): paste(c,b,x,y,w)
save('katedralis',c.astype(np.uint8),88)
k=rd(S+'karam.png'); k[:26,:,3]=0; cv2.ellipse(k,(166,20),(26,46),0,0,360,(0,0,0,0),-1); save('karam',k)
f=rd(S+'fa1.png'); m=np.zeros(f.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32([(0,55),(14,62),(38,92),(46,108),(40,112),(0,80)])],1); f[...,3][m>0]=0; save('fa1',f)

for n in ('fa5','fa6','fa2','fa3','fa4'):   # a kave es ut vilagos maradvanyai a lomb szelen
    f=rd(S+n+'.png'); h=cv2.cvtColor(cv2.GaussianBlur(f[...,:3],(0,0),2),cv2.COLOR_BGR2HSV).astype(np.float32); hh=int(f.shape[0]*.72); g=np.clip((h[...,1]-95)/30,0,1); g=np.maximum(g,np.clip((85-h[...,2])/25,0,1)); g[hh:]=1; f[...,3]=(f[...,3]*g).astype(np.uint8); cv2.imwrite(S+n+'.png',f)
cv2.imwrite(S+'bokor.png',b)
for n in ('fa2','fa3','fa4','fa5','fa6','virag1','virag2','ciprus1','ciprus2','fenyo','fenyo2','cserep','bokor','szikla','tehen','bogracs','agyas','kapolna','kapu','fakapu','torony','kistorony','szokokut','kut_vas','kut_fa','stand_piros','stand_kek','stand_bez','stand_piros2','stand_bez2','stand_kek2','stand_par'): save(n,rd(S+n+'.png'),88)
for n in ('t_ko.jpg','t_fold.jpg','t_kavics.jpg'): save(n[:-4],cv2.imread(S+n),80)
save('t_diszko',rd(S+'t_diszko.png'),82); save('t_fal',cv2.imread(S+'t_fal2.png'),88); save('terep',cv2.imread(D+'terrain.png')[...,:3],84)
v=cv2.imread(S+'t_vesszo.png'); save('t_vesszo',v[24:,:],88)
I=rd(B+'d_fal24.webp'); L=[]
for cx,t in ((44.2,54.5),(55.8,52.5),(66.7,47.5),(78.3,43.5),(90,38.5),(101,32.5),(112,26),(123.3,20.5)):
    z=3; M2=np.float32([[z,0,-(cx-6)*z],[0,z,-(t-1)*z]]); g=cv2.warpAffine(I,M2,(36,144),flags=cv2.INTER_CUBIC); m=np.zeros((144,36),np.uint8); cv2.fillPoly(m,[np.int32([(1,42),(18,3),(34,42),(34,144),(1,144)])],255,cv2.LINE_AA); g[...,3]=m; L.append(g)
save('ronkok',np.hstack(L),90); save('karo',rd(S+'karo.png'),88)
# jarokelok: 8 kockas csikok a meglevo mozgokepekbol
R=['foldmuves','favago','kofarago','banyasz','kovacs','molnar','fuvaros','kereskedo','kronikas','gyogyito','epito','or','kovet']
for r in R:
    for mz in 'jm':
        p=f'{B}m_{r}_{mz}.webp'
        if not os.path.exists(p): continue
        im=Image.open(p); fr=[]
        for q in range(getattr(im,'n_frames',1)): im.seek(q); fr.append(im.convert('RGBA'))
        fr=fr[:8]; W,H=120,115; s=Image.new('RGBA',(W*len(fr),H)); [s.paste(ImageEnhance.Brightness(ImageEnhance.Color(x.resize((W,H),1)).enhance(1.2)).enhance(1.22),(q*W,0)) for q,x in enumerate(fr)]; s.save(f'{O}j_{r}_{mz}.webp',quality=80,method=4); M[f'j_{r}_{mz}']=[s.width,s.height]
json.dump(M,open('src/vilag/foter/kepek.json','w'),separators=(',',':')); print(len(M),sum(os.path.getsize(f) for f in glob.glob(O+'*'))/1e6)
L=sorted(glob.glob(O+'*.webp')); from PIL import ImageDraw; c=170; T=Image.new('RGB',(11*c,-(-len(L)//11)*c),(150,140,120)); d=ImageDraw.Draw(T)
for q,f in enumerate(L): t=Image.open(f).convert('RGBA'); n=os.path.basename(f)[:-5]; t.thumbnail((c,c-14)); T.paste(t,(q%11*c,q//11*c+14),t); d.text((q%11*c+2,q//11*c),n,fill='black')
T.save('out/p.png')
