import re,sys,html,subprocess
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
for f in ("dgme-recruitement","dgme-advertisement","dgme"):
    t=subprocess.run([sys.executable,"-I","txt.py",f+".html","x"],capture_output=True,text=True,encoding="utf-8").stdout.split("\n")
    for i,l in enumerate(t):
        if re.search(sys.argv[1],l,re.I) and not l.startswith("["):
            for k in t[i:i+6]:
                m=re.search(r"\[(https?://[^\]]+\.pdf)",k)
                if m:
                    if m.group(1) not in seen: seen.add(m.group(1)); print(l[:170],"|",m.group(1))
                    break
