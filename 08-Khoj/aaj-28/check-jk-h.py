import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
base=sys.argv[1]
for f in ("adv","home"):
    s=open(base+"/check-jk-"+f+".html",encoding="utf-8",errors="replace").read()
    print("=====",f)
    i=0
    for m in re.finditer(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>',s,re.S|re.I):
        t=re.sub(r"\s+"," ",html.unescape(re.sub("<[^>]+>"," ",m.group(2)))).strip()
        print(m.group(1),"|",t[:220]); i+=1
        if i>(70 if f=="adv" else 200): break
