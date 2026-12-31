import sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
d=pymupdf.open(sys.argv[1]);a=int(sys.argv[2]) if len(sys.argv)>2 else 1;b=int(sys.argv[3]) if len(sys.argv)>3 else len(d)
print("pages",len(d))
for i in range(a-1,min(b,len(d))): print(f"--- p{i+1}");print(d[i].get_text())
