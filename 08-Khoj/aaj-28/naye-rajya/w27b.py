import json,re,sys,collections
from urllib.parse import urlparse
sys.stdout.reconfigure(encoding='utf-8')
x=json.load(open('D:/Research Website/08-Khoj/aaj-28/naye-rajya/wide27-out.json',encoding='utf-8'))
V=json.load(open('D:/Research Website/02-Website/content/vacancies.json',encoding='utf-8'))
V=next(v for v in V.values() if isinstance(v,list) and len(v)>1000)
base=lambda h: re.sub(r'^www\.','',h or '')
by=collections.defaultdict(set); names=collections.defaultdict(set)
for r in V:
    for k in('notice','apply'):
        h=base(urlparse(r.get(k) or '').hostname)
        d='.'.join(h.split('.')[-3:]) if h.endswith(('.ac.in','.gov.in','.nic.in','.res.in','.org.in','.edu.in','.co.in')) else '.'.join(h.split('.')[-2:])
        by[d].add(r['applyEnd'])
# Devanagari letters below are escaped: Hindi month names
mon={'jan':1,'feb':2,'\u091c\u0928\u0935\u0930\u0940':1,'\u092b\u0930\u0935\u0930\u0940':2}
# Devanagari letters below are escaped: Hindi month names
P1=re.compile(r'(?<!\d)(\d{1,2})(?:st|nd|rd|th)?[-/._ ,]*(0?[12]|jan(?:uary)?|feb(?:ruary)?|\u091c\u0928\u0935\u0930\u0940|\u092b\u0930\u0935\u0930\u0940)[-/._ ,]*2027(?!\d)',re.I)
P2=re.compile(r'(jan|feb)[a-z]*\.? ?(\d{1,2})(?:st|nd|rd|th)?,? ?2027',re.I); P3=re.compile(r'2027-(0[12])-(\d\d)')
def dates(l):
    o=set()
    for d,m in P1.findall(l):
        m=m.lower(); m=int(m) if m.isdigit() else mon.get(m[:3],mon.get(m)); 
        if m and 1<=int(d)<=31:o.add(f'2027-{m:02d}-{int(d):02d}')
    for m,d in P2.findall(l): o.add(f'2027-{mon[m.lower()]:02d}-{int(d):02d}')
    for m,d in P3.findall(l): o.add(f'2027-{m}-{d}')
    return o
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
JOB=re.compile(r'recruit|vacan|career|walk.?in|interview|advert|engagement of|bharti|jobs?\b|posts? of|assistant|professor|fellow|associate|officer|engineer|teacher|faculty|nurse|staff|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0930\u093f\u0915\u094d\u0924|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u092a\u0926|\u0aad\u0ab0\u0aa4\u0ac0|\u0ca8\u0cc7\u0cae\u0c95\u0cbe\u0ca4\u0cbf|\u0ba8\u0bbf\u0baf\u0bae\u0ba9|\u0bb5\u0bc7\u0bb2\u0bc8|\u0c28\u0c3f\u0c2f\u0c3e\u0c2e\u0c15|\u09a8\u09bf\u09af\u09bc\u09cb\u0997|\u0b28\u0b3f\u0b2f\u0b41\u0b15\u0b4d\u0b24\u0b3f|\u0d28\u0d3f\u0d2f\u0d2e\u0d28',re.I)
# Escaped Hindi word "nivida" (tender)
BAD=re.compile(r'tender|\u0928\u093f\u0935\u093f\u0926\u093e|quotation|admission|holiday|semester|exam(?:ination)? schedule|date sheet|result|hall ticket|admit card|bid |auction|conference|workshop|seminar|symposium|training programme|convocation|scholarship|ph\.? ?d\.? (?:admission|entrance)|webinar|roster|causelist|cause list|budget|vacation|e-auction',re.I)
seen=set(); n=0
CEN=re.compile(r'iit|nit[a-z]{0,3}\.|aiims|icar|csir|esic|(^|\.)du\.ac|iim|iiser|nic\.in$|res\.in$|niper|tmc|actrec|jipmer|pgimer|nitttr|isro|drdo|gov\.in$(?<!x)|itiltd|goashipyard|mazagon|grse|sail|bel-|hal-|imu\.|spa\.ac|cusb|cuj\.|cup\.|curaj|cuh\.|cug\.|bhu\.|jnu|allduniv|amu\.|niser|nbrc|svnit|mnnit|manit|vnit|rgipt|nfsu|ggu|hnbgu|uohyd|efluni|nimhans|sgpgi(?!)|iiit',re.I)
STG=re.compile(r'(bihar|up|uk|cg|mp|rajasthan|haryana|punjab|hp|jk|delhi|jharkhand|wb|odisha|assam|kerala|tn|karnataka|telangana|ap|gujarat|maharashtra|goa|sikkim|tripura|manipur|meghalaya|mizoram|nagaland|arunachal[a-z]*|cgstate|py|chd|andaman|ladakh)\.(gov|nic)\.in$',re.I)
for e in x['out']:
    if CEN.search(e['h']) and not STG.search(e['h']): continue
    h=base(e['h']); d='.'.join(h.split('.')[-3:]) if h.endswith(('.ac.in','.gov.in','.nic.in','.res.in','.org.in','.edu.in','.co.in')) else '.'.join(h.split('.')[-2:])
    pr=[];L=e['lines']
    for i,l in enumerate(L):
        ds=dates(l)
        if not ds: continue
        ctx=' // '.join(L[max(0,i-2):i+2])
        if ds & by[d]: continue
        if not JOB.search(ctx) or BAD.search(l) : continue
        k=(d,l[:100])
        if k in seen: continue
        seen.add(k); pr.append((sorted(ds),ctx))
    if pr:
        print('##',e['h'],e['st'],e['u'][:100],'| have:',sorted(z for z in by[d] if z>'2026-12-27')[:8])
        for ds,c in pr[:7]: print('   ',ds[:3],c[:380]); n+=1
print(n,len(x['out']))
