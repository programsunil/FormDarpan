import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
for m in re.finditer(r'n-date">\s*([^<]+)</div>\s*<div class="n-mnth">([^<]+)</div>(.*?)</p>',s,re.S):
    t=re.search(r'title="([^"]*)"',m.group(3)); h=re.search(r'href="([^"]*)"',m.group(3))
    print(m.group(1),m.group(2),'|',html.unescape(t.group(1)) if t else re.sub('<[^>]+>',' ',m.group(3))[:200],'|',h.group(1) if h else '')
