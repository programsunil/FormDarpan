import sys,re,html,glob
sys.stdout.reconfigure(encoding="utf-8")
seen=set()
for f in sorted(glob.glob("d-*.html")):
    h=open(f,encoding="utf-8",errors="replace").read()
    rows=[]
    for m in re.finditer(r'(?is)<a\b([^>]*?)href\s*=\s*["\']([^"\']+)["\']([^>]*)>(.*?)</a>',h):
        t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m.group(4)))).strip(); u=html.unescape(m.group(2))
        # Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages, and "notice"
        if not re.search(r'2026/(Nov|Dec)|2027/|\b(1[12])[./-]2026|recruit|vacanc|career|walk|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0928\u093f\u092f\u094b\u091c\u0928|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0938\u0902\u0935\u093f\u0926\u093e|\u092d\u0930\u094d\u0924\u0940|\u0928\u094b\u091f\u093f\u0938|notice',t+' '+u,re.I): continue
        if (t,u) in seen: continue
        seen.add((t,u)); rows.append((t[:200],u[:170]))
    print("==",f,len(rows))
    for t,u in rows:
        # Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
        if re.search(r'recruit|vacanc|career|walk|appoint|engag|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0928\u093f\u092f\u094b\u091c\u0928|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0938\u0902\u0935\u093f\u0926\u093e|\u092d\u0930\u094d\u0924\u0940|\u0930\u093f\u0915\u094d\u0924|\u0906\u0935\u0947\u0926\u0928|\u091a\u092f\u0928|2026/Dec',t+u,re.I): print("  ",t,"->",u)
