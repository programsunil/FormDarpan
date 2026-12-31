import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open(r"D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))
L=d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list))
print(len(L))
ids=("karur-dcpu-support-person-2027","kancheepuram-forest-naturalist-2027","madurai-forest-naturalist-2026","chennai-forest-naturalist-2026","asha-durgapur-subdivision-2026","sivaganga-dhs-siddha-10-posts-2027")
for r in L:
    s=json.dumps(r,ensure_ascii=False)
    if r.get("id") in ids or re.search(r"mayiladuthurai|support person|khurda|khordha|kalimpong|salem.*(dcpu|child)|sivagang.*forest|179843|179844|179845|2026122886",s,re.I):
        print(json.dumps(r,ensure_ascii=False)); print()
