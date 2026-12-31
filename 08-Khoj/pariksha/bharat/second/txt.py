import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],'rb').read().decode('utf-8','replace')
s=re.sub(r'(?s)<(script|style).*?</\1>',' ',s); s=re.sub(r'<br ?/?>|</(p|tr|li|div|h\d|td|th)>','\n',s); s=html.unescape(re.sub(r'<[^>]+>',' ',s))
print('\n'.join(x for x in (' '.join(l.split()) for l in s.split('\n')) if x))
