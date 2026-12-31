import sys,pymupdf as fitz
fitz.TOOLS.mupdf_display_errors(False)
d='D:/Research Website/08-Khoj/aaj-28/rajya-uttar/t/'
for a in sys.argv[1:]:
    n,p=a.split(':'); D=fitz.open(d+n+'.pdf')
    for q in p.split(','):
        q=int(q); 
        if q<=len(D): D[q-1].get_pixmap(dpi=100).save(f'{d}{n}-p{q}.png')
    print(n,len(D),len(''.join(x.get_text() for x in D)))
