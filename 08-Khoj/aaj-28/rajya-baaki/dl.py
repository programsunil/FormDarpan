# date lines of saved notices
import sys,re,glob,os
src=open('D:/Research Website/08-Khoj/aaj-28/rajya-baaki/txt.py',encoding='utf-8').read().split("n=sys.argv[1]")[0]
names=sys.argv[1:]; exec(src)
# Escaped letters: Marathi "mudat" (time limit), Hindi "antim" (last), "dinank" (date)
pat=re.compile(r'last date|closing|on or before|latest by|walk.?in|interview (?:on|will|is|date)|deadline|\b(?:2[89]|3[01]|0?[1-9]|[12]\d)(?:st|nd|rd|th)?[-/. ,]*(?:12|dec\w*|0?1|jan\w*|0?2|feb\w*)[-/. ,]*(?:20)?2[67]\b|(?:dec\w*|jan\w*|feb\w*) \d{1,2},? 202[67]|rolling|\u092e\u0941\u0926\u0924|\u0905\u0902\u0924\u093f\u092e|\u0926\u093f\u0928\u093e\u0902\u0915',re.I)
for n in names:
    for ext in ('.pdf','.html'):
        p=d+n+ext
        if not os.path.exists(p): continue
        t=pdf(p) if ext=='.pdf' else h(p,False)
        T=re.sub(r'--- page \d+/\d+','',t).strip()
        L=[re.sub(r'\s+',' ',l).strip() for l in t.split('\n')]; L=[l for l in L if l]
        print(f'##### {n}{ext} chars {len(T)}',' / '.join(L[1:7])[:330])
        if len(T)<150: print('   SCAN'); continue
        k=0; seen=set()
        for i,l in enumerate(L):
            if pat.search(l):
                c=' '.join(L[max(0,i-1):i+2])[:260]
                if c[:80] in seen: continue
                seen.add(c[:80]); print('   -',c); k+=1
                if k>=9: break
