"""Kézzel írt Cornell-jegyzetek (tools/cornell/*.txt) → public/data/cornell/<tananyag>/<lecke>.json + index.json
Forma:  @ tananyag-azonosító   # lecke sorszáma   = kulcsszó   ? kérdés   - jegyzetpont   S összefoglalás
Futtatás a repó gyökeréből: python3 tools/cornell/build.py  (fájlnévvel: csak ellenőriz, nem ír)"""
import glob, json, os, sys
OUT = 'public/data/cornell'
notes, bad = {}, []
for f in sorted(sys.argv[1:] or glob.glob('tools/cornell/*.txt')):
    mid = cur = None
    for n, line in enumerate(open(f, encoding='utf-8'), 1):
        s = line.strip()
        if not s: continue
        k, v = s[0], s[2:].strip()
        if s[1:2] != ' ' or not v: bad.append(f'{f}:{n} rossz sor: {s[:50]}'); continue
        if k == '@': mid = v
        elif k == '#':
            cur = {'rows': [], 'summary': ''}
            if f'{mid}:{v}' in notes: bad.append(f'{f}:{n} kétszer szerepel: {v}')
            notes[f'{mid}:{v}'] = cur
        elif k == '=': cur['rows'].append({'cue': v, 'q': [], 'notes': []})
        elif k == '?': cur['rows'][-1]['q'].append(v)
        elif k == '-': cur['rows'][-1]['notes'].append(v)
        elif k == 'S': cur['summary'] = v
        else: bad.append(f'{f}:{n} ismeretlen jel: {s[:50]}')
for key, c in notes.items():
    if not 4 <= len(c['rows']) <= 12: bad.append(f'{key}: {len(c["rows"])} sor')
    if not c['summary']: bad.append(f'{key}: nincs összefoglalás')
    for r in c['rows']:
        if not r['q'] or len(r['notes']) < 3: bad.append(f'{key}: hiányos sor: {r["cue"]}')
if bad: sys.exit('\n'.join(bad))
if len(sys.argv) > 1:  # csak ellenőrzés: a megadott fájl(ok) formája rendben
    print('Forma rendben:', ', '.join(f"{k.split(':')[1]} ({len(c['rows'])} sor, {sum(len(r['notes']) for r in c['rows'])} pont)" for k, c in notes.items())); sys.exit()
for key, c in notes.items():
    mid, idx = key.split(':')
    os.makedirs(f'{OUT}/{mid}', exist_ok=True)
    json.dump(c, open(f'{OUT}/{mid}/{idx}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# a más forrásból készült, már meglévő jegyzetek (pl. DEMIK) is a jegyzékben maradnak
keys = set(notes) | {f"{os.path.basename(os.path.dirname(p))}:{os.path.basename(p)[:-5]}" for p in glob.glob(f'{OUT}/*/*.json')}
json.dump(sorted(keys), open(f'{OUT}/index.json', 'w', encoding='utf-8'))
for key, c in notes.items(): print(key[-4:], len(c['rows']), 'sor,', sum(len(r['notes']) for r in c['rows']), 'pont')
