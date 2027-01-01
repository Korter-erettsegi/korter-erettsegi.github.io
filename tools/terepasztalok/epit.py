"""A Földlabor terepasztalainak adatai: python tools/terepasztalok/epit.py <nyers-mappa>
A nyers mappába letöltendő (mind nyílt adat):
  c10.json, a1.json, riv.json, lak.json, ppf.json: Natural Earth 10m (nvkelso/natural-earth-vector, geojson mappa:
    ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces, ne_10m_rivers_lake_centerlines, ne_10m_lakes, ne_10m_populated_places)
  gt.nc: GISTEMP v4 éves rács (NASA GISS), gt.csv: datasets/global-temp, ppm.csv: datasets/co2-ppm, co2.csv: owid/co2-data
A domborzat, a mutatók és a helyek a public/geoflow/data mappából jönnek."""
import json, sys
from pathlib import Path
import numpy as np, pandas as pd
from PIL import Image
from shapely.geometry import shape, box, Point, mapping
from shapely.ops import unary_union
from shapely import make_valid
R = Path(sys.argv[1]); T = Path(__file__).resolve().parents[2] / 'public'; G = T / 'geoflow/data'; O = T / 'terepasztalok/data'
J = lambda p: json.loads(Path(p).read_text('utf-8'))
Image.MAX_IMAGE_PIXELS = None
# név: doboz (Ny, D, K, É), egyszerűsítés, folyó- és városrang, országhatár-forrás, közigazgatási egységek
A = dict(
 eu=((-25, 34, 45, 72), .025, 6, '10', None), szomszedok=((8, 41, 33.5, 56), .01, 8, '10', None),
 kina=((72, 16.5, 136, 55), .03, 6, '10', 'CN'), japan=((127, 29.5, 147, 46.5), .01, 9, '10', 'JP'),
 tigrisek=((91, -11.5, 143, 44), .025, 6, '10', None), usa=((-127, 23.5, -65, 51), .02, 6, '10', 'US'),
 latin=((-118, -56, -33, 33.5), .045, 5, '10', None), arab=((24, 11, 65, 43), .025, 7, '10', None),
 afrika=((-20, -36, 54, 38), .04, 5, '10', None),
 teuropa=((-25, 22, 62, 72), .05, 5, '10', None), tazsia=((24, -11, 150, 62), .07, 4, '10', None), tamerika=((-170, -56, -30, 72), .09, 4, '10', None),
 tokor=((16, 12, 80, 50), .05, 5, '10', None), tgorog=((6, 33, 33, 47), .012, 7, '10', None))
CSAK = sys.argv[2].split(',') if len(sys.argv) > 2 else None  # például: teuropa,tazsia,tamerika,tokor,tgorog
kod = {'SDS': 'SSD', 'SAH': 'ESH', 'PSX': 'PSE', 'KOS': 'XKX'}
orsz = {c['a']: c for c in J(G / 'stats/countries.json')}
forr = {'10': [(f['properties']['ADM0_A3'], make_valid(shape(f['geometry']))) for f in J(R / 'c10.json')['features']]}
nev10 = {f['properties']['ADM0_A3']: f['properties']['NAME_HU'] for f in J(R / 'c10.json')['features']}
krim = unary_union([make_valid(shape(f['geometry'])) for f in J(R / 'a1.json')['features'] if f['properties']['iso_3166_2'] in ('UA-43', 'UA-40')]).buffer(.01)
# a Krím a nemzetközi jog szerint Ukrajna része, ahogy a GeoFlow térképén is
forr['10'] = [(a, unary_union([g, krim]) if a == 'UKR' else g.difference(krim) if a == 'RUS' else g) for a, g in forr['10']]
TER = dict(CHN=9597000, USA=9834000, RUS=17098000, CAN=9985000, IND=3287000)
LEX = [x for x in J(T / 'data/lexika.json') if x['s'] == 'foldrajz']; SZINT = {x['t']: ('E' if x['l'] == 'emelt' else 'K') for x in LEX if x['c'] == 'topográfia'}
riv = J(R / 'riv.json')['features']; lak = J(R / 'lak.json')['features']; pp = J(R / 'ppf.json')['features']; a1 = J(R / 'a1.json')['features']; helyek = J(G / 'places.json')
MUT = ['gdpppp', 'hdi', 'urban', 'agriwork', 'indwork', 'servwork', 'agrigdp', 'indgdp', 'servgdp', 'exports', 'tradebal', 'popgrowth', 'natgrowth', 'fertility', 'medage', 'old', 'youth', 'migration', 'internet', 'gini', 'poverty', 'renelec', 'nucelec', 'fossil', 'energypc', 'co2pc', 'co2cum', 'waterres', 'agriwater', 'sanitation', 'tourism', 'cereal', 'pm25']
adat = {k: J(G / f'stats/i/{k}.json') for k in MUT}; gdp, pop = J(G / 'stats/gdp.json'), J(G / 'stats/pop.json')
co2 = pd.read_csv(R / 'co2.csv')
def utolso(v, y0, leg=2010):
    for i in range(len(v) - 1, -1, -1):
        if v[i] is not None and y0 + i >= leg: return [float(f'{v[i]:.4g}'), y0 + i]
def stat(a):
    iso = orsz.get(a, {}).get('iso', kod.get(a, a)); s = {}
    p = utolso(pop['data'].get(iso, []), pop['years'][0]); g = utolso(gdp['data'].get(iso, []), gdp['years'][0])
    if p: s['pop'] = p
    if g:
        s['gdp'] = g; q = pop['data'].get(iso, [])[g[1] - pop['years'][0]] if iso in pop['data'] and g[1] - pop['years'][0] < len(pop['data'][iso]) else None
        if q: s['gdppc'] = [float(f'{g[0] / q:.3g}'), g[1]]
    for k, d in adat.items():
        u = utolso(d['data'].get(iso, []), d['y0'])
        if u: s[k] = u
    c = co2[(co2.iso_code == iso) & co2.co2.notna()].tail(1)
    if len(c): s['co2'] = [float(f'{float(c.co2.iloc[0]):.4g}'), int(c.year.iloc[0])]
    return s
def gy(g, t, n=3):
    """többpoligon -> [[gyűrű, ...], ...], kerekítve"""
    g = g.simplify(t, preserve_topology=True); ki = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.is_empty: continue
        r = [[[round(x, n), round(y, n)] for x, y in q.coords] for q in [p.exterior, *p.interiors]]
        ki.append([q for q in r if len(q) > 3])
    return [p for p in ki if p]
def vo(g, t, n=3):
    g = g.simplify(t); return [[[round(x, n), round(y, n)] for x, y in l.coords] for l in getattr(g, 'geoms', [g]) if l.geom_type == 'LineString' and len(l.coords) > 1]
def dem(b, nev):
    im = Image.open(G / 'fields/dem_5m.png'); s = 12
    w, d, k, e = b; im.crop((round((w + 180) * s), round((90 - e) * s), round((k + 180) * s), round((90 - d) * s))).save(O / f'{nev}.png', optimize=True)
def ment(n, d):
    (O / f'{n}.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf-8'); print(n, (O / f'{n}.json').stat().st_size // 1024, 'kB', {k: len(v) for k, v in d.items() if hasattr(v, '__len__')} if isinstance(d, dict) else len(d))
NEVFIX = {'CN-XZ': 'Tibet', 'CN-XJ': 'Hszincsiang (Ujgurföld)', 'CN-NM': 'Belső-Mongólia', 'CN-GX': 'Kuanghszi', 'CN-NX': 'Ninghszia'}
JPR = {'Hokkaido': 'Hokkaidó', 'Tohoku': 'Tóhoku', 'Kanto': 'Kantó', 'Chubu': 'Csúbu', 'Kinki': 'Kinki (Kanszai)', 'Chugoku': 'Csúgoku', 'Shikoku': 'Sikoku', 'Kyushu': 'Kjúsú', 'Okinawa': 'Kjúsú'}
def helylista(bb, asz):
    ki = []
    for p in helyek:
        q = Point(p['p'])
        if p['k'] == 'földrész' or not bb.contains(q): continue
        ki.append({k: p[k] for k in ('n', 'x', 'k', 'p', 'r', 'f') if p.get(k)} | {'l': SZINT.get(p['n'], 'K')})
    return ki
for nev, (b, t, rang, f, adm) in A.items():
    if CSAK and nev not in CSAK: continue
    bb = box(*b); dem(b, nev); o = []
    for a, g in forr[f]:
        if not g.intersects(bb): continue
        g = g.intersection(bb); y = gy(g, t)
        if not y: continue
        c = orsz.get(a) or orsz.get(kod.get(a, a)) or {}
        fo = max(getattr(g, 'geoms', [g]), key=lambda q: q.area).representative_point()
        o.append(dict(a=a, n=c.get('hu') or nev10.get(a) or a, km2=TER.get(a, c.get('km2')), c=[round(c['x'], 2), round(c['y'], 2)] if c and bb.contains(Point(c['x'], c['y'])) else [round(fo.x, 2), round(fo.y, 2)], r=c.get('r', 5), s=stat(a), g=y))
    fl = []
    for x in riv:
        p = x['properties']
        if x['geometry'] and (p['scalerank'] or 99) <= rang:
            l = shape(x['geometry'])
            if l.intersects(bb):
                v = vo(l.intersection(bb), t / 2)
                if v: fl.append([int(p['scalerank']), v])
    tv = [q for x in lak if x['geometry'] and x['properties']['scalerank'] <= rang and shape(x['geometry']).intersects(bb) for q in gy(make_valid(shape(x['geometry'])).intersection(bb), t / 2)]
    vr = []
    for x in pp:
        p = x['properties']
        if not (b[0] < p['LONGITUDE'] < b[2] and b[1] < p['LATITUDE'] < b[3]): continue
        fv = p['ADM0CAP'] == 1
        if fv or p['SCALERANK'] <= min(rang, 7) - 2: vr.append([p.get('NAME_HU') or p['NAME'], round(p['LONGITUDE'], 2), round(p['LATITUDE'], 2), int(p['POP_MAX']), int(fv), p['ADM0_A3']])
    d = dict(box=b, orszag=o, folyo=fl, to=tv, varos=vr, hely=helylista(bb, nev))
    if adm:
        e = [(x['properties'], make_valid(shape(x['geometry']))) for x in a1 if x['properties']['iso_a2'] == adm and '~' not in x['properties']['iso_3166_2']]
        if adm == 'JP':
            KY = {'JP-41', 'JP-42'}; cs = {}
            for p, g in e: cs.setdefault('Kjúsú' if p['iso_3166_2'] in KY else JPR[p['region']], []).append(g)
            e = [({'iso_3166_2': k, 'name_hu': k}, unary_union(v)) for k, v in cs.items()]
        d['egyseg'] = []
        for p, g in e:
            y = gy(g.intersection(bb), t / 1.5)
            if not y: continue
            u = max(getattr(g, 'geoms', [g]), key=lambda q: q.area); k = u.representative_point() if not u.contains(u.centroid) else u.centroid
            m = np.cos(np.radians(g.centroid.y)); km2 = abs(sum((q.area * np.cos(np.radians(q.centroid.y)) for q in getattr(g, 'geoms', [g])))) * 111.195 ** 2
            i = p['iso_3166_2']; d['egyseg'].append(dict(a=i, n='Washington (főváros)' if i == 'US-DC' else NEVFIX.get(i, p['name_hu']), km2=round(km2), c=[round(k.x, 2), round(k.y, 2)], g=y))
    ment(nev, d)
if CSAK: sys.exit()
# ---- világ és felmelegedés ----
import netCDF4
o = []
for x in J(G / 'vector/countries.json')['features']:
    a = x['properties']['a']; c = orsz.get(a)
    if not c or not x['geometry']: continue
    y = gy(make_valid(shape(x['geometry'])), .12, 2)
    if y: o.append(dict(a=a, n=c['hu'], km2=TER.get(a, c['km2']), c=[round(c['x'], 1), round(c['y'], 1)], r=c['r'], s=stat(a), g=y))
fl = [[int(x['properties']['scalerank']), vo(shape(x['geometry']), .1, 2)] for x in riv if x['geometry'] and (x['properties']['scalerank'] or 99) <= 2]
tv = [q for x in lak if x['geometry'] and x['properties']['scalerank'] <= 1 for q in gy(make_valid(shape(x['geometry'])), .08, 2)]
vr = [[p.get('NAME_HU') or p['NAME'], round(p['LONGITUDE'], 1), round(p['LATITUDE'], 1), int(p['POP_MAX']), int(p['ADM0CAP'] == 1), p['ADM0_A3']] for p in (x['properties'] for x in pp) if p['SCALERANK'] <= 1]
ment('vilag', dict(box=(-180, -90, 180, 90), orszag=o, folyo=fl, to=tv, varos=vr, hely=helylista(box(-180, -90, 180, 90), 'vilag')))
# érettségi fogalmak (részletes vizsgakövetelmény), témakör szerint
ment('fogalmak', [dict(t=x['t'], x=x['x'], l='E' if x['l'] == 'emelt' else 'K', m=x['tm']) for x in LEX if x['c'] == 'fogalom' and x['tm'].startswith(('3.', '4.', '5.', 'A 3.', 'A 4.', 'Az 5.', '6.', 'A 6.', 'A 10.', 'Globális'))])
n = netCDF4.Dataset(R / 'gt.nc'); ev = [int(v) for v in n['time'][:]]; t = np.ma.filled(n['tempanomaly'][:], np.nan)
# 3 éves mozgóátlag nélkül, évenként egy 180x90-es kép, 12 oszlopos íven; érték = (px-1)*0.05-6, 0 = nincs adat
q = np.where(np.isnan(t), 0, np.clip(np.round((t + 6) / .05) + 1, 1, 255)).astype('uint8')[:, ::-1, :]
sor = -(-len(ev) // 12); iv = np.zeros((sor * 90, 12 * 180), 'uint8')
for i in range(len(ev)): iv[i // 12 * 90:i // 12 * 90 + 90, i % 12 * 180:i % 12 * 180 + 180] = q[i]
Image.fromarray(iv).save(O / 'melegedes.png', optimize=True)
g = pd.read_csv(R / 'gt.csv'); g = g[g.Source == 'GISTEMP']; c = pd.read_csv(R / 'ppm.csv'); w = co2[(co2.country == 'World') & (co2.year >= 1880)]
# GISTEMP alapidőszaka 1951–1980; az iparosodás előtti (1880–1910-es) szinthez a görbe saját átlagával igazítunk
alap = float(g[(g.Year >= 1880) & (g.Year <= 1910)].Mean.mean())
ment('klima', dict(ev0=ev[0], ev1=ev[-1], alap=round(alap, 3), homerseklet=[[int(y), round(float(m), 2)] for y, m in zip(g.Year, g.Mean)],
  ppm=[[int(y), float(m)] for y, m in zip(c.iloc[:, 0], c.iloc[:, 1])], kibocsatas=[[int(y), round(float(m) / 1000, 2)] for y, m in zip(w.year, w.co2)]))
