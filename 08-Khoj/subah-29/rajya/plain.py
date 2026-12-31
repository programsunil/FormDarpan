import sys,re,html
sys.stdout.reconfigure(encoding='utf-8')
t=open(sys.argv[1],encoding='utf-8',errors='replace').read()
t=re.sub(r'<(script|style)\b.*?</\1>',' ',t,flags=re.S|re.I)
t=re.sub(r'<!--.*?-->',' ',t,flags=re.S)
t=re.sub(r'</(tr|p|div|li|h\d)>|<br[^>]*>','\n',t,flags=re.I)
t=html.unescape(re.sub(r'<[^>]+>',' ',t))
o=[re.sub(r'\s+',' ',x).strip() for x in t.split('\n')]
o=[x for x in o if x]
print('\n'.join(o)[int(sys.argv[2]) if len(sys.argv)>2 else 0:int(sys.argv[3]) if len(sys.argv)>3 else 6000])
