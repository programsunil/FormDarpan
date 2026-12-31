import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
b=sys.argv[1]
for n in ("15","16","17"):
    d=fitz.open(b+"/check-jk-"+n+".pdf")
    out=[]
    for i,p in enumerate(d): out.append("\n##### PAGE %d\n"%(i+1)+p.get_text())
    open(b+"/check-jk-"+n+".txt","w",encoding="utf-8").write("".join(out))
    print(n,len(d),[len(p.get_text()) for p in d],d.metadata.get("creationDate"))
