import sys,re,pymupdf as fitz
sys.stdout.reconfigure(encoding="utf-8")
# python -I pdf.py file [regex|-] [ctx] : page count, text length, matching lines (default: date words)
# Escaped Hindi word "antim" (last, as in last date)
f=sys.argv[1]; rx=sys.argv[2] if len(sys.argv)>2 else r"last date|closing date|on or before|walk.?in|interview|\u0905\u0902\u0924\u093f\u092e|2027|no\. of (post|vacanc)|advt|advertisement no"
c=int(sys.argv[3]) if len(sys.argv)>3 else 0
d=fitz.open(f); print("==",f,"pages",len(d),"letters",[len(p.get_text()) for p in d][:12])
for i,p in enumerate(d):
    L=[re.sub(r"\s+"," ",x).strip() for x in p.get_text().split("\n")]; L=[x for x in L if x]
    if rx=="-": print(f"-- p{i+1}"); print("\n".join(L)); continue
    keep=set()
    for k,x in enumerate(L):
        if re.search(rx,x,re.I): keep|=set(range(max(0,k-c),min(len(L),k+c+1)))
    for k in sorted(keep): print(f"p{i+1}: {L[k][:260]}")
