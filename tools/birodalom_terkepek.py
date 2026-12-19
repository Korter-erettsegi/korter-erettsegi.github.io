"""Birodalom-térképek rajzolása a Natural Earth (közkincs) adataiból. Források: github.com/nvkelso/natural-earth-vector és natural-earth-raster (SR_HR.tif).
Futtatás: python3 tools/birodalom_terkepek.py <geojson mappa> <kimeneti mappa>
Vetület: négyzetes hengervetület a kivágat középső szélességére igazítva, ezért x és y lineárisan számolható a koordinátából. Határt nem rajzol."""
import json, math, sys, os
from PIL import Image
import cairocffi as cairo
SRC, OUT = sys.argv[1], sys.argv[2]; W = 1400; SS = 1
MAPS = {  # [dél, észak, nyugat, kelet]
 'tatar': [44.2, 50.2, 15.2, 27.7], 'hunyadi': [43.9, 50.0, 15.0, 27.3], 'split': [44.2, 50.3, 15.2, 27.7], 'ottoman': [44.7, 49.0, 15.6, 24.0],
 'reformation': [42.0, 56.0, 1.0, 29.8], 'reform': [46.0, 49.1, 15.8, 22.4], '1848': [44.9, 49.8, 15.5, 25.4], 'interwar': [43.5, 52.5, 0.5, 28.5],
 'ww1': [40.0, 59.7, -10.0, 36.4], 'ww2': [39.5, 61.0, -11.5, 38.5], 'cold': [26.5, 67.0, -86.0, 46.0] }
L = lambda f: json.load(open(f'{SRC}/{f}.geojson'))['features']
land10, land50, rivers, riversE, lakes = (L(f) for f in ('ne_10m_land', 'ne_50m_land', 'ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe', 'ne_10m_lakes'))
Image.MAX_IMAGE_PIXELS = None; REL = Image.open(f'{SRC}/SR_HR.tif').convert('L')
MAJOR = {'Danube', 'Donau', 'Tisa', 'Drau', 'Sava', 'Mur', 'Mures', 'Olt', 'Morava', 'Dniester', 'Prut', 'Drina'}
EUR = {'Rhine', 'Rhein', 'Rhin', 'Elbe', 'Labe', 'Oder', 'Odra', 'Vistula', 'Wisla', 'Wisła', 'Seine', 'Loire', 'Rhône', 'Rhone', 'Po', 'Danube', 'Donau', 'Tisa', 'Dnieper', 'Dniester', 'Dnipro', 'Volga', 'Main', 'Drau', 'Sava', 'Thames', 'Don', 'Nistru'}
FINE = {'Raab', 'Váh', 'Hron', 'Hornád', 'Slana', 'Zagyva', 'Sebes Koros', 'Crisul Alb', 'Someșul Mare', 'Someşul Cald', 'Timiş', 'Siret', 'Ipel', 'Kupa', 'Una', 'Bosna', 'San', 'Dunajec', 'Latorytsya', 'Drau', 'Sava', 'Prut'}
def rings(g):
    if g['type'] == 'Polygon': yield from g['coordinates']
    elif g['type'] == 'MultiPolygon':
        for p in g['coordinates']: yield from p
def lines(g):
    if not g: return
    if g['type'] == 'LineString': yield g['coordinates']
    elif g['type'] == 'MultiLineString': yield from g['coordinates']
def draw(id, b):
    s, n, w, e = b; H = round(W * (n - s) / ((e - w) * math.cos(math.radians((s + n) / 2)))); span = e - w; region = span < 14
    sf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sf); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    P = lambda a: ((a[0] - w) / span * W, (n - a[1]) / (n - s) * H)
    near = lambda r, m=3: any(w - m < a[0] < e + m and s - m < a[1] < n + m for a in r[::max(1, len(r) // 400)]) or (min(a[0] for a in r) < w and max(a[0] for a in r) > e and min(a[1] for a in r) < n and max(a[1] for a in r) > s)
    def path(r, close=True):
        for i, a in enumerate(r): (c.move_to if i == 0 else c.line_to)(*P(a))
        if close: c.close_path()
    c.set_source_rgb(.655, .77, .80); c.paint(); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    for f in (land50 if span > 60 else land10):
        for r in rings(f['geometry']):
            if near(r): path(r)
    c.set_source_rgb(.925, .895, .80); c.fill_preserve(); c.set_source_rgb(.42, .55, .58); c.set_line_width(1.6); c.stroke_preserve(); c.save(); c.clip()
    # domborzat: a Natural Earth árnyékolt domborzata a sík területhez viszonyítva világosít vagy sötétít
    k = REL.width / 360; g = REL.crop((round((w + 180) * k), round((90 - n) * k), round((e + 180) * k), round((90 - s) * k))).resize((W, H), Image.BICUBIC); flat = sorted(g.resize((90, 60)).getdata())[2700]
    for over in (0, 1):
        lut = [min(230, int(abs(v - flat) * (2.1 if over else 1.75))) if (v > flat) == bool(over) else 0 for v in range(256)]
        al = g.point(lut); m = cairo.ImageSurface(cairo.FORMAT_A8, W, H); st = m.get_stride(); raw = al.tobytes(); buf = bytearray(st * H)
        for y in range(H): buf[y * st:y * st + W] = raw[y * W:(y + 1) * W]
        m = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_A8, W, H, st); c.set_source_rgb(*((1, .985, .93) if over else (.43, .38, .25))); c.mask_surface(m, 0, 0)
    c.restore(); c.new_path()
    def river(r, wd, al=1.0): path(r, False); c.set_source_rgba(.33, .55, .66, al); c.set_line_width(wd); c.stroke()
    for f in riversE:
        if region and f['properties'].get('name') in FINE:
            for r in lines(f['geometry']):
                if near(r): river(r, 1.8, .75)
    for f in rivers:
        nm = f['properties'].get('name'); cl = f['properties'].get('featurecla')
        if cl and 'Canal' in cl: continue
        tisza = nm is None and f['properties'].get('rivernum') == 330  # a Tisza felső szakaszának nincs neve az adatban
        if nm in (MAJOR if region else EUR) or tisza:
            for r in lines(f['geometry']):
                if near(r): river(r, (5.5 if tisza or nm in ('Danube', 'Donau', 'Tisa') else 3.2) if region else 2.2 if span < 60 else 1.1)
    for f in lakes:
        if f['properties'].get('featurecla') == 'Reservoir' or (f['properties'].get('scalerank') or 0) > (8 if region else 4): continue
        for r in rings(f['geometry']):
            if near(r, 0): path(r); c.set_source_rgb(.50, .68, .75); c.fill()
    sf.flush(); im = Image.frombuffer('RGB', (W, H), bytes(sf.get_data()), 'raw', 'BGRX', sf.get_stride(), 1); im.save(f'{OUT}/map_{id}.webp', quality=82, method=6); print(id, W, H, os.path.getsize(f'{OUT}/map_{id}.webp') // 1024, 'KB')
def budapest():  # a Duna futása a hidak középpontján át, a Margit-szigettel
    s, n, w, e = 47.468, 47.54, 18.99, 19.115; H = round(W * (n - s) / ((e - w) * math.cos(math.radians(47.5)))); sf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sf)
    P = lambda la, lo: ((lo - w) / (e - w) * W, (n - la) / (n - s) * H)
    c.set_source_rgb(.925, .895, .80); c.paint(); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    pts = [P(*a) for a in [(47.548, 19.056), (47.5375, 19.053), (47.526, 19.0478), (47.5145, 19.0440), (47.507, 19.0412), (47.499, 19.0437), (47.490, 19.0492), (47.4857, 19.0550), (47.4797, 19.0633), (47.468, 19.0690), (47.458, 19.0655)]]
    def spl():
        c.move_to(*pts[0])
        for i in range(len(pts) - 1):
            p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(len(pts) - 1, i + 2)]
            c.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, *p2)
    k = W / ((e - w) * 111.32 * math.cos(math.radians(47.5)))  # képpont / km
    spl(); c.set_source_rgb(.42, .55, .58); c.set_line_width(.40 * k + 4); c.stroke(); spl(); c.set_source_rgb(.50, .68, .75); c.set_line_width(.40 * k); c.stroke()
    a, b = P(47.5345, 19.0512), P(47.5165, 19.0447); c.move_to(*a); c.curve_to(a[0] - 8, a[1] + 90, b[0] + 2, b[1] - 90, *b); c.set_source_rgb(.80, .83, .66); c.set_line_width(.22 * k); c.stroke()
    sf.flush(); im = Image.frombuffer('RGB', (W, H), bytes(sf.get_data()), 'raw', 'BGRX', sf.get_stride(), 1); im.save(f'{OUT}/map_1956.webp', quality=82, method=6); print('1956', W, H)
for k, b in MAPS.items(): draw(k, b)
budapest()
