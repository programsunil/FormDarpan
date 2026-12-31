# parcels3.py N group,group : every row of finished groups that nobody has compared a second time
import json,os,sys
N=int(sys.argv[1]); G=sys.argv[2].split(","); rows=json.load(open("merged.json",encoding="utf-8")); P={x["id"]:x for x in json.load(open("proof.json",encoding="utf-8"))}; handed=set(json.load(open("handed.json")))
todo=[r for r in rows if not r["final"] and r["g"] in G and r["g"]+"/"+r["from"] not in handed]; todo.sort(key=lambda r:(r["g"],r["notice"])); k=max(int(f[2:4]) for f in os.listdir("p") if f.startswith("in")); made=[]
for i in range(0,len(todo),N):
    k+=1; made.append(f"{k:02d}"); json.dump([dict(r,machine=P.get(r["id"],{}).get("k","nofile"),files=P.get(r["id"],{}).get("files",[])) for r in todo[i:i+N]],open(f"p/in{k:02d}.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
json.dump(sorted(handed|{r["g"]+"/"+r["from"] for r in todo}),open("handed.json","w")); print(len(todo),json.dumps(made))
