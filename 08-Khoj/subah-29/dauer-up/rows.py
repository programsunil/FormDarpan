import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
D="D:/Research Website/08-Khoj/subah-29/dauer-up/p/"
ASKE=" Ask the college before you go whether a post is still open."
CHE=" The number of posts may change."
ETAH="Veerangana Avantibai Lodhi Autonomous State Medical College, Etah"
BIJ="Mahatma Vidur Autonomous State Medical College, Bijnor"
JH="Maharani Laxmibai Medical College, Jhansi"
E="https://valasmcetah.edu.in/wp-content/uploads/2026/12/"; B="https://www.mvasmcbijnor.org/assets/setting/recruitment/"; J="https://mlbmcj.edu.in/wp-content/uploads/2026/12/"
def r(id,o,t,posts,advt,notice,place,en,proof,f,quals=("medical",),end="",level="district"):
    return dict(id=id,org=o,title=t,posts=posts,state="uttar-pradesh",quals=list(quals),kind="walkin",advt=advt,applyStart="",applyEnd=end,lateEnd="",notice=notice,apply="",mode="walkin",level=level,place=place,note=en,proof=proof,savedAs=D+f)
R=[
r("asmc-etah-senior-resident-walkin-2026",ETAH,"ASMC Etah Senior Resident (Non-Bonded) Walk-in 2026",15,"MeKaEtah/2026/2372",E+"advertisment-sr.pdf","Etah",
 "Interview every Tuesday and Thursday until the posts are filled. The Notice gives no time. Qualification as per NMC rules. Not for those who took part in an NMC inspection from January 2026 on. Fee ₹500."+CHE+ASKE,
 "Letter 2372, 19.12.2026, p1: 'appear ... every Tuesday and Thursday of the week (on the next working day in case of a holiday) until the vacant posts are filled'; total sum 15; p2: 'until posts stay vacant ... interviews will go on being held ... every Tuesday and Thursday of the week'",
 "etah-sr.pdf"),
r("asmc-etah-faculty-contract-walkin-2026",ETAH,"ASMC Etah Professor, Associate and Assistant Professor (Contract) Walk-in 2026",78,"MeKaEtah/2026/2331",E+"advertisment-conratual_compressed-1.pdf","Etah",
 "Interview every Tuesday and Thursday, 10 am to 2 pm, until the posts are filled. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor. Fee ₹1000."+CHE+ASKE,
 "Letter 2331, 15.12.2026, p1: 'until the vacant posts are filled ... interview is proposed every Tuesday and Thursday of the week ... between 10:00 am and 02:00 pm'; sum 17 + 25 + 36 = 78; p2: 60 / 64 / 68 years",
 "etah-fac.pdf"),
r("asmc-etah-non-pg-junior-resident-tutor-walkin-2026",ETAH,"ASMC Etah Non-PG Junior Resident, Demonstrator, Tutor Walk-in 2026",None,"MeKaEtah/2026/2373",E+"advertisment-jr.pdf","Etah",
 "The first Interview was on 22 December at 2 pm. If posts are vacant there is an Interview every Tuesday and Thursday. Non-PG (MBBS) posts on contract. The Notice does not give the number of posts."+ASKE,
 "Letter 2373, 19.12.2026, p1: 'appear ... on 22.12.2026 at 02:00 pm. If posts are vacant in future, interviews for appointment will be held every Tuesday and Thursday of the week'; 'the number of vacancies can also go down or up'; no last day",
 "etah-jr.pdf"),
r("asmc-sultanpur-faculty-contract-walkin-2027","Autonomous State Medical College, Sultanpur","ASMC Sultanpur Professor, Associate and Assistant Professor (Contract) Walk-in",49,"ASMC/Sultanpur/2026/2473","https://asnmcsultanpur.in/wp-content/uploads/2026/12/2473.pdf","Sultanpur",
 "Interview on Tuesday and Friday at 10 am. If posts stay vacant, every Tuesday for the next three months. The Last Date given is counted from the day of the Notice. Age up to 70 years."+CHE+ASKE,
 "Letter 2473, 17/12/2026, p2: 'Tuesday and Friday at 10 o clock ... after this, if posts are vacant, interviews will go on being held every Tuesday of the week (except holidays) for the next three months'; sum 15 + 19 + 15 = 49. Three months from 17.12.2026 = 17.03.2027, last Tuesday 16.03.2027 (counted)",
 "sultan-2473.pdf",end="2027-03-16"),
r("brdmc-gorakhpur-faculty-contract-walkin-2026","BRD Medical College, Gorakhpur","BRD Medical College Gorakhpur Professor, Associate, Assistant Professor (Contract) Walk-in",110,"124/BRG/MC-26/EC-1","https://brdmc.ac.in/News_content/15030notice_12182026.pdf","Gorakhpur",
 "The first Interview was on 22 December at 10 am. If posts are vacant, every Tuesday. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor."+CHE+ASKE,
 "No 124, 18.12.2026, p1: 'on 22 December 2026 (Tuesday) at 10:00 am ... if posts are vacant, interviews will be held on the working day of every Tuesday'; p2 line total sum: 25 + 43 + 42 = 110 (added; the department lines above give fewer); p2: 60 / 64 / 68 years; no last day",
 "brd-1812.pdf"),
r("gmc-azamgarh-faculty-contract-walkin-2026","Government Medical College, Azamgarh","GMC Azamgarh Professor, Associate and Assistant Professor (Contract) Walk-in 2026",36,"1823/RaMeKaA/EC-4/Vigyapti/2026","https://gmcazamgarh.com/2026/021226.pdf","Azamgarh",
 "Interview every Tuesday, 10 am to 3 pm. The Notice has no Last Date. Qualification as per NMC rules. Age up to 60 years for assistant professor, 64 for associate professor, 68 for professor."+CHE+ASKE,
 "No 1823, 02/12/2026, p1: 'the Walk-in-interview is fixed every Tuesday ... between 10:00 am and 03:00 pm'; posts 15 + 11 + 10 = 36 (counted from the table); 'the number of posts can go up or down'; 60 / 64 / 68 years; no last day on p1 or p2",
 "azamgarh-fac.pdf"),
r("mlbmc-jhansi-tutor-demonstrator-walkin-2026",JH,"MLB Medical College Jhansi Tutor, Demonstrator Walk-in 2026",None,"6321/Appointment/Demonstrator/2026/SC-1",J+"Adobe-Scan-10-Dec-2026-6.pdf","Jhansi",
 "Interview on the first and third Saturday of every month at 12 noon. The vacant posts are shown that day, there is no Last Date. MBBS passed in 2021 or later, permanent registration, age up to 45 years."+ASKE,
 "No 6321, 10-12-2026, p1: 'walk-in interview on the first and third Saturday of every month'; 'details of vacant posts will be displayed on the day of the interview'; 'passed the MBBS examination in 2021 or later'; '45 years or less'; '12:00 noon'; no last day",
 "jhansi-tutor.pdf"),
r("mlbmc-jhansi-non-pg-junior-resident-walkin-2026",JH,"MLB Medical College Jhansi Non-PG Junior Resident Walk-in 2026",None,"6322/Appointment/Non PG Resident/2026/SC-1",J+"Adobe-Scan-10-Dec-2026-7.pdf","Jhansi",
 "Interview on the first and third Saturday of every month at 12 noon. The vacant posts are shown that day, there is no Last Date. MBBS passed in 2021 or later, permanent registration, age up to 45 years."+ASKE,
 "No 6322, 10-12-2026, p1: 'walk-in interview on the first and third Saturday of every month'; 'details of vacant posts will be displayed on the day of the interview'; 'passed the MBBS examination in 2021 or after it'; '45 years or less'; '12:00 noon'; no last day",
 "jhansi-jr.pdf"),
r("asmc-bijnor-non-pg-junior-resident-walkin-2026",BIJ,"ASMC Bijnor Non-PG Junior Resident Walk-in 2026",None,"MVASMC Bijnor/2026-27/5376",B+"5376-non-pg-jr-advertisement-pdf.pdf","Bijnor",
 "Interview every Tuesday and Friday at 10 am until the posts are filled. Qualification as per NMC rules. The Fee is a draft of ₹500. The Notice does not give the number of posts."+ASKE,
 "Letter 5376, 08.12.2026, p1: 'interview every Tuesday and Friday (until the posts are filled) at 10:00 am'; 'demand draft of Rs. 500'; 'educational qualification will be as per the latest NMC standards'; 'the number of posts can be reduced or increased'; p2 form: NON PG JUNIOR RESIDENT/TUTOR/DEMONSTRATOR",
 "bijnor-jr.pdf"),
r("asmc-bijnor-senior-resident-walkin-2026",BIJ,"ASMC Bijnor Senior Resident Walk-in 2026 (18 Posts)",18,"MViSvaRaChiMa Bijnor/Vigyapti/2026-27/4039",B+"4039-sr-advertisement.pdf","Bijnor",
 "Interview every Tuesday at 10 am. For the second day the Notice says Friday in one place and Thursday in another. There is no Last Date. Age up to 45 years. The Fee is a draft of ₹500."+CHE+ASKE,
 "Letter 4039, 14.10.2026, p1: 'walk-in interview every Tuesday and Friday from 10:00 am'; p2: 'will be held every Tuesday and Thursday ... from 10:00 o clock'; total 18; 'age: maximum 45 years'; 'the number of vacancies can go up or down'; no last day; on the college home page 29.12.2026",
 "bijnor-sr.pdf"),
r("asmc-bijnor-faculty-contract-walkin-2026",BIJ,"ASMC Bijnor Professor, Associate and Assistant Professor (Contract) Walk-in 2026",40,"MViSvaRaChiMa Bijnor/2026-27/4040",B+"4040-faculty-advertisement.pdf","Bijnor",
 "Interview every Tuesday and Friday at 10 am. There is no Last Date, the Notice is from October. MD, MS or DNB and experience as per NMC rules. The Fee is a draft of ₹500."+CHE+ASKE,
 "Letter 4040, 14.10.2026, p1: 'will be done through walk-in interview every Tuesday and Friday from 10:00 am'; p2 total 12 + 17 + 11 = 40; p3 'the number of posts can go up or down', MD/MS/DNB; no last day on p1 to p8; on the college home page 29.12.2026",
 "bijnor-fac.pdf"),
r("asmc-lakhimpur-kheri-senior-resident-walkin-2026","Autonomous State Medical College, Lakhimpur Kheri","ASMC Lakhimpur Kheri Senior Resident Walk-in 2026 (9 Posts)",9,"SvaRaChiMaha La Khi/Lakhimpur Kheri/2026-27/2245","https://asmclakhimpurkheri.in/wp-content/uploads/2026/11/Adobe-Scan-Oct-31-2026.pdf","Lakhimpur Kheri",
 "Interview every day, 10 am to 2 pm. There is no Last Date, the Notice is from October. Qualification as per NMC rules, age below 45 years. On contract."+CHE+ASKE,
 "Letter 2245, 30/10/26, p1 (only page): 'the selection process ... will be done every day from 10:00 am to 02:00 o clock'; sum 9; 'age must be below 45 years at the time of appointment'; 'the number of posts can go up or down'; no last day; newest entry on the vacancy page 29.12.2026",
 "lakhimpur-2245.pdf"),
r("asmc-firozabad-faculty-contract-walkin-2026","Autonomous State Medical College, Firozabad","ASMC Firozabad Professor, Associate and Assistant Professor (Contract) Walk-in 2026",38,"F.Z.D/2026-27/2021","https://www.asmcfirozabad.edu.in/wp-content/uploads/2026/10/Document-236.pdf","Firozabad",
 "Interview every Tuesday and Friday, 10 am to 1 pm. There is no Last Date, the Notice is from October. Qualification as per the NMC rules for teachers, age up to 70 years."+CHE+ASKE,
 "No 2021, 15/10/26, p2: 'can appear ... on 23.10.2026 (Friday) and after that every Tuesday and Friday from 10:00 to 01:00'; sum 11 + 14 + 13 = 38; 'maximum age limit 70 years'; 'the number of posts can be reduced or increased'; no last day; newest entry on the page 29.12.2026",
 "firo-fac.pdf"),
r("upums-homoeopathy-unani-siddha-yoga-walkin-2026","Uttar Pradesh University of Medical Sciences, Saifai","UPUMS Saifai Homoeopathy, Unani, Siddha Medical Officer and Yoga Teacher Walk-in 2026",None,"2970/UPUMS/CAO/2785-CD/2026-27","https://www.upums.ac.in/assets/pdf/Recruitment/WALK%20IN%20INTERVIEW%20FOR%20HOMEOPATHIC%20MEDICAL%20OFFICER,%20MEDICAL%20OFFICER%20(UNANI),%20MEDICAL%20OFFICER%20(SIDDHA)%20&%20YOGA%20TEACHER.pdf","Saifai, Etawah",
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
    if len(x['note'])>330: bad.append('note %d'%len(x['note']))
    if len(x['proof'])>400: bad.append('proof %d'%len(x['proof']))
    if len(x['title'])>90: bad.append('title %d'%len(x['title']))
    h=urlparse(x['notice']).netloc
    print(x['id'],len(x['note']),len(x['proof']),'| same host:',[y['id'] for y in L if urlparse(y['notice']).netloc.replace('www.','')==h.replace('www.','')],bad or 'ok')
json.dump(R,open('rows.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
