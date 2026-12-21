"""Az Emelt szóbeli 2027 tananyag 30 témaköréhez rendelt térképek, tankönyvi leckék és Perger-alfejezetek
→ public/data/lecke-extra.json (kulcs: tananyag:1000+fejezet*50+alfejezet).
A katalógus (catalog.json) a meglévő tananyag-leckékből van kigyűjtve: ugyanazok a térkép- és tankönyvi hivatkozások."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
cat = json.load(open(os.path.join(here, 'catalog.json'), encoding='utf-8'))
MID = '110f7d2d-ced5-4158-94e4-4d0280dbddfe'
# témakör: (Perger-alfejezetek száma, atlasztérképek jele, tankönyvi leckék „évfolyam/lecke”, körzet)
T = {
 1: (['2.1.1', '2.1.2', '2.4.1', '2.4.2', '4.1.1', '4.1.2'], ['23a', '25a', '25c'], ['9/10', '9/13', '10/1', '10/2'], 'egyetemes'),
 2: (['3.4.1', '3.4.2', '3.5.2'], ['20a', '20c', '22b', '23a'], ['9/17', '9/19'], 'magyar'),
 3: (['8.4.1', '8.5.1'], ['58b', '60c'], ['11/18', '11/19'], 'egyetemes'),
 4: (['7.6.1–7.7.1', '9.1.2', '9.2.1', '10.3.1-2', '10.5.1-2', '10.6.1'], ['49b', '52b', '57b', '59e', '71a'], ['11/6', '11/20', '12/3', '12/7', '12/13'], 'magyar'),
 5: (['5.2.1', '5.1.1'], ['28b', '30a', '32a', '32b', '34a'], ['10/7'], 'magyar'),
 6: (['5.4.1', '7.6.4', '9.1.2'], ['38a', '38b', '52a', '50c', '57a'], ['10/13', '11/5', '11/16'], 'magyar'),
 7: (['6.4.1', '6.4.2', '6.6.1', '6.6.2'], ['42b', '49b'], ['10/16', '11/6'], 'egyetemes'),
 8: (['10.3.1-2', '10.5.1-2'], ['71a'], ['12/3', '12/7'], 'magyar'),
 9: (['12.5.1', '11.3.1', '10.2.1'], ['67a', '67c', '77', '79b'], ['12/15', '12/19', '12/20'], 'vegyes'),
 10: (['2.1.1', '2.2.1', '2.4.1', '2.5.3'], ['13a', '13b', '15b'], ['9/10', '9/11', '9/12', '9/13'], 'egyetemes'),
 11: (['3.1.1', '3.2.1', '3.2.2', '3.2.3', '3.3.1', '3.3.2'], ['14a', '14b', '16a', '18b'], ['9/14', '9/15', '9/16'], 'magyar'),
 12: (['3.3.1', '3.4.1', '3.5.2'], ['18b', '20c', '26b'], ['9/16', '9/17', '9/19'], 'magyar'),
 13: (['2.5.1', '2.5.2', '2.6.1', '3.6.1', '4.2.3', '5.5.1'], ['19b', '19c', '19d', '23b', '26a'], ['9/11', '9/20', '10/4'], 'vegyes'),
 14: (['5.3.1-2', '5.4.2'], ['36a', '36b', '36c', '37a', '40a'], ['10/6', '10/12', '10/14'], 'magyar'),
 15: (['4.3.2', '6.5.1'], ['33b', '39a', '39b', '48a'], ['10/10'], 'egyetemes'),
 16: (['7.1.1', '7.1.2', '7.3.1', '7.3.2', '7.4.1', '7.4.2'], ['43a', '43b', '44a', '44b', '45a', '45b'], ['10/17', '10/19', '10/20', '10/21'], 'magyar'),
 17: (['6.5.2', '6.5.1', '7.5.2'], ['46a', '48b', '52c'], ['11/1', '11/3', '11/4'], 'vegyes'),
 18: (['11.2.1', '11.1.1'], ['72a'], ['12/18'], 'vegyes'),
 19: (['12.4.1'], ['79a'], ['12/17'], 'magyar'),
 20: (['1.2.1', '1.3.1'], ['6b', '6c', '8a', '8c', '8d'], ['9/2', '9/4'], 'egyetemes'),
 21: (['1.5.1', '2.3.1', '2.3.2'], ['5', '10b', '10c', '15a'], ['9/6', '9/7', '9/9'], 'egyetemes'),
 22: (['4.2.1', '4.2.2', '5.5.1'], ['29a', '29b', '30b', '33a'], ['10/3', '10/4'], 'vegyes'),
 23: (['6.1.1', '6.1.2', '6.2'], ['41a', '41b', '41c', '42a'], ['10/11'], 'egyetemes'),
 24: (['4.4.1', '6.3.1', '6.3.2'], ['39c', '42a'], ['10/9', '10/15'], 'egyetemes'),
 25: (['8.3', '8.5.1', '8.5.2', '8.6.1', '8.6.2'], ['53b', '60c'], ['11/17', '11/19'], 'egyetemes'),
 26: (['2.7.2', '3.5.1', '5.1.1', '5.1.2'], ['21b', '22a', '28a', '28b', '36a'], ['9/18', '10/5', '10/8'], 'magyar'),
 27: (['8.1.1', '9.1.1', '9.5.1', '9.6.1'], ['53a', '54a', '63a', '63b', '65a'], ['11/9', '11/13', '11/25', '11/28'], 'magyar'),
 28: (['8.7.2', '9.6.2'], ['62a', '62b'], ['11/26'], 'vegyes'),
 29: (['8.8.1', '8.8.2', '8.9.1', '8.9.2'], ['66a', '68', '70b', '70d', '72b'], ['11/30', '11/31', '12/10'], 'egyetemes'),
 30: (['10.4.1', '10.4.2'], ['69a', '69b', '69c', '69d'], ['12/4', '12/5'], 'magyar'),
}
# a témakörök helye a tananyagban (fejezet, alfejezet) – a tananyag digestje szerint
UNITS = [[1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24, 25], [26, 27, 28, 29, 30]]
subs = {s['num'].rstrip('.'): s for s in cat['subs']}
out, bad = {}, []
for ci, unit in enumerate(UNITS):
    for si, n in enumerate(unit):
        pp, mm, tt, scope = T[n]
        for x in pp: x in subs or bad.append(f'{n}: nincs ilyen Perger-alfejezet {x}')
        for x in mm: x in cat['maps'] or bad.append(f'{n}: nincs ilyen térkép {x}')
        for x in tt: x in cat['tk'] or bad.append(f'{n}: nincs ilyen tankönyvi lecke {x}')
        out[f'{MID}:{1000 + ci * 50 + si}'] = {
            'scope': scope,
            'maps': [dict(ref=r, **cat['maps'][r]) for r in mm if r in cat['maps']],
            'tk': [cat['tk'][k] for k in tt if k in cat['tk']],
            'pdfs': [{'label': subs[x]['label'], 'pdf': subs[x]['pdf']} for x in pp if x in subs],
        }
if bad: raise SystemExit('\n'.join(bad))
json.dump(out, open(os.path.join(here, '..', '..', 'public', 'data', 'lecke-extra.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'témakör;', sum(len(v['maps']) for v in out.values()), 'térkép,', sum(len(v['tk']) for v in out.values()), 'tankönyvi lecke,', sum(len(v['pdfs']) for v in out.values()), 'Perger-alfejezet')
