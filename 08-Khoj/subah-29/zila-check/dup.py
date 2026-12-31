import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("list-short-2.json",encoding="utf-8"))
print(len(d), d[0].keys())
pat=re.compile(r"mayilad|salem|kanch|conjee|tiruchi|trichy|kalimpong|sivagang|naturalist|asha\b|dcpu|child protection|support person|khurda|khordha|bhubaneswar|social worker|district judge|retired",re.I)
for r in d:
    s=" ".join(str(v) for v in r.values())
    if r["state"] in("tamil-nadu","west-bengal","odisha") and pat.search(s) or re.search(r"17984|2026122886",r.get("notice","") or ""):
        print("|".join(str(r.get(k)) for k in("id","office","title","posts","last","no","notice")))
