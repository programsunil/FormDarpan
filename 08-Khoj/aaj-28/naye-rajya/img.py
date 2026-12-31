import sys,pymupdf
sys.stdout.reconfigure(encoding='utf-8')
d='D:/Research Website/08-Khoj/aaj-28/naye-rajya/t/'
n=sys.argv[1]; dpi=int(sys.argv[3]) if len(sys.argv)>3 else 100
D=pymupdf.open(d+n+'.pdf')
for p in sys.argv[2].split(','):
    i=int(p)-1
    if i<len(D):
        D[i].get_pixmap(dpi=dpi).save(f'{d}{n}-p{p}.png'); print(f'{d}{n}-p{p}.png',len(D))
