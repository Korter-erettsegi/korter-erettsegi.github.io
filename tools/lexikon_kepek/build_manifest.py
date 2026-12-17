# A képes lexikon csomag kepjegyzek.json-jából karcsú, ID-alapú manifest a futó apphoz.
# Használat: python3 tools/lexikon_kepek/build_manifest.py <kicsomagolt csomag mappája>
# A kép csak akkor "kész", ha a fájl valóban létezik a public/assets/lexikon/ alatt.
import json, os, sys
src = sys.argv[1]
recs = json.load(open(os.path.join(src, 'kepjegyzek.json')))['records']
pts = json.load(open(os.path.join(src, 'topografia_pontok.json')))['points']
P = {p['sourceId']: p for p in pts}
ST = {'individualis_illusztracio': 'k', 'azonos_tetel_kepujrahasznalat': 'r', 'egyedi_kep_hianyzik': 'm'}
out, files, missing = {}, set(), []
for r in recs:
    e = {'s': ST[r['status']], 'v': r['visualType']}
    if r.get('image'):
        f = os.path.basename(r['image'])
        if os.path.exists(os.path.join('public/assets/lexikon', f)): e['i'] = f[:-5]; files.add(f)
        else: e['s'] = 'm'; missing.append(r['sourceId'])
    if r.get('reusedSourceId'): e['ru'] = r['reusedSourceId']
    T = {'generated_illustration': 'g', 'gis_reference_map': 'gis', 'timeline_graphic': 'tl', 'educational_diagram': 'd'}
    if r.get('imageType') and 'i' in e: e['t'] = T.get(r['imageType'], 'g')
    if r.get('scale') == 'unscaled': e['us'] = 1
    if r.get('mapScope'): e['ms'] = r['mapScope']
    if r.get('mapKind'): e['mk'] = r['mapKind']
    if r['mode'] != 'tanulas': e['m'] = r['mode']
    if r.get('mapRequired'): e['q'] = 1
    mr = r.get('mapReference')
    if mr: e['p'] = {k: mr[k] for k in ('label', 'presentName', 'lat', 'lon', 'source', 'scope')}
    if r.get('verifiedPortraitRequired'): e['pr'] = 1
    out[r['sourceId']] = e
json.dump({'schema': 'korter-lexikon-kepek-v1', 'records': out}, open('public/data/lexikon_kepek/kepek.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('rekord', len(out), 'képfájl', len(files), 'képes rekord', sum(1 for e in out.values() if 'i' in e), 'hiányzó fájl', missing,
      'térkép-referencia', sum(1 for e in out.values() if 'p' in e), 'térkép kell', sum(1 for e in out.values() if 'q' in e))
