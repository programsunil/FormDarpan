import re,sys
sys.stdout.reconfigure(encoding='utf-8')
for f in sys.argv[1:]:
    try: t=open(f,encoding='utf-8',errors='replace').read()
    except Exception as e: print('##',f,'-- not there'); continue
    print('##',f)
    for r in re.findall(r'<tr.*?</tr>',t,re.S):
        c=[re.sub(r'<[^>]+>|\s+',' ',x).strip() for x in re.findall(r'<t[dh].*?</t[dh]>',r,re.S)]
        if len(c)>2: print('  '+' | '.join(x[:140] for x in c), re.findall(r'href="([^"]+)"',r)[:1])
