import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("../list-short.json",encoding="utf-8"))
for k in sys.argv[1:]:
    m=[x for x in L if re.search(k," ".join(str(v) for v in x),re.I)]
    print("##",k,len(m)); [print("   ",x[0],"|",x[2][:60],"|",x[3],x[5],x[6][:30]) for x in m[:25]]
