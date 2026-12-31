import pymupdf,sys,re
sys.stdout.reconfigure(encoding='utf-8')
d=pymupdf.open('p/aishe-coll.pdf')
for i in range(int(sys.argv[1]),int(sys.argv[2])):
    t=re.sub(r'\s+',' ',d[i].get_text())
    if 'Kannauj' in t or 'KANNAUJ' in t:
        for m in re.finditer(r'gmck|Allopath|tirwa.{0,60}209732|www\.g[a-z ]*kannauj',t,re.I): print(i+1,t[max(0,m.start()-230):m.end()+200]); 
print('ok')
