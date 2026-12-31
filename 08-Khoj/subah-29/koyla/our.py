import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
R=re.compile(sys.argv[1],re.I)
for r in d:
    s=" | ".join(str(r.get(k,"")) for k in ("id","office","title","posts","state","last","no","notice"))
    if R.search(s): print(s[:330])
