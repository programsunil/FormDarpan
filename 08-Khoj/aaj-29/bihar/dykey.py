import sys,re,html,glob
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
K=r'recruit|vacanc|walk|interview|advert|engagement|resident|tutor|contractual|नियोजन|संविदा|साक्षात्कार|विज्ञापन|रेजी|रेजि|ट्यूटर|भर्ती|भर्त्ती|आवेदन|निविदा सेवा|रिक्त|आमंत्रण|आमंत्रित|इन्टरव्यू|इंटरव्यू'
for f in sorted(glob.glob(sys.argv[1])):
    h=open(f,encoding="utf-8",errors="replace").read()
    h=re.sub(r'(?is)<(script|style)[^>]*>.*?</\1>',' ',h)
    h=re.sub(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',lambda m:m.group(2)+' {'+m.group(1)+'} ',h)
    h=re.sub(r'(?i)</(tr|li|p)>','\n',h); t=html.unescape(re.sub(r'<[^>]+>',' ',h)); out=[]
    for l in t.split('\n'):
        l=re.sub(r'\s+',' ',l).strip()
        if re.search(r'2026/Dec|2026/Nov/[23]|\d+ Dec 2026|2027',l) and re.search(K,l,re.I) and l not in seen: seen.add(l); out.append(l[:420])
    if out: print("==",f,(re.search(r'<title>(.*?)</title>',open(f,encoding="utf-8",errors="replace").read(),re.S) or [0,''])[1].strip()[:80]); print('\n'.join(out[:40]))
