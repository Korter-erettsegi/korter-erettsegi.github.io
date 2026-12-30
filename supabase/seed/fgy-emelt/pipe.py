import fitz,re,json,os,sys,collections
from PIL import Image
PDF='/mnt/user-data/uploads/Emelt_töri_feladatok.pdf'; OUT='/home/claude/kortar/public/fgy-e'; PFX='fgy-e/'
d=fitz.open(PDF); os.makedirs(OUT,exist_ok=True)
N=d.page_count
heads=[]
for i in range(9,N):
    for b in d[i].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            s=[x for x in l['spans'] if x['text'].strip()]
            if len(s)>=2 and re.fullmatch(r'\d{1,3}\.',s[0]['text'].strip()) and 'Bold' in s[0]['font'] and ('Semibold' in s[1]['font'] or s[1]['color']==2301728) and abs(s[0]['size']-10)<0.6 and s[0]['color']!=0:
                heads.append(dict(page=i,y=l['bbox'][1],num=int(s[0]['text'].strip()[:-1]),t=''.join(x['text'] for x in s)[:140]))
heads.sort(key=lambda h:(h['page'],h['y']))
toc=re.sub(r'(\s*\.\s*){3,}',' … ',d[7].get_text()+d[8].get_text())
secs=[(int(m.group(3)),m.group(1).rstrip('.'),m.group(2).strip()) for m in re.finditer(r'(\d\.\d{1,2}\.)\s+(.+?)\s…\s*(\d+)',toc)]
secs+=[(int(m.group(2)),'E',m.group(1).strip()+': esszéfeladatok') for m in re.finditer(r'\n\s*([A-ZÁ][^\n…]{2,40}?): esszéfeladatok\s*…\s*(\d+)',toc)]
secs+=[(int(m.group(1)),'K','Komplex esszéfeladatok') for m in re.finditer(r'Komplex esszéfeladatok\s*…\s*(\d+)',toc)]
secs.sort()
CH=[(8,'I','Az ókor'),(32,'II','A középkor'),(78,'III','A kora újkor'),(124,'IV','Az újkor'),(178,'V','A világháborúk kora'),(234,'VI','A hidegháború kora'),(276,'VII','A jelenkor'),(304,'K','Komplex esszék')]
def find(lst,pp):
    r=None
    for x in lst:
        if x[0]<=pp: r=x
    return r
def skip(i):
    t=d[i].get_text(); return 'témakörhöz tartozó topográ' in t or re.search(r'\bFOGALMAK\b',t) is not None
subs=[]
for i in range(9,N):
    for b in d[i].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            s=[x for x in l['spans'] if x['text'].strip()]
            if not s: continue
            t=''.join(x['text'] for x in s).strip()
            if 12.5<=s[0]['size']<=16 and re.search(r'[a-zá-ű]{3}',t):
                if subs and subs[-1][0]==i and 0<l['bbox'][1]-subs[-1][3]<22: subs[-1]=(i,subs[-1][1],subs[-1][2]+' '+t,l['bbox'][1])
                else: subs.append((i,l['bbox'][1],t,l['bbox'][1]))
T=[]
for k,h in enumerate(heads):
    nxt=heads[k+1] if k+1<len(heads) else None
    pp=h['page']-1; c=find(CH,pp); s=find(secs,pp)
    segs=[]; i=h['page']; y0=h['y']-8
    while True:
        PH=d[i].rect.height; foot=PH*0.945
        if nxt and nxt['page']==i: segs.append([i,y0,nxt['y']-8]); break
        segs.append([i,y0,foot]); i+=1
        if i>=N or (nxt and i>nxt['page']) or skip(i): break
        y0=PH*0.06
    sid=s[1] if s else ''
    tid=f"E{c[1]}-{sid}-{h['num']}"
    prev=[x for x in subs if (x[0],x[1])<(h['page'],h['y'])]
    T.append(dict(id=tid,chap=c[1],chapTitle=c[2],sec=sid,secTitle=s[2] if s else '',num=h['num'],head=h['t'],segs=segs,essay=sid in('E','K'),topic='' if sid in ('E','K') else (re.sub(r'\s+',' ',prev[-1][2]) if prev else '')))
ids=collections.Counter(t['id'] for t in T); print('dups',[k for k,v in ids.items() if v>1])
# crop
for t in T:
    keep=[];imgs=[]
    for k,(i,y0,y1) in enumerate(t['segs']):
        if y1-y0<=40: continue
        W=d[i].rect.width
        if k>0:
            tx=re.sub(r'\s+',' ',d[i].get_text(clip=fitz.Rect(0,y0,W,y1)))
            if len(tx.strip())<200 and not re.search(r'[?!]|…|\. \. \.',tx): continue
        clip=fitz.Rect(W*0.07,max(0,y0),W*0.95,y1); z=1000/clip.width
        pix=d[i].get_pixmap(matrix=fitz.Matrix(z,z),clip=clip)
        fn=f"{t['id']}-{len(imgs)+1}.webp"
        Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(f"{OUT}/{fn}",'WEBP',quality=62,method=4)
        keep.append([i,y0,y1]); imgs.append(PFX+fn)
    t['segs']=keep; t['imgs']=imgs
json.dump(T,open('/tmp/emelt/tasks_seg.json','w'),ensure_ascii=False)
print(len(T), collections.Counter(t['chap'] for t in T))
print([ (t['id']) for t in T][:12])
