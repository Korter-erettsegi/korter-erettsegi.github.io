#!/usr/bin/env python3
"""A „Karakter, építkezés, várfal v1” csomag képeinek átvétele. Használat: epitkezes.py <assets/tiles mappa>
A rombusz alakú kerítőgyűrűket a település ovális alaprajzára igazítja (sugárirányú átképezés)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D = sys.argv[1].rstrip('/') + '/'; T = 'public/assets/korter/birodalom43/'
def tile(n): return Image.open(D + n + '.png').convert('RGBA')
def put(n, o, mx, q=84): i = tile(n); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()); i.thumbnail((mx, mx), Image.LANCZOS); i.save(T + o + '.webp', quality=q, method=6)
for n, o in dict(lumber='e_wood', quarry='e_stone', forge='e_workshop', granary='e_storage', market='e_market', church='e_culture', scriptorium='e_culture2', hall='e_hall').items(): put(n, o, 300)
for a, b in (('farm', 'e_house'), ('mill', 'e_mill'), ('tower', 'e_watch')):
    for k in range(1, 5): put(f'{a}_0{k}', f'{b}{k}', 300)
for a, b in (('fence', 'd_fal1'), ('palisade', 'd_fal2'), ('stonewall', 'd_fal3')):
    for k in range(1, 5): put(f'{a}_detail_0{k}', f'{b}{k}', 300)
for n, o in dict(farmer='foldmuves', woodcutter='favago', stonemason='kofarago', builder='epito', smith='kovacs', miller='molnar', merchant='kereskedo', carter='fuvaros', guard='or', envoy='kovet', chronicler='kronikas', healer='gyogyito').items(): put(n, o, 240)
put('village', 't1', 330); put('market_town', 't2', 330); put('walled_city', 't4', 340); put('capital', 't5', 350)
m = tile('market_town'); m = m.crop(m.getbbox()); r = tile('palisade_ring_04'); b = r.getbbox(); r = r.crop(b); m.thumbnail((int(r.width * .66), 999), Image.LANCZOS); c = Image.new('RGBA', (r.width, r.height + 30)); cut = int(r.height * .52)
c.alpha_composite(r.crop((0, 0, r.width, cut)), (0, 30)); c.alpha_composite(m, ((r.width - m.width) // 2, int(r.height * .80) - m.height + 18)); c.alpha_composite(r.crop((0, cut, r.width, r.height)), (0, 30 + cut)); c.crop(c.getbbox()).save(T + 't3.webp', quality=86, method=6)
# Kerítőfalak: a gyűrűképek egyenes szakaszait „kiterítjük”, és oszloponként körbeépítjük egy oválison, a házakhoz illő méretben.
S2 = 2; OW, OH, CX, CY, A, B = [v * S2 for v in (1100, 620, 550, 330, 517, 232)]; F = B / A
def strip(t, x0, y0, x1, y1, up, dn):   # (x0,y0)–(x1,y1): a fal talpvonala a forrásképen
    a = np.asarray(tile(t), dtype=np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]]); n = (x1 - x0) * 4; xs = np.linspace(x0, x1, n); ys = np.linspace(y0, y1, n); h = np.arange(-up, dn, .25)
    return np.stack([nd.map_coordinates(a[..., c], [ys[None] + h[:, None], np.broadcast_to(xs, (len(h), n))], order=1) for c in range(4)], -1), np.hypot(x1 - x0, (y1 - y0) / .62), up, dn
def ring(o, back, front, sc, deco):
    cv = np.zeros((OH, OW, 4), np.float32); items = []
    def wall(q, sgn):
        st, G, up, dn = q; n = st.shape[1]; hh = int((up + dn) * sc * S2); tex = np.asarray([nd.zoom(st[..., c], (hh / st.shape[0], 1), order=1) for c in range(4)]).transpose(1, 2, 0); hh = tex.shape[0]
        for d in (-1, 1):
            N = int(A * np.pi / 2)
            for i in range(N):
                th = i / N * np.pi / 2; x = CX + d * A * np.sin(th); y = CY + sgn * B * np.cos(th); u = A * th / (G * sc * S2); u = u % 2; u = 2 - u if u > 1 else u
                items.append((y, int(x), tex[:, min(n - 1, int(u * n))], int(y - up * sc * S2)))
    wall(back, -1); wall(front, 1); items.sort(key=lambda t: t[0])
    def spr(n, box, th, k, dy=0):
        im = tile(n).crop(box); im = im.resize((int(im.width * k * S2), int(im.height * k * S2)), Image.LANCZOS); m = np.asarray(im, dtype=np.float32); m = np.dstack([m[..., :3] * m[..., 3:] / 255, m[..., 3:]])
        x = CX + A * np.sin(th); y = CY + B * np.cos(th) + dy * S2; x0, y0 = int(x - im.width / 2), int(y - im.height); r = cv[y0:y0 + im.height, x0:x0 + im.width]; m = m[:r.shape[0], :r.shape[1]]; r[:] = m + r * (1 - m[..., 3:] / 255)
    D2 = sorted(deco, key=lambda t: np.cos(t[2])); j = 0
    for y, x, c, y0 in items:
        while j < len(D2) and np.cos(D2[j][2]) < 0 and CY + B * np.cos(D2[j][2]) <= y - 1: spr(*D2[j]); j += 1
        c = c[:OH - y0]; r = cv[y0:y0 + len(c), x:x + 2]; r[:] = c[:, None] + r * (1 - c[:, None, 3:] / 255)
    for q in D2[j:]: spr(*q)
    al = np.clip(cv[..., 3:], 0, 255); rgb = np.where(al > 1, cv[..., :3] * 255 / np.maximum(al, 1), 0); i = Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype('uint8'), 'RGBA').resize((OW // S2, OH // S2), Image.LANCZOS); i.save(T + o + '.webp', quality=84, method=6)
R = np.pi
f, p_, w_ = 'fence_ring_0', 'palisade_ring_0', 'stonewall_ring_0'
sav = strip(f + '1', 292, 138, 325, 168, 10, 12); sav2 = strip(p_ + '1', 225, 92, 318, 160, 10, 12)
fa, fl, po = (55, 240, 140, 296), (235, 258, 292, 297), (142, 245, 222, 300)
ring('g11', sav, sav, 1.35, [(f + '1', po, 0, 1.2, 8), (f + '1', fa, -.75, 1., 14), (f + '1', fl, .7, 1., 12)])
ring('g12', strip(f + '2', 222, 96, 318, 163, 38, 8), sav, 1.35, [(f + '2', po, 0, 1.2, 8), (f + '2', fa, -.75, 1., 14)])
ring('g13', strip(f + '3', 215, 95, 315, 160, 36, 8), strip(f + '3', 285, 248, 335, 205, 40, 8), 1.35, [(f + '3', (140, 232, 222, 300), 0, 1.25, 8), (f + '3', (50, 252, 120, 290), -.75, 1., 14)])
ring('g14', strip(f + '4', 215, 95, 315, 160, 36, 8), strip(f + '4', 250, 276, 330, 210, 40, 8), 1.35, [(f + '4', (143, 234, 223, 300), 0, 1.3, 8)])
ring('g21', sav2, sav2, 1.35, [(p_ + '1', (140, 245, 228, 300), 0, 1.3, 8), (p_ + '1', (48, 234, 142, 298), -.75, 1.1, 14), (p_ + '1', (226, 244, 305, 298), .75, 1.1, 14)])
ring('g22', strip(p_ + '2', 222, 92, 322, 165, 47, 8), sav2, 1.5, [(p_ + '2', (140, 245, 228, 300), 0, 1.4, 8), (p_ + '2', (48, 234, 142, 298), -.75, 1.1, 14)])
ring('g23', strip(p_ + '3', 215, 92, 318, 160, 47, 8), strip(p_ + '3', 282, 262, 330, 215, 50, 8), 1.5, [(p_ + '3', (135, 210, 224, 305), 0, 1.4, 8)])
ring('g24', strip(p_ + '4', 212, 92, 258, 124, 47, 8), strip(p_ + '4', 240, 285, 300, 245, 50, 8), 1.5, [(p_ + '4', (128, 200, 236, 304), 0, 1.35, 8), (p_ + '4', (260, 60, 326, 180), R - .95, 1.3, 12)])
st1 = strip(w_ + '1', 215, 103, 322, 176, 22, 8)
ring('g31', st1, st1, 1.5, [(w_ + '1', (130, 250, 232, 306), 0, 1.4, 8), (w_ + '1', (40, 215, 130, 296), -.8, 1.1, 14), (w_ + '1', (240, 250, 305, 298), .75, 1.1, 14)])
ring('g32', strip(w_ + '2', 222, 106, 322, 176, 40, 8), st1, 1.5, [(w_ + '2', (130, 250, 222, 306), 0, 1.4, 8), (w_ + '2', (216, 182, 322, 296), .6, 1.15, 14)])
bk = strip(w_ + '4', 205, 103, 258, 140, 54, 8); fr = strip(w_ + '4', 235, 300, 325, 232, 66, 10)
ring('g33', bk, fr, 1.4, [(w_ + '3', (134, 213, 228, 316), 0, 1.3, 8), (w_ + '3', (74, 208, 138, 314), -.45, 1.2, 10)])
ring('g34', bk, fr, 1.4, [(w_ + '4', (138, 204, 230, 318), 0, 1.35, 8), (w_ + '4', (22, 26, 92, 166), -R + .95, 1.3, 12), (w_ + '4', (238, 26, 320, 166), R - .95, 1.3, 12)])
