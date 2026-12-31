import re,sys,html,json,datetime
sys.stdout.reconfigure(encoding="utf-8")
t=open("fja.html",encoding="utf-8",errors="replace").read()
rows=[];sec=""
for m in re.finditer(r"(?is)<h[2-4][^>]*>(.*?)</h[2-4]>|<tr[^>]*>(.*?)</tr>",t):
    if m.group(1) is not None: sec=re.sub(r"<[^>]+>|\s+"," ",m.group(1)).strip(); continue
    td=re.findall(r"(?is)<td[^>]*>(.*?)</td>",m.group(2)); 
    if len(td)<6: continue
    a=re.search(r'href="([^"]+)"',td[-1]); c=[re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",x))).strip() for x in td]
    rows.append([sec]+c+[a.group(1) if a else ""])
def d(s):
    m=re.search(r"(\d\d?)[-/.](\d\d?)[-/.](20\d\d)",s); 
    try: return datetime.date(int(m.group(3)),int(m.group(2)),int(m.group(1))) if m else None
    except ValueError: return None
print(len(rows))
json.dump(rows,open("fja-rows.json","w",encoding="utf-8"),ensure_ascii=False)
seen=set()
for r in rows:
    p=d(r[1]);l=d(r[6])
    if p and p>=datetime.date(2026,12,24) and (not l or l>=datetime.date(2026,12,28)):
        k=(r[2],r[3])
        if k in seen: continue
        seen.add(k); print(r[1][:5],"|",r[2],"|",r[3][:110],"|",r[5][:35],"|",r[6])
print(len(seen))
