import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N={
"kanchi":("No monthly pay, ₹10,000 for each case. PG in social work, sociology, law, psychology or child development, or a graduate with 3 years of experience in child protection/development. The form must arrive by post or courier by 16 January, 5:45 pm."),
"trichy":("A panel, not a permanent job. ₹10,000 for each case. PG in social work, law, psychology etc., or a graduate with 3 years of experience in child education/protection. Age from 25. Police Verification or its receipt is required. The form must arrive by 8 January, 5 pm. People of this district are preferred."),
}
for k,e in N.items():
    ne=set(re.findall(r"\d[\d,:]*\d|\d",e))
    print(k,len(e),ne)
