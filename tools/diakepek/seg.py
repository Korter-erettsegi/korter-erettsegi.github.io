import cv2,numpy as np,csv,sys,json,os
R='/home/claude/korter-erettsegi.github.io/public/tortk'
S=1.8
def words(b,p):
    W=[]
    for r in csv.DictReader(open(f'/tmp/ocr/{b}-{p}.tsv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
        if r['level']=='5' and float(r['conf'])>35 and r['text'].strip():
            x,y,w,h=[int(r[k])/S for k in('left','top','width','height')]
            W.append(dict(x=x,y=y,w=w,h=h,t=r['text'],l=(r['block_num'],r['par_num'],r['line_num']),c=float(r['conf'])))
    return W
def seg(b,p):
    im=cv2.imread(f'{R}/{b}/{p}.webp'); H,Wd=im.shape[:2]
    small=im[H//30:-H//30:7,20:-20:7].reshape(-1,3); q=(small//6).astype(int); k=q[:,0]*10000+q[:,1]*100+q[:,2]
    v,c=np.unique(k,return_counts=True); bg=np.median(small[k==v[c.argmax()]],axis=0)
    d=np.abs(im.astype(np.int16)-bg).max(2); m=(d>9).astype(np.uint8)
    dens=cv2.boxFilter(m.astype(np.float32),-1,(21,21)); core=(dens>0.82).astype(np.uint8)
    core=cv2.morphologyEx(core,cv2.MORPH_OPEN,np.ones((31,31),np.uint8)); core=cv2.dilate(core,np.ones((9,9),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(core)
    W=words(b,p); out=[]
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if w<70 or h<50: continue
        # pontos szegély
        x0,y0,x1,y1=max(0,x-6),max(0,y-6),min(Wd,x+w+6),min(H,y+h+6)
        sub=m[y0:y1,x0:x1]; col=np.where(sub.mean(0)>.35)[0]; row=np.where(sub.mean(1)>.35)[0]
        if len(col) and len(row): x0,x1,y0,y1=x0+col[0],x0+col[-1]+1,y0+row[0],y0+row[-1]+1
        ins=[q for q in W if x0-3<q['x']+q['w']/2<x1+3 and y0-3<q['y']+q['h']/2<y1+3 and len(q['t'])>2 and q['c']>70]
        area=(x1-x0)*(y1-y0); td=sum(q['w']*q['h'] for q in ins)/area
        crop=im[y0:y1,x0:x1]; qq=(crop[::3,::3].reshape(-1,3)//12).astype(int); kk=qq[:,0]*10000+qq[:,1]*100+qq[:,2]
        _,cc=np.unique(kk,return_counts=True); flat=np.sort(cc)[::-1][:4].sum()/len(kk)
        long=[q for q in ins if len(q['t'])>3]
        hb=(y1-y0)
        typ='szoveg' if (td>.2 and flat>.45) or (td>.3) else 'kep'
        if y0<45 or (hb<60 and typ!='szoveg'): typ='egyeb'
        out.append(dict(x=int(x0),y=int(y0),w=int(x1-x0),h=int(y1-y0),td=round(float(td),2),flat=round(float(flat),2),n=len(ins),typ=typ))
    return im,out,W
if __name__=='__main__':
    ims=[]
    for a in sys.argv[2:]:
        b,p=a.split('-'); im,o,W=seg(b,p); print(a,o)
        for r in o:
            c={'kep':(0,0,255),'szoveg':(255,120,0),'egyeb':(150,150,150)}[r['typ']]
            cv2.rectangle(im,(r['x'],r['y']),(r['x']+r['w'],r['y']+r['h']),c,6)
            cv2.putText(im,f"{r['td']} {r['flat']}",(r['x']+8,r['y']+35),0,1,c,3)
        ims.append(cv2.resize(im,(620,834)))
    k=4; ims+= [np.full((834,620,3),255,np.uint8)]*(-len(ims)%k)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+k]) for i in range(0,len(ims),k)]))
