import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
for f in sys.argv[1:]:
    try: h=open('raw/'+f,encoding='utf-8',errors='replace').read()
    except Exception as e: print('##',f,e); continue
    print('##',f,re.sub(r'\s+',' ',''.join(re.findall(r'<title>(.*?)</title>',h,re.S)[:1])).strip())
    n=0
    for r in re.findall(r'<tr[^>]*>(.*?)</tr>',h,re.S|re.I):
        c=[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',x))).strip() for x in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',r,re.S|re.I)]
        l=re.findall(r'href="([^"]+)"',r)
        if c: print(' | '.join(x[:260] for x in c),'=>',' '.join(l)[:400]); n+=1
        if n>40: break
