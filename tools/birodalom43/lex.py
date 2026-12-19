import json,re
q=lambda v:'null' if v is None else "'"+str(v).replace("'","''")+"'"
def y(t):
    m=re.match(r'(Kr\. e\.|i\. e\.)?\s*(\d+)',t or ''); return None if not m else (-1 if m[1] else 1)*int(m[2])
for x in json.load(open('public/data/lexika.json')):
    print('insert into lexikon values(%s,%s);'%(','.join(q(x.get(k)) for k in('id','s','c','l','tk','t','e','x')),','.join([str(y(x['t'])) if x['c']=='évszám' and y(x['t']) is not None else 'null',q(x.get('tm')),'null'])))
