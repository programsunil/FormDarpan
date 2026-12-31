import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
for k in sys.argv[1:]:
    print("##",k)
    for r in L:
        if re.search(k,json.dumps(r,ensure_ascii=False),re.I): print("  ",r["id"],"|",r["title"][:80],"|",r["posts"],"|",r["last"],"|",r["no"][:60])
