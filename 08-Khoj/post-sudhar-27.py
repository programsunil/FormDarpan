import json,re,glob
V=json.load(open("C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad/milao-verdicts.json",encoding="utf-8")); T="2026-12-27"
G=lambda s,f:[v for v in V if v["slug"]==s and v["field"].startswith(f) and v["right"]][0]["fix"].strip()
P={p[:-5]:json.load(open(p,encoding="utf-8")) for p in glob.glob("*.json")}; touched=set()
def rep(s,obj,k,a,b):
    assert obj[k].count(a)==1,(s,k,obj[k].count(a),a[:60]); obj[k]=obj[k].replace(a,b); touched.add(s)
RULE="Government of Bihar regular employees get 5 years of relaxation, only if they have not used up 5 chances across all BPSC exams since joining service (counted from after 12 December 2022). A certificate of the competent officer is required to claim the relaxation."
for s in ("bpsc-aedo-bharti-2026","bpsc-anveshan-utkhanan-padadhikari-2026","bpsc-jila-kala-sanskriti-padadhikari-2026","bpsc-krishi-vibhag-sahayak-nideshak-2026","bpsc-sandigdh-lekhya-parikshak-2026"):
    rep(s,P[s]["age"],"note","10 years for persons with disabilities, 5 years for regular employees of the Government of Bihar and 3 years + length of service for ex-servicemen (actual age must not be more than 57).","10 years for persons with disabilities and 3 years + length of service for ex-servicemen (actual age must not be more than 57). "+RULE)
assert P["bpsc-sandigdh-lekhya-parikshak-2026"]["age"]["note"]==G("bpsc-sandigdh-lekhya-parikshak-2026","age.note")
for s in ("bpsc-anveshan-utkhanan-padadhikari-2026","bpsc-jila-kala-sanskriti-padadhikari-2026"):
    P[s]["documents"].remove("EWS certificate, if EWS is claimed")
s="bpsc-krishi-vibhag-sahayak-nideshak-2026"; d=P[s]
rep(s,d,"body","Work will be counted only up to 26 November 2026.",G(s,"body")); d["faq"][1]["a"]=G(s,"faq 2")
d["age"]["note"]+=" Those working on contract in a similar post under the Government of Bihar get further relaxation of as many years as they have worked, but age must not be more than 60 on 1 August 2026."
s="bpsc-otr-kaise-kare"; d=P[s]; i=d["documents"].index("Aadhaar card"); d["documents"][i]=G(s,"documents (identity"); i=d["documents"].index("Computer or phone with a webcam"); d["documents"][i]=G(s,"documents (webcam")
rep(s,d,"body","Name, name of father and mother, date of birth, Aadhaar, PAN, driving licence, mobile number and e-mail. Fill these after matching them with the 10th certificate.",G(s,"body")); d["sources"].append({"name":"BPSC user manual (Hindi)","url":"https://bpsconline.bihar.gov.in/downloads/User_Manual_Hindi.pdf"})
s="bihar-board-inter-model-paper-2027"
for t in P[s]["tables"]:
    for r in t["rows"]:
        if r[0]=="Hindi (106/206/306)": r[0]=G(s,"Hindi"); touched.add(s)
s="bpsc-tre-4-exam-pattern"; d=P[s]; d["totalPosts"]=33320; d["title"]="BPSC TRE 4.0 Exam Pattern 2026: 33,320 posts, subjects and minimum marks"; rep(s,d,"summary","32,388","33,320"); d["age"]["note"]=G(s,"age.note")
rows=lambda f:json.loads(G(s,f)[len("rows:"):]); d["tables"][0]["rows"]=rows("Table: which"); d["tables"][4]["rows"]=rows("Table: class 9"); d["tables"][5]["rows"]=rows("Table: class 11")
d["otherDates"][0]=json.loads(G(s,"otherDates")); d["otherDates"][1]["text"]="Not announced yet (seen on 27 December)"
rep(s,d,"body","Advertisement 15/2026 writes **32,388** posts. The exam calendar of the Commission writes 33,320 against this exam. We have taken the number of the advertisement. The Commission has said that the number may go up or down.",G(s,"body: posts").split("\n",1)[1])
b=d["body"]; m=re.search(r"- The Commission will announce the posts of these subjects later:[^\n]*",b); d["body"]=b.replace(m.group(0),G(s,"body: these subjects")); rep(s,d,"body","## Exam date\nThe date box in the calendar of the Commission was empty up to 26 December 2026.","## The certificate date was not extended\nApplications were taken up to 3 November 2026, but the certificates of qualification, training, experience and teacher eligibility test must be dated on or before 26 October 2026. The advertisement says that the qualification date will not change even if the application date is extended.\n\n## Exam date\nThe date box in the calendar of the Commission was empty up to 27 December 2026.")
f=G(s,"links and"); a,c=f.split("\nAdd to sources:"); d["links"][1:1]=json.loads("["+a.split("Add:",1)[1]+"]"); d["sources"]+=json.loads("["+c+"]")
R=("SSC result page (the lists are found here)","https://ssc.gov.in/home/candidate-result")
for s in ("ssc-gd-constable-2026-medical-dv-list","ssc-mts-havaldar-2025-identity-verification","ssc-stenographer-2026-cbe-result","delhi-police-constable-2025-final-result"):
    l=[x for x in P[s]["links"] if x["url"].endswith("/home/notice-board")]; assert len(l)==1; l[0]["label"],l[0]["url"]=R; touched.add(s)
s="delhi-police-constable-2025-final-result"; d=P[s]; [x for x in d["links"] if x["url"]==R[1]][0]["label"]="Lists of selected and withheld candidates (SSC result page)"
f=G(s,"title"); d["title"]=re.search(r'title: "([^"]+)"',f).group(1); d["summary"]=re.search(r'summary: "([^"]+)"',f).group(1); q=re.findall(r'"([^"]+)"',f.split("body:",1)[1]); rep(s,d,"body",q[0],q[1]); d["tables"][0]["title"]=q[2]
s="jharkhand-paramedical-2026-result-counselling"; d=P[s]; f=G(s,"howTo").replace('\\"','“').replace('“Download“','“Download”')
d["howTo"][0]='Open the “Download” page of the JCECEB website. At the top are separate result PDFs for the inter level and the matric level. Open the PDF of your level and search your roll number. (The notice says there is a “Result” section, but up to the morning of 27 December the name of this exam was not there.)'
d["howTo"][1]='Open the link “Click Here for All Online Counselling - 2026” on the JCECEB home page, press “Click Here” against Para-Medical there and register.'
d["links"][0]={"kind":"result","label":"Result PDF (JCECEB Download page)","url":"https://jceceb.jharkhand.gov.in/Links/download.aspx","from":""}; d["links"].insert(1,{"kind":"other","label":"Online counselling (JCECEB)","url":"https://cap.jceceb.co.in/","from":""}); d["links"].append({"kind":"official","label":"JCECEB website","url":"https://jceceb.jharkhand.gov.in/","from":""}); touched.add(s)
n=0
for s,d in P.items():
    if d["status"]!="published": continue
    n+=1; d["checkedOn"]=T
    if s in touched: d["updatedOn"]=T
    open(s+".json","w",encoding="utf-8",newline="").write(json.dumps(d,ensure_ascii=False,indent=2)+"\n")
print(n,"compared;",len(touched),"changed",sorted(touched))
