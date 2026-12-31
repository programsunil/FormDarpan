# ekfile.py : vacancies of the finished list whose saved notices are the very same file. First by size, only equal sizes are read.
import json,sys,os,hashlib,re
from collections import defaultdict
sys.stdout.reconfigure(encoding="utf-8")
v=json.load(open("keep.json",encoding="utf-8")); idx=defaultdict(list); have=set()
for g in {r["g"] for r in v}:
    for e in os.scandir(g):
        if e.name.endswith(".pdf"): idx[g].append((e.name[:-4],e.path,e.stat().st_size))
size=defaultdict(list)
for r in v:
    ids={r["id"],re.sub(r"-2$","",r["id"])}
    for n,p,s in idx[r["g"]]:
        if n in ids: size[s].append((r["id"],p)); have.add(r["id"])
by={r["id"]:r for r in v}; same=defaultdict(set)
for s,l in size.items():
    if len({i for i,_ in l})<2: continue
    for i,p in l:
        try: same[hashlib.md5(open(p,"rb").read()).hexdigest()].add(i)
        except OSError: pass
print(len(v),"rows",len(have),"with a saved pdf",flush=True)
for h,ids in same.items():
    if len(ids)>1: print([(i,by[i]["posts"],by[i]["applyEnd"],by[i]["place"][:18]) for i in sorted(ids)])
