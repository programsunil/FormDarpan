import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
D="D:/Research Website/08-Khoj/subah-29/dauer-up/p/"
ASK=" जाने से पहले कॉलेज से पूछ लें कि पद खाली है।"; ASKE=" Ask the college before you go whether a post is still open."
CH=" पद घट-बढ़ सकते हैं।"; CHE=" The number of posts may change."
ETAH=("Veerangana Avantibai Lodhi Autonomous State Medical College, Etah","वीरांगना अवंतीबाई लोधी स्वशासी राज्य चिकित्सा महाविद्यालय, एटा")
BIJ=("Mahatma Vidur Autonomous State Medical College, Bijnor","महात्मा विदुर स्वशासी राज्य चिकित्सा महाविद्यालय, बिजनौर")
JH=("Maharani Laxmibai Medical College, Jhansi","महारानी लक्ष्मीबाई मेडिकल कॉलेज, झाँसी")
E="https://valasmcetah.edu.in/wp-content/uploads/2026/12/"; B="https://www.mvasmcbijnor.org/assets/setting/recruitment/"; J="https://mlbmcj.edu.in/wp-content/uploads/2026/12/"
def r(id,o,t,th,posts,advt,notice,place,note,en,proof,f,quals=("medical",),end="",level="district"):
    return dict(id=id,org=o[0],orgHi=o[1],title=t,titleHi=th,posts=posts,state="uttar-pradesh",quals=list(quals),kind="walkin",advt=advt,applyStart="",applyEnd=end,lateEnd="",notice=notice,apply="",mode="walkin",level=level,place=place,note=note,noteEn=en,proof=proof,savedAs=D+f)
R=[
r("asmc-etah-senior-resident-walkin-2026",ETAH,"ASMC Etah Senior Resident (Non-Bonded) Walk-in 2026","एटा मेडिकल कॉलेज सीनियर रेजिडेंट (नॉन-बॉन्डेड) सीधा इंटरव्यू",15,"मे0का0एटा/2026/2372",E+"advertisment-sr.pdf","एटा",
 "Interview हर मंगलवार और गुरुवार, पद भरने तक; समय Notice में नहीं है। योग्यता NMC नियम से। जनवरी 2026 से NMC निरीक्षण में बैठ चुके लोग नहीं। Fee 500 रुपये।"+CH+ASK,
 "Interview every Tuesday and Thursday until the posts are filled. The Notice gives no time. Qualification as per NMC rules. Not for those who took part in an NMC inspection from January 2026 on. Fee ₹500."+CHE+ASKE,
 "Letter 2372, 19.12.2026, p1: 'रिक्त पदों के भरे जाने तक सप्ताह के प्रत्येक मंगलवार एवं गुरूवार (अवकाश होने की दशा में अगले कार्यदिवस) को ... उपस्थित हों'; कुल योग 15; p2: 'पद रिक्त रहने तक ... प्रत्येक सप्ताह के मंगलवार एवं गुरूवार ... साक्षात्कार आयोजित होते रहेगें'","etah-sr.pdf"),
r("asmc-etah-faculty-contract-walkin-2026",ETAH,"ASMC Etah Professor, Associate and Assistant Professor (Contract) Walk-in 2026","एटा मेडिकल कॉलेज आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",78,"मे0का0एटा/2026/2331",E+"advertisment-conratual_compressed-1.pdf","एटा",
 "Interview हर मंगलवार और गुरुवार सुबह 10 से दोपहर 2 बजे, पद भरने तक। योग्यता NMC नियम से; उम्र सहायक आचार्य 60, सह आचार्य 64, आचार्य 68 तक। Fee 1000 रुपये।"+CH+ASK,
 "Interview every Tuesday and Thursday, 10 am to 2 pm, until the posts are filled. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor. Fee ₹1000."+CHE+ASKE,
 "Letter 2331, 15.12.2026, p1: 'जब तक रिक्त पदों की पूर्ति नहीं हो जाती है तब तक ... सप्ताह के प्रत्येक मंगलवार एवं गुरुवार को ... प्रातः10:00 बजे से अपरान्ह् 02:00 बजे के मध्य साक्षात्कार प्रस्तावित है'; योग 17 + 25 + 36 = 78; p2: 60 / 64 / 68 वर्ष","etah-fac.pdf"),
r("asmc-etah-non-pg-junior-resident-tutor-walkin-2026",ETAH,"ASMC Etah Non-PG Junior Resident, Demonstrator, Tutor Walk-in 2026","एटा मेडिकल कॉलेज नॉन पीजी जूनियर रेजिडेंट, डिमॉन्स्ट्रेटर, ट्यूटर सीधा इंटरव्यू",None,"मे0का0एटा/2026/2373",E+"advertisment-jr.pdf","एटा",
 "पहला Interview 22 दिसंबर दोपहर 2 बजे था; पद खाली होने पर हर मंगलवार और गुरुवार Interview। नॉन पीजी (MBBS) पद, संविदा पर। पदों की संख्या Notice में नहीं है।"+ASK,
 "The first Interview was on 22 December at 2 pm. If posts are vacant there is an Interview every Tuesday and Thursday. Non-PG (MBBS) posts on contract. The Notice does not give the number of posts."+ASKE,
 "Letter 2373, 19.12.2026, p1: 'दिनांक-22.12.2026 को अपरान्ह् 02:00 बजे ... उपस्थित हों। भविष्य में पद रिक्त होन की दशा में नियुक्ति हेतु साक्षात्कार प्रत्येक सप्ताह के मंगलवार एवं गुरूवार को आयोजित किये जायेंगे'; 'रिक्तयों की संख्या घट/बढ़ भी सकती है'; no last day","etah-jr.pdf"),
r("asmc-sultanpur-faculty-contract-walkin-2027",("Autonomous State Medical College, Sultanpur","स्वशासी राज्य चिकित्सा महाविद्यालय, सुल्तानपुर"),"ASMC Sultanpur Professor, Associate and Assistant Professor (Contract) Walk-in","सुल्तानपुर मेडिकल कॉलेज आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",49,"ए0एस0एम0सी0/सुलतानपुर/2026/2473","https://asnmcsultanpur.in/wp-content/uploads/2026/12/2473.pdf","सुल्तानपुर",
 "Interview मंगलवार और शुक्रवार सुबह 10 बजे; पद खाली रहे तो अगले तीन माह तक हर मंगलवार। Last Date Notice के दिन से गिनकर लिखी है। उम्र 70 साल तक।"+CH+ASK,
 "Interview on Tuesday and Friday at 10 am. If posts stay vacant, every Tuesday for the next three months. The Last Date given is counted from the day of the Notice. Age up to 70 years."+CHE+ASKE,
 "Letter 2473, 17/12/2026, p2: 'मंगलवार एवं शुक्रवार को समय 10 बजे ... इसके पश्चात पद रिक्त होने की दशा में अग्रिम तीन माह तक सप्ताह के प्रत्येक मंगलवार (अवकाश दिवस को छोड़कर) को साक्षात्कार आयोजित होते रहेंगे'; योग 15 + 19 + 15 = 49. Three months from 17.12.2026 = 17.03.2027, last Tuesday 16.03.2027 (counted)","sultan-2473.pdf",end="2027-03-16"),
r("brdmc-gorakhpur-faculty-contract-walkin-2026",("BRD Medical College, Gorakhpur","बीआरडी मेडिकल कॉलेज, गोरखपुर"),"BRD Medical College Gorakhpur Professor, Associate, Assistant Professor (Contract) Walk-in","बीआरडी मेडिकल कॉलेज गोरखपुर आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",110,"124/बीआरजी/एमसी-26/ईसी-1","https://brdmc.ac.in/News_content/15030notice_12182026.pdf","गोरखपुर",
 "पहला Interview 22 दिसंबर सुबह 10 बजे था; पद खाली रहने पर हर मंगलवार। योग्यता NMC नियम से; उम्र सहायक आचार्य 60, सह आचार्य 64, आचार्य 68 साल तक।"+CH+ASK,
 "The first Interview was on 22 December at 10 am. If posts are vacant, every Tuesday. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor."+CHE+ASKE,
 "No 124, 18.12.2026, p1: '22 दिसम्बर ,2026 (मंगलवार) को प्रातः 10:00 बजे ... पद रिक्त होने की स्थिति में प्रत्येक मंगलवार के कार्यदिवस में साक्षात्कार आयोजित किये जायेंगे'; p2 line कुल योग: 25 + 43 + 42 = 110 (added; the department lines above give fewer); p2: 60 / 64 / 68 वर्ष; no last day","brd-1812.pdf"),
r("gmc-azamgarh-faculty-contract-walkin-2026",("Government Medical College, Azamgarh","राजकीय मेडिकल कॉलेज, आजमगढ़"),"GMC Azamgarh Professor, Associate and Assistant Professor (Contract) Walk-in 2026","राजकीय मेडिकल कॉलेज आजमगढ़ आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",36,"1823/रा0मे0का0आ0/ई0सी0-4/विज्ञप्ति/2026","https://gmcazamgarh.com/2026/021226.pdf","आजमगढ़",
 "Interview हर मंगलवार सुबह 10 से दोपहर 3 बजे; Notice में Last Date नहीं है। योग्यता NMC नियम से; उम्र सहायक आचार्य 60, सह आचार्य 64, आचार्य 68 साल तक।"+CH+ASK,
 "Interview every Tuesday, 10 am to 3 pm. The Notice has no Last Date. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor."+CHE+ASKE,
 "No 1823, 02/12/2026, p1: 'साक्षात्कार (Walk-in-interview) प्रत्येक मंगलवार को ... प्रातः 10:00 बजे से अपरान्ह 03:00 बजे के मध्य निर्धारित किया गया है'; posts 15 + 11 + 10 = 36 (counted from the table); 'पदों की संख्या घट-बढ़ सकती है'; 60 / 64 / 68 वर्ष; no last day on p1 or p2","azamgarh-fac.pdf"),
r("mlbmc-jhansi-tutor-demonstrator-walkin-2026",JH,"MLB Medical College Jhansi Tutor, Demonstrator Walk-in 2026","महारानी लक्ष्मीबाई मेडिकल कॉलेज झाँसी ट्यूटर, प्रदर्शक सीधा इंटरव्यू",None,"6321/नियुक्ति/प्रदर्शक/2026/एस0सी0-1",J+"Adobe-Scan-10-Dec-2026-6.pdf","झाँसी",
 "Interview हर माह के पहले और तीसरे शनिवार दोपहर 12 बजे; खाली पद उसी दिन बताएँगे, Last Date नहीं है। MBBS 2021 या बाद में पास, स्थायी पंजीकरण, उम्र 45 साल तक।"+ASK,
 "Interview on the first and third Saturday of every month at 12 noon. The vacant posts are shown that day, there is no Last Date. MBBS passed in 2021 or later, permanent registration, age up to 45 years."+ASKE,
 "No 6321, 10-12-2026, p1: 'प्रत्येक माह के प्रथम एवं तृतीय शनिवार को वाक-इन-इन्टरव्यू'; 'रिक्त पदों का विवरण इन्टरव्यू के दिन प्रदर्शित किया जायेगा'; 'एम0बी0बी0एस0 परीक्षा वर्ष 2021 या उसके बाद में उत्तीर्ण'; '45 वर्ष या उससे कम'; 'दोपहर 12:00 बजे'; no last day","jhansi-tutor.pdf"),
r("mlbmc-jhansi-non-pg-junior-resident-walkin-2026",JH,"MLB Medical College Jhansi Non-PG Junior Resident Walk-in 2026","महारानी लक्ष्मीबाई मेडिकल कॉलेज झाँसी नॉन पीजी जूनियर रेजिडेंट सीधा इंटरव्यू",None,"6322/नियुक्ति/नॉन पी0जी0रेजीडेन्ट/2026/एस0सी0-1",J+"Adobe-Scan-10-Dec-2026-7.pdf","झाँसी",
 "Interview हर माह के पहले और तीसरे शनिवार दोपहर 12 बजे; खाली पद उसी दिन बताएँगे, Last Date नहीं है। MBBS 2021 या बाद में पास, स्थायी पंजीकरण, उम्र 45 साल तक।"+ASK,
 "Interview on the first and third Saturday of every month at 12 noon. The vacant posts are shown that day, there is no Last Date. MBBS passed in 2021 or later, permanent registration, age up to 45 years."+ASKE,
 "No 6322, 10-12-2026, p1: 'प्रत्येक माह के प्रथम एवं तृतीय शनिवार को वाक-इन-इन्टरव्यू'; 'रिक्त पदों का विवरण इन्टरव्यू के दिन प्रदर्शित किया जायेगा'; 'एम0बी0बी0एस0 परीक्षा वर्ष 2021 या उसके पश्चात के उत्तीर्ण'; '45 वर्ष या उससे कम'; 'दोपहर 12:00 बजे'; no last day","jhansi-jr.pdf"),
r("asmc-bijnor-non-pg-junior-resident-walkin-2026",BIJ,"ASMC Bijnor Non-PG Junior Resident Walk-in 2026","बिजनौर मेडिकल कॉलेज नॉन पीजी जूनियर रेजिडेंट सीधा इंटरव्यू",None,"एम0वी0ए0एस0एम0सी0बिजनौर/2026-27/5376",B+"5376-non-pg-jr-advertisement-pdf.pdf","बिजनौर",
 "Interview हर मंगलवार और शुक्रवार सुबह 10 बजे, पद भरने तक। योग्यता NMC नियम से। Fee 500 रुपये का ड्राफ्ट। पदों की संख्या Notice में नहीं है।"+ASK,
 "Interview every Tuesday and Friday at 10 am until the posts are filled. Qualification as per NMC rules. The Fee is a draft of ₹500. The Notice does not give the number of posts."+ASKE,
 "Letter 5376, 08.12.2026, p1: 'साक्षात्कार प्रत्येक मंगलवार एवं शुक्रवार को (पद भरे जाने तक) प्रातः 10:00 बजे'; 'रू0 500 का डिमांड ड्राफ्ट'; 'शैक्षणित अर्हता नवीनतम एन0एम0सी0 मानकों के अनुरूप होगी'; 'पदों की संख्या को घटाया या बढ़ाया जा सकता है'; p2 form: NON PG JUNIOR RESIDENT/TUTOR/DEMONSTRATOR","bijnor-jr.pdf"),
r("asmc-bijnor-senior-resident-walkin-2026",BIJ,"ASMC Bijnor Senior Resident Walk-in 2026 (18 Posts)","बिजनौर मेडिकल कॉलेज सीनियर रेजिडेंट सीधा इंटरव्यू",18,"म0वि0स्व0रा0चि0म0बिजनौर/विज्ञप्ति/2026-27/4039",B+"4039-sr-advertisement.pdf","बिजनौर",
 "Interview हर मंगलवार सुबह 10 बजे; दूसरा दिन Notice में कहीं शुक्रवार, कहीं गुरुवार है। Last Date नहीं है। उम्र 45 साल तक। Fee 500 रुपये का ड्राफ्ट।"+CH+ASK,
 "Interview every Tuesday at 10 am. For the second day the Notice says Friday in one place and Thursday in another. There is no Last Date. Age up to 45 years. The Fee is a draft of ₹500."+CHE+ASKE,
 "Letter 4039, 14.10.2026, p1: 'प्रत्येक मंगलवार एवं शुक्रवार को प्रातः 10:00 बजे से वॉक-इन-इंटरव्यू'; p2: 'प्रत्येक मंगलवार एवं वृहस्पतिवार को ... 10:00 बजे से की जायेगी'; कुल 18; 'आयु- अधिकतम 45 वर्ष'; 'रिक्तियों की संख्या घट-बढ़ सकती है'; no last day; on the college home page 29.12.2026","bijnor-sr.pdf"),
r("asmc-bijnor-faculty-contract-walkin-2026",BIJ,"ASMC Bijnor Professor, Associate and Assistant Professor (Contract) Walk-in 2026","बिजनौर मेडिकल कॉलेज आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",40,"म0वि0स्व0रा0चि0म0बिजनौर/2026-27/4040",B+"4040-faculty-advertisement.pdf","बिजनौर",
 "Interview हर मंगलवार और शुक्रवार सुबह 10 बजे; Last Date नहीं है, Notice अक्टूबर का है। MD, MS या DNB और अनुभव NMC नियम से। Fee 500 रुपये का ड्राफ्ट।"+CH+ASK,
 "Interview every Tuesday and Friday at 10 am. There is no Last Date, the Notice is from October. MD, MS or DNB and experience as per NMC rules. The Fee is a draft of ₹500."+CHE+ASKE,
 "Letter 4040, 14.10.2026, p1: 'प्रत्येक मंगलवार एवं शुक्रवार को प्रातः 10:00 बजे से वॉक-इन-इंटरव्यू के माध्यम से किया जायेगा'; p2 कुल 12 + 17 + 11 = 40; p3 'पदों की संख्या घट बढ़ सकती है', MD/MS/DNB; no last day on p1 to p8; on the college home page 29.12.2026","bijnor-fac.pdf"),
r("asmc-lakhimpur-kheri-senior-resident-walkin-2026",("Autonomous State Medical College, Lakhimpur Kheri","स्वशासी राज्य चिकित्सा महाविद्यालय, लखीमपुर खीरी"),"ASMC Lakhimpur Kheri Senior Resident Walk-in 2026 (9 Posts)","लखीमपुर खीरी मेडिकल कॉलेज सीनियर रेजिडेंट सीधा इंटरव्यू",9,"स्व0रा0चि0महा0ल0खी0/लखीमपुर खीरी/2026-27/2245","https://asmclakhimpurkheri.in/wp-content/uploads/2026/11/Adobe-Scan-Oct-31-2026.pdf","लखीमपुर खीरी",
 "Interview हर दिन सुबह 10 से दोपहर 2 बजे; Last Date नहीं है, Notice अक्टूबर का है। योग्यता NMC नियम से, उम्र 45 साल से कम। संविदा पर।"+CH+ASK,
 "Interview every day, 10 am to 2 pm. There is no Last Date, the Notice is from October. Qualification as per NMC rules, age below 45 years. On contract."+CHE+ASKE,
 "Letter 2245, 30/10/26, p1 (only page): 'चयन प्रक्रिया ... प्रत्येक दिवस प्रातः 10:00 बजे से 02:00 बजे सम्पन्न की जायेगी'; योग 9; 'आयु नियुक्ति के समय 45 साल के कम होनी चाहिए'; 'पदों की संख्या घट-बढ़ सकती है'; no last day; newest entry on the vacancy page 29.12.2026","lakhimpur-2245.pdf"),
r("asmc-firozabad-faculty-contract-walkin-2026",("Autonomous State Medical College, Firozabad","स्वशासी राज्य चिकित्सा महाविद्यालय, फिरोजाबाद"),"ASMC Firozabad Professor, Associate and Assistant Professor (Contract) Walk-in 2026","फिरोजाबाद मेडिकल कॉलेज आचार्य, सह आचार्य, सहायक आचार्य (संविदा), सीधा इंटरव्यू",38,"एफ.जैड.डी/2026-27/2021","https://www.asmcfirozabad.edu.in/wp-content/uploads/2026/10/Document-236.pdf","फिरोजाबाद",
 "Interview हर मंगलवार और शुक्रवार सुबह 10 से दोपहर 1 बजे; Last Date नहीं है, Notice अक्टूबर का है। योग्यता NMC के शिक्षक नियम से, उम्र 70 साल तक।"+CH+ASK,
 "Interview every Tuesday and Friday, 10 am to 1 pm. There is no Last Date, the Notice is from October. Qualification as per the NMC rules for teachers, age up to 70 years."+CHE+ASKE,
 "No 2021, 15/10/26, p2: 'दिनांक- 23.10.2026 (शुक्रवार) को एवं तदोपरान्त प्रत्येक मंगलवार एवं शुक्रवार को प्रातः 10:00 से 01:00 बजे तक ... उपस्थित हो सकते हैं'; कुल 11 + 14 + 13 = 38; 'अधिकतम आयु सीमा 70 वर्ष'; 'पदों की संख्या घटायी या बढायी जा सकती है'; no last day; newest entry on the page 29.12.2026","firo-fac.pdf"),
r("upums-homoeopathy-unani-siddha-yoga-walkin-2026",("Uttar Pradesh University of Medical Sciences, Saifai","उत्तर प्रदेश आयुर्विज्ञान विश्वविद्यालय, सैफई"),"UPUMS Saifai Homoeopathy, Unani, Siddha Medical Officer and Yoga Teacher Walk-in 2026","UPUMS सैफई होम्योपैथी, यूनानी, सिद्ध मेडिकल ऑफिसर और योग शिक्षक सीधा इंटरव्यू",None,"2970/UPUMS/CAO/2785-CD/2026-27","https://www.upums.ac.in/assets/pdf/Recruitment/WALK%20IN%20INTERVIEW%20FOR%20HOMEOPATHIC%20MEDICAL%20OFFICER,%20MEDICAL%20OFFICER%20(UNANI),%20MEDICAL%20OFFICER%20(SIDDHA)%20&%20YOGA%20TEACHER.pdf","सैफई, इटावा",
 "Interview हर बुधवार और शुक्रवार दोपहर 3 बजे, पद भरने तक; कागज़ दो दिन पहले दें। Medical Officer: डिग्री और पंजीकरण; योग: स्नातक। Fee 500 रुपये।"+ASK,
 "Interview every Wednesday and Friday at 3 pm until the posts are filled. Hand in the papers two days before. Medical Officer: degree and registration. Yoga: bachelor's degree. Fee ₹500."+ASKE,
 "No 2970, 08/10/2026, p3: 'conducted on every Wednesday and Friday at 03:00 PM at the EC Hall ... until the posts are filled'; p2: 'two days before the interview in physical mode or through e-mail', 'Bachelor's Degree in Yoga', 'Number of posts can be increased/ decreased'; p3 Demand Draft of Rs. 500; on the home page 29.12.2026","upums-homoeo2.pdf",quals=("medical","graduate"),level="state"),
]
L=json.load(open('D:/Research Website/02-Website/content/vacancies.json',encoding='utf-8'))['items']
ids={x['id'] for x in L}; nt={x['notice']:x['id'] for x in L}
from urllib.parse import urlparse
seen=set()
for x in R:
    bad=[]
    if x['id'] in ids or x['id'] in seen: bad.append('id')
    seen.add(x['id'])
    if x['notice'] in nt: bad.append('notice in list '+nt[x['notice']])
    if len(x['note'])>220: bad.append('note %d'%len(x['note']))
    if len(x['noteEn'])>330: bad.append('en %d'%len(x['noteEn']))
    if len(x['proof'])>400: bad.append('proof %d'%len(x['proof']))
    if len(x['title'])>90: bad.append('title %d'%len(x['title']))
    if set(re.findall(r'\d+',x['noteEn']))!=set(re.findall(r'\d+',x['note'])): bad.append('digits')
    h=urlparse(x['notice']).netloc
    print(x['id'],len(x['note']),len(x['noteEn']),len(x['proof']),'| same host:',[y['id'] for y in L if urlparse(y['notice']).netloc.replace('www.','')==h.replace('www.','')],bad or 'ok')
json.dump(R,open('rows.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
