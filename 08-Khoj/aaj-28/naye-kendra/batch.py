import json,re,subprocess,sys,os,concurrent.futures as cf
from urllib.parse import unquote,urlparse
sys.stdout.reconfigure(encoding="utf-8")
A,B=json.load(open("ana3.json",encoding="utf-8"))
want=r"aiimsbhubaneswar.*(advt-1-1|ACT-TRIAL|Advertisemnt)|ccrhindia.*(Vacancy|Adve|ooty|adv)|cus\.ac\.in|ignca.*24122026|iiim\.res|nitgoa.*8dec|nitt\.edu.*CIV_JRF|niperhajipur|itra\.ac|nitrd|spa\.ac\.in.*(Visiting|Inviting)|vmmc|niamt|nscd.*Eng\.-of-Sc|aiimsdeoghar.*(vrdl_recruitmentdec_2026|23122026)|aus\.ac\.in.*2026/12|nii\.res|ils\.res.*43-2026|iitdh|svnit.*(Data%20Analyst|TA%20Adv|DoAI_15)|sanskrit.*(Finance_Accounts|pdf_interview)|iift.*pop|neist.*11-2026|iimshillong|pondiuni.*ANRFPAIR|becil.*advt|csmcri|niist|ceeri|iiits\.ac|cimap|cuk\.ac|nesac|diat.*GDA|edcil.*0_0|cicr.*(Revised|IRMRA)|iimt|aiimsjammu|jcb|barc|iffco.*apprent"
U={}
for h,x,l in A+B:
    if re.search(want,l,re.I) and l.startswith("http"): U.setdefault(l,(h,x))
B2=[r for r in B]; print(len(U),flush=True)
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36"
json.dump(list(U),open("batch/urls.json","w"))
