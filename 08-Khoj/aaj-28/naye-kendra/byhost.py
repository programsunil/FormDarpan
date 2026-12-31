import json,sys,re
from urllib.parse import unquote
sys.stdout.reconfigure(encoding="utf-8")
V=json.load(open("../../../02-Website/content/vacancies.json",encoding="utf-8")); V=V if isinstance(V,list) else next(x for x in V.values() if isinstance(x,list))
for h in sys.argv[1:]:
    m=[r for r in V if h in r["notice"] or h in r["apply"]]; print("##",h,len(m))
    for r in m: print("  ",r["title"][:75],"|",r["posts"],r["applyEnd"],"|",r["advt"][:28],"|",unquote(r["notice"]).split("/")[-1][:70])
