import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
for tr in re.findall(r'<tr[^>]*>(.*?)</tr>',s,re.S):
    h=re.findall(r'href="([^"]+)"',tr); t=html.unescape(re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',tr))).strip()
    if re.search('attachments',tr) : print('-',t[:420])
