import pymupdf,sys,glob,os
base=sys.argv[1]; dpi=int(sys.argv[2]); specs=sys.argv[3:]
for s in specs:
    i,ps=s.split(':'); d=pymupdf.open(os.path.join(base,'files',i+'.bin'),filetype='pdf')
    for p in ps.split(','):
        n=len(d) if p=='L' else int(p)
        if n>len(d): continue
        o=os.path.join(base,'img','%s-p%d-%d.png'%(i,n,dpi)); d[n-1].get_pixmap(dpi=dpi).save(o); print(o)
