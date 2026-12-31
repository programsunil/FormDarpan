import re,sys,html
sys.stdout.reconfigure(encoding='utf-8')
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
t=re.sub(r'<(script|style).*?</\1>',' ',t,flags=re.S|re.I)
t=re.sub(r'<[^>]+>','\n',t); t=html.unescape(t)
print('\n'.join(x.strip() for x in t.split('\n') if x.strip()))
