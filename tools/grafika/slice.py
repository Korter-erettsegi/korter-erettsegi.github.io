"""KorTér atlaszok darabolása: háttér- és alfaperem-tisztítás, tárgyak kivágása, horgonypont, manifest.

Használat: python3 -I slice.py <asset-gyökér> <kimeneti-mappa>
A tárgyakat nem rögzített rácsból, hanem az átlátszósági maszk összefüggő foltjaiból vágja ki,
majd sorokba rendezi, és az ATLASZ_JEGYZEK.md szerinti azonosítókat adja nekik.
"""
import json, sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC, OUT = sys.argv[1], sys.argv[2]

# atlasz → (fájl, háttérküszöb, típus, azonosítók soronként)
ATLASES = {
  'tort_ruha': ('02_Karakter_kiegeszitok/Tortenelem_ruha_es_felszereles.png', 128, 'item', [
    ['tunika', 'tudoskabat', 'mesterkopeny', 'kalap'], ['bortaska', 'tekercs', 'kronika', 'asztrolabium'], ['toll_tinta', 'medal', 'cimer', 'pecset']]),
  'foldr_ruha': ('02_Karakter_kiegeszitok/Foldrajz_ruha_es_felszereles.png', 40, 'item', [
    ['terepkabat', 'expedicios_kabat', 'mesterkabat', 'terepkalap'], ['hatizsak', 'terkep', 'iranytu', 'tavcso'], ['idojaras_muszer', 'kozetvizsgalo', 'terkepes_tablet', 'fenykepezo']]),
  'arc': ('02_Karakter_kiegeszitok/Arc_es_haj_presetek.png', 40, 'portrait', [
    ['no1', 'no2', 'no3', 'no4'], ['no5', 'no6', 'ferfi1', 'ferfi2'], ['ferfi3', 'ferfi4', 'ferfi5', 'ferfi6']]),
  'terep': ('03_Birodalom_alapterkep/Terep_es_folyo_csempek.png', 40, 'tile', [
    ['fu', 'homok', 'szikla', 'erdo'], ['folyo_egyenes_a', 'folyo_egyenes_b', 'folyo_kanyar', 'folyo_elagazas'], ['to_forras', 'torkolat', 'tengerpart', 'domb']]),
  'okor_kozepkor': ('04_Epuletek/Okori_es_kozepkori_epuletek.png', 40, 'building', [
    ['valyoghaz', 'magtar', 'okori_templom', 'ontozott_fold'], ['paraszthaz', 'kezmuves_muhely', 'piacter', 'vizimalom'], ['vartorony', 'kapu_varosfal', 'kozepkori_templom', 'kastely']]),
  'ujkor_jelenkor': ('04_Epuletek/Ujkor_ipari_kor_jelenkor_epuletek.png', 40, 'building', [
    ['reneszansz_palota', 'nyomda', 'csillagvizsgalo', 'kikotoi_raktar'], ['gyar', 'vasutallomas', 'varosi_lakohaz', 'iskola_konyvtar'], ['egyetem', 'modern_lakohaz', 'kutatointezet', 'napelempark']]),
  'kornyezet': ('05_Termeszet_es_infrastruktura/Foldrajzi_kornyezet_es_infrastruktura.png', 40, 'building', [
    ['gabonafold', 'teraszos_muveles', 'gyumolcsos', 'erdo_tomb'], ['hegy', 'banya', 'vulkan', 'vizes_elohely'], ['hid', 'csatorna', 'szelturbina', 'villamosmegallo']]),
  'lakok': ('06_Lakok/Lakok_es_foglalkozasok.png', 40, 'person', [
    ['okori_gazdalkodo_no', 'ontozo_munkas', 'kozepkori_kereskedo_no', 'kezmuves_ferfi'], ['kozepkori_tudos_no', 'gazdalkodo_ferfi', 'koraujkori_polgar_no', 'kereskedo_ferfi'],
    ['ipari_munkas_no', 'vasuti_dolgozo', 'modern_kutato_no', 'varostervezo']]),
  'maja': ('08_Civilizaciok/Maja_civilizacio.png', 40, 'building', [
    ['templompiramis', 'palota', 'szetele', 'labdapalya'], ['lakohaz', 'kukoricafold', 'viztarozo', 'ut'], ['megfigyelo', 'fazekasmuhely', 'piac', 'erdo']]),
  'inka': ('08_Civilizaciok/Inka_civilizacio.png', 40, 'building', [
    ['kohaz', 'teraszos_epuletegyuttes', 'muvelesi_terasz'], ['hosszu_koepulet', 'kout', 'fuggohid', 'lamakaravan'], ['vizcsatorna', 'piac', 'szovomuhely', 'andoki_taj']]),
  'aztek': ('08_Civilizaciok/Aztek_civilizacio.png', 212, 'building', [
    ['kettos_piramis', 'palota', 'haz', 'ter'], ['chinampa', 'csatorna', 'toltesut', 'piac'], ['vizvezetek', 'muhely', 'kikotohely', 'termofold']]),
  'elelmiszer': ('09_Elelmiszerek/Elelmiszer_es_eroforras.png', 40, 'item', None),
}


def clean(rgba, thr):
    a = rgba[..., 3].astype(np.int32)
    rgb = rgba[..., :3].astype(np.int32)
    # háttér: alacsony alfa, vagy halvány (fehéres / rózsaszínes) áttetsző pára a széltől összefüggően
    pale = (rgb.min(-1) > 200) & (a < 240)
    bgish = (a < thr) | pale
    lab, _ = ndi.label(bgish)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, border[border > 0])
    out = rgba.copy()
    out[bg, 3] = 0
    # alfaperem: a háttérrel érintkező 1–2 px-es sáv halványítása, a színes (pl. bíbor) szennyezés kiszűrése
    fg = out[..., 3] > 0
    edge = fg & ndi.binary_dilation(~fg, iterations=2)
    r, g, b = [out[..., i].astype(np.int32) for i in range(3)]
    magenta = (r > 150) & (b > 150) & (g < 120)
    out[edge & magenta, 3] = 0
    soft = edge & ~magenta
    out[soft, 3] = (out[soft, 3].astype(np.int32) * 0.6).astype(np.uint8)
    return out


def components(alpha, min_frac):
    m = alpha > 24
    m = ndi.binary_closing(m, iterations=3)
    big = ndi.binary_dilation(m, iterations=10)
    lab, n = ndi.label(big)
    sl = ndi.find_objects(lab)
    area = ndi.sum(m, lab, index=range(1, n + 1))
    tot = alpha.size
    boxes = []
    for i, s in enumerate(sl):
        if area[i] < tot * min_frac:
            continue
        ys, xs = s
        sub = m[ys, xs] & (lab[ys, xs] == i + 1)
        yy, xx = np.nonzero(sub)
        boxes.append((xs.start + xx.min(), ys.start + yy.min(), xs.start + xx.max() + 1, ys.start + yy.max() + 1, i + 1))
    return boxes, lab


def rows_of(boxes):
    boxes = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    rows = []
    for b in boxes:
        cy = (b[1] + b[3]) / 2
        h = b[3] - b[1]
        if rows and abs(cy - rows[-1]['cy']) < max(h, rows[-1]['h']) * 0.45:
            rows[-1]['items'].append(b)
            rows[-1]['cy'] = np.mean([(x[1] + x[3]) / 2 for x in rows[-1]['items']])
        else:
            rows.append({'cy': cy, 'h': h, 'items': [b]})
    return [sorted(r['items'], key=lambda b: b[0]) for r in rows]


def cut(profile, n, lo, hi):
    """n egyenlő részre osztja [lo, hi)-t, a határokat a közelben lévő legkevésbé kitöltött vonalhoz igazítja."""
    L = hi - lo
    cuts = [lo]
    for k in range(1, n):
        c = lo + L * k // n
        w = int(L / n * 0.22)
        seg = profile[c - w:c + w]
        cuts.append(c - w + int(np.argmin(seg)) if len(seg) else c)
    cuts.append(hi)
    return cuts


def grid_cells(alpha, per_row):
    """Rácscellák: a sorok és oszlopok határát a nominális rácshoz közeli üres sávokra igazítja; cellánként a fő tárgy foltja."""
    m = alpha > 24
    H, W = m.shape
    ys = cut(m.sum(1), len(per_row), 0, H)
    rows = []
    lab = np.zeros(m.shape, np.int32)
    nid = 0
    for r, k in enumerate(per_row):
        y0, y1 = ys[r], ys[r + 1]
        xs = cut(m[y0:y1].sum(0), k, 0, W)
        row = []
        for c in range(k):
            x0, x1 = xs[c], xs[c + 1]
            cell = ndi.binary_closing(m[y0:y1, x0:x1], iterations=2)
            l, n = ndi.label(ndi.binary_dilation(cell, iterations=4))
            if n == 0:
                continue
            area = ndi.sum(cell, l, index=range(1, n + 1))
            keep = [i + 1 for i in range(n) if area[i] >= area.max() * 0.08]
            own = np.isin(l, keep) & cell
            yy, xx = np.nonzero(own)
            nid += 1
            lab[y0:y1, x0:x1][own] = nid
            row.append((x0 + xx.min(), y0 + yy.min(), x0 + xx.max() + 1, y0 + yy.max() + 1, nid))
        rows.append(row)
    return rows, lab


def anchor_of(kind, crop):
    a = crop[..., 3] > 40
    h, w = a.shape
    ys = np.nonzero(a.any(1))[0]
    bottom = int(ys.max()) if len(ys) else h - 1
    if kind in ('tile', 'building'):
        # izometrikus talppont: a rombusz alsó csúcsa ≈ a legalsó opak sor közepe
        xs = np.nonzero(a[max(0, bottom - 3):bottom + 1].any(0))[0]
        ax = int(xs.mean()) if len(xs) else w // 2
        return [ax, bottom]
    if kind == 'person':
        xs = np.nonzero(a[max(0, bottom - 12):bottom + 1].any(0))[0]
        return [int(xs.mean()) if len(xs) else w // 2, bottom]
    return [w // 2, h // 2]


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest = {'_info': 'KorTér játékgrafika – az atlaszokból automatikusan kivágott, tisztított sprite-ok. anchor = talppont (x, y) a kép bal felső sarkától; size = kép mérete px-ben.', 'atlases': {}}
    report = []
    for key, (path, thr, kind, names) in ATLASES.items():
        im = np.array(Image.open(os.path.join(SRC, path)).convert('RGBA'))
        cl = clean(im, thr)
        rows, lab = grid_cells(cl[..., 3], [len(r) for r in names] if names else [4, 4, 4, 4])
        flat_names = names if names else [[f'e{r}{c}' for c in range(len(row))] for r, row in enumerate(rows)]
        items = {}
        for r, row in enumerate(rows):
            for c, (x0, y0, x1, y1, li) in enumerate(row):
                nm = flat_names[r][c] if r < len(flat_names) and c < len(flat_names[r]) else f'x{r}_{c}'
                pad = 4
                X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(cl.shape[1], x1 + pad), min(cl.shape[0], y1 + pad)
                crop = cl[Y0:Y1, X0:X1].copy()
                # csak a saját folt maradjon (a szomszéd tárgy belelógó széle nem)
                own = ndi.binary_dilation(lab[Y0:Y1, X0:X1] == li, iterations=3)
                crop[~own, 3] = 0
                img = Image.fromarray(crop)
                scale = min(1.0, 320 / max(img.size))
                if scale < 1:
                    img = img.resize((round(img.size[0] * scale), round(img.size[1] * scale)), Image.LANCZOS)
                arr = np.array(img)
                anc = anchor_of(kind, arr)
                fn = f'{key}/{nm}.webp'
                os.makedirs(os.path.join(OUT, key), exist_ok=True)
                img.save(os.path.join(OUT, fn), quality=84, method=4)
                items[nm] = {'file': fn, 'size': list(img.size), 'anchor': anc, 'src_rect': [int(x0), int(y0), int(x1), int(y1)], 'kind': kind}
        manifest['atlases'][key] = {'source': path, 'kind': kind, 'items': items}
        report.append(f'{key}: {sum(len(r) for r in rows)} tárgy, soronként {[len(r) for r in rows]} (várt: {[len(r) for r in names] if names else "-"})')
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
    print('\n'.join(report))


main()
