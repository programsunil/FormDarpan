import re,html,glob,sys
for f in sys.argv[1:]:
    b=re.sub(r"(?s)<(script|style).*?</\1>"," ",open(f,encoding="utf-8",errors="replace").read()); L=[]
    for m in re.finditer(r'(?s)<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>',b):
        t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",m.group(2)))).strip(); L.append((t,m.group(1)))
    globals().setdefault("ALL",{})[f]=L
base=set.intersection(*[set(l) for l in ALL.values()])
for f,L in ALL.items():
    print("==",f); 
    for t,h in [x for x in L if x not in base][:14]: print("  ",t[:170],"->",h[-80:])
