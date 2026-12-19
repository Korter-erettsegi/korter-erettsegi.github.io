#!/usr/bin/env python3
"""A közös térkép tájképéből kiszámolja a (láthatatlan) hatszögrács mezőinek típusát és a települések helyét.
Használat: python3 tools/birodalom43/taj.py <tájkép.png>   → src/vilag/taj.json, és a 65_birodalom43.sql TAJ blokkja
Betűk: m szántó/rét, e erdő, h hegy, c érc, r átkelő, f folyó. Méretek: oszlop × sor. A tükrözött változat külön számolódik."""
import sys, json, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1672, 941
SIZES = [(8, 6), (10, 8), (13, 11), (17, 13), (19, 16)]
CROSS = [(343, 395), (705, 372), (700, 548), (832, 757), (1410, 425), (945, 325)]           # hidak, gázlók
MOUNT = [(930, 60), (985, 0), (1672, 0), (1672, 400), (1480, 395), (1390, 300), (1280, 215), (1180, 110)]
HILL = [(1190, 700), (1290, 625), (1420, 525), (1672, 520), (1672, 941), (1090, 941), (1110, 880), (1230, 810), (1370, 745), (1300, 690)]
# utak (a kép útjai mentén): csomópontok és szakaszok
ROADS = [[(0, 516), (60, 510), (140, 497), (200, 470), (262, 442), (300, 418), (343, 395)], [(343, 395), (362, 365), (358, 340), (366, 321)],
 [(487, 132), (447, 158), (436, 180), (448, 200), (431, 232), (422, 262), (398, 295), (366, 321)], [(290, 305), (366, 321)], [(366, 321), (410, 330), (432, 345), (445, 364), (466, 378)],
 [(466, 378), (530, 384), (600, 394), (630, 394)], [(630, 394), (665, 384), (705, 372), (750, 356), (800, 336), (850, 334), (905, 346), (945, 335)], [(945, 335), (970, 314), (1040, 300), (1092, 290), (1122, 268)],
 [(630, 394), (627, 420), (646, 450), (645, 480), (660, 505), (655, 530), (700, 548)], [(434, 554), (470, 536), (540, 531), (610, 540), (660, 540), (700, 548)], [(700, 548), (775, 567), (850, 585), (890, 596)],
 [(890, 596), (912, 565), (950, 550), (1000, 548), (1090, 562)], [(1090, 562), (1110, 533), (1140, 514), (1190, 483), (1235, 465)], [(1090, 562), (1130, 575), (1180, 595), (1240, 602), (1300, 592)], [(1030, 452), (1100, 464), (1180, 467), (1235, 465)],
 [(1235, 465), (1300, 446), (1370, 437), (1410, 425)], [(1410, 425), (1460, 420), (1510, 437), (1600, 430), (1672, 446)], [(890, 596), (918, 630), (925, 680), (890, 712), (862, 744)],
 [(434, 554), (410, 590), (408, 620), (435, 655), (444, 705), (470, 745), (518, 778)], [(518, 778), (560, 762), (640, 752), (720, 757), (790, 766), (832, 757)], [(832, 757), (862, 744)], [(862, 744), (920, 744), (990, 762), (1035, 795), (1035, 845), (1050, 880), (1110, 915), (1160, 941)],
 [(518, 778), (485, 830), (465, 875), (435, 915)]]

def masks(img):
    a = np.asarray(img.filter(ImageFilter.BoxBlur(3)), dtype=np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(2), a.min(2); sat = (mx - mn) / (mx + 1)
    water = (b > r + 4) & (b >= g - 12) & (mx < 150); rock = (sat < .24) & (mx > 105) & ~water; forest = (mx < 88) & ~water; clear = (mx > 95) & ~water & ~rock
    return water, rock, forest, clear
def poly(p):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(p, fill=255); return np.asarray(m) > 0
def center(c, r, cols, rows): return ((c + .5 + (r & 1) * .5) / (cols + .5) * W, (r * 1.5 + 1) / (rows * 1.5 + .5) * H)
def build(img, flip):
    if flip: img = img.transpose(Image.FLIP_LEFT_RIGHT)
    fx = (lambda p: (W - 1 - p[0], p[1])) if flip else (lambda p: p)
    water, rock, forest, clear = masks(img); mt = poly([fx(p) for p in MOUNT]); hl = poly([fx(p) for p in HILL]); out = []
    cl = np.asarray(Image.fromarray((clear * 255).astype('uint8')).filter(ImageFilter.BoxBlur(16)), dtype=np.float32) / 255
    wt = np.asarray(Image.fromarray((water * 255).astype('uint8')).filter(ImageFilter.BoxBlur(16)), dtype=np.float32) / 255
    for cols, rows in SIZES:
        hw, hh = W / (cols + .5) / 2, H / (rows * 1.5 + .5); ks, an = [], []
        yy, xx = np.mgrid[0:H, 0:W]
        for r in range(rows):
            for c in range(cols):
                x, y = center(c, r, cols, rows); x0, x1, y0, y1 = int(max(0, x - hw)), int(min(W, x + hw)), int(max(0, y - hh * .8)), int(min(H, y + hh * .8)); s = np.s_[y0:y1, x0:x1]
                wa, ro, fo = water[s].mean(), rock[s].mean(), forest[s].mean(); m, h = mt[s].mean(), hl[s].mean()
                k = 'h' if m > .5 and fo < .62 else 'h' if h > .55 else 'f' if wa > .1 else 'h' if ro > .2 else 'e' if fo > .47 else 'm'
                if k == 'h' and (c * 7 + r * 5) % 3 == 0: k = 'c'
                ks.append(k)
                sx, sy = np.s_[int(max(0, y - hh * .45)):int(min(H - 12, y + hh * .5)):4], np.s_[int(max(14, x - hw * .5)):int(min(W - 14, x + hw * .5)):4]
                sc = cl[sx, sy] - 2.5 * wt[sx, sy] - .25 * (np.abs(xx[sx, sy] - x) / hw + np.abs(yy[sx, sy] - y) / hh); j = np.unravel_index(np.argmax(sc), sc.shape)
                an.append([int(xx[sx, sy][j]), int(yy[sx, sy][j])])
        for p in CROSS:
            px, py = fx(p); d = [((center(i % cols, i // cols, cols, rows)[0] - px) / hw) ** 2 + ((center(i % cols, i // cols, cols, rows)[1] - py) / hh) ** 2 for i in range(cols * rows)]; ks[int(np.argmin(d))] = 'r'
        out.append({'cols': cols, 'rows': rows, 'k': ''.join(ks), 'a': an})
    return out
if __name__ == '__main__':
    img = Image.open(sys.argv[1]).convert('RGB').resize((W, H)); A, B = build(img, False), build(img, True)
    json.dump({'w': W, 'h': H, 'roads': ROADS, 'a': [A, B]}, open('src/vilag/taj.json', 'w'), separators=(',', ':'))
    p = 'supabase/65_birodalom43.sql'; s = open(p).read(); j = json.dumps([[[o['cols'], o['rows'], o['k']] for o in z] for z in (A, B)], separators=(',', ':'))
    if '/*TAJ*/' in s: s = re.sub(r"/\*TAJ\*/'.*?'", lambda _: "/*TAJ*/'" + j + "'", s); open(p, 'w').write(s)
    for o in A: print(o['cols'], o['rows'], {k: o['k'].count(k) for k in 'mehcrf'})
