# news of the Karnataka template: python -I kn.py file...   entries not older than two months, with date taken from the file name stamp
import sys,re,html,datetime,urllib.parse
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    b=open(f,encoding="utf-8",errors="replace").read()
    print("==",f,len(b))
    seen=set()
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>',b,re.S):
        u=html.unescape(m.group(1)); t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",m.group(2)))).strip()
        s=re.search(r"(1[78]\d{8})",u); d=""
        if s: d=datetime.datetime.fromtimestamp(int(s.group(1))).strftime("%Y-%m-%d")
        if d and d<"2026-10-25": continue
        if not d: continue
        after=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",b[m.end():m.end()+900]))).strip()[:160] if d and len(t)<25 else ""
        # Escaped Kannada: rate list, tender, admission
        if re.search(r"quotation|tender|admission|seat |fellowship|\u0ca6\u0cb0\u0caa\u0c9f\u0ccd\u0c9f\u0cbf|\u0c9f\u0cc6\u0c82\u0ca1\u0cb0\u0ccd|\u0caa\u0ccd\u0cb0\u0cb5\u0cc7\u0cb6",t,re.I): continue
        k=(u,)
        if k in seen: continue
        seen.add(k); print(d,"|",t[:230],"|",after,"|",urllib.parse.unquote(u)[:190] if not d else u[:260])
