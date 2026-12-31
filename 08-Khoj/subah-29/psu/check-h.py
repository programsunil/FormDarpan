import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding="utf-8",errors="replace").read()
s=re.sub(r"(?is)<(script|style).*?</\1>","",s)
s=re.sub(r'(?i)<a [^>]*href="([^"]*)"[^>]*>',lambda m:" ["+m.group(1)+"] ",s)
s=html.unescape(re.sub(r"<[^>]+>"," ",s)); s=re.sub(r"[ \t]+"," ",s); s=re.sub(r"\n\s*\n+","\n",s)
for m in re.finditer(sys.argv[2],s,re.I): print("..",s[max(0,m.start()-250):m.end()+300].replace("\n"," "),"\n")
