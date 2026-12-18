import json,re,sys,glob
ICON={'politika':'🏛️','gazdasag':'💰','tarsadalom':'👥','konfliktus':'⚔️','kultura':'📜','allam':'👑','termeszet':'🌍'}
# a római szám („III. András”) és a „kb.” pontja nem mondatvég
def sents(t):
    t=re.sub(r'(^|[\s(„])([IVXLC]+|kb)\.\s+',lambda m:f'{m[1]}{m[2]}.\x01',t)
    return [x.strip().replace('\x01',' ') for x in re.split(r'(?<=[.!?])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ0-9„])',t) if x.strip()]
def parse(path):
    T=dict(sections=[],dates=[],concepts=[],people=[],places=[],periods=[],tips=[],qs=[])
    cur=None; mode=None
    for line in open(path,encoding='utf-8'):
        line=line.rstrip('\n')
        if line.startswith('@ID'): T['id']=line.split()[1]; continue
        if line.startswith('@TITLE'): T['title']=line[6:].strip(); continue
        if line.startswith('#S'):
            h=[x.strip() for x in line[2:].split('|')]
            cur=dict(title=h[0],minutes=float(h[1]),part=h[2],covers=[int(x) for x in h[3].split(',') if x.strip()],cat=h[4],keywords=[k.strip() for k in h[5].split(';') if k.strip()],text='',q=[])
            T['sections'].append(cur); mode='S'; continue
        if line.startswith('@'): mode=line[1:].strip().lower(); cur=None; continue
        if not line.strip(): continue
        if mode=='S':
            if line.startswith('?'): cur['q']=[x.strip() for x in line[1:].split('||')]
            else: cur['text']+=(' ' if cur['text'] else '')+line.strip()
        elif mode in('dates','concepts','people','places'):
            n,x=[y.strip() for y in line.split('|',1)]; T[mode].append(dict(n=n,x=x))
        elif mode=='periods':
            a,b,k,l=[y.strip() for y in line.split('|',3)]; T['periods'].append(dict(label=l,**{'from':int(a),'to':int(b)},kind=k,x=''))
        elif mode=='tips': T['tips'].append(line.strip())
    return T
def build(T,title):
    secs=T['sections']
    words=sum(len(s['text'].split()) for s in secs)
    def find(kw,text):
        ss=sents(text); stem=kw.lower()[:6]
        for s in ss:
            if stem in s.lower(): return s
        return ss[0] if ss else ''
    branches=[]
    for s in secs:
        if s['title'].lower().startswith(('bevezet','összegz','zárás')): continue
        items=[]
        for j,k in enumerate(s['keywords'][:5]):
            x=find(k,s['text']); x=x if len(x)<260 else x[:257]+'…'
            items.append(dict(t=k,icon=ICON.get(s['cat'],'📌'),x=x,key=j==0))
        branches.append(dict(label=s['title'],cat=s['cat'],items=items))
    mindmap=dict(center=title,branches=branches,links=[])
    outline=[dict(h=s['title'],points=[x for x in sents(s['text'])][:6] if False else [f"{k}" for k in s['keywords']]) for s in secs]
    # vázlat: kulcsszavak + a szakasz tömörített mondatai
    outline=[]
    for s in secs:
        ss=sents(s['text']); pts=[x if len(x)<200 else x[:197]+'…' for x in ss[:6]]
        outline.append(dict(h=f"{s['title']} ({', '.join(s['keywords'][:4])})",points=pts))
    rows=[dict(cue=s['title'],q=s['q'] or [f"Mit kell tudni: {s['title']}?"],notes=sents(s['text'])[:12]) for s in secs]
    last=secs[-1]
    cornell=dict(rows=rows,summary=' '.join(sents(last['text'])[:4]))
    for s in secs: s['minutes']=max(0.5,round(len(s['text'].split())/85*2)/2)
    sections=[dict(title=s['title'],minutes=s['minutes'],part=s['part'],keywords=s['keywords'],covers=s['covers'],text=s['text']) for s in secs]
    full=dict(outline=outline,periods=sorted(T['periods'],key=lambda p:(p['from'],-p['to'])),mindmap=mindmap,cornell=cornell,factcheck=[],words=words,at='2026-12-14T02:00:00Z',v=1,by='KorTér (kézi kidolgozás)')
    return dict(sections=sections,full=full,concepts=T['concepts'],dates=T['dates'],people=T['people'],places=T['places'],tips=T['tips']),words
if __name__=='__main__':
    for f in sys.argv[1:]:
        T=parse(f); d,w=build(T,T.get('title','')); print(f,T['id'],len(T['sections']),'szakasz',w,'szó',sum(s['minutes'] for s in T['sections']),'perc')
