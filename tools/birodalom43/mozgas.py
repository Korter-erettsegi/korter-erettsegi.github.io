#!/usr/bin/env python3
"""Járó és dolgozó figurák a 12 álló karakterképből: a lábat, kart külön rétegre vágja és csípőből, vállból forgatja.
Használat: mozgas.py <assets/tiles mappa>. Kimenet: m_<név>_j.webp (járás), m_<név>_m.webp (munka), m_<név>_a.webp (áll)."""
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1].rstrip('/') + '/'; T = 'public/assets/korter/birodalom43/'; P = 44; N = 8; H = 150
def tile(n):
    c = Image.new('RGBA', (362 + 2 * P, 362 + 2 * P)); i = Image.open(D + n + '.png').convert('RGBA'); c.paste(i, (P, P)); return c
def mask(pg, soft=0): m = Image.new('L', (362 + 2 * P,) * 2); ImageDraw.Draw(m).polygon([(x + P, y + P) for x, y in pg], fill=255); return m
def cut(i, m, inv=False):
    a = np.asarray(i).copy(); k = np.asarray(m) / 255; a[..., 3] = (a[..., 3] * ((1 - k) if inv else k)).astype('uint8'); return Image.fromarray(a)
def rot(i, deg, px, py, dx=0, dy=0): return i.rotate(-deg, Image.BICUBIC, center=(px + P, py + P), translate=(dx, dy))   # + : az óra járásával egyezően
def box(x0, x1, y): return [(x0, y), (x1, y), (x1, 362), (x0, 362)]
def up(i, y, n=30):   # a láb teteje a ruha alatt folytatódik, hogy lépésnél ne nyíljon rés
    a = np.asarray(i).copy(); a[y + P - n:y + P + 3] = a[y + P + 3]; return Image.fromarray(a)
# lábak: (sokszög, felső vonal, csípő x, csípő y, fázis); kilengés fok, emelés képpont
A = dict(
 farmer=('foldmuves', [(box(60, 140, 264), 264, 112, 205, 0), ([(155, 264), (226, 264), (240, 300), (240, 362), (155, 362)], 264, 182, 205, .5)], 13, 7),
 woodcutter=('favago', [(box(108, 178, 278), 278, 150, 215, 0), ([(192, 232), (262, 232), (275, 362), (192, 362)], 232, 225, 205, .5)], 13, 7),
 builder=('epito', [(box(90, 152, 300), 300, 135, 225, 0), (box(158, 250, 299), 299, 195, 225, .5)], 11, 7),
 miller=('molnar', [(box(80, 148, 262), 262, 122, 210, 0), (box(180, 262, 288), 288, 210, 215, .5)], 12, 7),
 merchant=('kereskedo', [(box(116, 170, 302), 302, 145, 225, 0), (box(184, 270, 286), 286, 212, 220, .5)], 11, 7),
 carter=('fuvaros', [(box(85, 168, 252), 252, 128, 200, 0), (box(172, 262, 290), 290, 208, 210, .5)], 13, 7),
 guard=('or', [(box(131, 184, 264), 264, 162, 205, 0), (box(186, 272, 264), 264, 212, 205, .5)], 13, 7),
 chronicler=('kronikas', [(box(95, 172, 334), 334, 140, 235, 0), (box(200, 270, 320), 320, 222, 235, .5)], 6, 5),
 healer=('gyogyito', [(box(100, 160, 330), 330, 130, 235, 0), (box(170, 250, 326), 326, 205, 235, .5)], 6, 5),
 envoy=('kovet', [([(82, 246), (125, 246), (125, 362), (82, 362)], 246, 108, 215, 0), ([(134, 254), (166, 254), (192, 300), (192, 362), (134, 362)], 254, 152, 215, .5), ([(230, 252), (262, 252), (262, 362), (236, 362), (229, 338), (221, 318), (220, 290), (226, 268)], 252, 240, 215, .25), ([(196, 250), (230, 250), (226, 268), (220, 290), (221, 318), (229, 338), (236, 362), (196, 362)], 250, 214, 210, .75)], 12, 6),
)
def save(fr, o, ms, bb):
    k = H / 362; fr = [f.crop(bb) for f in fr]; fr = [f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS) for f in fr]
    if len(fr) == 1: fr[0].save(T + o + '.webp', quality=86, method=6)
    else: fr[0].save(T + o + '.webp', save_all=True, append_images=fr[1:], duration=ms, loop=0, quality=80, method=6)
FULL = (14, 14, 362 + 2 * P - 14, 362 + P + 10)   # minden figura azonos keretben: a talpvonal közös
def walk(n):
    o, legs, amp, lift = A[n]; i = tile(n); body = i
    L = []
    for pg, y, px, py, ph in legs: m = mask(pg); L.append((up(cut(i, m), y, 30 if amp > 8 else 6), px, py, ph)); body = cut(body, m, True)
    fr = []
    for k in range(N):
        f = k / N; c = Image.new('RGBA', i.size)
        for l, px, py, ph in L[::-1] if len(L) == 2 else L: w = 2 * np.pi * (f + ph); c.alpha_composite(rot(l, -amp * np.sin(w), px, py, 0, -int(lift * max(0, np.cos(w)))))
        c.alpha_composite(rot(body, 1.2 * np.sin(2 * np.pi * f), 180, 300, 0, -int(round(2 + 2 * np.cos(4 * np.pi * f))))); fr.append(c)
    save(fr, f'm_{o}_j', 85 if n != 'envoy' else 75, FULL); save([i], f'm_{o}_a', 0, FULL); return fr
def arm(i, pg, px, py, ds, ms, o, lean=0, fill=False):   # a kar külön rétegen; a kitakart ruhát a környezetéből pótoljuk
    m = mask(pg); a, b = cut(i, m), cut(i, m, True); fr = []
    if fill: z = np.asarray(i).copy(); z[..., :3] = cv2.inpaint(z[..., :3].copy(), np.asarray(m), 7, cv2.INPAINT_TELEA); b = Image.fromarray(z)
    for d in ds: c = Image.new('RGBA', i.size); c.alpha_composite(rot(b, lean * d, 180, 330)); c.alpha_composite(rot(a, d, px, py)); fr.append(c)
    save(fr, f'm_{o}_m', ms, FULL); return fr
def lean(n, o, y, px, ds, ms):   # derékból hajol: a lábak állnak
    i = tile(n); _, legs, *_ = A[n]; body = i; L = []
    for pg, yy, *_r in legs: m = mask(pg); L.append(up(cut(i, m), yy)); body = cut(body, m, True)
    fr = []
    for d in ds:
        c = Image.new('RGBA', i.size)
        for l in L: c.alpha_composite(l)
        c.alpha_composite(rot(body, d, px, y)); fr.append(c)
    save(fr, f'm_{o}_m', ms, FULL); return fr
def gold(i, pg):   # aranyér a kőben
    m = np.asarray(mask(pg)) / 255; a = np.asarray(i).astype(float).copy(); l = a[..., :3].mean(-1, keepdims=True); s = a[..., :3].max(-1) - a[..., :3].min(-1); k = (m * (s < 60))[..., None]
    a[..., :3] = a[..., :3] * (1 - k) + np.clip(l * [1.28, .98, .32], 0, 255) * k; return Image.fromarray(a.astype('uint8'))
F = {n: walk(n) for n in A}
F['farmer_m'] = lean('farmer', 'foldmuves', 250, 150, [-9, -6, -1, 4, 5, 3, -2, -7], 130)
F['wood_m'] = lean('woodcutter', 'favago', 270, 165, [-5, -8, -6, 2, 7, 6, 2, -2], 120)
F['builder_m'] = lean('builder', 'epito', 290, 165, [0, 1, 2, 2, 1, 0, -1, -1], 200)
sw = [0, 6, 10, 8, -6, -14, -12, -5]
F['smith_m'] = arm(tile('smith'), [(60, 5), (140, 5), (162, 60), (172, 105), (128, 128), (62, 128)], 158, 108, sw, 95, 'kovacs', .08)
K = [(96, 118), (150, 128), (205, 125), (232, 160), (222, 190), (190, 214), (150, 214), (112, 170)]
F['mason_m'] = arm(tile('stonemason'), K, 108, 140, [-x * .9 for x in sw], 95, 'kofarago', -.06, True)
save([tile('smith')], 'm_kovacs_a', 0, FULL); save([tile('stonemason')], 'm_kofarago_a', 0, FULL)
B = [(170, 215), (225, 205), (330, 205), (330, 362), (170, 362)]
F['miner_m'] = arm(gold(tile('stonemason'), B), K, 108, 140, [-x * .9 for x in sw], 95, 'banyasz', -.06, True); save([gold(tile('stonemason'), B)], 'm_banyasz_a', 0, FULL)
q = gold(tile('quarry'), [(10, 190), (90, 160), (135, 250), (230, 220), (290, 250), (290, 350), (10, 350)]); q = q.crop(q.getbbox()); q.thumbnail((300, 300), Image.LANCZOS); q.save(T + 'e_gold.webp', quality=84, method=6)
if len(sys.argv) > 2:
    W = Image.new('RGB', (8 * 200, len(F) * 180), (90, 130, 70)); 
    for r, fr in enumerate(F.values()):
        for k, f in enumerate(fr): g = f.resize((200, 200)); W.paste(g, (k * 200, r * 180 - 10), g)
    W.save(sys.argv[2])
