import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
x=json.load(open('D:/Research Website/08-Khoj/aaj-28/naye-rajya/wide-out.json',encoding='utf-8'))
M=r'(?:12|dec(?:ember)?|दिसंबर|दिसम्बर)'
DAY=re.compile(r'(?<!\d)2[678](?:st|nd|rd|th)?[-/._ ,]*'+M+r'[-/._ ,]*(?:20)?26(?!\d)|dec(?:ember)?\.? ?2[678](?:st|nd|rd|th)?,? ?2026|2026[-/._]?12[-/._]?2[678]',re.I)
JOB=re.compile(r'recruit|vacan|career|walk.?in|interview|advert|employment|engagement|bharti|jobs?\b|posts? of|apply|applicat|assistant|professor|भर्ती|भरती|नियुक्ति|रिक्त|साक्षात्कार|विज्ञापन|पद|ભરતી|ನೇಮಕಾತಿ|நிய|வேலை|ఉద్యోగ|నియామక|নিয়োগ|ନିଯୁକ୍ତି|നിയമന',re.I)
SKIP=re.compile(r'last (updated?|modified)|page updated|visitor|updated on|अंतिम अ|tender|e-?tender|निविदा|result|admit card|answer key|merit list|updated:|today',re.I)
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
