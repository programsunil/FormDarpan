import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding="utf-8",errors="replace").read()
pat=re.compile(sys.argv[2],re.I)
s=re.sub(r"<!--.*?-->",lambda m:"[[COMMENTED "+m.group(0)[4:-3]+"]]" ,s,flags=re.S)
for m in re.finditer(r"<a\b[^>]*href=[\"']([^\"']+)[\"'][^>]*>(.*?)</a>",s,re.S|re.I):
    t=" ".join(html.unescape(re.sub(r"<[^>]+>"," ",m.group(2))).split())
    if pat.search(t+" "+m.group(1)): 
        pre=" ".join(html.unescape(re.sub(r"<[^>]+>"," ",s[max(0,m.start()-250):m.start()])).split())[-90:]
        print("*",t[:220],"|",m.group(1)[:200],"| before:",pre)
