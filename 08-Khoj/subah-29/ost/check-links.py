import re,sys,html
sys.stdout.reconfigure(encoding='utf-8')
f,pat=sys.argv[1:3]
t=open(f,encoding='utf-8',errors='replace').read()
for m in re.finditer(r'<a\b[^>]*href=["\']([^"\']*)["\'][^>]*>(.*?)</a>',t,re.S|re.I):
    x=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',m.group(2))).strip()
    if re.search(pat,x+' '+m.group(1),re.I): print(html.unescape(x)[:200],'|',m.group(1))
