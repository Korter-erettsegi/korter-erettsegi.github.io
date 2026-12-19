# A képes lexikon csomag kepjegyzek.json-jából karcsú, ID-alapú manifest a futó apphoz.
# Használat: python3 tools/lexikon_kepek/build_manifest.py <a legfrissebb csomag mappája>
# A fájlok helye: public/assets/lexikon/ (01–02), public/assets/lexikon/03/, 04/ és 05/ (az újabb elsőbbséget élvez, a régit nem írja felül).
# A kép csak akkor "kész", ha a fájl valóban létezik.
import json, os, sys, hashlib
from PIL import Image
src = sys.argv[1]
ROOT = 'public/assets/lexikon'
LAYERS = ['05', '04', '03', '']      # elsőbbségi sorrend
recs = json.load(open(os.path.join(src, 'kepjegyzek.json')))['records']
ST = {'individualis_illusztracio': 'k', 'azonos_tetel_kepujrahasznalat': 'r', 'egyedi_kep_hianyzik': 'm'}
T = {'generated_illustration': 'g', 'gis_reference_map': 'gis', 'timeline_graphic': 'tl', 'educational_diagram': 'd'}
md5 = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()

def resolve(path):
    """csomagbeli relatív útvonal → kiszolgált név (kiterjesztés nélkül), vagy None"""
    if not path: return None
    f = os.path.basename(path)
    if path.startswith('latvany/'): f = os.path.basename(path)
    if path.startswith('abra_eredeti/'):
        # megőrzött ábra: ha bájtra azonos a 01–02 fájllal, azt használjuk (nem tároljuk kétszer)
        p = os.path.join(src, path)
        # a 04-es csomag már csak hivatkozik a megőrzött ábrára (nincs benne a fájl): a 01–02 réteg példánya az
        if not os.path.exists(p): return f[:-5] if os.path.exists(os.path.join(ROOT, f)) else None
        if os.path.exists(os.path.join(ROOT, f)) and md5(p) == md5(os.path.join(ROOT, f)): return f[:-5]
        return None
    for L in LAYERS:
        if os.path.exists(os.path.join(ROOT, L, f)): return (L + '/' if L else '') + f[:-5]
    return None

# szakmai pontosítás a képaláíráshoz (a keringési ábrákon a nap-éj egyenlőség gömbjei félrevezető megvilágításúak)
PONTOSITAS = {f'f{n}': 'Figyelem: a márciusi és a szeptemberi gömb árnyékolása pontatlan. Nap-éj egyenlőségkor az északi és a déli félgömb egyformán kap fényt, a megvilágítás határa a két sarkon megy át.' for n in (106, *range(120, 129))}
LITO = 'Figyelem: a litoszféra a kéregből ÉS a felső köpeny merev részéből áll. Az ábra „Litoszféra” felirata csak a kéreg alatti részre mutat, a kontinentális kéreg alatti vöröses ék pedig rajzhiba.'
PONTOSITAS.update({i: LITO for i in ('f166', 'f167', 'f168', 'f180')})
PONTOSITAS.update({
    'f229': 'Figyelem: a „Megvastagodott kéreg” felirat vöröses ékre mutat, de ott nem köpenyanyag van: a kéreg vastagszik meg, és a hegység alatt mélyebbre nyúlik.',
    'f210': 'Figyelem: a kép fehér kvarctelérre hasonlít. A magmás telér anyaga megszilárdult magma, gyakran sötétebb, finomszemcsés kőzet.',
    'f758': 'Az óidő és a középidő oszlopában időszakok, az újidő oszlopában korok szerepelnek, tehát nem azonos szintű egységek.',
})
# szakmai hiba miatt be nem kapcsolt képek (indoklással)
TILTOTT = set(json.load(open('public/data/lexikon_kepek/elutasitott_kepcellak.json')))
BYID = {r['sourceId']: r for r in recs}
sources = []
out, missing = {}, []
for r in recs:
    e = {'s': ST[r['status']], 'v': r['visualType']}
    if r.get('image'):
        i = resolve(r['image'])
        if r['sourceId'] in TILTOTT or r.get('reusedSourceId') in TILTOTT: e['s'] = 'm'
        elif i:
            e['i'] = i
            w, h = Image.open(f'{ROOT}/{i}.webp').size
            if abs(w / h - 4 / 3) > .03: e['a'] = [w, h]      # eltérő képarány: a diasor ebből tördel torzítás nélkül
            s = r.get('source') or BYID.get(r.get('reusedSourceId'), {}).get('source')
            if s:
                if s not in sources: sources.append(s)
                e['sr'] = sources.index(s)
        else: e['s'] = 'm'; missing.append(r['sourceId'])
    if r.get('reusedSourceId'): e['ru'] = r['reusedSourceId']
    if r.get('imageType') and 'i' in e: e['t'] = T.get(r['imageType'], 'g')
    if r.get('scale') == 'unscaled': e['us'] = 1
    if r.get('mapScope'): e['ms'] = r['mapScope']
    if r.get('mapKind'): e['mk'] = r['mapKind']
    if r.get('graphicNote') and 'i' in e: e['gn'] = r['graphicNote']
    px = PONTOSITAS.get(r['sourceId']) or PONTOSITAS.get(r.get('reusedSourceId'))
    if px and 'i' in e: e['px'] = px
    if r['mode'] != 'tanulas': e['m'] = r['mode']
    if r.get('mapRequired'): e['q'] = 1
    mr = r.get('mapReference')
    if mr: e['p'] = {k: mr[k] for k in ('label', 'presentName', 'lat', 'lon', 'source', 'scope')}
    if r.get('verifiedPortraitRequired'): e['pr'] = 1
    c = resolve(r.get('companionImage'))
    if c: e['cp'] = c
    vc = resolve(r.get('visualCompanion'))
    if vc: e['vc'] = vc; e['vcn'] = r.get('visualCompanionNote')
    if r.get('visualExamples'):
        e['vx'] = [{'i': resolve(x['image']), 'title': x['title']} for x in r['visualExamples'] if resolve(x['image'])]
    out[r['sourceId']] = e
json.dump({'schema': 'korter-lexikon-kepek-v1', 'sources': sources, 'records': out}, open('public/data/lexikon_kepek/kepek.json', 'w'), ensure_ascii=False, separators=(',', ':'))
used = {e['i'] for e in out.values() if 'i' in e}
print('rekord', len(out), 'használt képfájl', len(used), 'képes rekord', sum(1 for e in out.values() if 'i' in e),
      'földrajz képes', sum(1 for r in recs if r['subject'] == 'foldrajz' and 'i' in out[r['sourceId']]), 'hiányzó fájl', missing,
      'kísérő ábra', sum(1 for e in out.values() if 'cp' in e), 'kiegészítő', sum(1 for e in out.values() if 'vc' in e), 'példák', sum(len(e.get('vx', [])) for e in out.values()))
