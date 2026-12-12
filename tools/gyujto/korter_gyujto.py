# -*- coding: utf-8 -*-
"""
KorTér Gyűjtő – asztali program a KorTér érettségi-felkészítőhöz.

Egy mappát (és almappáit) végigjárja, minden .pptx diasorból kigyűjti
  • a képi forrásokat (festmény, fotó, plakát, térkép, karikatúra… évszámos aláírással),
  • az ábrákat, diagramokat (a diagram adataival) és táblázatokat,
  • a szöveges forrásokat (idézet + forrásmegjelölés),
  • a diák szövegét és az előadói jegyzetet (tananyagként),
korszakokra bontja, és korszakonként egy feltölthető „KorTér-csomagot” (.zip) készít:
  manifest.json + images/*.jpg (+ opcionálisan tömörített diasorok a decks/ mappában),
valamint egy áttekintő.html-t, amit böngészőben meg lehet nézni.

A csomagot a KorTér-ben a Diasorok → „📥 Diasorok feltöltése” → „📦 KorTér-csomag” gombbal lehet feltölteni.

Használat: dupla kattintás (ablakos program), vagy parancssorból:
    korter_gyujto.py BEMENETI_MAPPA [KIMENETI_MAPPA] [--diasorok]
"""
import hashlib
import io
import json
import os
import re
import statistics
import sys
import threading
import time
import zipfile
from datetime import datetime

from PIL import Image
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE, PP_PLACEHOLDER

VERSION = '1.0'
ERAS = ['1. Az ókor', '2. A középkor', '3. A kora újkor', '4. Az újkor', '5. A világháborúk kora', '6. A hidegháború kora', '7. A jelenkor']
ERA_SLUG = ['1_okor', '2_kozepkor', '3_kora_ujkor', '4_ujkor', '5_vilaghaboruk', '6_hideghaboru', '7_jelenkor']
# kulcsszavak a mappa- és fájlnevekben → korszak (ez erősebb, mint az évszámokból becsült)
ERA_WORDS = [
    (0, r'ókor|okor|antik|egyiptom|mezopot|görög|gorog|hellasz|róma|roma\b|római|romai|athén|athen|spárta|sparta|zsidó|zsido|keresztény'),
    (1, r'középkor|kozepkor|árpád|arpad|honfoglal|szent istván|anjou|hunyadi|mátyás|matyas|lovag|keresztes|iszlám|iszlam|feudal|hűbér|hubér|kódex'),
    (2, r'kora újkor|kora ujkor|felfedez|reformáci|reformaci|ellenreform|mohács|mohacs|török|torok|rákóczi|rakoczi|habsburg|abszolutizm|felvilágosod|felvilagosod|barokk|hódoltság|hodoltsag'),
    (3, r'újkor|ujkor|reformkor|1848|szabadságharc|szabadsagharc|forradalom és|dualizmus|kiegyezés|kiegyezes|ipari forradalom|napóleon|napoleon|francia forradalom|monarchia|nemzetállam'),
    (4, r'világháború|vilaghaboru|nagy háború|trianon|horthy|tanácsköztársaság|tanacskoztarsasag|holokauszt|nácizmus|nacizmus|fasizmus|sztálin|sztalin|két világháború|ket vilaghaboru'),
    (5, r'hidegháború|hideghaboru|rákosi|rakosi|kádár|kadar|1956|szovjet blokk|kétpólus|ketpolus|berlini fal|dekolonizáci'),
    (6, r'jelenkor|rendszerváltás|rendszervaltas|európai unió|europai unio|globalizáci|demokratikus magyarország|nato|21\. század'),
]
SOURCE_WORDS = re.compile(r'\(.*\d{3,4}.*\)|festmény|fotó|fénykép|plakát|térkép|karikatúra|metszet|rajz\b|szobor|érme|oklevél|kódex|freskó|mozaik|miniatúra|röplap|bélyeg|címer|pecsét|korabeli', re.I)
CHART_WORDS = re.compile(r'ábra|diagram|grafikon|táblázat|adatsor|%|millió|arány|statisztik', re.I)


# ---------- évszámok ----------
def guess_years(text, lo=-3000, hi=2025):
    s = (text or '').replace(' ', ' ')
    ys = []
    for m in re.finditer(r'Kr\.\s*e\.\s*(\d{1,2})\.\s*(sz\b|század|évezred)', s):
        n = int(m.group(1))
        ys += [-n * 1000, -(n - 1) * 1000] if 'évezred' in m.group(0) else [-n * 100, -(n - 1) * 100]
    for m in re.finditer(r'Kr\.\s*e\.\s*(\d{2,4})(?![\d.])', s):
        ys.append(-int(m.group(1)))
    ad = re.sub(r'Kr\.\s*e\.[^,;)]*', ' ', s)
    for m in re.finditer(r'(?<![\d.])(\d{1,2})\.\s*(sz\.|század)', ad):
        n = int(m.group(1))
        if 1 <= n <= 21:
            ys += [(n - 1) * 100 + 1, n * 100]
    for m in re.finditer(r'(?<![\d.])(\d{3,4})(?!\d)(?!\.\s*(o\.|old))', ad):
        y = int(m.group(1))
        if 400 <= y <= 2025:
            ys.append(y)
    ok = [y for y in ys if lo - 150 <= y <= hi + 30]
    return (min(ok), max(ok)) if ok else None


def era_of_year(y):
    if y is None:
        return None
    for i, b in enumerate([476, 1492, 1789, 1914, 1945, 1991]):
        if y < b:
            return i
    return 6


def era_of_path(path):
    p = path.lower()
    for i, rx in ERA_WORDS:
        if re.search(rx, p):
            return i
    return None


# ---------- egy diasor ----------
def iter_shapes(shapes):
    for sh in shapes:
        if sh.shape_type == MSO_SHAPE_TYPE.GROUP:
            yield from iter_shapes(sh.shapes)
        else:
            yield sh


def text_of(sh):
    if not getattr(sh, 'has_text_frame', False) or not sh.has_text_frame:
        return []
    return [p.text.strip() for p in sh.text_frame.paragraphs if p.text.strip()]


def is_kicker(x):
    return len(x) < 70 and x == x.upper() and re.search(r'[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]', x)


def read_deck(path):
    prs = Presentation(path)
    slides = []
    use = {}
    for si, slide in enumerate(prs.slides, 1):
        title = ''
        boxes, lines, pics, charts, tables = [], [], [], [], []
        for sh in iter_shapes(slide.shapes):
            if sh.is_placeholder and sh.placeholder_format.type in (PP_PLACEHOLDER.TITLE, PP_PLACEHOLDER.CENTER_TITLE) and not title:
                title = ' '.join(text_of(sh))
                continue
            if sh.shape_type == MSO_SHAPE_TYPE.PICTURE or (sh.is_placeholder and hasattr(sh, 'image')):
                try:
                    img = sh.image
                    h = hashlib.sha1(img.blob).hexdigest()[:16]
                    use[h] = use.get(h, 0) + 1
                    descr = sh._element.xpath('./p:nvPicPr/p:cNvPr/@descr')
                    pics.append({'hash': h, 'blob': img.blob, 'ext': img.ext, 'descr': (descr[0] if descr else '').strip()})
                except Exception:
                    pass
                continue
            if getattr(sh, 'has_chart', False) and sh.has_chart:
                try:
                    ch = sh.chart
                    ctitle = ch.chart_title.text_frame.text if ch.has_title else ''
                    plot = ch.plots[0]
                    cats = [str(c) for c in plot.categories]
                    series = [(s.name or f'{i + 1}. adatsor', list(s.values)) for i, s in enumerate(plot.series)]
                    head = ' | '.join([''] + [n for n, _ in series])
                    rows = [' | '.join([c] + ['' if v[j] is None else f'{v[j]:g}' for _, v in series]) for j, c in enumerate(cats)]
                    charts.append({'title': ctitle, 'table': '\n'.join([head] + rows), 'cats': ' '.join(cats)})
                except Exception:
                    pass
                continue
            if getattr(sh, 'has_table', False) and sh.has_table:
                rows = [' | '.join(c.text.strip().replace('\n', ' ') for c in r.cells) for r in sh.table.rows]
                tables.append('\n'.join(rows))
                continue
            tx = text_of(sh)
            if tx:
                lines += tx
                boxes.append(' '.join(tx))
        kicker = ''
        if not title:
            ki = next((i for i, b in enumerate(boxes) if is_kicker(b)), None)
            if ki is not None:
                kicker = boxes[ki]
            ti = next((i for i, b in enumerate(boxes) if i != ki and not is_kicker(b) and 6 <= len(b) <= 110 and not re.fullmatch(r'\d{1,2}', b)), None)
            if ti is not None:
                title = boxes[ti]
            lines = [l for l in lines if l not in (title, kicker)]
        notes = ''
        if slide.has_notes_slide:
            tf = slide.notes_slide.notes_text_frame
            if tf is not None:
                notes = '\n'.join(p.text.strip() for p in tf.paragraphs if p.text.strip() and not p.text.strip().isdigit())
        slides.append({'n': si, 'title': title, 'kicker': kicker, 'lines': lines, 'boxes': boxes, 'pics': pics, 'charts': charts, 'tables': tables, 'notes': notes})
    return slides, use


def classify(slides, use):
    items = []
    for s in slides:
        text = '\n'.join(s['lines'])
        short = sorted([b for b in s['boxes'] if b not in (s['title'], s['kicker']) and 8 <= len(b) <= 160], key=len)
        short = short[0] if short else ''
        for j, p in enumerate(s['pics']):
            if use.get(p['hash'], 0) > 2 or p['ext'].lower() in ('emf', 'wmf'):
                continue  # sablonkép, logó
            descr = p['descr'] if p['descr'] and not re.search(r'\.(png|jpe?g|gif|webp|svg|emf|bmp)$', p['descr'], re.I) else ''
            cap = ' – '.join(x for x in [descr, short] if x)
            kind = 'abra' if CHART_WORDS.search(cap) else 'kep' if SOURCE_WORDS.search(cap) else 'ki'
            items.append({'key': f"{s['n']}-p{j}", 'slide': s['n'], 'kind': kind, 'hash': p['hash'], 'title': (cap or s['title'] or f"{s['n']}. dia képe")[:120],
                          'caption': '\n'.join(x for x in [cap, s['title'], text] if x)[:1200], 'yearText': f"{cap} {s['kicker']} {s['title']}"})
        for j, c in enumerate(s['charts']):
            items.append({'key': f"{s['n']}-c{j}", 'slide': s['n'], 'kind': 'abra', 'title': (c['title'] or s['title'] or f"{s['n']}. dia diagramja")[:120],
                          'caption': f"{text}\n\nAdatok:\n{c['table']}".strip(), 'yearText': f"{c['title']} {s['title']} {text} {c['cats']}"})
        if re.search(r'[„"«].{120,}', text, re.S) and not s['pics'] and not s['charts']:
            items.append({'key': f"{s['n']}-t", 'slide': s['n'], 'kind': 'szoveg', 'title': (s['title'] or f"{s['n']}. dia forrása")[:120], 'caption': text, 'yearText': f"{s['title']} {text}"})
    for it in items:
        y = guess_years(it.pop('yearText'))
        it['year_from'], it['year_to'] = (y if y else (None, None))
    return items


def body_of(slides):
    out = []
    for s in slides:
        part = [f"## {s['n']}. dia" + (f": {s['title']}" if s['title'] else '') + (f" ({s['kicker']})" if s['kicker'] else '')]
        part += s['lines']
        part += [f'[Táblázat]\n{t}' for t in s['tables']]
        part += [f"[Diagram{': ' + c['title'] if c['title'] else ''}]\n{c['table']}" for c in s['charts']]
        if s['notes']:
            part.append(f"(Jegyzet: {s['notes']})")
        out.append('\n'.join(part))
    return '\n\n'.join(out)


def jpeg(blob, maxpx=1600, q=82):
    im = Image.open(io.BytesIO(blob))
    im.load()
    if im.width < 160 or im.height < 120:
        return None
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        bg = Image.new('RGB', im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    elif im.mode != 'RGB':
        im = im.convert('RGB')
    im.thumbnail((maxpx, maxpx))
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=q, optimize=True)
    return buf.getvalue()


def compress_pptx(path, maxpx=1280):
    """Tömörített másolat: a nagy képek kisebbek és JPG-k lesznek (az átlátszók PNG maradnak)."""
    src = zipfile.ZipFile(path)
    out = io.BytesIO()
    renames = {}
    data = {}
    for info in src.infolist():
        b = src.read(info.filename)
        n = info.filename
        if re.match(r'ppt/media/.+\.(png|jpe?g|bmp|tiff?)$', n, re.I) and len(b) > 120 * 1024:
            try:
                im = Image.open(io.BytesIO(b))
                im.load()
                alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
                if alpha:
                    a = im.convert('RGBA').split()[-1]
                    alpha = a.getextrema()[0] < 250
                im.thumbnail((maxpx, maxpx))
                buf = io.BytesIO()
                if alpha:
                    im.save(buf, 'PNG', optimize=True)
                    if buf.tell() < len(b):
                        b = buf.getvalue()
                else:
                    im.convert('RGB').save(buf, 'JPEG', quality=80, optimize=True)
                    if buf.tell() < len(b):
                        nn = re.sub(r'\.[^.]+$', '.jpg', n)
                        if nn != n and nn not in src.namelist():
                            renames[n.split('/')[-1]] = nn.split('/')[-1]
                            n = nn
                        b = buf.getvalue()
            except Exception:
                pass
        data[n] = b
    if renames:
        for n in list(data):
            if n.endswith('.rels'):
                x = data[n].decode('utf-8')
                for a, b2 in renames.items():
                    x = x.replace(f'media/{a}"', f'media/{b2}"')
                data[n] = x.encode('utf-8')
        ct = data['[Content_Types].xml'].decode('utf-8')
        if 'Extension="jpg"' not in ct:
            ct = re.sub(r'(<Types[^>]*>)', r'\1<Default Extension="jpg" ContentType="image/jpeg"/>', ct, count=1)
        data['[Content_Types].xml'] = ct.encode('utf-8')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for n, b in data.items():
            z.writestr(n, b)
    return out.getvalue()


# ---------- a teljes gyűjtés ----------
def collect(root, outdir, with_decks=False, log=print, progress=lambda a, b: None, stop=lambda: False):
    files = []
    for dp, dns, fns in os.walk(root):
        dns.sort()
        for fn in sorted(fns):
            if fn.lower().endswith('.pptx') and not fn.startswith('~$'):
                files.append(os.path.join(dp, fn))
            elif fn.lower().endswith('.ppt'):
                log(f'⚠ {os.path.relpath(os.path.join(dp, fn), root)}: régi .ppt – mentsd el .pptx-ként, ha kell.')
    log(f'{len(files)} diasort találtam.')
    os.makedirs(outdir, exist_ok=True)
    packs = {}  # korszak → {'decks': [], 'images': {hash: bytes}, 'pptx': {id: bytes}}
    for k, path in enumerate(files, 1):
        if stop():
            log('Megszakítva.')
            break
        rel = os.path.relpath(path, root)
        progress(k, len(files))
        try:
            slides, use = read_deck(path)
        except Exception as e:
            log(f'✖ {rel}: nem sikerült megnyitni ({e})')
            continue
        items = classify(slides, use)
        body = body_of(slides)
        ys = sorted(it['year_from'] for it in items if it['year_from'] is not None)
        if not ys:
            y = guess_years(body[:20000])
            ys = [y[0]] if y else []
        era = era_of_path(rel)
        if era is None:
            era = era_of_year(ys[len(ys) // 2]) if ys else None
        subject = 'foldrajz' if re.search(r'földrajz|foldrajz', rel, re.I) else 'tortenelem'
        key = ERA_SLUG[era] if era is not None else '0_egyeb'
        pack = packs.setdefault(key, {'decks': [], 'images': {}, 'pptx': {}})
        did = hashlib.sha1(rel.encode('utf-8')).hexdigest()[:10]
        # képek: a forrásnak/ábrának jelöltek + a borító; minden más kép egy kis előnézetként
        blobs = {p['hash']: p['blob'] for s in slides for p in s['pics']}
        cover = next((it['hash'] for it in items if it.get('hash')), None)
        n_img = 0
        for it in items:
            h = it.get('hash')
            if not h:
                continue
            want = it['kind'] != 'ki' or h == cover
            fn = f'images/{h}.jpg'
            if fn not in pack['images']:
                try:
                    j = jpeg(blobs[h], 1600 if want else 480, 82 if want else 70)
                except Exception:
                    j = None
                if j:
                    pack['images'][fn] = j
                    n_img += 1
            it['image'] = fn if fn in pack['images'] else None
        deck = {'id': did, 'name': os.path.splitext(os.path.basename(path))[0], 'path': rel.replace('\\', '/'), 'folder': os.path.dirname(rel).replace('\\', '/'),
                'era': ERAS[era] if era is not None else '', 'subject': subject, 'slides': len(slides), 'size': os.path.getsize(path),
                'body': body, 'items': items, 'cover': f'images/{cover}.jpg' if cover else None}
        if with_decks:
            try:
                b = compress_pptx(path)
                pack['pptx'][f'decks/{did}.pptx'] = b
                deck['pptx'] = f'decks/{did}.pptx'
                deck['pptx_size'] = len(b)
            except Exception as e:
                log(f'⚠ {rel}: a tömörített másolat nem készült el ({e})')
        pack['decks'].append(deck)
        src_n = sum(1 for it in items if it['kind'] != 'ki')
        log(f'✔ {rel} → {deck["era"] or "egyéb"} · {len(slides)} dia · {src_n} forrás/ábra · {n_img} kép')
    # mentés korszakonként
    out_files = []
    stamp = datetime.now().strftime('%Y%m%d_%H%M')
    for key, pack in sorted(packs.items()):
        fn = os.path.join(outdir, f'KorTer_csomag_{key}_{stamp}.zip')
        manifest = {'format': 'korter-csomag', 'version': 1, 'created': datetime.now().isoformat(timespec='seconds'), 'generator': f'KorTér Gyűjtő {VERSION}', 'decks': pack['decks']}
        with zipfile.ZipFile(fn, 'w', zipfile.ZIP_STORED) as z:
            z.writestr('manifest.json', json.dumps(manifest, ensure_ascii=False, indent=1).encode('utf-8'), compress_type=zipfile.ZIP_DEFLATED)
            for n, b in pack['images'].items():
                z.writestr(n, b)
            for n, b in pack['pptx'].items():
                z.writestr(n, b)
        mb = os.path.getsize(fn) / 1048576
        out_files.append((fn, len(pack['decks']), mb))
        log(f'📦 {os.path.basename(fn)}: {len(pack["decks"])} diasor, {mb:.1f} MB')
    write_overview(outdir, packs, stamp)
    return out_files


def write_overview(outdir, packs, stamp):
    rows = []
    for key, pack in sorted(packs.items()):
        era = pack['decks'][0]['era'] if pack['decks'] else ''
        rows.append(f'<h2>{era or "Egyéb"} <small>({len(pack["decks"])} diasor)</small></h2>')
        for d in pack['decks']:
            src = [it for it in d['items'] if it['kind'] != 'ki']
            rows.append(f'<details><summary><b>{esc(d["name"])}</b> · {d["slides"]} dia · {len(src)} forrás/ábra · <span>{esc(d["path"])}</span></summary><ul>')
            for it in src:
                lab = {'kep': 'Képi forrás', 'abra': 'Ábra', 'szoveg': 'Szöveges forrás'}[it['kind']]
                yrs = f' · {it["year_from"]}' if it['year_from'] is not None else ''
                rows.append(f'<li><i>{lab}</i>: {esc(it["title"])}{yrs}</li>')
            rows.append('</ul></details>')
    html = f'''<!doctype html><meta charset="utf-8"><title>KorTér Gyűjtő – áttekintés</title>
<style>body{{font-family:Segoe UI,Arial,sans-serif;max-width:1000px;margin:30px auto;color:#222}}h1{{color:#1f3a33}}h2{{color:#7a1f2b;margin-top:28px}}details{{margin:4px 0;padding:6px 10px;border:1px solid #ddd;border-radius:8px}}summary span{{color:#888;font-size:.85em}}</style>
<h1>KorTér Gyűjtő – áttekintés ({stamp})</h1><p>A csomagokat (KorTer_csomag_*.zip) a KorTér-ben: Diasorok → „📥 Diasorok feltöltése” → „📦 KorTér-csomag” gombbal töltheted fel. Feltöltés előtt ott is átnézheted és átsorolhatod a tételeket.</p>
{"".join(rows)}'''
    with open(os.path.join(outdir, f'attekintes_{stamp}.html'), 'w', encoding='utf-8') as f:
        f.write(html)


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


# ---------- ablakos felület ----------
def gui():
    import tkinter as tk
    from tkinter import filedialog, messagebox, ttk

    root = tk.Tk()
    root.title(f'KorTér Gyűjtő {VERSION}')
    root.geometry('760x560')
    src = tk.StringVar()
    dst = tk.StringVar(value=os.path.join(os.path.expanduser('~'), 'Documents', 'KorTer_csomagok'))
    decks = tk.BooleanVar(value=False)
    state = {'stop': False, 'run': False}

    frm = ttk.Frame(root, padding=14)
    frm.pack(fill='both', expand=True)
    ttk.Label(frm, text='KorTér Gyűjtő', font=('Segoe UI', 16, 'bold')).grid(row=0, column=0, columnspan=3, sticky='w')
    ttk.Label(frm, text='A diasorokból kigyűjti a forrásokat, képeket, ábrákat, korszakokra bontja, és feltölthető KorTér-csomagot készít.', wraplength=720).grid(row=1, column=0, columnspan=3, sticky='w', pady=(0, 10))
    ttk.Label(frm, text='Diasorok mappája (almappákkal):').grid(row=2, column=0, sticky='w')
    ttk.Entry(frm, textvariable=src, width=70).grid(row=3, column=0, columnspan=2, sticky='we')
    ttk.Button(frm, text='Tallózás…', command=lambda: src.set(filedialog.askdirectory() or src.get())).grid(row=3, column=2, padx=6)
    ttk.Label(frm, text='Ide mentse a csomagokat:').grid(row=4, column=0, sticky='w', pady=(8, 0))
    ttk.Entry(frm, textvariable=dst, width=70).grid(row=5, column=0, columnspan=2, sticky='we')
    ttk.Button(frm, text='Tallózás…', command=lambda: dst.set(filedialog.askdirectory() or dst.get())).grid(row=5, column=2, padx=6)
    ttk.Checkbutton(frm, text='A diasorok tömörített másolatát is tegye a csomagba (letöltéshez – nagyobb csomag)', variable=decks).grid(row=6, column=0, columnspan=3, sticky='w', pady=8)
    bar = ttk.Progressbar(frm, mode='determinate')
    bar.grid(row=7, column=0, columnspan=3, sticky='we')
    txt = tk.Text(frm, height=16, wrap='word')
    txt.grid(row=8, column=0, columnspan=3, sticky='nsew', pady=8)
    frm.columnconfigure(0, weight=1)
    frm.rowconfigure(8, weight=1)

    def log(msg):
        root.after(0, lambda: (txt.insert('end', msg + '\n'), txt.see('end')))

    def prog(a, b):
        root.after(0, lambda: bar.configure(maximum=b, value=a))

    def run():
        if state['run']:
            state['stop'] = True
            return
        if not os.path.isdir(src.get()):
            messagebox.showwarning('KorTér Gyűjtő', 'Válaszd ki a diasorok mappáját!')
            return
        state.update(stop=False, run=True)
        btn.configure(text='Megállítás')
        txt.delete('1.0', 'end')

        def work():
            t0 = time.time()
            try:
                out = collect(src.get(), dst.get(), decks.get(), log, prog, lambda: state['stop'])
                log(f'\nKész ({int(time.time() - t0)} mp). {len(out)} csomag a(z) {dst.get()} mappában.')
                if out:
                    root.after(0, lambda: os.startfile(dst.get()) if hasattr(os, 'startfile') else None)
            except Exception as e:
                log(f'Hiba: {e}')
            finally:
                state['run'] = False
                root.after(0, lambda: btn.configure(text='Indítás'))
        threading.Thread(target=work, daemon=True).start()

    btn = ttk.Button(frm, text='Indítás', command=run)
    btn.grid(row=9, column=2, sticky='e')
    root.mainloop()


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if args:
        out = collect(args[0], args[1] if len(args) > 1 else os.path.join(args[0], 'KorTer_csomagok'), '--diasorok' in sys.argv)
        print('\n'.join(f'{f}: {n} diasor, {mb:.1f} MB' for f, n, mb in out))
    else:
        gui()
