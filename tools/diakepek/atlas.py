import cv2,numpy as np,json,re
R='/home/claude/korter-erettsegi.github.io/public/'
L=json.load(open('leckek.json')); M={}
for l in L:
    for m in l['maps'] or []: M.setdefault((m['src'],m['ref']),(m['title'],m.get('rot',0)))
print(len(M),'térkép',len({k[0] for k in M}),'oldal')
def cut(m,x0,y0,x1,y1,d=0):
    sub=m[y0:y1,x0:x1]; r=np.where(sub.mean(1)>.02)[0]; c=np.where(sub.mean(0)>.02)[0]
    if not len(r) or not len(c): return []
    x0,x1,y0,y1=x0+c[0],x0+c[-1]+1,y0+r[0],y0+r[-1]+1; sub=m[y0:y1,x0:x1]
    if x1-x0<200 or y1-y0<200: return []
    for ax in (1,0):
        e=sub.mean(ax)<.01; i=0
        while i<len(e):
            if e[i]:
                j=i
                while j<len(e) and e[j]: j+=1
                if j-i>=5 and i>60 and len(e)-j>60:
                    k=(i+j)//2
                    return cut(m,x0,y0,x1,y0+k,d+1)+cut(m,x0,y0+k,x1,y1,d+1) if ax==1 else cut(m,x0,y0,x0+k,y1,d+1)+cut(m,x0+k,y0,x1,y1,d+1)
                i=j
            i+=1
    return [(int(x0),int(y0),int(x1-x0),int(y1-y0))]
out={}; ims=[]
for src in sorted({k[0] for k in M}):
    im=cv2.imread(R+src); H,W=im.shape[:2]; m=(im.min(2)<238).astype(np.uint8)
    # a színes sáv (a lap széle) és a fejléc levágása
    top=85 if 'tort' in src else 150; s=im[H//2:H//2+400].astype(int).mean(0)
    l,r=0,W
    sat=im.max(2).astype(int)-im.min(2); 
    for x in range(0,130):
        if im[300:H-300,x].std(0).max()<14 : l=x+1
    for x in range(W-1,W-130,-1):
        if im[300:H-300,x].std(0).max()<14 : r=x
    B=sorted(cut(m,l,top,r,H-60),key=lambda b:(b[1]//250,b[0]))
    refs=sorted(k[1] for k in M if k[0]==src); out[src]=dict(B=B,refs=refs)
    for i,b in enumerate(B): cv2.rectangle(im,b[:2],(b[0]+b[2],b[1]+b[3]),(255,0,255),14); cv2.putText(im,str(i),(b[0]+b[2]//2,b[1]+b[3]//2),0,7,(255,0,255),18)
    cv2.putText(im,src[7:-5]+' '+','.join(re.sub(r'^\d+','',x) for x in refs),(330,75),0,2.6,(0,0,255),8)
    ims.append(cv2.resize(im,(300,402)))
json.dump(out,open('atlasB.json','w'))
k=8; ims+=[np.full((402,300,3),255,np.uint8)]*(-len(ims)%k)
A=[np.hstack(ims[i:i+k]) for i in range(0,len(ims),k)]
for i in range(0,len(A),4): cv2.imwrite(f'/tmp/at{i//4}.png',np.vstack(A[i:i+4]))
