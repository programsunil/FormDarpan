import pymupdf,sys,re,concurrent.futures as c
sys.stdout.reconfigure(encoding='utf-8')
F='p/aishe-coll.pdf'
P=re.compile(r'mramc|gmckannauj|govtkannauj|govtmckannauj|brdmc|Mahamaya|MEDICAL COLLEGE[, ]+KANNAUJ|KANNAUJ MEDICAL|allopathic medical',re.I)
def run(a):
    d=pymupdf.open(F); o=[]
    for i in range(a[0],min(a[1],len(d))):
        t=d[i].get_text()
        for m in P.finditer(t): o.append((i+1,re.sub(r'\s+',' ',t[max(0,m.start()-200):m.end()+260])))
    return o
if __name__=='__main__':
    n=len(pymupdf.open(F)); print(n)
    s=n//12+1
    with c.ProcessPoolExecutor(6) as ex:
        for r in ex.map(run,[(k,k+s) for k in range(0,n,s)]):
            for x in r: print(x)
