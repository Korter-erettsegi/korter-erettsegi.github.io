import numpy as np, cv2
from scipy.spatial import cKDTree
OUT='spr/'
rng=np.random.default_rng(5)
ref=cv2.imread('latvanyterv.png')[815:862,1128:1190].reshape(-1,3).astype(float); print('ko atlag BGR',ref.mean(0),ref.std(0))
def fbm(W,H,s0,n=5,seed=0):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); a=1
    for k in range(n):
        s=s0/2**k; t=r.normal(size=(H,W)).astype(np.float32); t=cv2.GaussianBlur(np.tile(t,(3,3)),(0,0),s)[H:2*H,W:2*W]; o+=a*t/t.std(); a*=.6
    return o/o.std()
def stones(P,W,H,asp,per,tone,gap=1.1,light=(.75,-.65),seed=0):
    """P: ko kozepek (px). asp: fuggoleges nyujtas a tavlati laposodashoz"""
    Q=P*[1,asp]; n=len(P)
    if per: Q=np.vstack([Q+[dx*W,dy*H*asp] for dx in(-1,0,1) for dy in(-1,0,1)]); ids=np.tile(np.arange(n),9)
    else: ids=np.arange(n)
    yy,xx=np.mgrid[0:H,0:W]; X=np.c_[xx.ravel(),yy.ravel()*asp].astype(float); w=fbm(W,H,3,2,9).ravel()*.35; X+=w[:,None]
    d,i=cKDTree(Q).query(X,k=2); a,b=Q[i[:,0]],Q[i[:,1]]; e=((b-a)*((a+b)/2-X)).sum(1)/np.linalg.norm(b-a,axis=1)   # tavolsag a ko szeletol
    e=e.reshape(H,W); rel=(X-a); r=np.random.default_rng(seed); tn=r.normal(size=n)[ids[i[:,0]]].reshape(H,W); hue=r.normal(size=n)[ids[i[:,0]]].reshape(H,W)
    m=np.clip((e-gap*.4)/gap,0,1); dome=np.clip(e/3.2,0,1); sx=(rel[:,0]*light[0]+rel[:,1]*light[1]).reshape(H,W); edge=np.clip(sx/5,-1,1)*(1-dome)
    v=1+.085*tn+.16*edge+.05*fbm(W,H,2,2,3)+.03*fbm(W,H,60,3,4)
    col=np.stack([tone[0]*(v-.03*hue),tone[1]*v,tone[2]*(v+.02*hue)],-1); g=np.array(tone)*.56
    return col*m[...,None]+g*(1-m[...,None])
tone=ref.mean(0)*1.03
# soros kockako (csempe)
W,H=960,720; sw,sh=15,8.4; P=[]; rows=round(H/sh)
for j in range(rows):
    n=round(W/sw); o=(j%2)*.5+rng.uniform(-.1,.1)
    for i in range(n): P.append([((i+o+rng.uniform(-.17,.17))*W/n)%W,(j+.5+rng.uniform(-.12,.12))*H/rows])
cv2.imwrite(OUT+'t_ko.jpg',np.clip(stones(np.array(P),W,H,1.75,True,tone,seed=1),0,255),[1,93])
# korkoros dijburkolat a ter kozepen
W,H=960,490; P=[]; asp=1.95; R=16
while R<490:
    n=max(6,round(2*np.pi*R/15.5)); o=rng.uniform(0,7)
    for i in range(n):
        t=o+2*np.pi*(i+rng.uniform(-.14,.14))/n; rr=R+rng.uniform(-1,1); P.append([W/2+rr*np.cos(t),H/2+rr*np.sin(t)/asp])
    R+=15
a=stones(np.array(P),W,H,asp,False,tone,seed=2)
yy,xx=np.mgrid[0:H,0:W]; rr=np.hypot(xx-W/2,(yy-H/2)*asp)
for q in (150,300,435): a*=(1-.17*np.exp(-((rr-q)/3.5)**2))[...,None]
al=np.clip((475-rr)/28+fbm(W,H,8,3,7)*.25,0,1)*255
cv2.imwrite(OUT+'t_diszko.png',np.dstack([np.clip(a,0,255),al]).astype(np.uint8))
# fold es kavics
W,H=960,720
f=fbm(W,H,40,6,11); g=fbm(W,H,2.2,3,12); st=cv2.GaussianBlur(np.random.default_rng(3).normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=14,sigmaY=1.1); st/=st.std()
base=np.array([86,128,164.]); v=1+.06*f+.055*g+.012*st
P=rng.uniform(0,1,(1500,2))*[W,H]; d=np.zeros((H,W),np.float32)
for x,y in P: cv2.ellipse(d,(int(x),int(y)),(int(rng.integers(1,4)),int(rng.integers(1,3))),0,0,360,float(rng.uniform(.1,.32)),-1,cv2.LINE_AA)
sh=np.roll(d,(1,-1),(0,1))
cv2.imwrite(OUT+'t_fold.jpg',np.clip(base*(v+cv2.GaussianBlur(d,(0,0),.6)-.8*cv2.GaussianBlur(sh*(d<.02),(0,0),.8))[...,None],0,255),[1,92])
P=rng.uniform(0,1,(34000,2))*[W,H]; k=stones(P,W,H,1.6,True,np.array([118,152,180.]),gap=1.0,seed=4); mx=np.clip(.2+.2*fbm(W,H,14,4,15),0,.6)[...,None]
cv2.imwrite(OUT+'t_kavics.jpg',np.clip(k*mx+base*1.1*v[...,None]*(1-mx),0,255),[1,92])
T=np.full((1230,1940,3),90,np.uint8); 
for n,x,y in (('t_ko.jpg',0,0),('t_fold.jpg',970,0),('t_kavics.jpg',970,730)): i=cv2.imread(OUT+n)[:1230-y]; T[y:y+min(720,1230-y),x:x+960]=i[:min(720,1230-y)]
i=cv2.imread(OUT+'t_diszko.png',-1); al=i[...,3:]/255.; T[730:1220,0:960]=i[...,:3]*al+T[730:1220,0:960]*(1-al); cv2.imwrite('out/t.png',T)
# ronkok ujra, pontos hatarokkal
P_='public/assets/korter/birodalom43/'; I=cv2.imread(P_+'d_fal24.webp',-1); cv2.imwrite('out/log.png',cv2.resize(I[20:120,0:260,:3],None,fx=6,fy=6,interpolation=2))

# kofal: a projekt falszovetebol es egyenetlen sorokba rakott kovekbol
W,H=1200,160; P=[]; y=0; j=0
while y<H-4:
    h=[11,8,13,9,12,10][j%6]; h=min(h,H-y); x=rng.uniform(-6,0)
    while x<W-6:
        w=rng.uniform(12,30); P.append([(x+w/2)%W,y+h/2+rng.uniform(-1,1)]); x+=w
    y+=h; j+=1
t=stones(np.array(P),W,H,1.9,True,np.array([118,142,160.]),gap=1.3,seed=9)
q=cv2.imread(OUT+'t_fal.png').astype(float); q=np.tile(cv2.resize(q,None,fx=.8,fy=.8),(2,3,1))[:H,:W]; q/=q.mean((0,1))
v=1+.05*fbm(W,H,25,4,21); cv2.imwrite(OUT+'t_fal2.png',np.clip(t*(.45+.55*q)*v[...,None],0,255).astype(np.uint8)); cv2.imwrite('out/fal.png',np.clip(t*(.45+.55*q)*v[...,None],0,255).astype(np.uint8))
