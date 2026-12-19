#!/usr/bin/env python3
"""Településgrafikák a meglévő épületképekből: t1 falu, t2 mezőváros, t3 erődített város, t4 vár, t5 főváros; f1–f3 falvak. Használat: telepulesek.py <4.2 assets mappa>"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
D = sys.argv[1].rstrip('/') + '/'; T = 'public/assets/korter/birodalom43/'
def spr(n, w):
    i = Image.open(D + n + '.webp').convert('RGBA'); a, h = i.size
    m = Image.new('L', i.size); d = ImageDraw.Draw(m); d.ellipse((a * .07, h * .46, a * .93, h * .93), fill=255); d.rectangle((a * .1, 0, a * .9, h * .7), fill=255); d.rectangle((0, 0, a, h * .5), fill=255)
    i.putalpha(ImageChops.multiply(i.getchannel('A'), m.filter(ImageFilter.GaussianBlur(a * .022)))); return i.resize((w, round(h * w / a)), Image.LANCZOS)
def ground(sz, box, col, alpha=135):
    g = Image.new('RGBA', sz, col + (0,)); m = Image.new('L', sz); ImageDraw.Draw(m).ellipse(box, fill=alpha); g.putalpha(m.filter(ImageFilter.GaussianBlur(9))); return g
def comp(name, sz, gr, items, wall=None, out=380):
    c = Image.new('RGBA', sz); c.alpha_composite(ground(sz, gr[0], gr[1])); wl = None
    if wall:
        wl = Image.open(D + wall[0]).convert('RGBA'); wl = wl.crop(wl.getbbox()); wl = wl.resize((wall[1][2] - wall[1][0], wall[1][3] - wall[1][1]), Image.LANCZOS); cut = int(wl.height * .44); up = wl.crop((0, 0, wl.width, cut)); c.alpha_composite(up, wall[1][:2])
    for n, x, y, w in sorted(items, key=lambda t: t[2]):
        s = spr(n, w); c.alpha_composite(s, (max(0, x - s.width // 2), max(0, y - s.height)))
    if wall: c.alpha_composite(wl.crop((0, cut, wl.width, wl.height)), (wall[1][0], wall[1][1] + cut))
    b = c.getbbox(); c = c.crop(b); c.thumbnail((out, out), Image.LANCZOS); c.save(T + name + '.webp', quality=84, method=6); print(name, c.size)
EARTH = (140, 128, 60); S = (800, 620)
comp('t1', S, ((110, 250, 690, 590), EARTH), [('hut', 260, 400, 220), ('hut', 520, 380, 210), ('hut', 400, 560, 235), ('farm', 620, 545, 190)])
comp('t2', S, ((60, 210, 740, 610), EARTH), [('church', 400, 300, 215), ('hut', 210, 370, 190), ('workshop', 600, 380, 205), ('market', 400, 460, 215), ('hut', 200, 555, 200), ('press', 610, 570, 215)])
comp('t3', S, ((60, 200, 740, 590), EARTH), [('church', 400, 290, 190), ('hut', 235, 345, 165), ('workshop', 570, 350, 175), ('market', 400, 420, 180), ('press', 240, 465, 175), ('hut', 560, 465, 170)], ('palisade42.png', (20, 130, 780, 600)))
comp('t4', S, ((60, 190, 740, 590), (146, 138, 112)), [('castle', 400, 360, 330), ('tower', 225, 400, 165), ('workshop', 580, 415, 165), ('hut', 420, 475, 150)], ('stonewall42.png', (10, 110, 790, 610)))
comp('t5', (960, 720), ((40, 190, 920, 700), (150, 142, 118)), [('castle', 480, 350, 370), ('church', 235, 400, 205), ('tower', 735, 390, 190), ('guild', 270, 530, 215), ('market', 480, 520, 205), ('press', 700, 530, 210)], ('stonewall42.png', (0, 130, 960, 715)), 460)
comp('f1', S, ((200, 330, 620, 590), EARTH), [('hut', 320, 470, 200), ('hut', 480, 560, 215)], None, 200)
comp('f2', S, ((180, 330, 640, 600), EARTH), [('farm', 490, 500, 210), ('hut', 320, 560, 215)], None, 200)
comp('f3', S, ((220, 330, 600, 600), EARTH), [('mill', 400, 560, 290)], None, 190)
for n, w in (('cart_1250', 230),):
    i = Image.open(D + n + '.webp').convert('RGBA'); i = i.crop(i.getbbox()); i.thumbnail((w, w), Image.LANCZOS); i.save(T + 'szeker.webp', quality=84, method=6)
