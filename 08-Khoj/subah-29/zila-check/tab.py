import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
for n in sys.argv[1:]:
    s=open(n,encoding="utf-8").read(); print("=====",n)
    rows=re.findall(r"<tr.*?</tr>",s,re.S)
    for r in rows:
        links=re.findall(r'href="([^"]+)"',r)
        t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",r))).strip()
        print("*",t[:700]); 
        for l in links: print("     ",l)
