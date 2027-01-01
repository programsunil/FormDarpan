import sys,json,re
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))
L=d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list) and len(v)>500)
print(len(L))
for r in L:
    s=json.dumps(r,ensure_ascii=False)
    # Escaped Hindi: the place name Kollam
    if re.search(r"apnmc|nurses and midwives|nurses & midwives|gmc-kollam|gmckollam|simet|SI-MET|child development therapist|dme\.ap|Registrar.*Nurs",s,re.I) or (r.get("state")=="kerala" and re.search("kollam|\u0915\u094b\u0932\u094d\u0932\u092e",s,re.I)):
        print(json.dumps(r,ensure_ascii=False,indent=0)); print()
