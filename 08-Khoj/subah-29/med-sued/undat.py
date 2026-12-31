import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    b=open(f,encoding="utf-8",errors="replace").read(); print("==",f); seen=set()
    for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>',b,re.S):
        u=html.unescape(m.group(1)); t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",m.group(2)))).strip()
        if re.search(r"1[78]\d{8}",u) or u in seen: continue
        if re.search(r"(hours?|days?|weeks?) ago|One month ago|2 months ago",t): seen.add(u); print(t[:170],"|",u[:200])
