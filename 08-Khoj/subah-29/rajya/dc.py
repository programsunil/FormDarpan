import glob,re,html,sys
sys.stdout.reconfigure(encoding='utf-8')
for f in sorted(glob.glob('dc-*.html')):
    t=open(f,encoding='utf-8',errors='replace').read()
    t=re.sub(r'<(script|style)\b.*?</\1>',' ',t,flags=re.S|re.I)
    rows=[]
    for tr in re.findall(r'<tr\b.*?</tr>',t,re.S|re.I):
        u=re.findall(r'href=["\']([^"\']+\.pdf[^"\']*)',tr)
        c=[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',x))).strip() for x in re.findall(r'<td\b.*?</td>',tr,re.S|re.I)]
        if c: rows.append(' | '.join(x[:200] for x in c[:5])+'  '+(u[0] if u else ''))
    new=[r for r in rows if re.search(r'(1[012]/2026|0[123]/2027)',r)]
    print('==',f,len(rows),'rows; no table' if not rows else ''); 
    for r in (new or rows[:2]): print('   ',r[:420])
