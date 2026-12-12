"""Vulkánok a földtörténeti földgömbhöz.
- Mai vulkánok: Smithsonian Global Volcanism Program, Volcanoes of the World – holocén vulkánok (név, hely).
  Tektonikai helyzet: a legközelebbi PB2002 lemezhatár (Bird 2003) típusa és távolsága alapján, közelítő besorolás.
- Nagy magmás provinciák (platóbazaltok): mai helyük a PALEOMAP lemezmodellel az adott kor képére forgatva.
"""
import json, math, sys, glob
import numpy as np
import pygplates

OUT = sys.argv[1]
volc = json.load(open('/tmp/volc/ep/public/geo/volcanoes.json'))
steps = json.load(open('/tmp/paleo/tp/GeoJSON/PB2002_steps.json'))['features']

# lemezhatár-pontok típus szerint (egységvektorok a gyors távolságszámításhoz)
def unit(lat, lon):
    la, lo = math.radians(lat), math.radians(lon)
    return np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])

KIND = {'SUB': 'arc', 'OCB': 'arc', 'CCB': 'arc', 'OSR': 'rift', 'CRB': 'rift', 'OTF': 'tr', 'CTF': 'tr'}
pts = {'arc': [], 'rift': [], 'tr': []}
for f in steps:
    p = f['properties']
    k = KIND.get(p['STEPCLASS'])
    if not k: continue
    for la, lo in ((p['STARTLAT'], p['STARTLONG']), (p['FINALLAT'], p['FINALLONG'])):
        pts[k].append(unit(la, lo))
P = {k: np.array(v) for k, v in pts.items()}


def dist_km(u, arr):
    return math.acos(min(1.0, float(np.max(arr @ u)))) * 6371


out = []
cnt = {}
for v in volc:
    u = unit(v['la'], v['lo'])
    d = {k: dist_km(u, P[k]) for k in P}
    # vulkáni ív: az alábukási határ közelében (a felső lemezen kb. 100–350 km-re szokott lenni)
    if d['arc'] < 450: t = 'a'
    elif d['rift'] < 180: t = 'r'
    else: t = 'h'  # lemezen belüli: forró pont vagy egyéb belső vulkánosság
    cnt[t] = cnt.get(t, 0) + 1
    out.append([round(v['lo'], 2), round(v['la'], 2), t, v['n']])
print('besorolás', cnt)

today = json.load(open(f'{OUT}/today.json'))
today['volc'] = out
with open(f'{OUT}/today.json', 'w') as f:
    json.dump(today, f, separators=(',', ':'), ensure_ascii=False)

# ---- nagy magmás provinciák (platóbazaltok), forró pontokhoz kötve ----
LIPS = [
    ('Szibériai platóbazalt', 252, [(65, 95), (62, 102)], 'forró pont / köpenyfeláramlás'),
    ('Közép-atlanti magmás provincia', 201, [(32, -7), (40, -76), (-6, -52)], 'a Pangea felszakadásakor'),
    ('Karoo-platóbazalt', 183, [(-29, 29)], 'forró pont / köpenyfeláramlás'),
    ('Paraná–Etendeka platóbazalt', 133, [(-25, -52), (-20, 14)], 'Tristan-forrópont'),
    ('Ontong Java-fennsík', 120, [(-2, 158)], 'óceáni forró pont'),
    ('Kerguelen-fennsík', 115, [(-50, 75)], 'Kerguelen-forrópont'),
    ('Dekkáni platóbazalt', 66, [(19, 75)], 'Réunion-forrópont'),
    ('Észak-atlanti magmás provincia', 57, [(57, -6.2), (69, -24)], 'Izlandi forró pont'),
    ('Etióp-fennsík', 30, [(10, 38)], 'Afar-forrópont'),
    ('Columbia-folyó bazalt', 16, [(46, -119)], 'Yellowstone-forrópont'),
]
G = '/tmp/paleo/gws/django/GWS/data/deprecated/MODELS/PALEOMAP'
rot = pygplates.RotationModel(f'{G}/PALEOMAP_PlateModel.rot')
part = pygplates.PlatePartitioner(pygplates.FeatureCollection(f'{G}/PALEOMAP_PlatePolygons.gpmlz'), rot)
frames = json.load(open(f'{OUT}/frames.json'))
lips = {}
for fr in frames:
    if fr['src'] != 'paleodem': continue
    t = fr['ma']
    for name, age, locs, why in LIPS:
        if abs(t - age) > 7.5: continue  # csak a kitörés korához legközelebbi képeken
        for la, lo in locs:
            p = part.partition_point(pygplates.PointOnSphere(la, lo))
            if not p: continue
            pid = p.get_feature().get_reconstruction_plate_id()
            a = (rot.get_rotation(float(t), pid) * pygplates.PointOnSphere(la, lo)).to_lat_lon()
            lips.setdefault(fr['key'], []).append([round(a[1], 2), round(a[0], 2), name, age, why])
with open(f'{OUT}/lips.json', 'w') as f:
    json.dump(lips, f, separators=(',', ':'), ensure_ascii=False)
print('LIP képek', len(lips))
