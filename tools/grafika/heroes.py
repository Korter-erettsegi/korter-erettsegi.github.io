import json, os, sys
import numpy as np
from PIL import Image
from rembg import new_session, remove
SRC, OUT = sys.argv[1], sys.argv[2]
sess = new_session('isnet-general-use')
man = json.load(open(f'{OUT}/manifest.json'))
os.makedirs(f'{OUT}/hosok', exist_ok=True)
items = {}
for fn, key in [('Idovandor_ferfi_fejlodes', 'idovandor_ferfi'), ('Idovandor_no_fejlodes', 'idovandor_no'), ('Vilagjaro_ferfi_fejlodes', 'vilagjaro_ferfi'), ('Vilagjaro_no_fejlodes', 'vilagjaro_no')]:
    im = Image.open(f'{SRC}/01_Hosok/{fn}.png').convert('RGB')
    W, H = im.size
    for k in range(4):
        x0, x1 = int(W * k / 4), int(W * (k + 1) / 4)
        cell = im.crop((x0, 0, x1, H))
        cut = remove(cell, session=sess, post_process_mask=True)
        a = np.array(cut)
        al = a[..., 3]
        ys, xs = np.nonzero(al > 30)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        cut = cut.crop(box)
        if cut.size[1] > 640:
            s = 640 / cut.size[1]; cut = cut.resize((round(cut.size[0] * s), 640), Image.LANCZOS)
        name = f'{key}_{k + 1}'
        cut.save(f'{OUT}/hosok/{name}.webp', quality=86, method=4)
        aa = np.array(cut)[..., 3] > 40
        bottom = int(np.nonzero(aa.any(1))[0].max())
        xsb = np.nonzero(aa[bottom - 10:bottom + 1].any(0))[0]
        items[name] = {'file': f'hosok/{name}.webp', 'size': list(cut.size), 'anchor': [int(xsb.mean()), bottom], 'kind': 'hero', 'stage': k + 1}
man['atlases']['hosok'] = {'source': '01_Hosok/*_fejlodes.png', 'kind': 'hero', 'items': items}
# menüikonok: arany a fekete háttéren → az alfa a fényességből
im = np.array(Image.open(f'{SRC}/10_Menu_ikonok/Menu_ikonok.png').convert('RGB')).astype(np.float32)
H, W, _ = im.shape
lum = im.max(-1)
alpha = np.clip((lum - 28) * 3.2, 0, 255)
names = [['kuldetesek', 'bolt', 'ruhatar'], ['kepessegek', 'hosok', 'ranglista']]
os.makedirs(f'{OUT}/menu', exist_ok=True)
mi = {}
for r in range(2):
    for c in range(3):
        y0, y1, x0, x1 = H * r // 2, H * (r + 1) // 2, W * c // 3, W * (c + 1) // 3
        rgb = im[y0:y1, x0:x1]; al = alpha[y0:y1, x0:x1]
        # színvisszaállítás: a fekete háttérrel kevert szélek kivilágosítása
        f = np.where(al > 0, 255 / np.maximum(al, 1), 0)[..., None]
        rgb2 = np.clip(rgb * np.minimum(f, 4), 0, 255)
        rgba = np.dstack([rgb2, al]).astype(np.uint8)
        img = Image.fromarray(rgba)
        ys, xs = np.nonzero(al > 20)
        img = img.crop((xs.min() - 6, ys.min() - 6, xs.max() + 6, ys.max() + 6))
        img.thumbnail((256, 256), Image.LANCZOS)
        n = names[r][c]
        img.save(f'{OUT}/menu/{n}.webp', quality=88, method=4)
        mi[n] = {'file': f'menu/{n}.webp', 'size': list(img.size), 'anchor': [img.size[0] // 2, img.size[1] // 2], 'kind': 'icon'}
man['atlases']['menu'] = {'source': '10_Menu_ikonok/Menu_ikonok.png', 'kind': 'icon', 'items': mi}
# élelmiszerek elnevezése (ELELMISZER_RENDSZER.md szerinti sorrend)
food = ['buza', 'kenyer', 'alma', 'hal', 'sajt', 'oliva', 'szaritott_hus', 'viz', 'kukorica', 'bab', 'tok', 'burgonya', 'quinoa', 'kakao', 'chili', 'paradicsom']
old = man['atlases']['elelmiszer']['items']; new = {}
for (k, v), n in zip(sorted(old.items(), key=lambda kv: kv[0]), food):
    nf = f'elelmiszer/{n}.webp'; os.rename(f'{OUT}/{v["file"]}', f'{OUT}/{nf}'); v['file'] = nf; new[n] = v
man['atlases']['elelmiszer']['items'] = new
json.dump(man, open(f'{OUT}/manifest.json', 'w'), ensure_ascii=False, indent=1)
print('kész')
