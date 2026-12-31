# makes parcels of rows that nobody has compared a second time; rows already handed out are left alone
import json,os,sys
rows=json.load(open("merged.json",encoding="utf-8")); P={x["id"]:x for x in json.load(open("proof.json",encoding="utf-8"))}
done=set(json.load(open("handed.json"))) if os.path.exists("handed.json") else set()
BUSY=set(sys.argv[2].split(",")) if len(sys.argv)>2 else set(); N=int(sys.argv[1]); os.makedirs("p",exist_ok=True)
todo=[r for r in rows if not r["final"] and r["g"] not in BUSY and r["g"]+"/"+r["from"] not in done and (P[r["id"]]["k"]!="date" or not P[r["id"]]["posts"] or r["quals"]==["any"])]
todo.sort(key=lambda r:(r["g"],r["notice"])); start=len([f for f in os.listdir("p") if f.startswith("in")])
for i in range(0,len(todo),N):
    k=start+i//N+1; json.dump([dict(r,machine=P[r["id"]]["k"],files=P[r["id"]]["files"]) for r in todo[i:i+N]],open(f"p/in{k:02d}.json","w",encoding="utf-8"),ensure_ascii=False,indent=1); print(f"in{k:02d}",len(todo[i:i+N]),todo[i]["g"],"-",todo[min(len(todo),i+N)-1]["g"])
json.dump(sorted(done|{r["g"]+"/"+r["from"] for r in todo}),open("handed.json","w"))
