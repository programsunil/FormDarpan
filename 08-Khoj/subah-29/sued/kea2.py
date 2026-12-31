import re,glob,os,html,sys,collections
sys.stdout.reconfigure(encoding="utf-8")
P={};C=collections.Counter()
for f in sorted(set(glob.glob('k/*')+glob.glob('p/kea-*.html'))):
    s=open(f,encoding='utf-8',errors='replace').read()
    slug=os.path.basename(f).replace('kea-','').replace('.html','')
    L=set()
    for h,t in re.findall(r'<a\b[^>]*?href\s*=\s*["\']([^"\']+)["\'][^>]*>(.*?)</a>',s,re.S|re.I):
        t=re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',html.unescape(t))).strip()
        L.add((h.strip(),t))
    P[slug]=L
for L in P.values(): C.update(L)
n=len(P)
for k,L in P.items():
    u=[x for x in L if C[x]<n*0.6]
    d=[x for x in u if re.search(r'1[12][/.-]2026|2026-1[12]|2026(11|12)\d\d',x[0]+x[1])]
    print('##',k,len(u))
    for h,t in d: print('  ',h.split('/')[-1][:60],'|',t[:140])
    if not d:
        for h,t in u[:4]: print('   .',h[-50:],'|',t[:120])
