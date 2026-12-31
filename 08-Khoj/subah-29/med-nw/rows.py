import json,sys,re
sys.stdout.reconfigure(encoding='utf-8')
D='D:/Research Website/08-Khoj/subah-29/med-nw/'; J='https://jankalyanfile.rajasthan.gov.in/WebMyWayFiles/OrderEntry/'
def r(**k):
    b=dict(applyStart='',lateEnd='',apply='',advt='',level='state'); b.update(k); return b
R=[
r(id='gmc-sri-ganganagar-senior-resident-jan-2027',org='Maharaja Ganga Singh Government Medical College, Sri Ganganagar',orgHi='महाराजा गंगासिंह राजकीय चिकित्सा महाविद्यालय, श्रीगंगानगर',
 title='GMC Sri Ganganagar Senior Resident (Anatomy, Biochemistry, General Medicine)',titleHi='श्रीगंगानगर मेडिकल कॉलेज सीनियर रेजिडेंट भर्ती',posts=3,state='rajasthan',quals=['medical'],kind='contract',advt='GMC/SGNR/Estt./2026/3737',
 applyStart='2026-12-28',applyEnd='2027-01-01',notice=J+'MCGanganagar/2026/Recruitment_Related/O_281226_8392cd0b-8805-48bb-8de8-14b6c92a201d.pdf',mode='offline',place='श्रीगंगानगर',
 note='डिग्री और उम्र NMC के नियम से; Rajasthan Medical Council में Registration ज़रूरी। Registration 1 जनवरी शाम 4 बजे तक, कॉलेज जाकर या ईमेल से। Interview 4 जनवरी 2027।',
 noteEn='Degree and age as per NMC rules. Registration with the Rajasthan Medical Council is required. Registration until 1 January, 4 pm, in person at the college or by e-mail. Interview on 4 January 2027.',
 proof='p1: "योग्यताधारी अभ्यर्थी दिनांक 28.12.2026 से 01.01.2027 तक सांय 04.00 बजे तक ... व्यक्तिश: उपस्थित होकर पंजीकरण करावें अथवा ई मेल के माध्यम से"; table एनाटॉमी 01, बॉयोकेमिस्ट्री 01, जनरल मेडिसिन 01; interview 04.01.2027 (the notice prints "12:30 AM Onwards")',savedAs=D+'rj-sgn-sr.pdf'),
r(id='bps-khanpur-junior-resident-2027',org='BPS Government Medical College for Women, Khanpur Kalan',orgHi='भगत फूल सिंह राजकीय महिला मेडिकल कॉलेज, खानपुर कलां',
 title='BPS GMC Khanpur Kalan Junior Resident (MBBS, BDS) Recruitment',titleHi='खानपुर कलां मेडिकल कॉलेज जूनियर रेजिडेंट भर्ती',posts=14,state='haryana',quals=['medical'],kind='contract',advt='BPS/04/JR/2026',
 applyEnd='2026-12-31',notice='http://www.bpsgmckhanpur.ac.in/rwe/documents/92aa4_AdvDoc1.pdf',mode='offline',place='खानपुर कलां, सोनीपत',
 note='MBBS के 12 और BDS के 2 पद, 6 महीने के लिए। Form 31 दिसंबर शाम 4 बजे तक कॉलेज पहुँचे। Fee 500 रुपये, हरियाणा की SC और महिलाओं को 250। आरक्षण सिर्फ हरियाणा डोमिसाइल को।',
 noteEn='12 posts for MBBS and 2 for BDS, for 6 months. The Form must reach the college by 31 December, 4 pm. Fee ₹500, for SC and women of Haryana ₹250. Reservation only for domicile of Haryana.',
 proof='p1: "Last Date of receipt of application form: 31.12.2026 (upto 04:00 PM)"; "Junior Resident (MBBS) (12)", "BDS (Dental) (02)"; "Rs. 500/- (Rs. 250/- for SC reserved catgegory/ half fee for female candidates state of Haryana)"; interview 08.01.2027. Total 14 added up by me',savedAs=D+'hr-bps-jr.pdf'),
r(id='bps-khanpur-tutor-2027',org='BPS Government Medical College for Women, Khanpur Kalan',orgHi='भगत फूल सिंह राजकीय महिला मेडिकल कॉलेज, खानपुर कलां',
 title='BPS GMC Khanpur Kalan Tutor (MBBS) Recruitment',titleHi='खानपुर कलां मेडिकल कॉलेज ट्यूटर भर्ती',posts=17,state='haryana',quals=['medical'],kind='contract',advt='BPS/02/TUT/2026',
 applyEnd='2026-12-31',notice='http://www.bpsgmckhanpur.ac.in/rwe/documents/5681b_AdvDoc1.pdf',mode='offline',place='खानपुर कलां, सोनीपत',
 note='MBBS ज़रूरी, 6 महीने के लिए। Form 31 दिसंबर शाम 4 बजे तक कॉलेज पहुँचे। Fee 500 रुपये, हरियाणा की SC और महिलाओं को 250। आरक्षण सिर्फ हरियाणा डोमिसाइल को। Interview 8 जनवरी 2027।',
 noteEn='MBBS is required, for 6 months. The Form must reach the college by 31 December, 4 pm. Fee ₹500, for SC and women of Haryana ₹250. Reservation only for domicile of Haryana. Interview on 8 January 2027.',
 proof='p1: "Date of receipt of application form:- 31.12.2026 (upto 04:00 PM)"; "Tutor (17)"; "Eligible criteria- MBBS from recognised colleges". Corrigendum 1406 of 23.12.2026 (6c4ec_AdvDoc1.pdf): interview "may be read as 08.01.2027 at 10:00 AM"',savedAs=D+'hr-bps-tut.pdf'),
r(id='sms-jaipur-vrdl-scientist-deo-dec-2026',org='SMS Medical College, Jaipur',orgHi='सवाई मानसिंह मेडिकल कॉलेज, जयपुर',
 title='SMS Medical College Jaipur Project Research Scientist-I, Data Entry Operator Walk-in',titleHi='SMS मेडिकल कॉलेज जयपुर रिसर्च साइंटिस्ट, डाटा एंट्री ऑपरेटर वॉक-इन',posts=2,state='rajasthan',quals=['graduate'],kind='walkin',advt='F.5 (P-1)/MC/GS/2026-27/00721',
 applyEnd='2026-12-30',notice=J+'SMSJaipur/2026/Order/O_231226_2616df40-f494-45b7-8178-6bdff757ba52.pdf',mode='walkin',place='जयपुर',
 note='Data Entry Operator: Graduate और 2 साल का अनुभव, उम्र 28 तक। Scientist: PG (Engineering/IT/CS में 4 साल की डिग्री), उम्र 35 तक। Form 30 दिसंबर को सुबह 10:30 से 11:30 बजे।',
 noteEn='Data Entry Operator: graduate degree and 2 years of experience, age up to 28. Scientist: PG (in Engineering/IT/CS a 4-year degree), age up to 35. Form on 30 December, 10:30 am to 11:30 am.',
 proof='p1: "Date of Walk-in-interview : 30/12/2026"; "Time of application submission on the date of interview : 10.30 am to 11.30am"; Project Research Scientist-I (Non Medical) One, Data Entry Operator One; "Graduation in any discipline with at least two years of experience in data entry work"',savedAs=D+'rj-246967.pdf'),
r(id='sms-jaipur-epi-curb-project-staff-dec-2026',org='SMS Medical College, Jaipur',orgHi='सवाई मानसिंह मेडिकल कॉलेज, जयपुर',
 title='SMS Medical College Jaipur Project Scientist-III, Nurse-III, Technical Support-III Walk-in',titleHi='SMS मेडिकल कॉलेज जयपुर प्रोजेक्ट साइंटिस्ट, नर्स, टेक्निकल सपोर्ट वॉक-इन',posts=3,state='rajasthan',quals=['graduate'],kind='walkin',advt='F.5 (P-50)/MC/GS/12-2026/13443',
 applyEnd='2026-12-29',notice=J+'SMSJaipur/2026/Order/O_231226_9fd8e675-014c-4746-bc61-c1139d3c4a34.pdf',mode='walkin',place='जयपुर',
 note='Nurse: 4 साल का Nursing Course। Technical Support: Graduate और 3 साल का अनुभव, या PG। दोनों में उम्र 35 तक। Scientist (Medical): 45 तक। Form 29 दिसंबर को सुबह 10:30 से 11:30 बजे।',
 noteEn='Nurse: 4-year Nursing Course. Technical Support: graduate degree and 3 years of experience, or PG. Age up to 35 for both. Scientist (Medical): up to 45. Form on 29 December, 10:30 am to 11:30 am.',
 proof='p1: "Date of Walk-in-interview : Dated 29.12.2026"; "Time of application submission on the date of interview : 10.30 am to 11.30 am"; Project Research Scientist-III (Medical) One, Project Nurse-III One, Project Technical Support-III One',savedAs=D+'rj-246928.pdf'),
r(id='bhilwara-medical-college-junior-resident-2027',org='RVRS Medical College, Bhilwara',orgHi='राजमाता विजयाराजे सिंधिया मेडिकल कॉलेज, भीलवाड़ा',
 title='RVRS Medical College Bhilwara Junior Resident Recruitment',titleHi='भीलवाड़ा मेडिकल कॉलेज जूनियर रेजिडेंट भर्ती',posts=19,state='rajasthan',quals=['medical'],kind='contract',advt='RVRSMC/Estt./2026/1527',
 applyEnd='2026-12-31',notice=J+'MCBhilwara/2026/Recruitment_Related/O_231226_5c0ba597-9ee1-410b-afb7-e46eee5764b0.pdf',mode='offline',place='भीलवाड़ा',
 note='MBBS और पक्का RMC/MCI/NMC Registration ज़रूरी। जो जुलाई 2026 के बाद NMC inspection में आ चुके हैं, वे नहीं। Form 31 दिसंबर दोपहर 12 बजे तक, Fee 500 रुपये। Interview 4 जनवरी 2027।',
 noteEn='MBBS and permanent RMC/MCI/NMC registration are required. Not for those who have appeared in an NMC inspection after July 2026. Form by 31 December, 12 noon, Fee ₹500. Interview on 4 January 2027.',
 proof='p1: "Application forms will be accepted till 12-00 pm on 31-12-2026"; "Date - 04-01-2027"; "Junior Resident MBBS 19"; "The Candidate shouldn\'t have appeared for NMC inspection after July 2026"; "Application Fees for each post of JR will be Rs 500/- only"',savedAs=D+'rj-246925.pdf'),
r(id='churu-medical-college-faculty-2027',org='Pandit Deendayal Upadhyay Medical College, Churu',orgHi='पं. दीनदयाल उपाध्याय मेडिकल कॉलेज, चूरू',
 title='Churu Medical College Professor, Associate and Assistant Professor (UTB)',titleHi='चूरू मेडिकल कॉलेज प्रोफेसर, सह आचार्य, सहायक आचार्य भर्ती (अस्थायी)',posts=57,state='rajasthan',quals=['medical'],kind='contract',advt='संस्था/2026/373',
 applyStart='2027-01-01',applyEnd='2027-01-05',notice=J+'MCChuru/2026/Recruitment_Related/O_221226_b589f26c-f277-4f8d-b260-8b97d48d08e2.pdf',mode='offline',place='चूरू',
 note='21 विभाग; योग्यता NMC/RUHS के नियम से। अभी सरकारी या RajMES कॉलेज के Senior Resident आवेदन नहीं कर सकते। Form 1 से 5 जनवरी, सुबह 10 से शाम 5 बजे, कॉलेज Office में। Interview 7 और 8 जनवरी।',
 noteEn='21 departments. Qualification as per NMC/RUHS rules. Present Senior Residents of a government or RajMES college cannot apply. Form from 1 to 5 January, 10 am to 5 pm, at the college office. Interview on 7 and 8 January.',
 proof='p2: "आवेदन ऑफलाईन कार्यालय स्तर पर दिनांक:-01.01.2027 से 05.01.2027 तक समय प्रातः 10:00 बजे से सायं 05:00 बजे तक लिये जायेगे"; interview "07.01.2027 एवं 08.01.2027". The notice prints no total: 57 is added up by me from the table of 21 departments (p1 52, p2 5)',savedAs=D+'rj-246855.pdf'),
r(id='lhmc-project-technical-support-2-jan-2027',org='Lady Hardinge Medical College (LHMC), New Delhi',orgHi='लेडी हार्डिंग मेडिकल कॉलेज, नई दिल्ली',
 title='LHMC Delhi Project Technical Support-II (Biochemistry, ICMR Project)',titleHi='लेडी हार्डिंग मेडिकल कॉलेज प्रोजेक्ट टेक्निकल सपोर्ट-II भर्ती',posts=1,state='delhi',quals=['diploma','graduate'],kind='contract',
 applyEnd='2027-01-05',notice='https://lhmc-hosp.gov.in/WriteReadData/l892s/428182966868181281226.pdf',mode='online',level='central',place='नई दिल्ली',
 note='12वीं Science के साथ DMLT/MLT और 5 साल का अनुभव; या Biochemistry, Biotech, Genetics, Microbiology में Graduate और 2 साल का अनुभव; या तय विषय में M.Sc.। उम्र 30 तक। आवेदन ईमेल से।',
 noteEn='12th in Science with DMLT/MLT and 5 years of experience, or a graduate degree in Biochemistry, Biotech, Genetics or Microbiology and 2 years of experience, or an M.Sc. in a listed subject. Age up to 30. Apply by e-mail.',
 proof='p3: "Last date of application:" the printed date is struck out by hand, "05/01/2027" written beside it and signed; p1: "Number of vacancies 01", "Not exceeding 30 years"; p2: qualifications a) b) c). The site lists it with "Release Date :28/12/2026"',savedAs=D+'dl-lh-pts2.pdf'),
r(id='punjab-dmer-ap-hospital-administration-dec-2026',org='Medical Education and Research Department, Punjab',orgHi='चिकित्सा शिक्षा एवं अनुसंधान विभाग, पंजाब',
 title='Punjab Assistant Professor (Hospital Administration), GMC Amritsar and Patiala',titleHi='पंजाब असिस्टेंट प्रोफेसर (हॉस्पिटल एडमिनिस्ट्रेशन) भर्ती, अमृतसर और पटियाला',posts=3,state='punjab',quals=['medical'],kind='regular',advt='DMER-ME103ME1/13/2026-DMER I/1556295/2026',
 applyStart='2026-12-08',applyEnd='2026-12-29',notice='https://punjabmedicaleducation.org/PDF%202026/Public%20Notice%2008.12.2026.pdf',apply='https://forms.gle/qJnwiAi8m2vMpbWb8',mode='online',place='अमृतसर, पटियाला',
 note='2 पद General, 1 SC। मैट्रिक स्तर की पंजाबी पास होने का सबूत लगेगा। Online Form का Print भी 29 दिसंबर शाम 4 बजे तक मोहाली Office पहुँचना ज़रूरी। Fee 1000 रुपये। योग्यता Punjab Medical Education Rules 2016 से।',
 noteEn='2 posts General, 1 SC. Proof of passing Punjabi at Matric level is needed. The printout of the online Form must also reach the Mohali office by 29 December, 4 pm. Fee ₹1000. Qualification as per the Punjab Medical Education Rules 2016.',
 proof='p2 no. 4: "Last date of apply online and receipt of printed Applications is 29th December, 2026 till 4.00 PM"; p1: "Hospital Administration 2 G 1 SC", "Dated: 08/12/2026"; p2 no. 1: "application fee of Rs. 1000/-". applyStart is the date of the notice',savedAs=D+'pb-ha.pdf'),
]
ids={x['id'] for x in json.load(open('D:/Research Website/08-Khoj/subah-29/list-short-2.json',encoding='utf-8'))}
import os
for x in R:
    p=[]
    if x['id'] in ids: p.append('id exists')
    if len(x['note'])>220: p.append('note long')
    if len(x['noteEn'])>330: p.append('noteEn long')
    if len(x['proof'])>400: p.append('proof long')
    if len(x['title'])>90: p.append('title long')
    if not os.path.exists(x['savedAs']): p.append('no file')
    a=set(re.findall(r'\d+',x['note'])); b=set(re.findall(r'\d+',x['noteEn'])); 
    if a!=b: p.append(f'numbers differ {a^b}')
    if re.search('[\u0900-\u097f]',x['noteEn']): p.append('hindi in en')
    print(x['id'],len(x['note']),len(x['noteEn']),len(x['proof']),len(x['title']),p)
json.dump(R,open('rows.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
