import json,sys
sys.stdout.reconfigure(encoding='utf-8')
L=json.load(open('D:/Research Website/08-Khoj/aaj-28/list-short.json',encoding='utf-8'))
for q in sys.argv[1:]:
    ws=[w for w in q.lower().split('+')]
    print('##',q)
    for r in L:
        s=' '.join(str(x) for x in r).lower()
        if all(w in s for w in ws): print('  ',' | '.join(str(x)[:110] for x in r))
