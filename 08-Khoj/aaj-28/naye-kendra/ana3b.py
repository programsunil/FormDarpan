import json,re,sys
from urllib.parse import unquote
sys.stdout.reconfigure(encoding="utf-8")
S=json.load(open("sweep3-out.json",encoding="utf-8")); V=json.load(open("../../../02-Website/content/vacancies.json",encoding="utf-8")); V=V if isinstance(V,list) else next(x for x in V.values() if isinstance(x,list))
b=lambda u:re.sub(r"[^a-z0-9]","",unquote(unquote(u or "")).split("#")[0].split("?")[0].rstrip("/").split("/")[-1].lower())
full=lambda u:re.sub(r"[^a-z0-9]","",unquote(unquote(u or "")).lower().replace("www.","").replace("http:","https:"))
kb={b(r["notice"]) for r in V}|{full(r["notice"]) for r in V}
advs={re.sub(r"[^a-z0-9]","",(r["advt"] or "").lower()) for r in V}; advs={a for a in advs if len(a)>=8}
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
J=re.compile(r"recruit|vacan|engage|walk.?in|interview|application|advert|advt|post of|posts? |position|apprent|fellow|JRF|SRF|consultant|scientist|officer|resident|professor|faculty|\u092d\u0930\u094d\u0924\u0940|\u092a\u0926 |hiring|project (ass|sta|eng)|trainee|technic",re.I)
N=re.compile(r"\bresults?\b|answer key|admit card|short.?list|provisional|syllabus|convocation|workshop|seminar|conference|symposium|webinar|admission|selected|select list|call letter|eligib|corrigend|addendum|extension|postpone|cancel|schedule|tender|quotation|ph\.?d|annual report|training|summer|intern\b|internship|newsletter|minutes|gradation|seniority|office order|transfer|holiday|recommended|merit|disclosure|policy|deputation|expression of interest|eoi|auction|certificate|panel|promotion|roster|notice regarding|screening|document verif|written test|exam",re.I)
A=[];B=[]
for s in S:
    seen=set()
    for p,x,l in s.get("links",[]):
        if l in seen: continue
        seen.add(l); t=x+" "+unquote(l)
        if b(l) in kb or full(l) in kb: continue
        m=re.search(r"(?<!\d)(179[89]\d{6})(\d{3})?(?!\d)",l); fresh=(m and int(m.group(1))>=1798140000) or re.search(r"(?<!\d)(2[5678])[-_.]?12[-_.]?(20)?26(?!\d)|2026[-_/]?12[-_/]?(2[5678])(?!\d)|(2[5678])[-_ ]?dec[a-z]*[-_ ]?(20)?26",unquote(l),re.I)
        if fresh and not re.search(r"tender|gem-?bid",t,re.I): A.append((s["h"],x[:170],l[:210]))
        elif re.search(r"2026[/_-]?12(?!\d)|/2026/dec|1797[3-9]\d{5}|179[78]\d{6}|dec[a-z]*[-_ ]?2026|2212|2312|2412|2112",unquote(l),re.I) and J.search(t) and not N.search(t): B.append((s["h"],x[:170],l[:210]))
kn=lambda x:any(a in re.sub(r"[^a-z0-9]","",x.lower()) for a in advs)
A=[r for r in A if not kn(r[1])]; B=[r for r in B if not kn(r[1])]
json.dump([A,B],open("ana3.json","w",encoding="utf-8"),ensure_ascii=False)
w=sys.argv[1]; L=A if w=="A" else B
print(len(A),len(B))
for h,x,l in L[int(sys.argv[2]):int(sys.argv[3])]: print(h,"|",re.sub(r"\s+"," ",x),"|",l)
