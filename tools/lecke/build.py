#!/usr/bin/env python3
"""Előre elkészített leckeanyag MI nélkül: a saját Cornell-jegyzetekből és a Követelmények lexikonjából
(public/data/lexika.json) minden leckéhez vázlat, gondolattérkép, gyakorlás, tanulókártyák, évszámok,
személyek, helyek, ok-okozat és kvíz készül. Kimenet: public/data/lecke/<tananyag>/<lecke>.json
Futtatás: python3 tools/lecke/build.py  (a tools/cornell/build.py után)
A KorTérben csak a leckek.json-ban felsorolt leckék készülnek el így (most: Emelt szóbeli 2027), a többit a Mentor dolgozza fel."""
import json, os, re, random, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, 'public', 'data')
OUT = os.path.join(PUB, 'lecke')
GEO_MATS = {'ecf3e58d-ab96-4112-a15b-ef89eda21471', '92db1fb3-5a0c-4515-9509-e115fd3d59f6', 'a14e4215-6740-4b45-b69d-1f7ef9e92969'}

def low(s): return unicodedata.normalize('NFC', str(s or '')).lower()

lex = json.load(open(os.path.join(PUB, 'lexika.json'), encoding='utf-8'))

GENERIC = {'szent', 'nagy', 'kis', 'ifj.', 'id.', 'kr. e.'}
def forms(t, person=False):
    t = t.strip('“”"„')
    base = re.sub(r'\s*\([^)]*\)', '', t).strip()
    out = {base}
    if not person:
        out |= {x.strip() for x in re.findall(r'\(([^)]+)\)', t) if len(x.strip()) >= 5 and low(x.strip()) not in GENERIC}
    out |= {x.strip() for x in re.split(r'\s*[/;]\s*', base) if len(x.strip()) >= 3}
    return [f for f in out if f]

def rx(f, exact=False):
    f = low(f)
    if exact:
        return re.compile(r'(?<![\wáéíóöőúüű])' + re.escape(f) + r'(?:-[\wáéíóöőúüű]+)?(?![\wáéíóöőúüű])')
    if len(f) <= 3 or re.fullmatch(r'[\d. –-]+', f):
        return re.compile(r'(?<![\wáéíóöőúüű])' + re.escape(f) + r'(?![\wáéíóöőúüű])')
    # magyar toldalékok: az utolsó magánhangzó megnyúlhat (Európa → Európá-ban)
    stem = re.escape(f[:-1]) + '[' + re.escape(f[-1]) + {'a': 'á', 'e': 'é'}.get(f[-1], '') + ']'
    return re.compile(r'(?<![\wáéíóöőúüű])' + stem)

for it in lex:
    it['_rx'] = [rx(f, it['c'] == 'személy' and ' ' not in f and len(f) <= 6) for f in forms(it['t'], it['c'] == 'személy')]

def year_of(t):
    m = re.search(r'(Kr\.\s*e\.\s*)?(\d{1,4})', t)
    if not m: return None
    y = int(m.group(2))
    if re.search(r'\d\.\s*(sz\.|század)', t): y = (y - 1) * 100 + 50
    return -y if m.group(1) else y

ABBR = re.compile(r'(?:\b(?:Kr|e|sz|kb|ill|stb|pl|ún|uo|i|jún|júl|szept|okt|febr|márc|ápr|aug|nov|dec|jan)|\b[A-ZÁÉÍÓÖŐÚÜŰIVXLC]{1,4})\.$')
def first_sentence(x, n=220):
    x = x.strip(); s = x
    for m in re.finditer(r'[.!?](?=\s+[A-ZÁÉÍÓÖŐÚÜŰ„])', x):
        head = x[: m.end()]
        if m.group(0) == '.' and (ABBR.search(head) or re.search(r'\d\.$', head)): continue
        s = head; break
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + '…'

def mask(text, item):
    out = text
    for f in sorted(forms(item['t']), key=len, reverse=True):
        out = re.sub(r'(?i)(?<![\wáéíóöőúüű])' + re.escape(f[: max(4, len(f) - 2)]) + r'[\wáéíóöőúüű]*', '…', out)
    return out

CAT_WORDS = [
    ('konfliktus', 'háború csata ostrom felkelés forradalom szabadságharc harc hadjárat támad megszáll válság terror népirtás holokauszt deport megtorl'),
    ('gazdasag', 'gazdaság kereskedel ipar mezőgazdaság termel pénz adó piac munkaerő gyár vasút export import bank jövedelem gdp ár kivitel'),
    ('tarsadalom', 'társadalom nemes jobbágy polgár paraszt munkás nép lakosság népesség család nő réteg életmód falu város vallás egyház'),
    ('kultura', 'kultúra művészet építészet irodalom tudomány iskola egyetem oktatás festő stílus gótik román barokk reneszánsz humanizmus felvilágosodás'),
    ('allam', 'állam király uralkod törvény alkotmány országgyűlés parlament kormány közigazgatás vármegye intézmény választás birodalom'),
    ('termeszet', 'éghajlat talaj kőzet hegység folyó tenger víz légkör szél csapadék domborzat lemez vulkán földrengés növényzet övezet'),
]
ICON = {'konfliktus': '⚔️', 'gazdasag': '💰', 'tarsadalom': '👥', 'kultura': '🎨', 'allam': '🏛️', 'termeszet': '🌍', 'politika': '📜'}

def cat_of(text, geo):
    t = low(text)
    best, score = ('termeszet' if geo else 'politika'), 0
    for cat, words in CAT_WORDS:
        n = sum(t.count(w) for w in words.split())
        if n > score: best, score = cat, n
    return best

def short(note, n=70):
    s = re.split(r'[:;,–]|\s-\s', note)[0].strip().rstrip('.')
    if len(s) < 12: s = note.strip().rstrip('.')
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + '…'

def mc(q, right, wrong, e, cat, lvl, d, rnd):
    opts = [right] + wrong[:3]
    rnd.shuffle(opts)
    return {'q': q, 'o': opts, 'c': opts.index(right), 'e': e, 'cat': cat, 'lvl': lvl, 'd': d}

def build(mid, idx, corn, label, subj):
    rnd = random.Random(f'{mid}:{idx}')
    geo = subj == 'foldrajz'
    rows = corn.get('rows', [])
    text = low(' '.join([label] + [r['cue'] + ' ' + ' '.join(r.get('notes', [])) for r in rows] + [corn.get('summary', '')]))
    pool = [it for it in lex if it['s'] == subj]
    cnt = {}
    for it in pool:
        n = sum(len(r.findall(text)) for r in it['_rx'])
        if n: cnt[it['id']] = n
    hits = [it for it in pool if it['id'] in cnt]
    from collections import Counter
    dom = Counter(it['tk'] for it in hits).most_common(1)
    dom = dom[0][0] if dom else ''
    # fontossági sorrend: többször előforduló és a lecke fő témaköréhez tartozó elemek előre
    hits.sort(key=lambda it: -(cnt[it['id']] * 2 + (3 if it['tk'] == dom else 0) + (1 if it['l'] == 'kozep' else 0)))
    # egyszavas név, ha egy másik talált név része (Ábrahám ⊂ Ganz Ábrahám), nem számít
    pn = [low(it['t']) for it in hits if it['c'] == 'személy']
    hits = [it for it in hits if not (it['c'] == 'személy' and ' ' not in it['t'] and any(low(it['t']) in o and low(it['t']) != o for o in pn))]
    by = lambda c: [it for it in hits if it['c'] == c]
    concepts = by('fogalom')[:18]; people = by('személy')[:12]; places = by('topográfia')[:12]
    dates = [it for it in by('évszám') if year_of(it['t']) is not None][:12]

    # gyakorló kérdések a lexikonból (a megfejtés a kérdésben kitakarva)
    tks = {dom}
    def distract(item, n=3, key=lambda x: x['t']):
        same = [x for x in pool if x['c'] == item['c'] and x['id'] != item['id'] and x not in hits and not re.search(r'[“”"„]', x['t'])]
        near = [x for x in same if x['tk'] in tks]
        rnd.shuffle(near); rnd.shuffle(same)
        seen, out = {key(item)}, []
        for x in near + same:
            k = key(x)
            if k not in seen: seen.add(k); out.append(k)
            if len(out) == n: break
        return out
    quiz = []
    for it in concepts[:5]:
        q = mask(first_sentence(it['x']), it)
        if '…' in q or len(q) > 40:
            quiz.append(mc(f'Melyik fogalomra illik ez a meghatározás? „{q}”', it['t'], distract(it), it['x'], 'fogalom', it['l'], 1, rnd))
    for it in people[:3]:
        q = mask(first_sentence(it['x']), it)
        quiz.append(mc(f'Kiről szól? „{q}”', it['t'], distract(it), it['x'], 'személy', it['l'], 2, rnd))
    for it in [d for d in dates if not re.search(r'[–/]', d['t'])][:3]:
        y = it['t']
        cand = [x for x in pool if x['c'] == 'évszám' and x['id'] != it['id'] and '–' not in x['t'] and year_of(x['t']) is not None and x['t'] != y]
        cand.sort(key=lambda x: (x['tk'] != it['tk'], abs(year_of(x['t']) - year_of(y))))
        wrong = []
        for x in cand:
            if x['t'] not in wrong: wrong.append(x['t'])
            if len(wrong) == 3: break
        yy = re.search(r'\d{1,4}', y).group(0)
        qq = re.sub(r'(?<!\d)' + yy + r'(?!\d)(-?[\wáéíóöőúüű]*)', '…', first_sentence(it['x']))
        quiz.append(mc(f'Mikor történt? {qq}', y, wrong, it['x'], 'évszám', it['l'], 2, rnd))
    for it in places[:2]:
        q = mask(first_sentence(it['x']), it)
        quiz.append(mc(f'Melyik helyről szól? „{q}”', it['t'], distract(it), it['x'], 'hely', it['l'], 2, rnd))
    seenq = set(); uq = []
    for q in quiz:
        k = (q['q'], q['o'][q['c']])
        ans = low(q['o'][q['c']]); body = low(q['q'])
        leak = (ans in body) if len(ans) >= 5 else bool(re.search(r'(?<![\wáéíóöőúüű])' + re.escape(ans) + r'(?![\wáéíóöőúüű])', body))
        if len(q['o']) == 4 and k not in seenq and len(set(q['o'])) == 4 and not leak: seenq.add(k); uq.append(q)
    quiz = uq

    def row_checks(r):
        rt = low(r['cue'] + ' ' + ' '.join(r.get('notes', [])))
        return [q for q in quiz if any(x.search(rt) for it in hits if it['t'] == q['o'][q['c']] for x in it['_rx'])][:2]

    causes = []
    for r in rows:
        for n in r.get('notes', []):
            m = re.match(r'(.{20,}?)[,;]\s*(?:ezért|emiatt|így|ennek következtében)\s+(.{12,})', n)
            if m: causes.append({'cause': m.group(1).strip(), 'effect': m.group(2).strip().rstrip('.') + '.'})
    branches = []
    for r in rows:
        blob = r['cue'] + ' ' + ' '.join(r.get('notes', []))
        cat = cat_of(blob, geo)
        items = []
        for k, n in enumerate(r.get('notes', [])[:6]):
            w = re.search(r'(Kr\.\s*e\.\s*)?\b\d{3,4}\b', n)
            items.append({'t': short(n), 'x': n, 'icon': ICON.get(cat_of(n, geo), '•'), 'when': w.group(0) if w else '', 'key': k == 0})
        w = re.search(r'(Kr\.\s*e\.\s*)?\b\d{3,4}\b', blob)
        branches.append({'label': r['cue'], 'cat': cat, 'when': w.group(0) if w else '', 'items': items})

    return {
        'title': label,
        'source': 'toriflow-jegyzet',
        'outline': [{'h': r['cue'], 'points': r.get('notes', [])} for r in rows],
        'steps': [{'title': r['cue'], 'text': ' '.join(r.get('notes', [])), 'check': row_checks(r)} for r in rows],
        'concepts': [{'t': it['t'], 'x': it['x']} for it in concepts],
        'dates': sorted([{'when': it['t'], 'year': year_of(it['t']), 'e': first_sentence(it['x'])} for it in dates], key=lambda d: d['year']),
        'people': [{'n': it['t'], 'x': first_sentence(it['x'])} for it in people],
        'places': [{'n': it['t'], 'x': first_sentence(it['x'])} for it in places],
        'causes': causes[:8],
        'quiz': quiz,
        'yt': [],
        'periods': [],
        'mindmap': {'center': label, 'branches': branches, 'links': []},
    }

# Időszalag a jegyzetből (az Emelt szóbeli témakörei hosszú korszakokat fognak át, ezért a követelménylexikon
# néhány évszáma nem elég): korszak = a témakör időhatárai, szakasz = a jegyzet egy sora a benne szereplő évekkel,
# esemény = évszámmal kezdődő vagy évszámot tartalmazó jegyzetpont (évenként egy, legfeljebb 14).
YEAR_RX = re.compile(r'(Kr\.\s*e\.\s*)?(?<![\d,.])(\d{3,4})(?:\s*[–-]\s*(\d{2,4}))?(?!\d|\.\s*(?:század|sz\b|évezred)|\s*(?:ezer|millió|fő|%|szavaz|képvisel|aranyforint|forint|km|tonna|tagú|darab|főben)|\s*[–-]\s*\d)')
def note_years(t):
    out = []
    for m in YEAR_RX.finditer(t):
        y = int(m.group(2))
        if m.group(1): y = -y
        elif y < 300 or y > 2030: continue
        out.append(y)
    return out

def clean_label(t, n=90):
    t = re.sub(r'^[^:]{0,25}:\s*(?=(?:Kr\.\s*e\.\s*)?\d)', '', t)
    t = re.sub(r'^\s*(?:Kr\.\s*e\.\s*)?\d{3,4}(?:\s*[–-]\s*\d{2,4})?\s*(?:körül)?\s*[:.,]?\s*', '', t).strip()
    t = re.sub(r'^[)\]\s,.:;–-]*(?:-?t[óő]l\b)?[\s:.,;)]*', '', t)
    t = t[0].upper() + t[1:] if t else t
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + '…'

def periods_from_notes(corn, label, y0, y1):
    per = []
    if y0 is not None and y1 is not None and y1 > y0:
        per.append({'label': label, 'from': y0, 'to': y1, 'kind': 'korszak', 'x': ''})
    seen, ev = set(), []
    lo, hi = (y0 - 150, y1 + 60) if y0 is not None and y1 is not None else (-5000, 3000)
    ny = lambda t: [y for y in note_years(t) if lo <= y <= hi]  # a témán kívüli számok (pl. „500 ajánlás”) nem évszámok
    for r in corn.get('rows') or []:
        ys = [y for n in r.get('notes', []) for y in ny(n)]
        if len(ys) >= 2 and max(ys) - min(ys) >= 3:
            per.append({'label': r['cue'], 'from': min(ys), 'to': max(ys), 'kind': 'szakasz', 'x': ''})
        for n in r.get('notes', []):
            # egy jegyzetpontban több évszám is lehet („1487 …, 1492 …”): évszámmal kezdődő tagmondatonként egy esemény
            for seg in re.split(r'(?<!Kr\. e)(?<!\bkb)[,.]\s+(?=(?:Kr\.\s*e\.\s*)?\d{3,4}\b)', n):
                ys2 = ny(seg)
                if not ys2 or ys2[0] in seen: continue
                lab = clean_label(seg)
                if len(lab) < 8: lab = clean_label(re.sub(r'\s*\([^)]*\)', '', n)) or n[:90]  # „(1890)” típusú tagmondat: a teljes pont
                seen.add(ys2[0]); ev.append({'label': lab, 'from': ys2[0], 'to': ys2[0], 'kind': 'esemeny', 'x': n})
    ev.sort(key=lambda e: e['from'])
    if len(ev) > 14:
        step = len(ev) / 14
        ev = [ev[int(i * step)] for i in range(14)]
    return sorted(per + ev, key=lambda p: (p['from'], -p['to']))

def main():
    digs = json.load(open(os.path.join(os.path.dirname(__file__), 'leckek.json'), encoding='utf-8'))
    keys = [k for k in json.load(open(os.path.join(PUB, 'cornell', 'index.json'), encoding='utf-8')) if k in digs]
    n = 0; stats = {'quiz': 0, 'concepts': 0}
    for k in keys:
        mid, idx = k.split(':')
        corn = json.load(open(os.path.join(PUB, 'cornell', mid, f'{idx}.json'), encoding='utf-8'))
        meta = digs.get(k, {})
        subj = 'foldrajz' if mid in GEO_MATS else 'tortenelem'
        ch = build(mid, int(idx), corn, meta.get('label') or (corn.get('rows') or [{}])[0].get('cue', 'Lecke'), subj)
        if 'from' in meta:  # saját időhatárral felvett lecke (Emelt szóbeli): időszalag a jegyzetből
            ch['periods'] = periods_from_notes(corn, ch['title'], meta.get('from'), meta.get('to'))
            ch['from'], ch['to'] = meta.get('from'), meta.get('to')
            ch['dates'] = [d for k, d in enumerate(ch['dates']) if d['year'] not in {x['year'] for x in ch['dates'][:k]}]
        os.makedirs(os.path.join(OUT, mid), exist_ok=True)
        json.dump(ch, open(os.path.join(OUT, mid, f'{idx}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        n += 1; stats['quiz'] += len(ch['quiz']); stats['concepts'] += len(ch['concepts'])
    json.dump(keys, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'))
    print(f'{n} lecke kész; kvízkérdés összesen {stats["quiz"]}, fogalom összesen {stats["concepts"]}')

if __name__ == '__main__':
    main()
