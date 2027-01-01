import json,sys,re,shutil,os
sys.stdout.reconfigure(encoding="utf-8")
F="D:/Research Website/08-Khoj/subah-29/dauer-rest/"
ask="Ask the college before you go whether a post is still open."
def r(src,**k):
    k.setdefault("applyStart","");k.setdefault("applyEnd","");k.setdefault("lateEnd","");k.setdefault("apply","")
    dst=k["id"]+".pdf"; shutil.copy(src,dst); k["savedAs"]=F+dst; return k
R=[
r("sur-sr.pdf",id="gmc-surat-senior-resident-2026",org="Government Medical College, Surat",
 title="GMC Surat Senior Resident (13 Posts)",posts=13,state="gujarat",quals=["medical"],kind="contract",advt="GMCS/PG/SR/28429-33/2026",
 notice="https://gmcsurat.in/lib/exe/fetch.php?media=sr_vacanacy_december_2026.pdf",mode="offline",level="state",place="Surat",
 note="The notice gives no last date and no interview day. The form is in it. Attach the papers of MBBS and MD/MS/DNB. Age up to 45. 3 posts each in Anatomy, Eye and Forensic, 2 each in Physiology and Biochemistry. "+ask,
 proof="p.1, No. GMCS/PG/SR/28429-33/2026, Date 19/12/2026: 'Application are invited for the below mentioned post of senior resident ... for existing vacancies' (Anatomy 03, Ophthalmology 03, Forensic Medicine 03, Physiology 02, BioChemistry 02); 'Age Limit- Not more than 45 years.' No last day on any of the 3 pages; linked on the college's Senior Resident Vacancy page on 29-12-2026."),
r("kan-w.pdf",id="gmc-kanker-faculty-resident-walkin-2026",org="Government Medical College, Kanker",
 title="GMC Kanker Professor, Assistant Professor, Senior and Junior Resident Walk-in",posts=135,state="chhattisgarh",quals=["medical"],kind="walkin",advt="983/Shachim/Estt./2026",
 notice="https://gmckanker.in/Admin/Files/Document/12072026041358_Walk%20In%20Interview%20Roster.pdf",mode="walkin",level="district",place="Kanker",
 note="Interview on every working day, from 11 am. No last date is printed. From Professor to Junior Resident, on contract. Qualification and age by the NMC rules. The number of posts can go down or up. "+ask,
 proof="No. 983, 07/12/2026, p.1: 'From the date the advertisement is published, on every working day \"walk-in interview\" is held'; p.2: 'the number of posts can change', 'interview from 11:00 am every day on office working days'. No last day. 135 = roster p.1 added up by us (21+21+30+38+9+16). On the home page 29-12-2026."),
r("rjn-1.pdf",id="gmc-rajnandgaon-faculty-walkin-2026",org="Government Medical College, Rajnandgaon",
 title="GMC Rajnandgaon Medical Teachers and Doctors (Contract) Walk-in",posts=None,state="chhattisgarh",quals=["medical"],kind="walkin",advt="6679/Chiki./Estt./2026",
 notice="https://abvmgmcrajnandgaon.ac.in/pdf2026/Walkin_Interview.pdf",mode="walkin",level="district",place="Rajnandgaon",
 note="Interview on the second and fourth Wednesday of every month, on the next working day if that is a holiday. Contract posts for medical teachers and doctors. The time, the number of posts and a last date are not in the notice. "+ask,
 proof="No. 6679, 09/12/2026: 'To fill the vacant posts of medical teachers/doctors (contract) by \"walk-in interview\", it will be held on the second and fourth Wednesday of every month and, if that is a holiday, on the next working day'. No last day. Letter 6809 of 21/12/2026 only moved 23.12 to 28.12.2026. Both on the home page 29-12-2026."),
r("jag-w.pdf",id="gmc-jagdalpur-faculty-resident-walkin-2026",org="Government Medical College, Jagdalpur",
 title="GMC Jagdalpur Medical Teachers, Senior and Junior Resident (Contract) Walk-in",posts=None,state="chhattisgarh",quals=["medical"],kind="walkin",advt="8231/Estt./Shachim/2026",
 notice="https://www.gmcjagdalpur.ac.in/pdf2026/Walk%20in%20Interview.pdf",mode="walkin",level="district",place="Jagdalpur",
 note="Interview every month on the Thursday of the last week, 11 am. The one for December was on 21 December. Medical teachers, doctors, SR, JR, Tutor. Age up to 70. The posts keep changing. No last date is printed. "+ask,
 proof="No. 8231, 17/12/2026: 'On the Thursday of the last week of every month at 11:00 am a \"walk-in interview\" is held. ... This month, December, on 21/12/2026'; 'maximum age 70 years'; 'the number of vacant posts can change from time to time'. No last day; newest entry of the appointment page 29-12-2026."),
r("hin-2.pdf",id="gmc-hingoli-visiting-faculty-walkin-2026",org="Government Medical College, Hingoli",
 title="GMC Hingoli Visiting Faculty Walk-in (7 Posts)",posts=7,state="maharashtra",quals=["medical"],kind="walkin",advt="ShaVaiMaHin/Estt. 1-2/Walk-in/Advertisement 3133/2026",
 notice="https://gmchingoli.in/assets/pdf/Jahirat_002.pdf",mode="walkin",level="district",place="Hingoli",
 note="The first interview was on 17 November, 11 am. It goes on until all posts are filled, no day is printed. 2 posts each in Medicine, Surgery and Gynaecology, 1 in ENT. MD/MS/DNB, age up to 70. The number of posts can go down or up. "+ask,
 proof="No. 3133/2026, 29/10/2026, p.1: 'The posts will be filled by direct interview, held on 17/11/2026 (Tuesday) at 11.00 am and until all vacant posts are filled'; 'total 07'; p.2: 'age limit: not more than 70 years', 'MD/M.S./DNB'. No last day; on the home page 29-12-2026."),
r("igich-ap.pdf",id="igich-bengaluru-associate-professor-contract-2026",org="Indira Gandhi Institute of Child Health (IGICH), Bengaluru",
 title="IGICH Bengaluru Associate Professor and Specialist (Contract)",posts=5,state="karnataka",quals=["medical"],kind="contract",advt="IGICH/ADM/DRC/01/2026-27",
 notice="https://igich.karnataka.gov.in/uploads/AP%20NOTIFICATION_1797336004.pdf",mode="offline",level="state",place="Bengaluru",
 note="No last date is printed. Give the filled form with the papers at the office, 10 am to 5:30 pm. Contract of 11 months. Age for Associate Professor: GM up to 48, OBC 46, SC/ST 53. Fee ₹2000 by DD. Ask the institute before you go whether a post is still open.",
 proof="No: IGICH/ADM/DRC/01/2026-27, 15.12.2026: 'Applications are invited ... Associate Professor/ specialist ... on contract basis for a period of eleven (11) months'; 5 rows of 01 post; p.2: 'should contact the Office with the filled application form and necessary documents', 'working hours from 10.00 AM to 5.30 PM'. No last day on either page; listed under Recruitment Notification 29-12-2026."),
r("dim-atf.pdf",id="dimhans-dharwad-medical-officer-walkin-2026",org="Dharwad Institute of Mental Health and Neurosciences (DIMHANS)",
 title="DIMHANS Dharwad Medical Officer (Addiction Treatment Facility) Walk-in",posts=2,state="karnataka",quals=["medical"],kind="walkin",advt="DIMHANS/EST/Rect/288/2026-27",
 notice="https://dimhans.karnataka.gov.in/uploads/Revised%20Notification%20%20ATF_1797936334.pdf",mode="walkin",level="state",place="Dharwad",
 note="Interview every Friday (working day), 11 am to 1 pm, until the posts are filled. MBBS, age up to 45. Fee ₹500, SC/ST ₹250, by DD. The interview of one candidate is fixed for 30 December. Ask the institute before you go whether a post is still open.",
 proof="Revised Notification No 288/2026-27, 22/12/2026, p.1: Medical Officer 02, MBBS, 45; 'For this post recurring Walk in Interview every Friday (Working Day) 11.00 am to 1.00 pm at Director Office, DIMHANS, Dharwad until posts are filled. (for unfilled posts)'. No last day. Notice of 24/12/2026 calls 1 candidate for Medical Officer (ATF) on 30/12/2026."),
r("dim-walk.pdf",id="dimhans-dharwad-senior-resident-walkin-2026",org="Dharwad Institute of Mental Health and Neurosciences (DIMHANS)",
 title="DIMHANS Dharwad Senior Resident and Assistant Professor (Contract) Walk-in",posts=11,state="karnataka",quals=["medical"],kind="walkin",advt="DIMHANS/EST/Rect/188/2026-27",
 notice="https://dimhans.karnataka.gov.in/uploads/walkin%20interview_1793185690.pdf",mode="walkin",level="state",place="Dharwad",
 note="Interview every Friday (working day), 11 am, until the posts are filled. Psychiatry 9 posts, Medicine 1, Radiology 1. MD/DNB, for some posts DPM too. Kannada is required for Tele-MANAS. Fee ₹500, SC/ST ₹250. Ask the institute before you go whether a post is still open.",
 proof="Notification (Recurring) No 188/2026-27, 29/10/2026, p.1: Sl. 1 to 5 = 01+02+06+01+01 posts; 'Date: 06-11-2026'; 'Unfilled posts will be interviewed on every Friday till filled (Sl.No: 01 to 05)'; p.6: 'recurring walk-in-interview will be held on every Friday 11.00 AM (working day)'. No last day; on the home page 29-12-2026. Part C (3 posts) had only 6-11-2026."),
r("esic-blr.pdf",id="esic-bengaluru-senior-resident-rolling-2026",org="ESIC Medical College, Bengaluru",
 title="ESIC Medical College Bengaluru Senior Resident (Rolling Advertisement)",posts=58,state="karnataka",quals=["medical"],kind="contract",advt="532/A/12/13/2018/SR-Admn",
 notice="https://esic.gov.in/attachments/recruitmentfile/Rolling_Advertisement_for_engaging_Senior_Residents_1792132190.pdf",mode="offline",level="central",place="Bengaluru",
 note="Forms are handed in at the college every Monday, no last date is printed. The interview date comes on the website. MD/MS/DNB, age up to 45. The 58 posts are as on the day of the notice, 29 people were selected in November. "+ask,
 proof="No: 532/A/12/13/2018/SR-Admn, 14-10-2026: 'ROLLING ADVERTISEMENT FOR ENGAGEMENT OF SENIOR RESIDENTS'; 'Total 58'; 'SUBMIT THE FILLED APPLICATION FORM ... ON EVERY MONDAY'; 'THE DATE AND TIME OF INTERVIEW WILL BE INTIMATED ... THROUGH THE WEBSITE'; 'not exceed 45 years'. No last day. Result of 12.11.2026 names 29. On the ESIC list (12651/2026) 29-12-2026."),
r("rat-mo.pdf",id="gmc-ratnagiri-medical-officer-walkin-2026",org="Government Medical College, Ratnagiri",
 title="GMC Ratnagiri Medical Officer Walk-in",posts=None,state="maharashtra",quals=["medical"],kind="walkin",advt="ShaVaiMaRur/Advertisement/4293/2026",applyEnd="2027-01-09",
 notice="https://gmcratnagiri.in/wp-content/uploads/2026/12/Advertisement-Medical-Officer.pdf",mode="walkin",level="district",place="Ratnagiri",
 note="Interview from 11 December for 30 days or until all posts are filled, 10 am to 5 pm. The last date here is counted from these 30 days. Qualification and number of posts are on the college notice board. The job is for 120 days. "+ask,
 proof="No. 4293/2026, 11/12/2026: 'Walk in interview will be held from 11/12/2026 from 10.00 am to 05.00 pm for 30 days or till the all posts are filled whichever is earlier for the post of Medical Officer'; '120 days'; 'Detailed advertisement is being published on the notice board'. 11 December counted as the first day, the 30th is 9 January 2027 (our count)."),
r("churu-jr.pdf",id="churu-medical-college-junior-resident-walkin-2026",org="Pt. Deendayal Upadhyay Medical College, Churu",
 title="PDU Medical College Churu Junior Resident (UTB) Walk-in",posts=None,state="rajasthan",quals=["medical"],kind="walkin",advt="Estt./2026/380",
 notice="https://jankalyanfile.rajasthan.gov.in/WebMyWayFiles/OrderEntry/MCChuru/2026/Recruitment_Related/O_231226_bd62e3ab-286b-49e2-9fc1-4d2b8f5992a3.pdf",mode="walkin",level="district",place="Churu",
 note="Interviews are on since 24 December. The further days, the time, the number of posts and a last date are not printed. For those with MBBS. The job is for 6 months, at most 1 year. Take the original papers and 2 photos. "+ask,
 proof="No: Estt./2026/380, 23.12.2026: 'All MBBS Candidate qualifying as per NMC/Raj-MES norms ... may attend walk in interview at PDU Medical College, Churu ... on 24.12.2026 onwards'; 'Number of posts may be changed at the time of interview'; 'for 06 month and maximum for 01 Year'. No last day and no number. Newest entry of the college page on 29-12-2026."),
]
num=lambda s: sorted(re.findall(r"\d+(?:[:.,]\d+)?",s))
for x in R:
    a,b=num(x["note"]),num(x["note"])
    print(x["id"],len(x["note"]),len(x["note"]),len(x["proof"]),len(x["title"]),"" if a==b else f"DIFF {a} {b}")
json.dump(R,open("rows.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
