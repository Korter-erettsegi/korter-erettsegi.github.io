import fitz,re,json,os
from PIL import Image
d=fitz.open('/mnt/user-data/uploads/8795e3b1-Emelt_t_ri_feladatok_megold_sok.pdf')
OUT='/home/claude/kortar/public/fgy-e/m'; os.makedirs(OUT,exist_ok=True)
lines=[]
for i in range(2,d.page_count):
    for b in d[i].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            sp=[x for x in l['spans'] if x['text'].strip()]
            if not sp: continue
            lines.append(dict(p=i,t=''.join(s['text'] for s in l['spans']),x=l['bbox'][0],y0=l['bbox'][1],y1=l['bbox'][3],bold='Bold' in sp[0]['font']))
starts=[];last=0
for k,l in enumerate(lines):
    m=re.match(r'^\s*(\d{1,3})(?:[–-](\d{1,3}))?\.\s*(.*)$',l['t'])
    if m and l['bold'] and l['x']<80 and int(m.group(1))>last:
        starts.append((k,int(m.group(1)),int(m.group(2) or m.group(1)))); last=int(m.group(2) or m.group(1))
T=json.load(open('/tmp/emelt/tasks_seg.json')); byn={t['num']:t for t in T}
def clean(s): return re.sub(r'\s+',' ',s).strip()
def parse(ls, essay):
    full='\n'.join(l['t'] for l in ls)
    if essay: return [dict(t='essay',k='A hivatalos megoldókulcs szempontjai',a=re.sub(r'-\n','',full).strip())]
    items=[];cur=None
    for l in ls:
        m=re.match(r'^\s*([a-z])\)\s*(.*)$',l['t'])
        if m: cur=dict(k=m.group(1)+')',lines=[m.group(2)]); items.append(cur)
        elif cur: cur['lines'].append(l['t'])
    out=[]
    for it in items:
        L=[x.strip() for x in it['lines'] if x.strip() and not re.fullmatch(r'\d{1,3}',x.strip())]
        txt=re.sub(r'-\s+(?=[a-záéíóöőúüű])','',' '.join(L)); txt=clean(txt)
        if not txt: continue
        if re.search(r'indoklás|válasz:',txt,re.I) or len(txt)>90:
            # table row: long description + short final answer line
            if len(L)>=2 and re.fullmatch(r'[A-Z0-9]{1,3}[.)]?|[a-záéíóöőúüűA-ZÁÉÍÓÖŐÚÜŰ\- ]{2,22}',L[-1]) and not re.search(r'indoklás|elfogadható',txt,re.I) and len(' '.join(L[:-1]))>40:
                ans=clean(L[-1]); desc=clean(' '.join(L[:-1]))
                out.append(dict(t='txt',k=it['k']+' '+(desc[:110]+('…' if len(desc)>110 else '')),a=ans,acc=[])); continue
            out.append(dict(t='open',k=it['k'],a=txt)); continue
        base=re.sub(r'\((?:A válasz|Más|Elfogadható|Csak)[^)]*\)','',txt).strip()
        alts=[clean(x) for x in base.split(' / ') if clean(x)]
        if not alts: out.append(dict(t='open',k=it['k'],a=txt)); continue
        a=alts[0]
        if re.fullmatch(r'[A-Za-z0-9]{1,3}\)?\.?(,\s*[A-Za-z0-9]{1,3}\)?\.?)+',a):
            out.append(dict(t='set',k=it['k'],a=re.sub(r'[).]','',a),x=txt if txt!=a else '')); continue
        acc=[]
        for x in alts:
            acc.append(x); acc.append(re.sub(r'\([^)]*\)','',x).strip()); acc.append(re.sub(r'[()]','',x))
        out.append(dict(t='txt',k=it['k'],a=a,acc=[x for x in dict.fromkeys(acc) if x and x!=a],x=txt if txt!=a else ''))
    return out
BAD=re.compile(r'\bX\b|Állítás|Betűjel|sorszám|Forrás|Ábrai|Mind-|Egyik|táblázat',re.I)
def clean_ok(items):
    if not items: return False
    for it in items:
        if it['t']=='essay': continue
        s=it['a']+' '+it['k']
        if BAD.search(s): return False
        if it['t']=='txt' and len(it['a'])>45: return False
    return True
res={}
for a,(k,n1,n2) in enumerate(starts):
    e=starts[a+1][0] if a+1<len(starts) else len(lines)
    ls=lines[k+1:e]
    first=re.match(r'^\s*\d{1,3}(?:[–-]\d{1,3})?\.\s*(.*)$',lines[k]['t']).group(1)
    if first.strip(): ls=[dict(lines[k],t=first)]+ls
    # crop images of solution region
    imgs=[]; pages={}
    for l in [lines[k]]+lines[k+1:e]: pages.setdefault(l['p'],[l['y0'],l['y1']]); pages[l['p']][0]=min(pages[l['p']][0],l['y0']); pages[l['p']][1]=max(pages[l['p']][1],l['y1'])
    for j,(p,(y0,y1)) in enumerate(sorted(pages.items())):
        pg=d[p]; W=pg.rect.width; clip=fitz.Rect(W*0.06,max(0,y0-4),W*0.96,y1+4)
        if clip.height<12: continue
        z=900/clip.width; pix=pg.get_pixmap(matrix=fitz.Matrix(z,z),clip=clip)
        fn=f'm{n1}-{j+1}.webp'; Image.frombytes('RGB',(pix.width,pix.height),pix.samples).save(f'{OUT}/{fn}','WEBP',quality=60)
        imgs.append('fgy-e/m/'+fn)
    for n in range(n1,n2+1):
        t=byn.get(n)
        its=parse(ls, t['essay'] if t else False)
        if not clean_ok(its): its=[dict(t='key',k='Oldd meg a feladatot a füzetedben vagy fejben, majd vesd össze a hivatalos megoldókulccsal!',a='')]
        res[n]=dict(items=its, key=imgs)
json.dump(res,open('/tmp/emelt/sol_items.json','w'),ensure_ascii=False)
import collections
c=collections.Counter(it['t'] for r in res.values() for it in r['items']); print(c, sum(1 for r in res.values() if not r['items']))
for n in [1,5,14,57,100,244]: print(n, json.dumps(res[n]['items'][:4],ensure_ascii=False)[:500])
