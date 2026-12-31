import re,html,sys,urllib.parse
s=open(sys.argv[1],encoding='utf8',errors='replace').read()
d={}
for m in re.findall(r'<input[^>]*type="hidden"[^>]*>',s):
    n=re.search(r'name="([^"]*)"',m); v=re.search(r'value="([^"]*)"',m)
    if n: d[html.unescape(n[1])]=html.unescape(v[1]) if v else ''
d['__EVENTTARGET']='ctl00$Main_Content$grdAdv_dtls$ctl02$btnDownload'; d['__EVENTARGUMENT']=''
open(sys.argv[2],'w').write(urllib.parse.urlencode(d)); print(len(d),list(d)[:12])
