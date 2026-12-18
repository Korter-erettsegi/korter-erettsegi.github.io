"""Egyszeri átalakítás: a régi, összefoglaló jellegű F források kikerülnek az esszefeladatokból, a mintaesszék az eredeti forrásokra épülnek.
Bemenet: a régi esszek.json (1. paraméter), atkotes.txt, ../forrasok/esszek.txt, ../forrasok/kulcs.txt → public/data/esszek.json"""
import json, re, sys, os
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(D, '..', '..', 'public', 'data')
E = json.load(open(sys.argv[1], encoding='utf-8')); G = json.load(open(P + '/forrasok.json', encoding='utf-8'))['esszek']
K = {}
for l in open(D + '/../forrasok/kulcs.txt', encoding='utf-8'):
    if l.startswith('//') or not l.strip(): continue
    a, b, c = l.rstrip('\n').split('|'); K[a] = (b, c)
ops, rows, cur = {}, {}, None
for l in open(D + '/atkotes.txt', encoding='utf-8'):
    l = l.rstrip('\n')
    if l.startswith('//') or not l: continue
    if l[0] == '#':
        a = l[1:].split(); cur = a[0]; rows[cur] = []; assert cur not in ops, cur
        ops[cur] = {m[1]: (m[2], int(m[3])) for m in (re.fullmatch(r'([EF]\d)([=>])(\d)', x) for x in a[1:])}
    elif m := re.fullmatch(r'(\d+)-', l): rows[cur].append((int(m[1]), '-', None, None, None))
    else:
        i, mk, t = l.split('|', 2); rows[cur].append((int(i.rstrip('+')), '+' if i.endswith('+') else '=', *((None, None) if mk == '*' else (([x for x in mk.split('/')[0].split(',') if x]), int(mk.split('/')[1]))), t))
cap = lambda s: s[0].upper() + s[1:]
SRC = re.compile(r'^(?:Az? )?(?:(?:első|második|harmadik|negyedik|ötödik) forrás(?: adatai| térképe)?|forrás|F\d(?: térkép| táblázat| forrás)?|térkép|táblázat) szerint ')
MID = re.compile(r' (?:(?:az|a) (?:harmadik|negyedik|második|első) )?(?:a )?forrás szerint')
def tidy(t, keep):
    if SRC.match(t): return ('A forrás szerint ' + SRC.sub('', t)) if keep else cap(SRC.sub('', t))
    return MID.sub(' a forrás szerint' if keep else '', t)
def key(t):
    t = re.sub(r'(a|A) (?:forrás|táblázat|térkép) egy lényegi (elemét|adatát)', r'a téma egy lényegi \2', t)
    t = re.sub(r', hogy a (?:forrás|térkép) szerint', ', hogy', t).replace('Rögzíti a térképről, hogy', 'Rögzíti, hogy').replace(' a térkép alapján', '')
    return t.replace('(a térképen a visszacsatolt', '(a visszacsatolt')
out = []
for e in E:
    op, rw, ids = ops[e['id']], rows[e['id']], G[e['id']]
    new, remap, n = [], {}, 0
    for r in e['E']:
        o = op.get(r['label'])
        new.append([r['label'], {k: v for k, v in r.items() if k != 'label'}, bool(o and o[0] == '=')])
    for r in e['F']:
        o = op.get(r['label'])
        if not (o and o[0] == '='): new.append([r['label'], {'fact': key(r['fact']), 'statement': key(r['statement'])}, False])
    keep = [x for x in new if not x[2]]
    if len(keep) < 2: keep = new
    e['E'] = [{'label': f'E{i + 1}', **x[1]} for i, x in enumerate(keep)]
    lab = {x[0]: f'E{i + 1}' for i, x in enumerate(keep)}
    ess, done = [], set()
    for i, s in enumerate(e['essay']):
        r = [x for x in rw if x[0] == i]; s = dict(s); src = False
        gone = any(x[1] == '-' for x in r); sw = [x for x in r if x[1] == '=']
        o = next((m for m in s['marks'] if m in op), None)
        if sw and sw[0][2] is not None:
            s['marks'], s['tick'] = sw[0][2], sw[0][3]; src = any(m[0] == 'F' for m in s['marks']); s['new'] = True
        elif o and op[o][0] == '>':
            if o in done: gone = True
            else:
                done.add(o); f, m = K[ids[op[o][1] - 1]]; l = f'F{op[o][1]}'
                ess.append({'text': cap(f) + '.', 'marks': [l], 'tick': 1, 'para': s.get('para', False)}); s = {'text': cap(m) + '.', 'marks': [l], 'tick': 2, 'para': False, 'new': True}; src = True
        else:
            src = bool(o)
            s['marks'] = list(dict.fromkeys(f'F{op[m][1]}' if m in op else lab.get(m, m) for m in s['marks']))
        if sw and sw[0][4]: s['text'] = sw[0][4]
        elif not s.pop('new', False) or not sw: s['text'] = tidy(s['text'], src)
        s.pop('new', None)
        if gone:
            if s.get('para') and i + 1 < len(e['essay']): e['essay'][i + 1]['para'] = True
        else: ess.append(s)
        for x in r:
            if x[1] == '+': ess.append({'text': x[4], 'marks': x[2], 'tick': x[3], 'para': False})
    e['essay'] = ess; e['sources'] = []; e['F'] = []
    e['task'] = e['task'].replace('Az F1 forrás és', 'A források és').replace('A forrás és', 'A források és')
    e['fm'] = re.sub(r'A válasz a forrás(?:\(ok\))? felhasználásával', 'A válasz a források felhasználásával', e['fm'])
    if e['id'] == 'e069': e['intro_tip'] = re.sub(r'\s*Itt hasznosíthatja az F3 adatait[^.]*\.', '', e['intro_tip'])
    out.append(e)
json.dump(out, open(P + '/esszek.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# ellenőrzés
for e in out:
    M = [m for s in e['essay'] for m in s['marks']]; nf = sorted({m for m in M if m[0] == 'F'}); n = len(G[e['id']]); w = sum(len(s['text'].split()) for s in e['essay'])
    pr = []
    for f in nf:
        t = {s['tick'] for s in e['essay'] if f in s['marks']}
        if not {1, 2} <= t: pr.append(f'{f} pipák {t}')
        if int(f[1:]) > n: pr.append(f + ' nincs ilyen')
    if len(nf) < (2 if e['kind'] == 'rovid' else 3): pr.append(f'kevés forrás {nf}')
    for t in e['T']:
        if t['label'] not in M and not any(m == 'T' for m in M): pr.append('hiányzó ' + t['label'])
    L = {r['label'] for r in e['E']}
    pr += [f'nincs kulcs: {m}' for m in set(M) if m[0] == 'E' and m not in L]
    if w > {'rovid': 150, 'hosszu': 300, 'komplex': 360}[e['kind']]: pr.append(f'{w} szó')
    txt = e['task'] + ' ' + ' '.join(s['text'] for s in e['essay']) + json.dumps(e['E'], ensure_ascii=False) + e['intro_tip'] + e['closing_tip']
    pr += re.findall(r'.{25}(?:\bF\d|[Tt]érkép(?! átalakult)|[Tt]ábláz|(?:első|második|harmadik) forrás).{20}', txt)
    if pr: print(e['id'], pr)
