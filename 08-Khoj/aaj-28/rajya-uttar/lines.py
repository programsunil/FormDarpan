import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
A=[json.load(open('../naye-rajya/'+f,encoding='utf-8')) for f in('wide-out.json','wide27-out.json')]
h,pat=sys.argv[1],re.compile(sys.argv[2],re.I); seen=set()
for x in A:
    for e in x['out']:
        if h in e['h']:
            for l in e['lines']:
                if pat.search(l) and l not in seen: seen.add(l); print(e['u'][:80],'|',l[:int(sys.argv[3]) if len(sys.argv)>3 else 260])
