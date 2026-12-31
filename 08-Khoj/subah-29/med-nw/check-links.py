import re,sys,html
sys.stdout.reconfigure(encoding="utf-8")
f,p=sys.argv[1],sys.argv[2]
s=open(f,encoding="utf-8",errors="replace").read()
for m in re.finditer(r'<a\b[^>]*href\s*=\s*["\']?([^"\'>]+)["\']?[^>]*>(.*?)</a>',s,re.S|re.I):
    t=html.unescape(re.sub(r"<[^>]+>|\s+"," ",m[2])).strip(); 
    if re.search(p,t+" "+m[1],re.I): print(re.sub(r"\s+"," ",t)[:200],"->",html.unescape(m[1])[:250])
