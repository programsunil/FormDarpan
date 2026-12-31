import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
t=open(sys.argv[1],'rb').read().decode('utf-8','replace')
t=re.sub(r'<!--.*?-->','',t,flags=re.S); t=re.sub(r'<(script|style)\b.*?</\1>','',t,flags=re.S|re.I)
t=re.sub(r'</(tr|li|p|div|h\d|option)>|<br[^>]*>','\n',t,flags=re.I); t=html.unescape(re.sub(r'<[^>]+>',' ',t))
print('\n'.join(x for x in (re.sub(r'\s+',' ',l).strip() for l in t.split('\n')) if x))
