import sys,re,html,glob
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages, also tutor, application, tender service, invitation
K=r'recruit|vacanc|walk|interview|advert|engagement|resident|tutor|contractual|\u0928\u093f\u092f\u094b\u091c\u0928|\u0938\u0902\u0935\u093f\u0926\u093e|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u0930\u0947\u091c\u0940|\u0930\u0947\u091c\u093f|\u091f\u094d\u092f\u0942\u091f\u0930|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u094d\u0924\u094d\u0924\u0940|\u0906\u0935\u0947\u0926\u0928|\u0928\u093f\u0935\u093f\u0926\u093e \u0938\u0947\u0935\u093e|\u0930\u093f\u0915\u094d\u0924|\u0906\u092e\u0902\u0924\u094d\u0930\u0923|\u0906\u092e\u0902\u0924\u094d\u0930\u093f\u0924|\u0907\u0928\u094d\u091f\u0930\u0935\u094d\u092f\u0942|\u0907\u0902\u091f\u0930\u0935\u094d\u092f\u0942'
for f in sorted(glob.glob(sys.argv[1])):
    h=open(f,encoding="utf-8",errors="replace").read()
    h=re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>',' ',h)
    h=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',lambda m:m.group(2)+' {'+m.group(1)+'} ',h)
    h=re.sub(r'(?i)</(tr|li|p)>','\n',h); t=html.unescape(re.sub(r'<[^>]+>',' ',h)); out=[]
    for l in t.split('\n'):
        l=re.sub(r'\s+',' ',l).strip()
        if re.search(r'2026/Dec|2026/Nov/[23]|\d+ Dec 2026|2027',l) and re.search(K,l,re.I) and l not in seen: seen.add(l); out.append(l[:420])
    if out: print("==",f,(re.search(r'<title>(.*?)</title>',open(f,encoding="utf-8",errors="replace").read(),re.S) or [0,''])[1].strip()[:80]); print('\n'.join(out[:40]))
