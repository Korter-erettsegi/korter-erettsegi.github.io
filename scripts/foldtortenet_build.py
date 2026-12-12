"""KorTér – Földtörténeti földgömb: textúrák és rétegek előállítása.

Források (forrásmegjelöléssel szabadon használhatók):
- Scotese, C.R., Wright, N. (2018): PALEOMAP Paleodigital Elevation Models (PaleoDEMs), CC BY 4.0
- PALEOMAP lemezmodell (Scotese 2016) – forgatási adatok, lemezpoligonok, partvonalak (GPlates Web Service tárolójából)
- Merdith et al. (2021) – 1 milliárd éves lemezmodell (partvonalak, forgatás)
- Bird (2003) PB2002 lemezhatárok (ODC-BY), fraxen/tectonicplates átalakításában
"""
import glob, json, math, os, re, sys
import numpy as np
import netCDF4
import pygplates
from PIL import Image
from scipy import ndimage
from shapely.geometry import Polygon, LineString, mapping, shape
from shapely.ops import unary_union

OUT = sys.argv[1]
DEM_DIR = '/tmp/paleo/paleogeographic/Scotese_Wright_2018_Maps_1-88_1degX1deg_PaleoDEMS_nc_v2'
GWS = '/tmp/paleo/gws/django/GWS/data/deprecated/MODELS'
W, H = 1024, 512
os.makedirs(f'{OUT}/tex', exist_ok=True)
os.makedirs(f'{OUT}/ov', exist_ok=True)

# ---------------- színskála (atlaszszerű) ----------------
STOPS = [(-9000, (12, 38, 78)), (-5000, (22, 66, 118)), (-3000, (38, 96, 156)), (-1000, (70, 140, 196)),
         (-200, (120, 182, 222)), (-40, (168, 214, 236)), (0, (196, 230, 242)),
         (0.01, (124, 168, 104)), (150, (150, 186, 116)), (400, (196, 204, 136)), (800, (220, 200, 140)),
         (1500, (198, 160, 110)), (2500, (166, 124, 88)), (3500, (140, 108, 86)), (4500, (200, 190, 180)), (6000, (250, 250, 250))]
SV = np.array([s[0] for s in STOPS], dtype=np.float64)
SC = np.array([s[1] for s in STOPS], dtype=np.float64)


def colorize(z):
    out = np.zeros(z.shape + (3,))
    for c in range(3):
        out[..., c] = np.interp(z, SV, SC[:, c])
    return out


def hillshade(z, az=315, alt=45, scale=0.00045):
    gy, gx = np.gradient(z * scale)
    slope = np.pi / 2 - np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    a, l = np.radians(az), np.radians(alt)
    return np.clip(np.sin(l) * np.sin(slope) + np.cos(l) * np.cos(slope) * np.cos(a - aspect), 0, 1)


def resample(z):
    """1°-os (181×361, dél→észak) rács → W×H (észak→dél), sima köbös interpolációval."""
    z = z[::-1, :]  # észak felül
    ys = np.linspace(0, z.shape[0] - 1, H)
    xs = np.linspace(0, z.shape[1] - 1, W)
    yy, xx = np.meshgrid(ys, xs, indexing='ij')
    return ndimage.map_coordinates(z.astype(np.float64), [yy, xx], order=3, mode='nearest')


def render(z, sea_level=0.0, ice=None, name=''):
    z = z - sea_level
    col = colorize(z)
    hs = hillshade(np.where(z > 0, z, z * 0.25))
    shade = 0.62 + 0.55 * hs
    col = col * shade[..., None]
    if ice is not None:
        col = col * (1 - ice[..., None] * 0.88) + np.array([246, 250, 255]) * ice[..., None] * 0.88
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    img.save(f'{OUT}/tex/{name}.webp', quality=80, method=6)


# ---------------- vektorok segédfüggvényei ----------------
def q(v):
    return round(v, 2)


def geom_lines(geoms, tol=0.25, minlen=0.0):
    """pygplates geometriák → [[ [lon,lat], ... ], ...] vonalak (dátumvonalnál bontva, egyszerűsítve)."""
    out = []
    for g in geoms:
        pts = g.to_lat_lon_list() if hasattr(g, 'to_lat_lon_list') else []
        if isinstance(g, pygplates.PolygonOnSphere):
            pts = pts + pts[:1]
        seg = []
        for lat, lon in pts:
            if seg and abs(lon - seg[-1][0]) > 180:
                if len(seg) > 1: out.append(seg)
                seg = []
            seg.append([lon, lat])
        if len(seg) > 1: out.append(seg)
    res = []
    for s in out:
        ls = LineString(s)
        if ls.length < minlen: continue
        ls = ls.simplify(tol, preserve_topology=False)
        cs = [[round(x, 1), round(y, 1)] for x, y in ls.coords]
        if len(cs) > 1: res.append(cs)
    return res


class Model:
    def __init__(self, rot, polys, coasts):
        self.rot = pygplates.RotationModel(rot)
        self.polys = pygplates.FeatureCollection(polys)
        self.coasts = pygplates.FeatureCollection(coasts)
        self.part = pygplates.PlatePartitioner(self.polys, self.rot)

    def recon(self, feats, t):
        out = []
        pygplates.reconstruct(feats, self.rot, out, float(t))
        return [r.get_reconstructed_geometry() for r in out]

    def plate_of(self, lat, lon):
        p = self.part.partition_point(pygplates.PointOnSphere(lat, lon))
        return p.get_feature().get_reconstruction_plate_id() if p else None

    def move(self, lat, lon, t, pid=None):
        pid = pid if pid is not None else self.plate_of(lat, lon)
        if pid is None: return None
        r = self.rot.get_rotation(float(t), pid)
        p = r * pygplates.PointOnSphere(lat, lon)
        la, lo = p.to_lat_lon()
        return [q(lo), q(la)]


PALEOMAP = Model(f'{GWS}/PALEOMAP/PALEOMAP_PlateModel.rot', f'{GWS}/PALEOMAP/PALEOMAP_PlatePolygons.gpmlz', f'{GWS}/PALEOMAP/PALEOMAP_coastlines.gpmlz')
MERDITH = Model(f'{GWS}/MERDITH2021/1000_0_rotfile_Merdith_et_al.rot', f'{GWS}/MERDITH2021/shapes_static_polygons_Merdith_et_al.gpmlz', f'{GWS}/MERDITH2021/shapes_coastlines_Merdith_et_al_v2.gpmlz')

# mintapontok a mozgási nyilakhoz: a mai szárazföldeken (Holocén DEM > 0) 12°-os rács
dem0 = netCDF4.Dataset(glob.glob(f'{DEM_DIR}/Map01_*_0Ma.nc')[0]).variables['z'][:]
ARROW_PTS = []
for la in range(-66, 80, 11):
    step = max(11, int(11 / max(0.3, math.cos(math.radians(la)))))
    for lo in range(-174, 180, step):
        if dem0[la + 90, lo + 180] > -200:
            ARROW_PTS.append((la, lo))
BUDAPEST = (47.5, 19.04)


def overlay(model, t, key, extra=None):
    plates = geom_lines(model.recon(model.polys, t), 0.45, 3.0)
    coasts = geom_lines(model.recon(model.coasts, t), 0.5, 4.0)
    arrows = []
    dt = 10 if t >= 10 else -10
    for la, lo in ARROW_PTS:
        pid = model.plate_of(la, lo)
        a, b = model.move(la, lo, t, pid), model.move(la, lo, max(0, t - 10) if t >= 10 else t + 10, pid)
        if a and b:
            if dt < 0: a, b = b, a  # t<10: a mozgás iránya ugyanúgy „előre az időben”
            arrows.append([a, b])
    hu = model.move(*BUDAPEST, t)
    data = {'t': t, 'plates': plates, 'coasts': coasts, 'arrows': arrows, 'hu': hu}
    if extra: data.update(extra)
    with open(f'{OUT}/ov/{key}.json', 'w') as f:
        json.dump(data, f, separators=(',', ':'))
    return data


frames = []

# ---------------- 0–540 millió év: PaleoDEM + PALEOMAP ----------------
for fn in sorted(glob.glob(f'{DEM_DIR}/*.nc')):
    m = re.search(r'_([\d.]+)Ma\.nc$', fn)
    if not m: continue
    t = float(m.group(1))
    t = int(round(t))
    key = f'd{t:03d}'
    if any(f['key'] == key for f in frames): continue
    z = resample(netCDF4.Dataset(fn).variables['z'][:])
    render(z, name=key)
    overlay(PALEOMAP, t, key)
    label = re.sub(r'^Map[\d.]+_PALEOMAP_1deg_', '', os.path.basename(fn)).replace('.nc', '').replace('_', ' ')
    frames.append({'key': key, 'ma': t, 'src': 'paleodem', 'name': label})
    print('DEM', t, flush=True)

# ---------------- utolsó eljegesedés maximuma (kb. 21 ezer éve) ----------------
# tengerszint kb. 120 m-rel alacsonyabb; jégtakarók: közelítő rajz
ICE = {
    'Laurentiai- és Kordillerai-jégtakaró': [(-165, 60), (-150, 61), (-136, 58), (-128, 52), (-123, 47.5), (-118, 48.5), (-110, 48.5), (-104, 47), (-97, 44), (-93, 41.5), (-89, 39), (-85, 38.6), (-82, 39.8), (-77, 41), (-73.5, 40.7), (-70, 41.5), (-65, 43.5), (-58, 45), (-52, 47), (-55, 52), (-60, 57), (-63, 61), (-66, 66), (-70, 70), (-78, 74), (-90, 79), (-105, 80), (-120, 77), (-128, 72), (-136, 69.5), (-141, 69), (-141, 64), (-148, 63), (-158, 62), (-165, 60)],
    'Grönlandi-jégtakaró': [(-73, 77.5), (-66, 80.5), (-50, 82.5), (-30, 83.5), (-15, 81.5), (-17, 76), (-20, 70.5), (-28, 67), (-38, 64), (-44, 59.5), (-50, 62), (-54, 66.5), (-57, 70), (-63, 74), (-73, 77.5)],
    'Skandináv-, brit-ír és barents-tengeri jégtakaró': [(-11, 54), (-10.5, 51.6), (-6, 51.2), (-3, 51.4), (1, 52.6), (5, 53.3), (9.5, 53.4), (12, 52.6), (15, 52.3), (19, 52.4), (23, 53.2), (27, 54.6), (31, 55.6), (35, 56.6), (40, 59), (45, 61), (50, 63), (55, 65), (60, 67), (66, 69.5), (75, 72.5), (78, 76), (68, 78.5), (55, 81), (35, 81.5), (18, 81), (10, 79), (12, 75), (16, 71.5), (9, 67), (3, 64), (-2, 62), (-6, 60), (-9, 58), (-11, 56), (-11, 54)],
    'Alpi jégtakaró': [(5.5, 45), (7, 44.2), (10, 45.6), (13, 46), (16, 46.8), (14.5, 47.8), (11, 47.9), (8, 47.6), (6, 46.6), (5.5, 45)],
    'Patagóniai jégtakaró': [(-72.5, -38), (-71, -42), (-71, -46), (-70.5, -50), (-69, -53.5), (-67, -55.5), (-69.5, -55.8), (-74.5, -53), (-75.6, -48), (-74.5, -43), (-73.6, -40), (-72.5, -38)],
    'Antarktiszi jégtakaró': [(-180, -90), (-180, -60.5), (-120, -71), (-60, -63), (-30, -73), (0, -69.5), (60, -66), (110, -64.5), (150, -66), (180, -60.5), (180, -90), (-180, -90)],
}


def ice_mask(polys):
    from PIL import ImageDraw
    img = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(img)
    for pts in polys:
        d.polygon([((lo + 180) / 360 * W, (90 - la) / 180 * H) for lo, la in pts], fill=255)
    m = np.asarray(img.filter(__import__('PIL.ImageFilter', fromlist=['GaussianBlur']).GaussianBlur(3)), dtype=np.float64) / 255
    return m


z0 = resample(dem0)
render(z0, sea_level=-120, ice=ice_mask(ICE.values()), name='lgm')
ov0 = json.load(open(f'{OUT}/ov/d000.json'))
ov0['ice'] = {k: [[q(lo), q(la)] for lo, la in v] for k, v in ICE.items()}
with open(f'{OUT}/ov/lgm.json', 'w') as f:
    json.dump(ov0, f, separators=(',', ':'))
frames.append({'key': 'lgm', 'ma': 0.021, 'src': 'lgm', 'name': 'Utolsó eljegesedés maximuma'})

# ---------------- 540–1000 millió év: Merdith 2021 partvonalak ----------------
rng = np.random.default_rng(7)


def fractal(shape_, octaves=6, seed=1):
    r = np.random.default_rng(seed)
    acc = np.zeros(shape_)
    amp, tot = 1.0, 0
    for o in range(octaves):
        s = 2 ** (o + 2)
        g = r.random((s // 2 + 1, s + 1))
        acc += amp * ndimage.zoom(g, (shape_[0] / g.shape[0], shape_[1] / g.shape[1]), order=3)[:shape_[0], :shape_[1]]
        tot += amp
        amp *= 0.55
    return acc / tot


def land_mask_from(geoms):
    from PIL import ImageDraw
    img = Image.new('L', (W * 2, H * 2), 0)
    d = ImageDraw.Draw(img)
    for g in geoms:
        if not isinstance(g, pygplates.PolygonOnSphere): continue
        pts = g.to_lat_lon_list()
        # dátumvonalon átnyúló poligonok: mindkét oldalra rajzoljuk
        lons = [lo for la, lo in pts]
        xy = []
        prev = None
        for la, lo in pts:
            if prev is not None and lo - prev > 180: lo -= 360
            elif prev is not None and lo - prev < -180: lo += 360
            xy.append(((lo + 180) / 360 * W * 2, (90 - la) / 180 * H * 2))
            prev = lo
        for off in (-W * 2, 0, W * 2):
            d.polygon([(x + off, y) for x, y in xy], fill=255)
    return np.asarray(img.resize((W, H), Image.LANCZOS), dtype=np.float64) / 255


SNOWBALL = {700: 'Sturti-eljegesedés (Hógolyó-Föld)', 650: 'Marinoi-eljegesedés (Hógolyó-Föld)'}
for t in range(550, 1001, 50):
    key = f'm{t:04d}'
    lm = land_mask_from(MERDITH.recon(MERDITH.coasts, t))
    lm = ndimage.gaussian_filter(lm, 1.2)
    noise = fractal((H, W), seed=t)
    zz = np.where(lm > 0.5, 60 + 2600 * np.clip(noise - 0.25, 0, 1) ** 1.6 + (lm - 0.5) * 300, -4600 + lm * 4400 - 1200 * noise)
    ice = None
    if t in SNOWBALL:
        ice = np.clip(0.93 + 0.07 * noise, 0, 1)
    render(zz, ice=ice, name=key)
    overlay(MERDITH, t, key)
    frames.append({'key': key, 'ma': t, 'src': 'merdith', 'name': SNOWBALL.get(t, f'{t} millió év'), 'snow': t in SNOWBALL})
    print('MERDITH', t, flush=True)

# ---------------- 1 milliárd év előtt: szemléltető képek ----------------
yy, xx = np.mgrid[0:H, 0:W]


def save_rgb(arr, key):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(f'{OUT}/tex/{key}.webp', quality=80, method=6)


n1, n2, n3 = fractal((H, W), 7, 11), fractal((H, W), 7, 12), fractal((H, W), 8, 13)
pct = lambda a, p: np.percentile(a, p)
# izzó magmaóceán: sötétedő kéregtáblák, közöttük izzó repedések
lava = np.stack([200 + 55 * n2, 60 + 110 * n2 ** 2, 10 + 40 * n2 ** 3], -1)
crust = n1 > pct(n1, 45)
edge = ndimage.binary_dilation(crust, iterations=2) & ~ndimage.binary_erosion(crust, iterations=1)
mag = lava.copy()
mag[crust] = np.stack([70 + 50 * n3, 40 + 25 * n3, 34 + 15 * n3], -1)[crust]
mag[edge] = [255, 214, 120]
save_rgb(ndimage.gaussian_filter(mag, (0.7, 0.7, 0)), 'p4600')
# ősóceán: vízvilág, kevés vulkáni szigettel, párás légkörrel
water = np.stack([40 + 50 * n2, 86 + 60 * n2, 120 + 60 * n2], -1)
isl = n3 > pct(n3, 97)
water[isl] = np.stack([92 + 40 * n1, 74 + 30 * n1, 60 + 20 * n1], -1)[isl]
haze = 0.25 * n1[..., None]
save_rgb(water * (1 - haze) + np.array([200, 170, 130]) * haze, 'p4000')
# ősföldek magjai: kisebb kontinensdarabok (kratonok)
osf = np.stack([34 + 46 * n2, 84 + 60 * n2, 138 + 60 * n2], -1)
cr2 = (0.6 * n1 + 0.4 * n3) > pct(0.6 * n1 + 0.4 * n3, 88)
osf[cr2] = np.stack([150 + 60 * n3, 118 + 40 * n3, 88 + 30 * n3], -1)[cr2]
osf[ndimage.binary_dilation(cr2, iterations=3) & ~cr2] = [150, 200, 224]
save_rgb(osf, 'p3000')
# proterozoikum: nagyobb őskontinensek (pl. Columbia), még növényzet nélkül
pro = np.stack([28 + 40 * n2, 82 + 60 * n2, 140 + 50 * n2], -1)
cr3 = (0.5 * n1 + 0.5 * n3) > pct(0.5 * n1 + 0.5 * n3, 72)
pro[cr3] = np.stack([170 + 50 * n2, 136 + 40 * n2, 100 + 30 * n2], -1)[cr3]
pro[ndimage.binary_dilation(cr3, iterations=3) & ~cr3] = [140, 196, 222]
save_rgb(pro, 'p2000')
for key, ma, name in [('p4600', 4600, 'Magmaóceán (szemléltető)'), ('p4000', 4000, 'Ősóceán vulkáni szigetekkel (szemléltető)'),
                      ('p3000', 3000, 'Ősföldek magjai (szemléltető)'), ('p2000', 2000, 'Proterozoikumi őskontinensek (szemléltető)')]:
    frames.append({'key': key, 'ma': ma, 'src': 'illus', 'name': name})

# ---------------- mai állapot: lemezhatárok (PB2002), forró pontok ----------------
steps = json.load(open('/tmp/paleo/tp/GeoJSON/PB2002_steps.json'))['features']
KIND = {'OSR': 'tav', 'CRB': 'tav', 'OTF': 'elcs', 'CTF': 'elcs', 'SUB': 'koz', 'OCB': 'koz', 'CCB': 'koz'}
segs = {'tav': [], 'elcs': [], 'koz': []}
for f in steps:
    p = f['properties']
    k = KIND.get(p['STEPCLASS'])
    if not k: continue
    a, b = [q(p['STARTLONG']), q(p['STARTLAT'])], [q(p['FINALLONG']), q(p['FINALLAT'])]
    if abs(a[0] - b[0]) > 180: continue
    L = segs[k]
    if L and L[-1][-1] == a: L[-1].append(b)
    else: L.append([a, b])
for k in segs:
    segs[k] = [[[q(x), q(y)] for x, y in LineString(s).simplify(0.08).coords] for s in segs[k]]
HOTSPOTS = [('Hawaii', 19.4, -155.3), ('Yellowstone', 44.4, -110.6), ('Izland', 64.4, -17.3), ('Galápagos-szigetek', -0.4, -91.5),
            ('Réunion', -21.1, 55.5), ('Azori-szigetek', 38.6, -28.0), ('Kanári-szigetek', 28.3, -16.6), ('Tristan da Cunha', -37.1, -12.3),
            ('Afar', 11.5, 41.5), ('Kerguelen', -49.1, 69.5), ('Szamoa', -14.3, -170.0), ('Húsvét-sziget', -27.1, -109.4), ('Tahiti', -17.6, -149.4)]
# Hawaii–Emperor vonulat: [lon, lat, kor (millió év), név]
CHAIN = [(-155.3, 19.4, 0, 'Hawaii (Nagy-sziget)'), (-158.0, 21.5, 3, 'Oahu'), (-159.5, 22.1, 5, 'Kauai'), (-164.7, 23.6, 10, 'Necker'),
         (-177.4, 28.2, 28, 'Midway'), (171.7, 32.2, 47, 'a kanyar (kb. 47 millió éve)'), (170.5, 38.0, 55, 'Ojin'), (170.4, 44.6, 61, 'Suiko'),
         (167.7, 51.0, 78, 'Detroit'), (164.5, 53.0, 82, 'Meiji')]
today = {'bounds': segs, 'hotspots': [[q(lo), q(la), n] for n, la, lo in HOTSPOTS], 'chain': [[lo, la, a, n] for lo, la, a, n in CHAIN]}
with open(f'{OUT}/today.json', 'w') as f:
    json.dump(today, f, separators=(',', ':'), ensure_ascii=False)

# ---------------- az események egykori helye ----------------
EVENTS = json.load(open(sys.argv[2]))  # [{id, f, pts:[[lat,lon,label],...]}]


def frame_for(f):
    if f == 'lgm': return next(x for x in frames if x['key'] == 'lgm')
    f = float(f)
    if f <= 540: pool = [x for x in frames if x['src'] == 'paleodem']
    elif f <= 1000: pool = [x for x in frames if x['src'] == 'merdith']
    else: pool = [x for x in frames if x['src'] == 'illus']
    return min(pool, key=lambda x: abs(x['ma'] - f))


evpos = {}
for e in EVENTS:
    fr = frame_for(e['f'])
    rec = {'frame': fr['key']}
    if fr['src'] != 'illus' and e['pts']:
        model = MERDITH if fr['src'] == 'merdith' else PALEOMAP
        t = 0 if fr['src'] == 'lgm' else fr['ma']
        rec['pts'] = [[*(model.move(la, lo, t) or [q(lo), q(la)]), lab] for la, lo, lab in e['pts']]
    evpos[e['id']] = rec
with open(f'{OUT}/events.json', 'w') as f:
    json.dump(evpos, f, separators=(',', ':'), ensure_ascii=False)

frames.sort(key=lambda f: f['ma'])
with open(f'{OUT}/frames.json', 'w') as f:
    json.dump(frames, f, separators=(',', ':'), ensure_ascii=False)
print('KESZ', len(frames))
