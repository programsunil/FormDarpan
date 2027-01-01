import pymupdf,re,sys,glob,os
sys.stdout.reconfigure(encoding="utf-8");base=sys.argv[1]
# Escaped Hindi word "dinank" (date)
pat=re.compile(r'(\d{1,2}\s*[./-]\s*\d{1,2}\s*[./-]\s*(?:20)?\d{2}\b|\d{1,2}(?:st|nd|rd|th)?\s*,?\s*(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*\.?\s*,?\s*20\d{2}|Dated?\b|\u0926\u093f\u0928\u093e\u0902\u0915|fnukad|fnuk)',re.I)
for f in sorted(glob.glob(os.path.join(base,'files','*.bin'))):
    b=open(f,'rb').read(5)
    if b!=b'%PDF-': continue
    d=pymupdf.open(f,filetype='pdf')
    n=len(d); tx=[p.get_text() for p in d]
    print('=====',os.path.basename(f),'pages',n,'chars',[len(t) for t in tx][:12], 'creation',d.metadata.get('creationDate'))
    if len(sys.argv)>2 and os.path.basename(f)[:3] not in sys.argv[2].split(','): continue
    for i in sorted(set([0,1,n-2,n-1])):
        if i<0 or i>=n: continue
        t=tx[i]
        lines=[l.strip() for l in t.split('\n') if l.strip()]
        for l in lines:
            if pat.search(l): print('  p%d: %s'%(i+1,l[:170]))
