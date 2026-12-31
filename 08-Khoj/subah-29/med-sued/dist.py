import re,html,sys,glob,datetime,json
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8")); S=json.dumps(L,ensure_ascii=False)
for f in sorted(glob.glob("p/d-*.html")):
    b=open(f,encoding="utf-8",errors="replace").read()
    for r in re.findall(r"<tr.*?</tr>",b,re.S):
        t=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",r))).strip()
        D=[datetime.date(int(c),int(m),int(a)) for a,m,c in re.findall(r"\b(\d\d)/(\d\d)/(20\d\d)\b",t)]
        if not D or max(D)<datetime.date(2026,12,29): continue
        u=re.findall(r'href="([^"]+\.pdf)"',r)
        inlist=any(x.split("/")[-1] in S for x in u)
        print(("IN  " if inlist else "NEW "),f[4:-5],"|",t[:210],"|",[x[-24:] for x in u][:3])
