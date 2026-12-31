import sys,pymupdf as fitz
sys.stdout.reconfigure(encoding='utf-8')
d=fitz.open(sys.argv[1]); print('PAGES',len(d))
a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else 3
for i in range(a,min(b,len(d))):
    t=d[i].get_text(); print('--- p',i+1,len(t)); print(t[:int(sys.argv[4]) if len(sys.argv)>4 else 3500])
