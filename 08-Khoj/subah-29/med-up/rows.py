import json,re,shutil,sys,datetime,os
sys.stdout.reconfigure(encoding="utf-8")
F="D:/Research Website/08-Khoj/subah-29/med-up/"
def R(src,**k):
    b=dict(id="",org="",title="",posts=None,state="uttar-pradesh",quals=["medical"],kind="",advt="",applyStart="",applyEnd="",lateEnd="",notice="",apply="",mode="",level="district",place="",note="",proof="",savedAs="")
    b.update(k); shutil.copyfile("p/"+src,b["id"]+".pdf"); b["savedAs"]=F+b["id"]+".pdf"; return b
U="https://www.upums.ac.in/assets/pdf/Recruitment/"; P="https://pgich.edu.in/upload/recruitment/adv/"
PG=dict(org="Post Graduate Institute of Child Health (PGICH), Noida",level="state",place="Noida",mode="offline",applyStart="2026-12-15",applyEnd="2027-01-15")
UP=dict(org="UP University of Medical Sciences, Saifai",level="state",place="Saifai, Etawah",mode="walkin",kind="walkin",applyEnd="2026-12-30")
SO=dict(org="Autonomous State Medical College, Sonbhadra",place="Sonbhadra",mode="walkin",kind="walkin")
rows=[
R("snmc-755.pdf",id="snmc-agra-senior-resident-walkin-2027",org="Sarojini Naidu Medical College, Agra",title="SNMC Agra Senior Resident Walk-in Interview January 2027",posts=25,kind="walkin",mode="walkin",place="Agra",advt="Student/PG/SrRe.J./2026/755",applyEnd="2027-01-02",
 notice="https://snmcagra.ac.in/pdf/Agra%20mc%20no.%20St%20-%20PG%20-%202026%20-%20755%20Dated%20-%2026-12-2026_0001.pdf",
 note="MD, MS or DNB is needed. In the super specialities DM or MCh is also accepted. Those who have already been senior resident for 1 year are not eligible. Come on 2 January at 11 am with the filled Form and the original papers.",
 proof="p1 (scan, 26/12/2026): 'For interview, on 02.01.2027 at 11.00 am in the office of the Principal, S.N. Medical College, Agra'; tables 3 + 12 + 10 = 25 (sum counted by the reader); p2: 'those who have completed a term of one year will not be considered'"),
R("sonb-fac.pdf",**SO,id="asmc-sonbhadra-faculty-senior-resident-walkin-2027",title="ASMC Sonbhadra Professor, Associate, Assistant Professor and Senior Resident Walk-in",posts=86,advt="Med.Col./Son/2026-27/1139",applyStart="2026-11-17",applyEnd="2027-01-28",
 notice="https://www.asmcsonebhadra.edu.in/wp-content/uploads/2026/11/Contractual_Vacancy_Faculty_SR.pdf",
 note="The Notice is valid till 31 January. Every Thursday except holidays, report by 11 am. The last Thursday is 28 January. MD, MS, DNB or, for some posts, MSc-PhD is needed. Age 26 to 65 years. The Fee is a draft of ₹500.",
 proof="p1 (17 Nov 2026): 'on every Thursday (except for Government Holidays). Reporting time for interview would be till 11.00 AM'; 'This vacancy is valid till 31 Jan, 2027'; Total 16, 24, 17, 29 = 86; last Thursday before 31.01.2027 is 28.01.2027 (counted); p4: age 26 to 65, DD of Rs.500/-"),
R("sonb-jr.pdf",**SO,id="asmc-sonbhadra-non-pg-junior-resident-walkin-2026",title="ASMC Sonbhadra Non-PG Junior Resident Walk-in December 2026",posts=10,advt="MeKa/Son./2026-27/1280",applyStart="2026-12-08",applyEnd="2026-12-31",
 notice="https://www.asmcsonebhadra.edu.in/wp-content/uploads/2026/12/JR_Walk_in_Interview_Dec_2026.pdf",
 note="MBBS is needed. Age below 45 years on 1 July 2026. The last Interview is on Thursday 31 December, 11 am to 3 pm. Bring the filled Form, the original papers and a draft of ₹500 (Fee).",
 proof="p1 (scan, 08 December 2026): '10 posts of non-PG J.R. (06-UR, 02-OBC, 02-SC)'; 'walk-in interview every Thursday up to 31 December 2026, between 11 am and 03 pm'; 31.12.2026 is a Thursday"),
R("sultan-1925.pdf",id="asmc-sultanpur-faculty-regular-2027",org="Autonomous State Medical College, Sultanpur",title="ASMC Sultanpur Professor, Associate and Assistant Professor (Regular) 2026-27",posts=76,kind="regular",mode="offline",place="Sultanpur",advt="ASMC/Sultanpur/2026/1925",applyStart="2026-11-07",applyEnd="2027-01-01",
 notice="https://asnmcsultanpur.in/wp-content/uploads/2026/11/%E0%A4%A8%E0%A4%BF%E0%A4%AF%E0%A4%AE%E0%A4%BF%E0%A4%A4-%E0%A4%B5%E0%A4%BF%E0%A4%9C%E0%A5%8D%E0%A4%9E%E0%A4%BE%E0%A4%AA%E0%A4%A8-%E0%A4%B8%E0%A4%82%E0%A4%95%E0%A4%BE%E0%A4%AF-%E0%A4%B8%E0%A4%A6%E0%A4%B8%E0%A5%8D%E0%A4%AF.pdf",
 note="The last date was extended from 22 December to 1 January. MD, MS or DNB is needed. Age 26 to 65 years on 1 July. Form only by Speed Post or registered post. The Fee is a draft of ₹500.",
 proof="Extension no 2515 of 22/12/2026 (2026/12/WhatsApp-Image-2026-12-22-at-4.10.11-PM.jpeg on the college's recruitment page): 'The last date to apply is extended to 01/01/2027'; advert 1925 p1: 08+13+22, p2 backlog: 10+14+09 = 76 (sum counted); p4: old date 22/12/2026, speed post/registered post"),
R("pgich-reg.pdf",**PG,id="pgich-noida-regular-faculty-2027",kind="regular",title="PGICH Noida Professor, Associate and Assistant Professor Recruitment 2027",posts=74,advt="PGICH, Noida/Exec.Reg./2026/35 to 56",
 notice=P+"9212_Advt.no._35_to_56_for_Regular_Faculty_2026.pdf",
 note="The Form must arrive by e-mail by 5 pm on 15 January and the paper copy by post by 5 pm on 20 January. Both are required. Age up to 50 years. Fee by draft: general ₹5000, SC/ST/OBC/EWS ₹3500.",
 proof="p1: 'In PDF format, via email ... by 17:00 hrs on 15/01/2027 and By post to the Director ... so as to reach latest by 17:00 hrs on 20/01/2027'; posts 11 + 24 + 39 = 74 (the notice prints no total, counted twice from the table); p2: 'Upper age limit shall be 50 years', Rs. 5000/- for UR and 3500/- for SC/ST/OBC/EWS"),
R("pgich-spec.pdf",**PG,id="pgich-noida-specialist-2027",kind="regular",title="PGICH Noida Dermatologist, General Physician, Psychiatrist (Specialist) 2027",posts=3,advt="PGICH,Noida/Exec.Reg./2026/64 to 66",
 notice=P+"9561_Advt.no._64_to_66_for_Non-Teaching_Specialist_2026.pdf",
 note="The skin post is for OBC, the physician post general, the psychiatry post for SC. Age up to 40 years. Form by e-mail by 5 pm on 15 January, paper copy by post by 20 January. Both are required. Fee general ₹5000, SC/OBC/EWS ₹3500.",
 proof="p1: 'Last date for submission of soft of copy application:- 15-01-2027 at 05:00 P.M.'; Dermatologist OBC 01, General Physician UR 01, Psychiatrist SC 01; p2: hard copy by registered/speed post 'so as to reach by 05:00 Hrs. on 20.01.2027'; 'Upper age limit shall be 40 years'; Rs. 5,000/- for UR and Rs. 3,500/- for SC/OBC/EWS"),
R("pgich-ret.pdf",**PG,id="pgich-noida-retired-professor-contract-2027",kind="contract",title="PGICH Noida Professor (Consultant) on Contract for Retired Faculty 2027",posts=7,advt="PGICH,Noida/Exec.Reg./2026/57 to 63",
 notice=P+"8742_Advt.no._57_to_63_for_Retired_Faculty_2026_Website.pdf",
 note="Only for professors retired from a government medical college, institute, university or the armed forces. Form by e-mail by 5 pm on 15 January, paper copy by post by 20 January. Both are required. The Fee is a draft of ₹5000.",
 proof="p1: 'open only to the retired professors retired from Govt. Medical Colleges/Govt. Medical Institute/Govt. Medical Universities/Armed forces services'; 'by email ... by 17:00 hrs on 15.01.2027'; 'By post ... to reach latest by 17:00 hrs on 20-01-2027'; seven departments with 01 post each; p2: Processing fee of Rs. 5000/-"),
R("upums-srsched.pdf",**UP,id="upums-senior-resident-walkin-2026",title="UPUMS Saifai Senior Resident Walk-in Interview (till 31 December 2026)",posts=207,advt="1130/UPUMS/Estt-2/721-CD Part-2/2026-27",applyStart="2026-06-03",
 notice=U+"Notice%20Regarding%20Revised%20Interview%20Schedule%20for%20Senior%20Resident%20Posts%20(Till%2031%20December%202026).pdf",
 note="Every Wednesday till 31 December. The last Wednesday is 30 December: Form and draft by 11 am, Interview 3 pm to 5 pm. Age up to 45 years. Fee ₹1000, SC/ST ₹500. The number of posts is from June.",
 proof="p1 (10/06/2026): 'shall now be conducted on every Wednesday with effect from 03.06.2026 till 31.12.2026 between 03:00 PM and 05:00 PM'; Total 207; last Wednesday is 30.12.2026 (counted); original advert 01 of 11/03/2026 p2: maximum age 45, fee 1000 (SC/ST 500), form and draft by 11:00 AM on the day"),
R("upums-jr.pdf",**UP,id="upums-junior-resident-non-pg-walkin-2026",title="UPUMS Saifai Junior Resident (Non PG) Walk-in Interview December 2026",posts=None,advt="4931/UPUMS/Estt-3/2256-CD/2025-26, 1049/UPUMS/Estt-3/2256-CD/2026-27",applyStart="2026-05-20",
 notice=U+"Walk-in-Interview%20for%20Short%20term%20appointment%20of%20Junior%20Resident%20(Non%20PG)020626.pdf",
 note="MBBS, completed internship and medical council registration are required. Age up to 45 years. The last Wednesday is 30 December: Form and draft by 11 am, Interview 3 pm to 5 pm. Fee ₹1000, SC/ST ₹500.",
 proof="1049 of 02/06/2026: 'now be conducted on every Wednesday with effect from 20.05.2026 between 03:00 PM and 05:00 PM', other terms unchanged; original 4931 of 10/01/2026 p1: 'every month since March 2026 up to 31st December, 2026', age 45; p2: fee, by 11:00 hrs. Last Wednesday 30.12.2026 (counted). No number of posts in either"),
R("mln-dec.pdf",id="mlnmc-prayagraj-faculty-contract-2027",org="Moti Lal Nehru Medical College, Prayagraj",title="MLNMC Prayagraj Associate and Assistant Professor (Contract) January 2027",posts=4,kind="contract",mode="offline",place="Prayagraj",advt="Samvida Patra/2026/4426",applyStart="2026-12-16",applyEnd="2027-01-15",
 notice="https://mlnmc.edu.in/wp-content/uploads/2026/12/Adobe-Scan-Dec-22-2026_compressed.pdf",
 note="List (kha), 4 posts: submit the Form at the college by 5 pm on 15 January, Interview on 16 January at 1 pm. For 25 more posts of list (ka) there is an Interview every Saturday. Age up to 60 years for assistant professor, 64 for associate professor.",
 proof="p1 (16 December 2026): 'Interested candidates for the vacant posts of list (B) up to 5.00 pm on 15.01.2027'; 'on 16.01.2027 (Saturday) from 1.00 pm'; list (B) total 0, 01, 03 = 4; list (A) 03, 05, 17 = 25: 'for the remaining vacant posts every Saturday'; p2: 60 / 64 / 68 years"),
R("mggau-2812.pdf",id="mggau-ayush-teachers-contract-2027",org="Mahayogi Guru Gorakhnath AYUSH University, Gorakhpur",title="AYUSH University Gorakhpur Lecturer, Reader, Professor (Ayurveda, Contract) 2027",posts=9,quals=["pg"],kind="contract",mode="online",level="state",place="Gorakhpur",advt="MaGuGoAViGo/2026-27/682",applyStart="2026-12-29",applyEnd="2027-01-04",
 notice="https://mggaugkp.ac.in/AYUSH_ADMIN/Notice/notice_28122026.pdf",apply="https://mggaugkp.ac.in/NEW_DC_FORM/Auth/NEW_DC_Registration.aspx",
 note="MD or MS in Ayurveda and a Teacher Code are required. All posts are unreserved. Age up to 45 years for lecturer, 50 for reader, 65 for professor. Form only online. The Interview is announced by e-mail.",
 proof="Form page: 'Application Form Date ( Started-29-12-2026 To 04-01-2027)'; notice 682 of 28/12/2026 p2 point 14: 'up to 07 days from online publication'; p1: 1 + 3 + 5 posts of 01 each = 9 (counted), all (UR); point 2: 'holder of a postgraduate (MD (Ayu.)/MS (Ayu.)) degree with Teacher Code'"),
R("abvmu-4292.pdf",id="abvmu-lucknow-faculty-contract-2026",org="Atal Bihari Vajpayee Medical University, Lucknow",title="ABVMU Lucknow Professor, Associate and Assistant Professor (Contract or Deputation)",posts=9,kind="contract",mode="online",level="state",place="Lucknow",advt="4292/ABVMU/2026",applyStart="2026-12-19",applyEnd="2026-12-31",
 notice="https://abvmuup.edu.in/downloads/4292-Dt-19-12-2026.pdf",
 note="Each post will be filled by contract or deputation. A PG medical degree and teaching experience are needed. The short advertisement says that the candidate should be working in a government institution now. Form only by e-mail. Interview on 4 January.",
 proof="p1: 'Last Date for application : 31st December, 2026', 'Interview date- 04 th January, 2027', 'should be presently working in Government Institutions'; p5 B. Contractual Basis: 'Eligible candidates may apply for contractual engagement against the above-mentioned vacancies'; p6: '09 vacant posts'; the recruitment page also prints 31-12-2026"),
]
bad=0
for r in rows:
    a=[]
    if len(r["note"])>200: a.append(f"note {len(r['note'])}")
    if len(r["note"])>320: a.append(f"note {len(r['note'])}")
    if len(r["proof"])>400: a.append(f"proof {len(r['proof'])}")
    if len(r["title"])>90: a.append(f"title {len(r['title'])}")
    h=set(re.findall(r"\d+",r["note"])); e=set(re.findall(r"\d+",r["note"]))
    if h!=e: a.append(f"numbers {h^e}")
    if re.search("[\u0900-\u097f]",r["note"]): a.append("Indian letters in note")
    dd=datetime.date.fromisoformat(r["applyEnd"]).strftime("%a")
    print(r["id"],r["posts"],r["applyEnd"],dd,len(r["note"]),len(r["note"]),len(r["proof"]),a or "ok"); bad+=len(a)
json.dump(rows,open("rows.json","w",encoding="utf-8"),ensure_ascii=False,indent=1); print(len(rows),"rows, problems:",bad)
shutil.copyfile("img/sultan-2515.jpeg","asmc-sultanpur-faculty-regular-2027-ext.jpeg"); shutil.copyfile("p/upums-jr4931.pdf","upums-junior-resident-non-pg-walkin-2026-original.pdf"); shutil.copyfile("p/upums-srwalk.pdf","upums-senior-resident-walkin-2026-original.pdf"); shutil.copyfile("h/mggau-reg.html","mggau-ayush-teachers-contract-2027-form.html"); shutil.copyfile("p/lalitpur-8ext.pdf","asmc-lalitpur-faculty-regular-2026.pdf")
