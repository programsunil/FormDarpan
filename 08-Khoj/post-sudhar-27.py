import json,re,glob
V=json.load(open("C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad/milao-verdicts.json",encoding="utf-8")); T="2026-12-27"
G=lambda s,f:[v for v in V if v["slug"]==s and v["field"].startswith(f) and v["right"]][0]["fix"].strip()
P={p[:-5]:json.load(open(p,encoding="utf-8")) for p in glob.glob("*.json")}; touched=set()
def rep(s,obj,k,a,b):
    assert obj[k].count(a)==1,(s,k,obj[k].count(a),a[:60]); obj[k]=obj[k].replace(a,b); touched.add(s)
RULE="बिहार सरकार के नियमित कर्मचारी को 5 साल की छूट, सिर्फ तब जब नौकरी में आने के बाद BPSC की सभी परीक्षाएँ मिलाकर 5 मौके पूरे न हुए हों (गिनती 12 दिसंबर 2022 के बाद से)। छूट लेने पर सक्षम अधिकारी का प्रमाणपत्र ज़रूरी है।"
for s in ("bpsc-aedo-bharti-2026","bpsc-anveshan-utkhanan-padadhikari-2026","bpsc-jila-kala-sanskriti-padadhikari-2026","bpsc-krishi-vibhag-sahayak-nideshak-2026","bpsc-sandigdh-lekhya-parikshak-2026"):
    rep(s,P[s]["age"],"note","दिव्यांग को 10 साल, बिहार सरकार के नियमित कर्मचारी को 5 साल और भूतपूर्व सैनिक को 3 साल + सेवा की अवधि की छूट (असली उम्र 57 से ज़्यादा न हो)।","दिव्यांग को 10 साल और भूतपूर्व सैनिक को 3 साल + सेवा की अवधि की छूट (असली उम्र 57 से ज़्यादा न हो)। "+RULE)
assert P["bpsc-sandigdh-lekhya-parikshak-2026"]["age"]["note"]==G("bpsc-sandigdh-lekhya-parikshak-2026","age.note")
for s in ("bpsc-anveshan-utkhanan-padadhikari-2026","bpsc-jila-kala-sanskriti-padadhikari-2026"):
    P[s]["documents"].remove("EWS प्रमाणपत्र, अगर EWS का दावा है")
s="bpsc-krishi-vibhag-sahayak-nideshak-2026"; d=P[s]
rep(s,d,"body","काम 26 नवंबर 2026 तक का ही गिना जाएगा।",G(s,"body")); d["faq"][1]["a"]=G(s,"faq 2")
d["age"]["note"]+=" बिहार सरकार में ऐसे ही पद पर संविदा पर काम कर रहे लोगों को उतने साल की और छूट है जितने साल काम किया, पर 1 अगस्त 2026 को उम्र 60 से ज़्यादा न हो।"
s="bpsc-otr-kaise-kare"; d=P[s]; i=d["documents"].index("आधार कार्ड"); d["documents"][i]=G(s,"documents (पहचान"); i=d["documents"].index("वेबकैम वाला कंप्यूटर या फोन"); d["documents"][i]=G(s,"documents (वेबकैम")
rep(s,d,"body","नाम, पिता और माता का नाम, जन्मतिथि, आधार, पैन, ड्राइविंग लाइसेंस, मोबाइल नंबर और ईमेल। इन्हें 10वीं के प्रमाणपत्र से मिलाकर भरें।",G(s,"body")); d["sources"].append({"name":"BPSC का यूज़र मैनुअल (हिंदी)","url":"https://bpsconline.bihar.gov.in/downloads/User_Manual_Hindi.pdf"})
s="bihar-board-inter-model-paper-2027"
for t in P[s]["tables"]:
    for r in t["rows"]:
        if r[0]=="हिंदी (106/206/306)": r[0]=G(s,"हिंदी"); touched.add(s)
s="bpsc-tre-4-exam-pattern"; d=P[s]; d["totalPosts"]=33320; d["title"]="BPSC TRE 4.0 Exam Pattern 2026: 33,320 पद, विषय और न्यूनतम अंक"; rep(s,d,"summary","32,388","33,320"); d["age"]["note"]=G(s,"age.note")
rows=lambda f:json.loads(G(s,f)[len("rows:"):]); d["tables"][0]["rows"]=rows("टेबल: किस"); d["tables"][4]["rows"]=rows("टेबल: कक्षा 9"); d["tables"][5]["rows"]=rows("टेबल: कक्षा 11")
d["otherDates"][0]=json.loads(G(s,"otherDates")); d["otherDates"][1]["text"]="अभी घोषित नहीं (27 दिसंबर को देखा)"
rep(s,d,"body","विज्ञापन 15/2026 में **32,388** पद लिखे हैं। आयोग के परीक्षा कैलेंडर में इसी परीक्षा के आगे 33,320 लिखा है। हमने विज्ञापन वाली संख्या ली है। आयोग ने कहा है कि संख्या घट-बढ़ सकती है।",G(s,"body: पदों").split("\n",1)[1])
b=d["body"]; m=re.search(r"- इन विषयों के पद आयोग बाद में बताएगा:[^\n]*",b); d["body"]=b.replace(m.group(0),G(s,"body: इन विषयों")); rep(s,d,"body","## परीक्षा की तारीख\nआयोग के कैलेंडर में तारीख का खाना 26 दिसंबर 2026 तक खाली था।","## प्रमाणपत्र की तारीख नहीं बढ़ी\nआवेदन 3 नवंबर 2026 तक लिए गए, पर योग्यता, ट्रेनिंग, अनुभव और शिक्षक पात्रता परीक्षा के प्रमाणपत्र 26 अक्टूबर 2026 तक के बने होने चाहिए। विज्ञापन में लिखा है कि आवेदन की तारीख बढ़ने पर भी योग्यता की तारीख नहीं बदलेगी।\n\n## परीक्षा की तारीख\nआयोग के कैलेंडर में तारीख का खाना 27 दिसंबर 2026 तक खाली था।")
f=G(s,"links और"); a,c=f.split("\nsources में जोड़ें:"); d["links"][1:1]=json.loads("["+a.split("जोड़ें:",1)[1]+"]"); d["sources"]+=json.loads("["+c+"]")
R=("SSC का रिजल्ट पेज (सूचियाँ यहीं मिलेंगी)","https://ssc.gov.in/home/candidate-result")
for s in ("ssc-gd-constable-2026-medical-dv-list","ssc-mts-havaldar-2025-identity-verification","ssc-stenographer-2026-cbe-result","delhi-police-constable-2025-final-result"):
    l=[x for x in P[s]["links"] if x["url"].endswith("/home/notice-board")]; assert len(l)==1; l[0]["label"],l[0]["url"]=R; touched.add(s)
s="delhi-police-constable-2025-final-result"; d=P[s]; [x for x in d["links"] if x["url"]==R[1]][0]["label"]="चुने गए और रोके गए उम्मीदवारों की सूचियाँ (SSC का रिजल्ट पेज)"
f=G(s,"title"); d["title"]=re.search(r'title: "([^"]+)"',f).group(1); d["summary"]=re.search(r'summary: "([^"]+)"',f).group(1); q=re.findall(r'"([^"]+)"',f.split("body:",1)[1]); rep(s,d,"body",q[0],q[1]); d["tables"][0]["title"]=q[2]
s="jharkhand-paramedical-2026-result-counselling"; d=P[s]; f=G(s,"howTo").replace('\\"','“').replace('“Download“','“Download”')
d["howTo"][0]='JCECEB की वेबसाइट का "Download" पेज खोलें। सबसे ऊपर इंटर स्तर और मैट्रिक स्तर के रिजल्ट की अलग-अलग PDF हैं। अपने स्तर की PDF खोलकर अपना रोल नंबर खोजें। (नोटिस में "Result" वाला हिस्सा लिखा है, पर 27 दिसंबर की सुबह तक वहाँ इस परीक्षा का नाम नहीं था।)'
d["howTo"][1]='JCECEB के होमपेज पर "Click Here for All Online Counselling - 2026" वाला लिंक खोलें, वहाँ Para-Medical के सामने "Click Here" दबाएँ और रजिस्ट्रेशन करें।'
d["links"][0]={"kind":"result","label":"रिजल्ट की PDF (JCECEB का Download पेज)","url":"https://jceceb.jharkhand.gov.in/Links/download.aspx","from":""}; d["links"].insert(1,{"kind":"other","label":"ऑनलाइन काउंसलिंग (JCECEB)","url":"https://cap.jceceb.co.in/","from":""}); d["links"].append({"kind":"official","label":"JCECEB की वेबसाइट","url":"https://jceceb.jharkhand.gov.in/","from":""}); touched.add(s)
n=0
for s,d in P.items():
    if d["status"]!="published": continue
    n+=1; d["checkedOn"]=T
    if s in touched: d["updatedOn"]=T
    open(s+".json","w",encoding="utf-8",newline="").write(json.dumps(d,ensure_ascii=False,indent=2)+"\n")
print(n,"compared;",len(touched),"changed",sorted(touched))
