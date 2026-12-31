import re,html,sys
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
for f in sys.argv[1:]:
    b=open(f,encoding="utf-8",errors="replace").read()
    for r in re.findall(r"<tr.*?</tr>",b,re.S):
        t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",r))).strip(); l=re.findall(r'href="([^"]+\.(?:pdf|PDF))"',r)
        if t in seen: continue
        seen.add(t); print("-",t[:330],"|",[x[-70:] for x in l][:3])
