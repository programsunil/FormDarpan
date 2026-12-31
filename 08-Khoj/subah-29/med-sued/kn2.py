# every upload address with a stamp since 25 Oct that kn.py did not list
import sys,re,html,datetime,urllib.parse,io,contextlib
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    b=open(f,encoding="utf-8",errors="replace").read(); a=set()
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>',b,re.S): a.add((html.unescape(m.group(1)).strip()))
    L={}
    for m in re.finditer(r'''(?:href|src)=["']?\s*([^"'>]*?(1[78]\d{8})[^"'>]*)''',b):
        d=datetime.datetime.fromtimestamp(int(m.group(2))).strftime("%Y-%m-%d")
        u=html.unescape(m.group(1)).strip()
        if "assets/" in u or "images/" in u: continue
        if d>="2026-10-25" and u not in a and u not in L and not re.search(r"\.(jpe?g|png|webp|gif)$",u,re.I): 
            t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",re.sub(r"^[^>]*>","",b[m.end():m.end()+400])))).strip()
            L[u]=1; print(f[2:-5],d,t[:100],"|",urllib.parse.unquote(u)[-110:])
