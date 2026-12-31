import sys,re,html,glob
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
for f in sorted(glob.glob(sys.argv[1])):
    h=open(f,encoding="utf-8",errors="replace").read()
    h=re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>',' ',h)
    h=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',lambda m:m.group(2)+' {'+m.group(1)+'} ',h)
    h=re.sub(r'(?i)</(tr|li|p)>','\n',h); t=html.unescape(re.sub(r'<[^>]+>',' ',h)); out=[]
    for l in t.split('\n'):
        l=re.sub(r'\s+',' ',l).strip()
        if re.search(r'2026/Dec|\d+ Dec 2026|2027',l) and l not in seen: seen.add(l); out.append(l[:330])
    if out: print("==",f); print('\n'.join(out[:25]))
