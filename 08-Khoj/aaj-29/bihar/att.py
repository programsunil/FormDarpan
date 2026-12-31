import re,glob,subprocess,sys
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("r-n[12]*.txt")):
    n=re.search(r'r-n(\d+)',f).group(1); seen=set()
    for u in re.findall(r'-> (https://iitp\.ac\.in/media/\S+)',open(f,encoding="utf-8").read()):
        b=u.split('?')[0].split('/')[-1]
        if b in seen or not b.lower().endswith('.pdf'): continue
        seen.add(b); o=f"iitp-{n}-{b[:60]}".replace('.pdf','')+'.pdf'
        r=subprocess.run(["curl","-sSL","-m","30","-A","Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36","-o",o,"-w","%{http_code} %{size_download}",u],capture_output=True,text=True); print(o,r.stdout,r.stderr[:100])
