"""Compile the local catalog and validate model metadata before deployment."""
import csv,json,math
from pathlib import Path
from urllib.parse import urlparse

source=Path('source')
out=Path('dist')
traits=json.loads((source/'traits.json').read_text())
with (source/'Photon-Genie.csv').open(encoding='utf-8-sig') as file:
    header,*rows=csv.reader(file)
groups={}
seen=set()
for b,m,part,f,t,url,s,category in rows:
    assert urlparse(url).scheme=='https' and urlparse(url).netloc
    assert part not in seen and part and m and f and b
    seen.add(part)
    spec=traits.get(part,{})
    for key,v in spec.items():
        assert isinstance(v,str) and v.strip() or isinstance(v,(int,float)) and math.isfinite(v) and v>0,(part,key,v)
    if 'low' in spec and 'high' in spec:
        assert spec['low']<spec['high']
    assert not any(c in ''.join([b,m,part,f,t,url,s,*map(str,spec.values())]) for c in '<>"')
    groups.setdefault((b,f,t),[]).append([m,part,url,s,spec])
assert not set(traits)-seen
db=[]
for (b,f,t),models in groups.items():
    models.sort(key=lambda r: not r[3])
    db.append([b,f,t,models])
(out/'data.js').write_text('const db='+json.dumps(db,ensure_ascii=False,separators=(',',':'))+';')
fields=sorted(set().union(*(d.keys() for d in traits.values())))
with (out/'Photon-Genie.csv').open('w',encoding='utf-8-sig',newline='') as file:
    writer=csv.writer(file,lineterminator="\n")
    writer.writerow(header+fields)
    for row in rows:
        writer.writerow(row+[traits.get(row[2],{}).get(k,'') for k in fields])
print(len(rows),'records',len(groups),'groups',len(fields),'trait types')
