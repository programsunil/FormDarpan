# Assam sites: menu links of kind document + document-details with dates
import sys,re,html
sys.stdout.reconfigure(encoding="utf-8")
for f in sys.argv[1:]:
    s=open('html/'+f+'.html',encoding='utf-8',errors='replace').read()
    print('=====',f, re.findall(r'<title>(.*?)</title>',s,re.S)[:1])
    seen=set()
    for m in re.finditer(r'<a[^>]+href="([^"]*(?:/document/|document-details|sites/default/files|recruit|career|notice|event)[^"]*)"[^>]*>(.*?)</a>',s,re.S|re.I):
        t=re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',html.unescape(m[2]))).strip(); k=(m[1],t)
        if k in seen or re.search(r'\.(png|jpe?g|svg|css|ico)',m[1]): continue
        seen.add(k); print('  ',t[:170],'->',m[1][:170])
