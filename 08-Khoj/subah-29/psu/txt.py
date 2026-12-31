import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
t=open(sys.argv[1],"rb").read().decode("utf-8","replace")
t=re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>',' ',t)
def a(m):
    h=re.search(r'href\s*=\s*["\']([^"\']+)',m[1]); return m[2]+(" ["+html.unescape(h[1])+"]" if h and not h[1].startswith(("#","java")) else "")
t=re.sub(r'(?is)<a\b([^>]*)>(.*?)</a>',a,t)
t=re.sub(r'(?i)</(tr|p|div|li|h\d|table)>|<br\s*/?>','\n',t); t=re.sub(r'(?i)</t[dh]>',' | ',t)
t=html.unescape(re.sub(r'<[^>]+>','',t)); t=re.sub(r'[ \t\r\xa0]+',' ',t); t=re.sub(r'\n[ \n]*\n+','\n',t); print(t)
