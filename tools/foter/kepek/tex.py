import numpy as np, cv2, os
R=cv2.imread('latvanyterv.png'); OUT='spr/'
P='public/assets/korter/birodalom43/'
def up(b,s): 
    x0,y0,x1,y1=b; im=cv2.resize(R[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4); return cv2.addWeighted(im,1.4,cv2.GaussianBlur(im,(0,0),1.5),-.4,0)
def quilt(srcs,W,H,b,ov,seed=0,wrapy=True,tries=40):
    """kepfoltozas minimalis hibaju vagassal, korbeero (csempezheto) eredmennyel"""
    rng=np.random.default_rng(seed); st=b-ov; nx,ny=W//st,H//st; W,H=nx*st,ny*st
    out=np.zeros((H,W,3),np.float32); done=np.zeros((H,W),bool)
    def idx(y,x): return np.ix_(np.arange(y,y+b)%H,np.arange(x,x+b)%W)
    for j in range(ny):
        for i in range(nx):
            I=idx(j*st,i*st); cur=out[I]; d=done[I]; best=None
            for _ in range(tries):
                s=srcs[rng.integers(len(srcs))]; y=rng.integers(0,s.shape[0]-b+1); x=rng.integers(0,s.shape[1]-b+1); p=s[y:y+b,x:x+b].astype(np.float32)
                e=(((p-cur)**2).sum(2)*d).sum()/(d.sum()+1)
                if best is None or e<best[0]: best=(e,p)
            p=best[1]
            # lagy varrat: hibaterkep alapu atmenet
            m=np.ones((b,b),np.float32)
            E=((p-cur)**2).sum(2)
            def seam(E):   # fuggoleges vagas
                c=E.copy()
                for r in range(1,c.shape[0]): c[r]+=np.minimum(np.minimum(np.r_[1e9,c[r-1,:-1]],c[r-1]),np.r_[c[r-1,1:],1e9])
                k=[int(c[-1].argmin())]
                for r in range(c.shape[0]-2,-1,-1):
                    a=max(0,k[-1]-1); k.append(a+int(c[r,a:k[-1]+2].argmin()))
                return k[::-1]
            if d[:, :ov].mean()>.5:
                for r,k in enumerate(seam(E[:, :ov])): m[r,:k]=0
            if d[:, -ov:].mean()>.5:
                for r,k in enumerate(seam(E[:, -ov:])): m[r,b-ov+k:]=0
            if d[:ov].mean()>.5:
                for c_,k in enumerate(seam(E[:ov].T)): m[:k,c_]=0
            if d[-ov:].mean()>.5:
                for c_,k in enumerate(seam(E[-ov:].T)): m[b-ov+k:,c_]=0
            m=cv2.GaussianBlur(m,(0,0),.8); m[~d]=1
            out[I]=cur*(1-m[...,None])+p*m[...,None]; done[I]=True
    return np.clip(out,0,255).astype(np.uint8)
def flat(im,s=60):   # nagy fenyfoltok kiegyenlitese
    f=im.astype(np.float32); t=np.tile(f,(3,3,1)); g=cv2.GaussianBlur(t,(0,0),s)[im.shape[0]:2*im.shape[0],im.shape[1]:2*im.shape[1]]; return np.clip(f-g+f.mean((0,1)),0,255).astype(np.uint8)
s=1.7
ko=[up((1128,815,1190,862),s),up((348,845,396,888),s),up((395,792,440,800+12),s)] 
ko=[k for k in ko if min(k.shape[:2])>=60]
cv2.imwrite(OUT+'t_ko.png',flat(quilt(ko,520,400,60,18,1)))
gr=[up((1172,252,1218,300),s),up((1110,262,1126,290),s)]; gr=[k for k in gr if min(k.shape[:2])>=56]
cv2.imwrite(OUT+'t_kavics.png',flat(quilt(gr,520,400,56,18,2)))
# falszoveg a projekt kofalabol (d_fal34): a ferde falsikokat kiegyenesitjuk
F=cv2.imread(P+'d_fal34.webp',cv2.IMREAD_UNCHANGED)[...,:3]
def rect(x0,x1,yt0,yt1,h,s):   # bal felso, jobb felso y, magassag
    M=cv2.getPerspectiveTransform(np.float32([[x0,yt0],[x1,yt1],[x1,yt1+h],[x0,yt0+h]]),np.float32([[0,0],[(x1-x0)*s,0],[(x1-x0)*s,h*s],[0,h*s]])); return cv2.warpPerspective(F,M,(int((x1-x0)*s),int(h*s)),flags=cv2.INTER_CUBIC)
A=[rect(72,110,95,82,95,2),rect(19,33,118,125,60,2),rect(122,162,138,124,52,2),rect(222,238,104,98,70,2)]
A=[a for a in A if min(a.shape[:2])>=56]; print([a.shape for a in A])
q=flat(quilt(A,760,152,56,18,3,tries=80),40).astype(np.float32); q*=np.array([.86,.97,1.06]); cv2.imwrite(OUT+'t_fal.png',np.clip(q*1.04,0,255).astype(np.uint8))
# vesszofonat: egy mezo a ket karo kozott, kiegyenesitve
F=cv2.imread(P+'d_fal14.webp',cv2.IMREAD_UNCHANGED)[...,:3]
w=rect(90,111,88,98,52,2.6); w2=rect(120,140,104,113,50,2.6); w2=cv2.resize(w2,(w.shape[1],w.shape[0])); cv2.imwrite(OUT+'t_vesszo.png',np.hstack([w,w2,cv2.flip(w,1),cv2.flip(w2,1)]))
I=cv2.imread(P+'d_fal14.webp',cv2.IMREAD_UNCHANGED)
def spr(I,poly,name,s=2):
    p=np.array(poly,float); x0,y0=(p.min(0)-2).astype(int); x1,y1=(p.max(0)+3).astype(int); c=cv2.resize(I[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.round((p-[x0,y0])*s*16).astype(int)],255,cv2.LINE_AA,4); c[...,3]=np.minimum(c[...,3],m); cv2.imwrite(OUT+name+'.png',c)
spr(I,[(111,100),(115,98),(120,100),(120,166),(111,163)],'karo')
I=cv2.imread(P+'d_fal24.webp',cv2.IMREAD_UNCHANGED)
# ronkok a palank belso, tiszta oldalarol es az elso falrol
logs=[(165,8),(174,13),(184,18),(194,22),(204,27),(213,31),(224,37),(236,39)]
for k,(x,y) in enumerate(logs): spr(I,[(x+1,y+12),(x+5,y),(x+10,y+12),(x+10,y+46),(x+1,y+43)],f'ronk{k}',3)
import glob
T=[cv2.imread(OUT+n+'.png') for n in ('t_ko','t_kavics','t_fal','t_vesszo')]+[cv2.imread(f) for f in sorted(glob.glob(OUT+'ronk*.png'))+[OUT+'karo.png']]
S=np.full((960,1100,3),90,np.uint8); S[:T[0].shape[0],:T[0].shape[1]]=T[0]; S[:T[1].shape[0],550:550+T[1].shape[1]]=T[1]; S[430:430+T[2].shape[0],:T[2].shape[1]]=T[2]; S[620:620+T[3].shape[0],:T[3].shape[1]]=T[3]; x=0
for t in T[4:]: S[780:780+t.shape[0],x:x+t.shape[1]]=t; x+=t.shape[1]+8
cv2.imwrite('out/t.png',S)
