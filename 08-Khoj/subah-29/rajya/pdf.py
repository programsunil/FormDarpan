import sys,pymupdf as fitz
sys.stdout.reconfigure(encoding='utf-8')
d=fitz.open(sys.argv[1]); a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else 5000
t=''.join(f'\n=== p{i+1}\n'+p.get_text() for i,p in enumerate(d)); print(len(d),'pages',len(t),'letters'); print(t[a:b])
