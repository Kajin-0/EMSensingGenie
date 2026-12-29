import csv,json
rows=list(csv.reader(open('source/Photon-Genie.csv',encoding='utf-8-sig')))[1:]
groups={}
for b,m,id,f,t,u,s,_ in rows:
    assert u.startswith('https://')
    groups.setdefault((b,f,t),[]).append([m,id,u,s])
db=[]
for (b,f,t),models in groups.items():
    models.sort(key=lambda r: not r[3])
    db.append([b,f,t,models])
with open('dist/data.js','w') as out:
    out.write('const db='+json.dumps(db,ensure_ascii=False,separators=(',',':'))+';')
