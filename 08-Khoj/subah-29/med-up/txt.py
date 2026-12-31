import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding="utf-8",errors="replace").read()
s=re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>"," ",s); s=re.sub(r"(?s)<!--.*?-->"," ",s)
def a(m):
    h=re.search(r'href\s*=\s*["\']?([^"\'>]+)',m.group(0)); return (" ["+h.group(1).strip()+"] ") if h and len(sys.argv)>2 else " "
s=re.sub(r"(?is)<a\b[^>]*>",a,s); s=re.sub(r"(?i)</(tr|p|div|li|h\d|table)>|<br[^>]*>","\n",s); s=re.sub(r"(?i)</t[dh]>"," | ",s)
s=html.unescape(re.sub(r"<[^>]+>"," ",s)); s=re.sub(r"[ \t\r\xa0]+"," ",s); s=re.sub(r"\s*\n\s*","\n",s)
print(s)
