import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
t=open(sys.argv[1],encoding="utf-8",errors="replace").read()
t=re.sub(r"(?is)<(script|style)\b.*?</\1>"," ",t)
t=re.sub(r"(?i)</(tr|p|div|li|h\d)>|<br\s*/?>","\n",t)
t=re.sub(r"<[^>]+>"," ",t); t=html.unescape(t)
t=re.sub(r"[ \t\r\xa0]+"," ",t); t=re.sub(r"\n\s*\n+","\n",t)
print(t)
