#!/usr/bin/env python3
"""A nyolc szereplő kivágása a közös képről (4 × 2). Használat: lakok.py <kép.png>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
T = 'public/assets/korter/birodalom43/'; N = ['foldmuves', 'favago', 'kofarago', 'acs', 'kereskedo', 'or', 'kovet', 'tudos']
i = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(i).astype(int); W, H = i.size
bg = (a[..., :3].min(2) > 236) | (a[..., 3] < 20); l, _ = nd.label(bg); edge = set(l[0]) | set(l[-1]) | set(l[:, 0]) | set(l[:, -1]); out = np.isin(l, list(edge - {0})) & bg
sz = np.bincount(l.ravel()); big = np.isin(l, np.where(sz > 250)[0]) & bg & ((a[..., :3].min(2) > 246)); fg = ~(out | big); fg = nd.binary_opening(fg, iterations=1); lab, n = nd.label(nd.binary_dilation(fg, iterations=2)); sizes = nd.sum(fg, lab, range(1, n + 1)); keep = [k + 1 for k in np.argsort(sizes)[-8:]]
obj = nd.find_objects(lab); parts = sorted(keep, key=lambda k: (obj[k - 1][0].start > H * .4, obj[k - 1][1].start))
for nm, k in zip(N, parts):
    m = Image.fromarray(((fg & (lab == k)) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); s = i.convert('RGB').convert('RGBA'); s.putalpha(m); s = s.crop(m.getbbox()); s.thumbnail((240, 240), Image.LANCZOS); s.save(T + nm + '.webp', quality=86, method=6); print(nm, s.size)
