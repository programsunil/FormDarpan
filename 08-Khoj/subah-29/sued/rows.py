import re,sys,html
sys.stdout.reconfigure(encoding="utf-8")
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
rx=re.compile(sys.argv[2])
for tr in re.findall(r'<tr\b.*?</tr>',s,re.S|re.I):
    c=[re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',html.unescape(x))).strip() for x in re.findall(r'<t[dh]\b.*?</t[dh]>',tr,re.S|re.I)]
    h=re.findall(r'href=["\']([^"\']+\.pdf)',tr)
    t=' | '.join(c)
    if rx.search(t): print(t[:260],'=>',h[:3])
