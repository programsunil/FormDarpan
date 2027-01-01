import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
x=json.load(open('D:/Research Website/08-Khoj/aaj-28/naye-rajya/wide-out.json',encoding='utf-8'))
# Devanagari letters below are escaped: Hindi month names
M=r'(?:12|dec(?:ember)?|\u0926\u093f\u0938\u0902\u092c\u0930|\u0926\u093f\u0938\u092e\u094d\u092c\u0930)'
DAY=re.compile(r'(?<!\d)2[678](?:st|nd|rd|th)?[-/._ ,]*'+M+r'[-/._ ,]*(?:20)?26(?!\d)|dec(?:ember)?\.? ?2[678](?:st|nd|rd|th)?,? ?2026|2026[-/._]?12[-/._]?2[678]',re.I)
# Escaped letters: words for recruitment, appointment, vacancy, interview, advertisement, post and contract in Hindi and other Indian languages
JOB=re.compile(r'recruit|vacan|career|walk.?in|interview|advert|employment|engagement|bharti|jobs?\b|posts? of|apply|applicat|assistant|professor|\u092d\u0930\u094d\u0924\u0940|\u092d\u0930\u0924\u0940|\u0928\u093f\u092f\u0941\u0915\u094d\u0924\u093f|\u0930\u093f\u0915\u094d\u0924|\u0938\u093e\u0915\u094d\u0937\u093e\u0924\u094d\u0915\u093e\u0930|\u0935\u093f\u091c\u094d\u091e\u093e\u092a\u0928|\u092a\u0926|\u0aad\u0ab0\u0aa4\u0ac0|\u0ca8\u0cc7\u0cae\u0c95\u0cbe\u0ca4\u0cbf|\u0ba8\u0bbf\u0baf|\u0bb5\u0bc7\u0bb2\u0bc8|\u0c09\u0c26\u0c4d\u0c2f\u0c4b\u0c17|\u0c28\u0c3f\u0c2f\u0c3e\u0c2e\u0c15|\u09a8\u09bf\u09af\u09bc\u09cb\u0997|\u0b28\u0b3f\u0b2f\u0b41\u0b15\u0b4d\u0b24\u0b3f|\u0d28\u0d3f\u0d2f\u0d2e\u0d28',re.I)
# Escaped Hindi: "last updated" and "nivida" (tender)
SKIP=re.compile(r'last (updated?|modified)|page updated|visitor|updated on|\u0905\u0902\u0924\u093f\u092e \u0905|tender|e-?tender|\u0928\u093f\u0935\u093f\u0926\u093e|result|admit card|answer key|merit list|updated:|today',re.I)
seen=set();n=0
for e in x['out']:
    L=e['lines'];pr=[]
    for i,l in enumerate(L):
        if DAY.search(l) and not SKIP.search(l):
            ctx=' // '.join(L[max(0,i-1):i+2])
            if JOB.search(ctx): pr.append(ctx[:420])
    pr=[p for p in pr if (e['h'],p[:120]) not in seen]
    for p in pr: seen.add((e['h'],p[:120]))
    if pr:
        print('##',e['h'],e['st'],e['u'][:110])
        for p in pr[:6]: print('    ',p); n+=1
print(n,len(x['out']),len(x['bad']))
