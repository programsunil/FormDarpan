import sys,re,html,glob
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
for f in sorted(glob.glob("d-*.html")):
    h=open(f,encoding="utf-8",errors="replace").read()
    rows=[]
    for m in re.finditer(r'(?is)<a\b([^>]*?)href\s*=\s*["\']([^"\']+)["\']([^>]*)>(.*?)</a>',h):
        t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m.group(4)))).strip(); u=html.unescape(m.group(2))
        if not re.search(r'2026/(Nov|Dec)|2027/|\b(1[12])[./-]2026|recruit|vacanc|career|walk|नियुक्ति|नियोजन|विज्ञापन|साक्षात्कार|संविदा|भर्ती|नोटिस|notice',t+' '+u,re.I): continue
        if (t,u) in seen: continue
        seen.add((t,u)); rows.append((t[:200],u[:170]))
    print("==",f,len(rows))
    for t,u in rows:
        if re.search(r'recruit|vacanc|career|walk|appoint|engag|नियुक्ति|नियोजन|विज्ञापन|साक्षात्कार|संविदा|भर्ती|रिक्त|आवेदन|चयन|2026/Dec',t+u,re.I): print("  ",t,"->",u)
