# rec.py name ... : only lines that carry a date from 23 Dec 2026 on (or upload path of such a day), with neighbours
import sys,re
sys.argv,names=[sys.argv[0],'x','0','0'],sys.argv[1:]
import io,contextlib
src=open('D:/Research Website/08-Khoj/aaj-28/naye-rajya/txt.py',encoding='utf-8').read().split("n=sys.argv[1]")[0]
exec(src)
M='(?:12|dec(?:ember)?|दिसंबर|दिसम्बर|ડિસેમ્બર)'
J='(?:0?1|0?2|jan(?:uary)?|feb(?:ruary)?|जनवरी|फरवरी)'
pat=re.compile(r'(?<!\d)2[4-8](?:st|nd|rd|th)?[-/._ ,]*'+M+r'[-/._ ,]*(?:20)?26(?!\d)|dec(?:ember)?\.? ?2[4-8](?:st|nd|rd|th)?,? ?2026|2026[-/._]?12[-/._]?2[4-8]|(?<!\d)\d{1,2}(?:st|nd|rd|th)?[-/._ ,]*'+J+r'[-/._ ,]*(?:20)?27(?!\d)|jan(?:uary)?\.? ?\d{1,2},? ?2027',re.I)
import os
for n in names:
    p=d+n+'.html'
    if not os.path.exists(p): print('##',n,'MISSING'); continue
    L=h(p).split('\n'); keep=set()
    for i,l in enumerate(L):
        if pat.search(l): keep.update(range(max(0,i-2),min(len(L),i+2)))
    print(f'## {n} lines {len(L)} hits {len(keep)}')
    last=-2; out=0
    for i in sorted(keep):
        if out>60: print('...more'); break
        if i!=last+1: print('  --')
        print('  ',L[i][:260]); last=i; out+=1
