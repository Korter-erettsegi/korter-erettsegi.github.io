# A Várfoglaló három térképe: node tools/varfoglalo/orszagok.mjs /tmp/o.json && python3 tools/varfoglalo/terkep.py /tmp/o.json   (shapely >= 2.1)
# Kimenet: public/map/varfoglalo/{magyar,europa,vilag}.json – id, name, w, h, zones, tiles[{id,name,z,d,x,y,nb}], tenger[[a,b]], hatter (nem játszó szárazföld)
import json,sys,math
import shapely
from shapely.geometry import shape,box,Polygon,MultiPolygon
from shapely.ops import transform,unary_union,polylabel
import warnings; warnings.filterwarnings('ignore')
def kibont(g):
    # a dátumválasztót átlépő sokszög nyugati pontjai 360 fokkal keletre kerülnek, különben a javítás levágná a partvonalat
    def egy(p):
        if p.bounds[2]-p.bounds[0]<300: return p
        t=lambda c:[(x+360 if x<0 else x,y) for x,y in c]
        return Polygon(t(p.exterior.coords),[t(r.coords) for r in p.interiors])
    return unary_union([egy(p).buffer(0) for p in (g.geoms if hasattr(g,'geoms') else [g])])
O={x['n']:kibont(shape(x['g'])) for x in json.load(open(sys.argv[1]))}
KI='public/map/varfoglalo/'
# A Krím a nemzetközi jog szerint Ukrajna része, a Natural Earth viszont a tényleges ellenőrzés szerint rajzolja
KRIM=box(32.2,44.2,36.65,46.25); k=O['Russia'].intersection(KRIM)
if not k.is_empty: O['Russia']=O['Russia'].difference(KRIM); O['Ukraine']=unary_union([O['Ukraine'],k]).buffer(0.0001).buffer(0)
def polys(g): return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if isinstance(p,Polygon)]
def ut(g):
    s=''
    for p in polys(g):
        for r in [p.exterior,*p.interiors]:
            c=list(r.coords)[:-1]
            if len(c)>2: s+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in c)+'Z'
    return s
def epit(id,name,zones,T,tenger,vet,keret,w,semleges=(),hely={},kis=6,simp=.8,vag=None):
    # T: {tid:(név, zóna, [országok] vagy geometria)}
    geo={}
    for t,(n,z,l) in T.items():
        g=l if hasattr(l,'geom_type') else unary_union([O[x] for x in l]); 
        if vag is not None: g=g.intersection(vag)
        geo[t]=transform(vet,g).buffer(0)
    hat=transform(vet,unary_union([O[x] for x in semleges]).intersection(vag)).buffer(0) if semleges else Polygon()
    mind=unary_union([*geo.values(),hat]); x0,y0,x1,y1=transform(vet,keret.segmentize(1)).bounds if keret is not None else mind.bounds
    k=w/(x1-x0); h=round((y1-y0)*k); f=lambda x,y,zz=None:((x-x0)*k,(y-y0)*k); doboz=box(-6,-6,w+6,h+6)
    ids=list(geo); L=[transform(f,geo[t]).intersection(doboz) for t in ids]+[transform(f,hat).intersection(doboz)]
    L=[MultiPolygon([p for p in polys(g) if p.area>kis]) if polys(g) else MultiPolygon() for g in L]
    L=[max(polys(transform(f,geo[ids[i]])),key=lambda p:p.area) if i<len(ids) and not polys(g) else g for i,g in enumerate(L)]
    S=list(shapely.coverage_simplify(L,simp)); S=[g if not g.is_empty else L[i] for i,g in enumerate(S)]
    nb={t:set() for t in ids}
    for i,a in enumerate(ids):
        for j in range(i+1,len(ids)):
            if L[i].buffer(.9).intersection(L[j].buffer(.9)).area>9: nb[a].add(ids[j]); nb[ids[j]].add(a)
    for a,b in tenger: nb[a].add(b); nb[b].add(a)
    tiles=[]
    for i,t in enumerate(ids):
        nagy=max(polys(S[i]),key=lambda p:p.area); c=polylabel(nagy,1) if nagy.area>1 else nagy.centroid; dx,dy=hely.get(t,(0,0))
        tiles.append(dict(id=t,name=T[t][0],z=T[t][1],d=ut(S[i]),x=round(c.x+dx),y=round(c.y+dy),nb=sorted(nb[t])))
    # összefüggő-e a térkép
    lat={ids[0]}; sor=[ids[0]]
    while sor:
        for n in nb[sor.pop()]:
            if n not in lat: lat.add(n); sor.append(n)
    assert len(lat)==len(ids),(id,set(ids)-lat)
    d=dict(id=id,name=name,w=w,h=h,zones=zones,tiles=tiles,tenger=tenger,hatter=ut(S[-1]))
    json.dump(d,open(KI+id+'.json','w'),ensure_ascii=False,separators=(',',':'))
    print(id,w,h,len(tiles),'terület',{z:sum(t['z']==z for t in tiles) for z in zones},len(json.dumps(d))//1024,'kB'); 
    for t in tiles: print('  ',t['name'],t['nb'])

# ---------- Magyarország: az Aréna mai megyetérképe régiókkal ----------
ma=json.load(open('public/map/arena/ma.json'))
REG={'kozep':('Közép-Magyarország',2,['Budapest','Pest']),'kdt':('Közép-Dunántúl',2,['Fejér','Komárom-Esztergom','Veszprém']),'nydt':('Nyugat-Dunántúl',2,['Győr-Moson-Sopron','Vas','Zala']),'ddt':('Dél-Dunántúl',2,['Baranya','Somogy','Tolna']),
 'emo':('Észak-Magyarország',2,['Borsod-Abaúj-Zemplén','Heves','Nógrád']),'eal':('Észak-Alföld',2,['Hajdú-Bihar','Jász-Nagykun-Szolnok','Szabolcs-Szatmár-Bereg']),'dal':('Dél-Alföld',2,['Bács-Kiskun','Békés','Csongrád-Csanád'])}
SZ=['#c9a36a','#9fb37c','#7fa8a0','#b58fa3','#a9a0c4','#d0b06f','#c98f77']
zo={k:dict(name=v[0],bonus=v[1],szin=SZ[i]) for i,(k,v) in enumerate(REG.items())}; zof={m:k for k,v in REG.items() for m in v[2]}
nev={t['tile']:'m%d'%t['tile'] for t in ma['tiles']}
HELY={'Budapest':(0,-2),'Pest':(38,34)}
tl=[dict(id=nev[t['tile']],name=t['name'],z=zof[t['name']],d=t['d'],x=round(t['x']+HELY.get(t['name'],(0,0))[0]),y=round(t['y']+HELY.get(t['name'],(0,0))[1]),nb=sorted(nev[n] for n in t['nb'])) for t in ma['tiles']]
for t in tl:
    for n in t['nb']: assert t['id'] in next(x for x in tl if x['id']==n)['nb']
json.dump(dict(id='magyar',name='Magyarország',w=ma['w'],h=ma['h'],zones=zo,tiles=tl,tenger=[],hatter='',folyok=[r['d'] for r in ma['rivers']],tavak=ma['lakes']),open(KI+'magyar.json','w'),ensure_ascii=False,separators=(',',':')); print('magyar',len(tl))

# ---------- Európa ----------
def laea(l0,p0):
    l0,p0=map(math.radians,(l0,p0))
    def f(x,y,z=None):
        import numpy as np
        l,p=np.radians(x)-l0,np.radians(y); k=np.sqrt(2/(1+np.sin(p0)*np.sin(p)+np.cos(p0)*np.cos(p)*np.cos(l))); return k*np.cos(p)*np.sin(l),-k*(np.cos(p0)*np.sin(p)-np.sin(p0)*np.cos(p)*np.cos(l))
    return f
V=box(-12,34,85,74).difference(box(-12,70,0,74)) # Jan Mayen nem fér a képbe
E=dict(prt=('Portugália','ny',['Portugal']),esp=('Spanyolország','ny',['Spain','Andorra']),fra=('Franciaország','ny',['France','Monaco']),ben=('Benelux államok','ny',['Belgium','Netherlands','Luxembourg']),gbr=('Egyesült Királyság','ny',['United Kingdom','Isle of Man']),irl=('Írország','ny',['Ireland']),
 nor=('Norvégia','esz',['Norway']),swe=('Svédország','esz',['Sweden']),fin=('Finnország','esz',['Finland','Åland']),dnk=('Dánia','esz',['Denmark']),bal=('Balti államok','esz',['Estonia','Latvia','Lithuania']),
 deu=('Németország','koz',['Germany']),pol=('Lengyelország','koz',['Poland']),cze=('Csehország','koz',['Czechia']),svk=('Szlovákia','koz',['Slovakia']),aut=('Ausztria','koz',['Austria','Liechtenstein']),che=('Svájc','koz',['Switzerland']),hun=('Magyarország','koz',['Hungary']),
 ita=('Olaszország','del',['Italy','San Marino','Vatican','Malta']),hrv=('Szlovénia és Horvátország','del',['Slovenia','Croatia']),nyb=('Nyugat-Balkán','del',['Bosnia and Herz.','Serbia','Kosovo','Montenegro','Macedonia','Albania']),grc=('Görögország','del',['Greece']),bgr=('Bulgária','del',['Bulgaria']),rou=('Románia','del',['Romania']),
 blr=('Fehéroroszország','kel',['Belarus']),ukr=('Ukrajna','kel',['Ukraine']),rus=('Oroszország','kel',['Russia']),tur=('Törökország','kel',['Turkey']))
KERET=unary_union([O[x] for k,(n,z,l) in E.items() if k!='rus' for x in l]).intersection(V).buffer(.35) # Oroszországon kívül minden terület teljesen látszik
SEM=['Moldova','Cyprus','N. Cyprus','Morocco','Algeria','Tunisia','Libya','Syria','Iraq','Iran','Georgia','Armenia','Azerbaijan','Kazakhstan','Lebanon','Turkmenistan','Israel','Jordan','Egypt','Uzbekistan']
epit('europa','Európa',dict(ny=dict(name='Nyugat-Európa',bonus=3,szin='#7fa8a0'),esz=dict(name='Észak-Európa',bonus=3,szin='#a9a0c4'),koz=dict(name='Közép-Európa',bonus=4,szin='#d0b06f'),del_=dict(name='Dél-Európa',bonus=3,szin='#c98f77'),kel=dict(name='Kelet-Európa',bonus=2,szin='#9fb37c')),
 {k:(n,'del_' if z=='del' else z,l) for k,(n,z,l) in E.items()},[['gbr','irl'],['gbr','fra'],['gbr','ben'],['gbr','nor'],['dnk','swe'],['dnk','nor'],['swe','bal'],['fin','bal'],['ita','nyb'],['ita','grc'],['tur','ukr']],laea(14,52),KERET,1000,SEM,{'nor':(0,0),'rus':(-10,40),'hrv':(0,0)},14,.9,V)

# ---------- Világ ----------
def ne(x,y,z=None):
    import numpy as np
    x=np.asarray(x,float); x=np.where(x<-168.9,x+360,x); x=np.where(x>191.1,x-360,x); l,p=np.radians(x-11),np.radians(y); p2=p*p; p4=p2*p2
    return l*(.8707-.131979*p2+p4*(-.013791+p4*(.003971*p2-.001529*p4))),-p*(1.007226+p2*(.015085+p4*(-.044475+.028874*p2-.005916*p4)))
R=O['Russia']
from shapely import affinity
# a dátumválasztón átnyúló Csukcs-félsziget a térkép jobb szélére kerül
R=unary_union([affinity.translate(p,360) if p.bounds[2]<0 else p for p in polys(R)])
O['Russia']=R; RE=R.intersection(box(15,40,60,90)); RK=R.difference(box(0,30,60,90))
def m(*a): return unary_union([O[x] for x in a])
SA=['Morocco','W. Sahara','Algeria','Tunisia','Libya']; 
W=dict(
 can=('Kanada','eam',['Canada','St. Pierre and Miquelon']),usa=('Egyesült Államok','eam',['United States of America']),mex=('Mexikó','eam',['Mexico']),kam=('Közép-Amerika','eam',['Guatemala','Belize','Honduras','El Salvador','Nicaragua','Costa Rica','Panama','Cuba','Jamaica','Haiti','Dominican Rep.','Puerto Rico','Bahamas']),gro=('Grönland','eam',['Greenland']),
 kol=('Kolumbia és Venezuela','dam',['Colombia','Venezuela','Guyana','Suriname','Trinidad and Tobago']),and_=('Az Andok országai','dam',['Ecuador','Peru','Bolivia']),bra=('Brazília','dam',['Brazil']),arg=('Argentína és Chile','dam',['Argentina','Chile','Uruguay','Paraguay']),
 bri=('Brit-szigetek','eur',['United Kingdom','Ireland','Isle of Man']),ska=('Skandinávia','eur',['Norway','Sweden','Finland','Denmark','Iceland']),nye=('Nyugat-Európa','eur',m('France','Belgium','Netherlands','Luxembourg','Spain','Portugal','Andorra').intersection(box(-12,35,12,55))),kze=('Közép- és Kelet-Európa','eur',['Germany','Poland','Czechia','Slovakia','Austria','Switzerland','Hungary','Liechtenstein','Slovenia','Ukraine','Belarus','Moldova','Estonia','Latvia','Lithuania']),dle=('Dél-Európa','eur',['Italy','Croatia','Bosnia and Herz.','Serbia','Kosovo','Montenegro','Macedonia','Albania','Greece','Bulgaria','Romania','San Marino']),oro=('Oroszország európai része','eur',RE),
 eaf=('Észak-Afrika','afr',SA),egy=('Egyiptom és Szudán','afr',['Egypt','Sudan','S. Sudan']),nya=('Nyugat-Afrika','afr',['Mauritania','Mali','Niger','Senegal','Gambia','Guinea-Bissau','Guinea','Sierra Leone','Liberia',"Côte d'Ivoire",'Burkina Faso','Ghana','Togo','Benin','Nigeria']),koa=('Közép-Afrika','afr',['Chad','Cameroon','Central African Rep.','Congo','Dem. Rep. Congo','Gabon','Eq. Guinea']),kea=('Kelet-Afrika','afr',['Ethiopia','Eritrea','Djibouti','Somalia','Somaliland','Kenya','Uganda','Rwanda','Burundi','Tanzania']),dla=('Dél-Afrika','afr',['Angola','Zambia','Malawi','Mozambique','Zimbabwe','Botswana','Namibia','South Africa','Lesotho','eSwatini']),mad=('Madagaszkár','afr',['Madagascar']),
 kzk=('Közel-Kelet','azs',['Turkey','Syria','Lebanon','Israel','Palestine','Jordan','Iraq','Iran','Kuwait','Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Bahrain','Georgia','Armenia','Azerbaijan','Cyprus','N. Cyprus']),kza=('Közép-Ázsia','azs',['Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Afghanistan']),ind=('Dél-Ázsia','azs',['India','Pakistan','Nepal','Bhutan','Bangladesh','Sri Lanka','Siachen Glacier']),szi=('Szibéria','azs',RK),kea2=('Kelet-Ázsia','azs',['China','Mongolia','Taiwan','Hong Kong','Macao']),jap=('Japán és Korea','azs',['Japan','North Korea','South Korea']),dka=('Délkelet-Ázsia','azs',['Myanmar','Thailand','Laos','Cambodia','Vietnam','Malaysia','Philippines','Brunei','Singapore']),
 ido=('Indonézia','oce',['Indonesia','Timor-Leste']),pap=('Pápua Új-Guinea','oce',['Papua New Guinea','Solomon Is.']),aus=('Ausztrália','oce',['Australia']),ujz=('Új-Zéland','oce',['New Zealand']))
VV=box(-168.8,-56.5,191,84)
epit('vilag','Világ',dict(eam=dict(name='Észak-Amerika',bonus=3,szin='#d0b06f'),dam=dict(name='Dél-Amerika',bonus=2,szin='#c98f77'),eur=dict(name='Európa',bonus=4,szin='#7fa8a0'),afr=dict(name='Afrika',bonus=3,szin='#b58fa3'),azs=dict(name='Ázsia',bonus=4,szin='#9fb37c'),oce=dict(name='Óceánia',bonus=2,szin='#a9a0c4')),W,
 [['can','gro'],['gro','ska'],['usa','szi'],['kam','kol'],['bra','nya'],['bri','nye'],['bri','ska'],['ska','kze'],['ska','oro'],['nye','eaf'],['dle','eaf'],['dle','kzk'],['kzk','kea'],['mad','dla'],['mad','kea'],['szi','jap'],['kea2','jap'],['dka','ido'],['ido','aus'],['pap','aus'],['aus','ujz'],['pap','ido']],ne,None,1200,(),{'can':(-20,10),'kze':(8,4),'dle':(2,8),'nye':(8,-8),'bri':(-12,-6),'oro':(22,-4),'ska':(6,-6),'pap':(10,0),'ujz':(-6,0)},14,.7,VV)
