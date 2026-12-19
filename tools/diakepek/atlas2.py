import json,cv2,numpy as np
A=json.load(open('atlasB.json')); L=json.load(open('leckek.json')); R='/home/claude/korter-erettsegi.github.io/public/'
T={(m['src'],m['ref']):m['title'] for l in L for m in l['maps'] or []}
F={'08a':(37,93,615,979),'08b':(659,93,1563,733),'08c':(982,767,1563,1274),'08d':(37,1016,1563,2057),'16a':(37,93,1566,1019),'16b':(332,1056,1566,2057),'20a':(36,93,779,826),'20b':(816,93,1562,969),'20c':(36,867,1562,2057),'25a':(32,93,1294,2057),'25b':(1222,646,1561,1156),'25c':(1222,93,1561,603),'33a':(29,93,1303,1040),'33b':(815,1075,1563,2057),'49b':(37,808,1554,1840),'50a':(136,109,699,910),'50b':(37,932,777,2060),'50c':(826,932,1560,2060),'52a':(36,96,1562,1290),'52b':(36,1314,1562,2060),'52c':(987,1000,1562,1460),'67a':(32,96,1560,1159),'67c':(812,1087,1561,1759),'69b':(834,96,1563,587),'69c':(834,621,1563,1069),'69d':(29,1090,1563,2060),'06c':(32,1613,480,2056),'36c':(1153,1208,1560,1570),'75a':(32,80,1040,1050),'75c':(32,1060,1535,2050),'05':(32,93,1560,2057)}
ORD={'51':{'a':0,'b':2,'c':1},'76':{'a':0,'b':1,'c':2,'d':3}}
ROT={'04','05','12','25','47','50','56','66','68','77'}
out={};ims=[]
for (src,ref),t in sorted(T.items()):
    pg=src[12:14]; let=ref.lstrip('0123456789'); k=pg+let; B=A[src]['B']
    if k in F: x0,y0,x1,y1=F[k]; b=(x0,y0,x1-x0,y1-y0)
    else: b=B[ORD.get(pg,{}).get(let,ord(let)-97 if let and len(B)>1 else 0)]
    import re; t=re.sub(r'^[A-ZÁÉÍÓÖŐÚÜŰ–]{4,}[A-ZÁÉÍÓÖŐÚÜŰ– ]*\([^)]*\)\s*(\d+ )?','',t)
    for p in('KORA ÚJKOR (1492–1789) ','ÚJKOR (1789–1914) '): t=t.replace(p,'')
    out[f'{src}#{ref}']=[*map(int,b),90 if pg in ROT else 0,t]
    im=cv2.imread(R+src)[b[1]:b[1]+b[3],b[0]:b[0]+b[2]]
    if pg in ROT: im=cv2.rotate(im,cv2.ROTATE_90_CLOCKWISE)
    s=min(290/im.shape[1],200/im.shape[0]); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); c=np.full((225,300,3),255,np.uint8); c[20:20+im.shape[0],:im.shape[1]]=im; 
    import unicodedata; cv2.putText(c,(ref+' '+unicodedata.normalize('NFD',t).encode('ascii','ignore').decode())[:38],(2,14),0,.42,(0,0,255),1); ims.append(c)
json.dump(out,open('atlasz_kivagas.json','w'),ensure_ascii=False)
ims+=[np.full((225,300,3),255,np.uint8)]*(-len(ims)%10); cv2.imwrite('/tmp/ac.png',np.vstack([np.hstack(ims[i:i+10]) for i in range(0,len(ims),10)]))
