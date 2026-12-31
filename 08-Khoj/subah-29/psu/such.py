import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
pat=re.compile(sys.argv[1],re.I)
for r in L:
    if pat.search(r["id"]+" | "+r["office"]+" | "+r["title"]+" | "+r.get("notice","")):
        print(r["last"],r["id"],"|",r["office"],"|",r["title"],"|",r["posts"],"|",r["no"],"|",r["notice"])
