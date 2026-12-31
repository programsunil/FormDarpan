import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
st=set("karnataka kerala tamil-nadu puducherry andhra-pradesh telangana".split())
for r in L:
    t=(r["office"]+" "+r["title"]).lower()
    if r["state"] in st and re.search(r"medic|health|hospital|dental|nurs|ayush|resident|nimhans|jipmer|cancer|doctor|faculty|professor|institute",t) or re.search("nimhans|jipmer|sctimst|chitra|jayadeva|kidwai|regional cancer|malabar",t):
        print(r["id"],"|",r["office"],"|",r["title"],"|",r["posts"],"|",r["last"],"|",r["no"],"|",r["notice"])
