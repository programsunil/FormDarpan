import json,re,sys,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
M={jan:i+1 for i,jan in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split())}
def dates(s):
    o=set()
    for a,b,c in re.findall(r"\b(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(20\d\d|\d\d)\b",s):
        y=int(c); y+=2000 if y<100 else 0
        if 1<=int(b)<=12 and 1<=int(a)<=31: o.add(f"{y}-{int(b):02d}-{int(a):02d}")
    for a,b,c in re.findall(r"\b(\d{1,2})\s*(?:st|nd|rd|th)?[\s\-/.,]*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-/.,']*(20\d\d)\b",s,re.I): o.add(f"{c}-{M[b.lower()]:02d}-{int(a):02d}")
    for b,a,c in re.findall(r"\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})(?:st|nd|rd|th)?[\s,]+(20\d\d)\b",s,re.I): o.add(f"{c}-{M[b.lower()]:02d}-{int(a):02d}")
    return o
m=json.load(open("batch/map.json"))
for i,(u,r) in sorted(m.items(),key=lambda k:int(k[0])):
    if not r.startswith("200"): continue
    try: d=pymupdf.open(f"batch/{i}.pdf",filetype="pdf")
    except Exception as e: print(i,"NOPDF",u[:150]); continue
    t=" ".join(p.get_text() for p in d); D=dates(t); f=sorted(x for x in D if "2026-12-28"<=x<"2027-07-01")
    tag="SCAN" if len(t.strip())<200 else ("FUT" if f else "old")
    rel="21 days/15 days" if re.search(r"within\s+\S+\s*(\(\w+\))?\s*days|\d+\s*days from",t,re.I) else ""
    print(tag,i,len(d),f[:6],"| all:",sorted(D)[-3:],rel,"|",u.replace("https://","")[:170])
