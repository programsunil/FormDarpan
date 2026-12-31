import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
for f in ["check-dme-inst.html","check-igod.html"]:
    t=open(f,encoding="utf-8",errors="replace").read()
    print("#####",f)
    for d in "gmckollam.edu.in konnimedicalcollege.org tdmcalappuzha.org kottayammedicalcollege.org gmci.in cmccochin.org govtmedicalcollegemanjeri.ac.in gmckannur.edu.in gdctvm.org".split():
        ms=[m.start() for m in re.finditer(re.escape(d),t,re.I)]
        print("==",d,len(ms))
        for i in ms[:2]:
            print("   RAW",repr(t[max(0,i-60):i+60]))
            s=re.sub(r"<[^>]+>"," ",t[max(0,i-1500):i+200]); print("   TXT",re.sub(r"\s+"," ",html.unescape(s))[-330:])
for f in ["check-k607.html","check-k608.html","check-k604.html"]:
    t=open(f,encoding="utf-8",errors="replace").read()
    t=re.sub(r"(?s)<(script|style).*?</\1>"," ",t)
    s=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",t)))
    print("#####",f,s[:200],"...",s[-1500:])
