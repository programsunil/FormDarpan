import sys,re,html,json
from urllib.parse import urljoin,unquote
have={unquote(v['notice']).split('/')[-1].lower() for v in json.load(open('../../02-Website/content/vacancies.json',encoding='utf-8'))['items']}
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
t=re.sub(r'<(script|style)[\s\S]*?</\1>|<!--[\s\S]*?-->','',t)
n=0
for m in re.finditer(r'<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',t,re.S|re.I):
    u=urljoin(sys.argv[2],html.unescape(m[1]));x=' '.join(html.unescape(re.sub('<[^>]+>',' ',m[2])).split())
    c=' '.join(html.unescape(re.sub('<[^>]+>',' ',t[max(0,m.start()-700):m.start()])).split())[-170:]
    if not re.search(r'\.pdf|download|view|node|advt|detail',u+x,re.I): continue
    if not re.search(r'2027|Dec|12[-./]2026',c+x+u): continue
    k='HAVE' if unquote(u).split('/')[-1].lower() in have else 'new '
    print(k,(c+' >> '+x+' | '+u).encode('ascii','replace').decode()[:430]);n+=1
    if n>=int(sys.argv[3]): break
