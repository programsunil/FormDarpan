import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
s=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>',' ',s)
s=re.sub(r'(?i)<(br|/p|/tr|/li|/div|/h\d)[^>]*>','\n',s)
s=html.unescape(re.sub(r'<[^>]+>',' ',s))
L=[re.sub(r'\s+',' ',x).strip() for x in s.split('\n')];L=[x for x in L if x]
rx=re.compile(sys.argv[2],re.I) if len(sys.argv)>2 and sys.argv[2] else None
if rx:L=[x for x in L if rx.search(x)]
o='\n'.join(x[:400] for x in L);n=int(sys.argv[3]) if len(sys.argv)>3 else 4000
print(o[:n])
