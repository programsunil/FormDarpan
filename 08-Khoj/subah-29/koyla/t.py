import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
h=open(sys.argv[1],encoding="utf-8",errors="replace").read()
h=re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>"," ",h)
h=re.sub(r"(?i)<(br|/p|/tr|/li|/div|/h\d)[^>]*>","\n",h)
h=html.unescape(re.sub(r"<[^>]+>"," ",h))
h=re.sub(r"[ \t\r\xa0]+"," ",h);h=re.sub(r"\n\s*\n+","\n",h)
print(h[int(sys.argv[2]) if len(sys.argv)>2 else 0:][:int(sys.argv[3]) if len(sys.argv)>3 else 6000])
