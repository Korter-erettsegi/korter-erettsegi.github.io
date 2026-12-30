# A reformkori főtér képei a projekt meglévő rajzaiból: python3 tools/foter/kepek/reform.py (a repó gyökeréből)
import json, os, cv2, numpy as np
from PIL import Image, ImageEnhance
G='public/assets/korter/'; E=G+'birodalom/epulet/'; O=G+'foter/'; J='src/vilag/foter/kepek.json'; M=json.load(open(J))
def rd(p): return cv2.cvtColor(np.array(Image.open(p).convert('RGBA')),cv2.COLOR_RGBA2BGRA)
def zaj(s,r,k): n=cv2.GaussianBlur(np.random.default_rng(k).normal(size=s).astype(np.float32),(0,0),r); return n/n.std()
def talp(i,t):   # a lemez alakú talapzat oldalának levágása, egyenetlen, lágy széllel
    h,w=i.shape[:2]; a=i[...,3].astype(np.float32)/255; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=t+zaj((h,w),7,1)*t*.16
    b=cv2.remap(a,xx,yy+d,cv2.INTER_LINEAR,borderValue=0); b2=cv2.GaussianBlur(b,(0,0),t*.22); i=i.copy(); i[...,3]=(a*np.clip(np.minimum(b,b2*1.5-.25),0,1)*255).astype(np.uint8); return i
def vag(i): ys,xs=np.where(i[...,3]>25); return i[ys.min():ys.max()+1,xs.min():xs.max()+1]
def save(n,i,w): i=vag(i); w=min(w,i.shape[1]); i=cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA); Image.fromarray(cv2.cvtColor(i,cv2.COLOR_BGRA2RGBA)).save(O+n+'.webp',quality=86,method=4); M[n]=[i.shape[1],i.shape[0]]; return i
def ki(i,poly): m=np.zeros(i.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(poly)],255,cv2.LINE_AA); i=i.copy(); i[...,3]=np.minimum(i[...,3],m); return i
def paste(c,i,x,y,w):
    h=round(i.shape[0]*w/i.shape[1]); i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32); y-=h; r=c[y:y+h,x:x+w]; a=i[...,3:]/255; b=r[...,3:]/255; o=a+b*(1-a); r[...,:3]=np.where(o>0,(i[...,:3]*a+r[...,:3]*b*(1-a))/np.maximum(o,1e-4),0); r[...,3:]=o*255
def seta(i,sz):   # nyolckockás séta egy álló alakból; sz: szoknyás
    h,w=i.shape[:2]; a=i[...,3]; xs=np.where(a[int(h*.3):int(h*.6)]>80)[1]; cx=float(np.median(xs)); sz2=(np.percentile(xs,98)-np.percentile(xs,2))*.5; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    a[(yy>h*.9)&(abs(xx-cx)>sz2*.78)]=0; a[yy>h*.972]=0; hs=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2HSV); a[(yy>h*.86)&(hs[...,1]<62)&(hs[...,2]>95)]=0; a[(yy>h*.93)&(hs[...,1]<90)&(hs[...,2]>80)]=0
    csip=h*(.62 if not sz else .5); ny=np.clip((yy-csip)/(h-csip),0,1); sh=Image.new('RGBA',(960,115))
    for q in range(8):
        fi=2*np.pi*q/8; old=np.tanh((xx-cx)/4) if not sz else np.ones_like(xx); dx=np.sin(fi)*ny*old*h*(.055 if not sz else .022); dy=-abs(np.sin(fi))*h*.012-np.clip(np.sin(fi)*old,0,1)*ny*h*.02
        g=cv2.remap(i,(xx-dx).astype(np.float32),(yy-dy).astype(np.float32),cv2.INTER_LINEAR,borderValue=(0,0,0,0)); k=88/h; g=cv2.resize(g,(round(w*k),88),interpolation=cv2.INTER_AREA); im=Image.fromarray(cv2.cvtColor(g,cv2.COLOR_BGRA2RGBA)); sh.paste(ImageEnhance.Brightness(im).enhance(1.25),(q*120+round(60-cx*k),19))
    return sh
if __name__=='__main__':
    for n,o,t,w in (('pozsony_diet_1840','r_palota',16,440),('debrecen_college_1840','r_kollegium',18,460),('debrecen_greatchurch_1849','r_nagytemplom',16,420),('nagycenk_mansion_1840','r_kuria',16,440),('nagyszombat_university_1640','r_barokk',16,420),('pest_print_1848','r_polgarhaz',18,400),('vac_rail_1846','r_vasut',18,480)): save(o,talp(rd(E+n+'.webp'),t),w)
    u=rd(E+'nagyszombat_university_1640.webp'); haz=save('r_haz',ki(u,[(264,344),(300,291),(346,290),(372,288),(376,268),(390,268),(392,280),(452,258),(452,236),(468,236),(468,250),(486,246),(486,236),(502,236),(560,278),(555,288),(556,352),(572,358),(570,380),(545,388),(400,440),(366,458),(270,430),(262,420)]),310)
    v=rd(E+'vac_rail_1846.webp'); kis=save('r_kishaz',ki(v,[(38,173),(118,122),(124,119),(124,108),(146,108),(147,120),(229,111),(276,178),(276,283),(158,311),(130,300),(60,268),(48,255)]),250)
    pal=rd(O+'r_palota.webp'); hsv=cv2.cvtColor(pal[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); m=((hsv[...,0]<30)&(hsv[...,1]>40)&(hsv[...,2]>70)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1)[...,None]
    t=hsv.copy(); t[...,0]=14; t[...,1]*=.62; t[...,2]=np.minimum(255,t[...,2]*1.02); t=cv2.cvtColor(t.astype(np.uint8),cv2.COLOR_HSV2BGR); pal[...,:3]=(pal[...,:3]*(1-m)+t*m).astype(np.uint8); save('r_berpalota',pal,400)
    pol=rd(O+'r_polgarhaz.webp'); st=[rd(O+n+'.webp') for n in ('stand_kek','stand_piros','stand_bez','stand_par')]
    c=np.zeros((330,470,4),np.float32); [paste(c,*x) for x in ((pol,60,262,300),(st[0],20,285,78),(st[1],345,262,72),(st[2],120,318,104))]; save('r_piac_3',c.astype(np.uint8),440)
    c=np.zeros((360,560,4),np.float32); [paste(c,*x) for x in ((haz,250,230,270),(pol,50,290,290),(st[0],10,312,76),(st[1],345,300,70),(st[2],130,345,104),(st[3],400,330,112))]; save('r_piac_4',c.astype(np.uint8),480)
    # járókelők: nyolc kockás séta egy álló alakból; a nadrágos lábak ellentétesen lendülnek, a szoknya együtt ring
    for n,f,sz in (('polgar',G+'birodalom/szereplo/person_reform_burgher.webp',0),('polgarno',G+'jatek/lakok/koraujkori_polgar_no.webp',1),('kezmuves',G+'jatek/lakok/kezmuves_ferfi.webp',0),('munkasno',G+'jatek/lakok/ipari_munkas_no.webp',1),('vasutas',G+'jatek/lakok/vasuti_dolgozo.webp',0)): seta(rd(f),sz).save(O+f'j_{n}_j.webp',quality=82,method=4); M[f'j_{n}_j']=[960,115]
    json.dump(M,open(J,'w'),separators=(',',':'))
