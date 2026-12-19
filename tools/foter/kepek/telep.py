# A szabad építés (Folyóparti város, maja, inka, azték világ) képei: python3 tools/foter/kepek/telep.py (a repó gyökeréből)
# A meglévő csempés épületrajzokról lekerül a lemez széle, hogy összefüggő tájon álljanak. A vászon mérete és a talppont nem változik.
import re, os, sys, glob, json, cv2, numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__)); from reform import rd, zaj, talp, seta
P='public/assets/korter/jatek/'; O='public/assets/korter/telep/'; os.makedirs(O,exist_ok=True); MAN=json.load(open(P+'manifest.json'))['atlases']
def ki(n,i,q=85): Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA if i.shape[2]==4 else cv2.COLOR_BGR2RGB)).save(O+n.replace('/','_')+'.webp',quality=q,method=4)
def szel(i,ax,ay,vast):
    i=talp(i,vast); h,w=i.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); hy=96*w/320; cy=ay-vast-hy; d=1-(abs(xx-ax)/(w*.485)+abs(yy-cy)/hy)
    hs=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2HSV); g=((hs[...,0]>18)&(hs[...,0]<62)&(hs[...,1]>55)).astype(np.float32); g=np.maximum(g,((hs[...,0]>82)&(hs[...,0]<118)&(hs[...,1]>60)).astype(np.float32)); g=np.clip(cv2.GaussianBlur(g,(0,0),3)*1.6,0,1); al=np.clip((yy-cy)/10,0,1)
    f=np.clip((d+zaj((h,w),5,2)*.045+.01)/.16,0,1); f2=np.clip((d+zaj((h,w),4,3)*.02+.015)/.035,0,1); i[...,3]=(i[...,3]*(1-al+al*f2*(1-g+g*f))*np.clip(np.minimum(xx,w-1-xx)/11+zaj((h,w),4,5)*.12,0,1)).astype(np.uint8); return i
imgs=sorted(set(re.findall(r"B\('\w+', '([\w/]+)'",open('src/empire2/data.js').read())))
for n in imgs:
    a,k=n.split('/'); ax,ay=MAN[a]['items'][k]['anchor']; ki(n,szel(rd(P+n+'.webp'),ax,ay,9))
for n,v in (('kornyezet/hegy',12),('maja/erdo',12)): a,k=n.split('/'); ki(n,szel(rd(P+n+'.webp'),*MAN[a]['items'][k]['anchor'],v))
NO={'okori_gazdalkodo_no','kozepkori_kereskedo_no','kozepkori_tudos_no','koraujkori_polgar_no','ipari_munkas_no'}
for f in glob.glob(P+'lakok/*.webp'): n=os.path.basename(f)[:-5]; seta(rd(f),int(n in NO)).save(O+f'j_{n}.webp',quality=82,method=4)
# csempézhető rét a főtér terepképéből: képfoltozás minimális hibájú varratokkal
t=cv2.imread('public/assets/korter/foter/terep.webp'); src=[t[330:640,560:1000],t[420:660,330:640],t[330:560,1000:1290]]
def foltoz(srcs,W,H,b,ov,tries=60):
    r=np.random.default_rng(3); st=b-ov; nx,ny=W//st,H//st; W,H=nx*st,ny*st; o=np.zeros((H,W,3),np.float32); w=np.zeros((H,W,1),np.float32); r1=np.minimum(np.arange(b)+1,b-np.arange(b)); m=np.clip(r1/ov,0,1); m=(m*m*(3-2*m)); m=np.outer(m,m)[...,None].astype(np.float32)+1e-4
    for j in range(ny):
        for i in range(nx):
            I=np.ix_(np.arange(j*st,j*st+b)%H,np.arange(i*st,i*st+b)%W); cw=w[I]; cur=o[I]/np.maximum(cw,1e-4); best=None
            for _ in range(tries):
                s=srcs[r.integers(len(srcs))]; y=r.integers(0,s.shape[0]-b+1); x=r.integers(0,s.shape[1]-b+1); p=s[y:y+b,x:x+b].astype(np.float32); e=(((p-cur)**2)*(cw>.02)).sum()/((cw>.02).sum()+1)
                if best is None or e<best[0]: best=(e,p)
            o[I]+=best[1]*m; w[I]+=m
    o/=w; T=np.tile(o,(3,3,1)); lo=cv2.GaussianBlur(T,(0,0),40)[H:2*H,W:2*W]; return np.clip(o-lo*.75+lo.mean((0,1))*.75,0,255).astype(np.uint8)
g=foltoz(src,800,600,200,60); ki('t_fu',g,82); print(len(imgs),sum(os.path.getsize(f) for f in glob.glob(O+'*'))/1e6)
