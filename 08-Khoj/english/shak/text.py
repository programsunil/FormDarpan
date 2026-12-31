import sys, pymupdf, glob, os
sys.stdout.reconfigure(encoding="utf-8")
N="D:/Research Website/08-Khoj/nayi-post/notice/"
fs=sorted(glob.glob("notice/*.pdf"))+[N+x for x in ["rrc-wr-act-apprentice-02-2026.pdf","rrc-wr-act-apprentice-02-2026-hindi.pdf","rpcau-kvk-sms-2026.pdf","iitd-rectt-03-2026.pdf"]]
for f in fs:
    d=pymupdf.open(f); out=[]; c=[]
    for i,p in enumerate(d):
        t=p.get_text(sort=True); c.append(len(t)); out.append(f"\n=====PAGE {i+1}=====\n"+t)
    b=os.path.basename(f)[:-4]
    open(f"text/{b}.txt","w",encoding="utf-8").write("".join(out))
    print(b,len(d),c)
