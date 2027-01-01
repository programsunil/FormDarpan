import json,re,sys,collections
from urllib.parse import urlparse,unquote
sys.stdout.reconfigure(encoding='utf-8')
MY={'bihar','uttar-pradesh','jharkhand','madhya-pradesh','rajasthan','delhi','haryana','uttarakhand','chhattisgarh','punjab','himachal-pradesh','chandigarh','jammu-kashmir','ladakh'}
A=[json.load(open('../naye-rajya/'+f,encoding='utf-8')) for f in('wide-out.json','wide27-out.json')]
V=json.load(open('D:/Research Website/02-Website/content/vacancies.json',encoding='utf-8'))
V=next(v for v in V.values() if isinstance(v,list) and len(v)>1000)
base=lambda h: re.sub(r'^www\.','',h or '')
by=collections.defaultdict(set); urls=set()
def dom(h):
    h=base(h)
    return '.'.join(h.split('.')[-3:]) if h.endswith(('.ac.in','.gov.in','.nic.in','.res.in','.org.in','.edu.in','.co.in')) else '.'.join(h.split('.')[-2:])
for r in V:
    for k in('notice','apply'):
        u=r.get(k) or ''; by[dom(urlparse(u).hostname)].add(r['applyEnd']); urls.add(unquote(u).rstrip('/').split('/')[-1].lower())
# Devanagari letters below are escaped: Hindi month names
mon=dict(jan=1,feb=2,mar=3,apr=4,may=5,jun=6,jul=7,aug=8,sep=9,oct=10,nov=11,dec=12); mon.update({'\u091c\u0928\u0935\u0930\u0940':1,'\u092b\u0930\u0935\u0930\u0940':2,'\u0926\u093f\u0938\u0902\u092c\u0930':12,'\u0926\u093f\u0938\u092e\u094d\u092c\u0930':12})
# Devanagari letters below are escaped: Hindi month names
P=re.compile(r'(?<!\d)(\d{1,2})\s?(?:st|nd|rd|th)?[-/._ ,]*(\d{1,2}|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|dec(?:ember)?|\u091c\u0928\u0935\u0930\u0940|\u092b\u0930\u0935\u0930\u0940|\u0926\u093f\u0938\u0902\u092c\u0930|\u0926\u093f\u0938\u092e\u094d\u092c\u0930)[-/._ ,]*(20\d\d|2[67])(?!\d)',re.I)
P2=re.compile(r'(jan|feb|dec)[a-z]*\.? ?(\d{1,2})(?:st|nd|rd|th)?,? ?(20\d\d)',re.I); P3=re.compile(r'(20\d\d)-(\d\d)-(\d\d)')
def dates(l):
    o=set()
    for d,m,y in P.findall(l):
        m=m.lower(); m=int(m) if m.isdigit() else mon.get(m[:3],mon.get(m)); y=int(y)+(2000 if len(y)==2 else 0)
        if m and 1<=int(d)<=31 and 1<=m<=12:o.add(f'{y}-{m:02d}-{int(d):02d}')
    for m,d,y in P2.findall(l): o.add(f'{y}-{mon[m.lower()]:02d}-{int(d):02d}')
    for y,m,d in P3.findall(l): o.add(f'{y}-{m}-{d}')
    return {x for x in o if x>='2026-12-28' and x<'2027-12-31'}
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
JOB=re.compile(r'recruit|vacan|career|walk.?in|interview|advert|engag|bharti|jobs?\b|posts? |assistant|professor|fellow|associate|officer|engineer|teacher|faculty|nurse|staff|apprentic|resident|consultant|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0930\u093f\u0915\u094d\u0924|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u092a\u0926|\u0938\u0902\u0935\u093f\u0926\u093e|\u091a\u092f\u0928',re.I)
# Escaped Hindi word "nivida" (tender)
BAD=re.compile(r'tender|\u0928\u093f\u0935\u093f\u0926\u093e|quotation|admission|holiday|semester|exam(?:ination)? schedule|date sheet|hall ticket|admit card|bid |auction|conference|workshop|seminar|symposium|convocation|scholarship|webinar|roster|cause ?list|budget|vacation|counsel+ing',re.I)
mode=sys.argv[1]; seen=set(); n=0
if mode=='dates':
  for x in A:
    for e in x['out']:
        if not set(e['st'])&MY: continue
        d=dom(e['h']);L=e['lines'];pr=[]
        for i,l in enumerate(L):
            ds=dates(l)
            if not ds or ds & by[d]: continue
            ctx=' // '.join(L[max(0,i-2):i+2])
            if not JOB.search(ctx) or BAD.search(l): continue
            k=(d,l[:90])
            if k in seen: continue
            seen.add(k); pr.append((sorted(ds),ctx))
        if pr:
            print('##',e['h'],e['u'][:90],'| have:',sorted(z for z in by[d] if z>'2026-12-27')[:8])
            for ds,c in pr[:9]: print('   ',ds[:3],c[:300]); n+=1
else:
  for x in A:
    for u,ls in x['links'].items():
        h=urlparse(u).hostname or ''
        st=next((set(e['st']) for y in A for e in y['out'] if e['h']==h),set())
        if not st&MY: continue
        for t,a in ls:
            if BAD.search(t) or not JOB.search(t): continue
            f=unquote(a).rstrip('/').split('/')[-1].lower()
            if f in urls or a in seen: continue
            if not re.search(r'2026/12|dec|12[-_.]?20?26|2612|122026|(2[0-9])[-_./ ]12[-_./ ]|1797|1798',a+' '+t,re.I): continue
            seen.add(a); print(h,'|',t[:170],'|',a[:200]); n+=1
print(n)
