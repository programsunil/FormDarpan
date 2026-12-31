import sys,fitz
sys.stdout.reconfigure(encoding="utf-8")
d=fitz.open(sys.argv[1])
a=int(sys.argv[2]) if len(sys.argv)>2 else 1
b=int(sys.argv[3]) if len(sys.argv)>3 else len(d)
print(sys.argv[1],len(d),"pages")
for i in range(a-1,min(b,len(d))):
    t=d[i].get_text()
    print(f"=== p{i+1} ({len(t)})"); print(t)
