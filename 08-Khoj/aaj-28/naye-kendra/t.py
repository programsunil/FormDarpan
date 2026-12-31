import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
# python -I t.py name [regex] [context]
n=sys.argv[1]; t=open(f"raw/{n}.html",encoding="utf-8",errors="replace").read()
t=re.sub(r"(?is)<(script|style|svg|noscript)[^>]*>.*?</\1>"," ",t)
t=re.sub(r"(?is)<a\s[^>]*?href\s*=\s*[\"']?([^\"'>]+)[\"']?[^>]*>",lambda m:" ["+m.group(1).strip()+"] ",t)
t=re.sub(r"(?i)<(br|/p|/li|/tr|/div|/h\d)[^>]*>","\n",t); t=re.sub(r"(?i)</t[dh]>"," | ",t)
t=html.unescape(re.sub(r"<[^>]+>"," ",t)); t=re.sub(r"[ \t\r\xa0]+"," ",t); L=[x.strip() for x in t.split("\n") if x.strip(" |")]
if len(sys.argv)>2:
    c=int(sys.argv[3]) if len(sys.argv)>3 else 0; keep=set()
    for i,x in enumerate(L):
        if re.search(sys.argv[2],x,re.I): keep|=set(range(i-c,i+c+1))
    L=[L[i] for i in sorted(keep) if 0<=i<len(L)]
print("\n".join(x[:400] for x in L))
