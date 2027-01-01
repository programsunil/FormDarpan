# Where To Get Correct Information: The Real Government Sites And The Daily Work

**Date:** 26 December 2026. All Sources Were Opened On This Day.

**Meaning Of The Marks:** [1], [2] = Number Of The Source Given Below. "My Opinion" Or "My Estimate" = Advice, Not A Statement Of Any Government Rule.

---

## The Straight Point

- **Opened 222 Official Addresses One By One, 201 Opened.** 48 Are From Bihar. The Full List Is Below In Section 2 And In The File `04-Updates/official-sources.csv`, Which Opens In Excel [1].
- **The Addresses Of Government Sites Have Changed In Large Numbers.** Railway Recruitment, NTA, CRPF, BSF, CISF, EPFO, SBI, AFCAT All Have New Addresses. If The Old Link Is Given, A Student Will Reach A Closed Or Wrong Site (Section 3).
- **`.gov.in` And `.nic.in` Are The Surest Sign, But Not Every Real Site Has Them.** IBPS, LIC, Most Government Companies And The Working Site Of Bihar Board Are Not On Them (Section 4).
- **Do Not Copy Even A Link From A Government Page With Your Eyes Closed.** One Regional Site Of SSC And A Page Of Eastern Railway Still Send You Today To Addresses That Are No Longer Government [2][3].
- **Dates Change, And Government Notices Also Have Mistakes.** Recently The Dates Of CMAT And The Chhattisgarh Board Were Found Changed (Section 7). That Is Why A "Last Check Date" Is Necessary On Every Post.
- **RSS (A Running List Of The New Things On A Site), Which Tells News On Its Own, Turned Out Useful Only For UPSC And PIB.** The Other Sites Have To Be Opened By Hand Every Day (Section 6).
- **Most Boards Do Not Stop You From Linking, But CTET, JAC (Jharkhand Board), ESIC And RRB Say To Ask Permission First** (Section 5).
- **Be Careful On These Bihar Sites For Now:** The Security Certificate Was Found Expired For BPSSC (Since 13 December 2026), Udyami Yojana (Since 16 November 2026), BOCW (Since 23 February 2026) And PMS Scholarship (Since 25 November 2026). The Government Address Of Bihar Board And E-Kalyan Did Not Open At All [1].

---

## 1. How The Check Was Done

On 26 December 2026, Between 2:55 And 3:20 At Night, Every Address Was Opened From This Same PC. First With `curl` (A Program That Opens Sites Without A Browser), And What Did Not Open With Another Program Called `Node`. Some Sites Were Also Seen In The Browser [1].

Meaning Of The "Check" Column Of The Table:

| Written | Meaning |
|---|---|
| Opened | Got Reply 200 (All Fine) And The Page Came |
| Opened* | Did Not Open With One Program, Opened With The Other. It Should Open In A Normal Browser |
| Opened (Frame) | The Site Is Running, But Its Content Is Built Only In The Browser. So I Did Not Read The Notices Inside |
| Blocked The Machine | The Site Blocked The Program. The Site Is Not Closed; See It Yourself In A Browser |
| No: ... | Did Not Open, With The Reason. **Do Not Treat These As "Checked"** |
| Certificate Expired | The Site's Security Certificate (Certificate: A Digital Paper That Tells The Browser Who The Site Is) Has Gone Out Of Date. The Browser Gives A Red Warning |

Remember Two Limits:

- The Check Was At Midnight. Some Government Sites Are Closed Or Slow At Night. See The Ones That Did Not Open Once More In The Day.
- The "What Is Published" Column Is There To Show The Way. The Name Of A Recruitment Being There Does Not Mean That The Recruitment Is Running Now.

---

## 2. The Checked List

Next To The Name Of The Body Are The **Real Address** (Main Site) And The **Notice Page** (Where A New Notice Comes First). Where The Notice Page Is Empty, Look From The Main Page Itself.

### Centre: Commissions, Railway, Banks, Insurance

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 1 | UPSC (Union Public Service Commission) | [upsc.gov.in](https://www.upsc.gov.in/) | [Open](https://www.upsc.gov.in/advertisements/) | IAS, NDA, CDS, Direct Recruitment, Calendar, Result | Opened | The Site Is Newly Made, Old Deep Links May Break. RSS: upsc.gov.in/rss-feed/ |
| 2 | UPSC Application Portal | [upsconline.nic.in](https://upsconline.nic.in/) |  | Form, OTR | Opened | upsconline.gov.in Also Opened |
| 3 | SSC (Staff Selection Commission, Main) | [ssc.gov.in](https://ssc.gov.in/) | [Open](https://ssc.gov.in/home/notice-board) | CGL, CHSL, MTS, GD, Calendar, Result | Opened | It Is A JavaScript Site: It Can Be Read Only In A Browser. The Old ssc.nic.in Did Not Open |
| 4 | SSC Eastern Region (ER, Kolkata) | [sscer.org](https://sscer.org/) | [Open](https://sscer.org/notices) | Admit Card, Regional Notices | Opened |  |
| 5 | SSC Central Region (CR, Prayagraj: Bihar, UP) | [ssccr.gov.in](https://ssccr.gov.in/) | [Open](https://ssccr.gov.in/admit-card) | Admit Card, Exam Status | Opened | The Most Useful For Bihar And UP. The Old ssc-cr.org Now Gives 403 |
| 6 | SSC North Eastern (NER, Guwahati) | [sscner.org.in](https://sscner.org.in/) |  | Admit Card, Notice | No: Certificate Expired | Do Not Give Its Link For Now |
| 7 | SSC Northern Region (NR, Delhi) | [sscnr.nic.in](https://sscnr.nic.in/) |  | Admit Card, Notice | No: Connection Broke | sscnr.net.in Is Not The Real One, It Is A Private Blog |
| 8 | SSC Western Region (WR, Mumbai) | [sscwr.net](https://www.sscwr.net/) | [Open](https://www.sscwr.net/notice_board.php) | Admit Card, Notice | Opened |  |
| 9 | SSC Southern Region (SR, Chennai) | [sscsr.gov.in](https://sscsr.gov.in/) | [Open](https://sscsr.gov.in/Indexes/notice) | Admit Card, Notice | Opened |  |
| 10 | SSC Karnataka-Kerala (KKR, Bengaluru) | [ssckkr.gov.in](https://ssckkr.gov.in/) | [Open](https://ssckkr.gov.in/Notifications/Index) | Admit Card, Notice | Opened | The Old ssckkr.kar.nic.in Sends You Here |
| 11 | SSC Madhya Pradesh Region (MPR, Raipur) | [sscmpr.gov.in](https://sscmpr.gov.in/newlook/site/index.html) |  | Admit Card, Notice | Opened | The Old sscmpr.org Is Now A Sample Page Of A Cement Company |
| 12 | SSC North Western (NWR, Chandigarh) | [sscnwr.org](https://www.sscnwr.org/) | [Open](https://www.sscnwr.org/archive-notice.php) | Admit Card, Notice | Opened |  |
| 13 | RRB (All Railway Recruitment Boards, New Shared Site) | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/) |  | NTPC, Group D, ALP, JE: CEN, Exam Date, Result | Opened | The 21 Old RRB Sites Are Going To Be Closed |
| 14 | RRB Patna | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/patna) |  | CEN Notices Of Patna, Result | Opened | The Old rrbpatna.gov.in Now Sends You Here |
| 15 | RRB Muzaffarpur | [rrb.indianrailways.gov.in](https://rrb.indianrailways.gov.in/muzaffarpur) |  | CEN Notices Of Muzaffarpur | Opened |  |
| 16 | RRB Application Portal | [rrbapply.gov.in](https://www.rrbapply.gov.in/) |  | Form, Aadhaar Check, Login | Opened |  |
| 17 | RRC East Central Railway (ECR, Hajipur) | [ecr.indianrailways.gov.in](https://ecr.indianrailways.gov.in/) |  | Apprentice, Sports Quota, Departmental Recruitment | Opened* | rrcecr.gov.in Did Not Open |
| 18 | RRC Western Railway (WR) | [rrc-wr.com](https://www.rrc-wr.com/) | [Open](https://www.rrc-wr.com/Home/Notifications) | Apprentice, Sports Quota | Opened |  |
| 19 | RRC Central Railway (CR) | [rrccr.com](https://www.rrccr.com/) |  | Apprentice, Sports Quota | Opened |  |
| 20 | RRC Eastern Railway (ER) | [rrcer.org](https://www.rrcer.org/) |  | Apprentice | No: 406 | The Recruitment Link On Eastern Railway's Own Page Goes To ww38.rrcer.com: Do Not Open It |
| 21 | RRC Northern Railway (NR) | [rrcnr.org](https://www.rrcnr.org/) |  | Apprentice, Group D | Blocked The Machine (403) | See It Yourself In A Browser |
| 22 | RRC North Central Railway (Prayagraj) | [rrcpryj.org](https://www.rrcpryj.org/) |  | Apprentice | Blocked The Machine (403) | See It Yourself In A Browser |
| 23 | IBPS | [ibps.in](https://www.ibps.in/) | [Open](https://www.ibps.in/index.php/recruitment/) | PO, Clerk, SO, RRB (Regional Rural Bank), Calendar | Opened | The Form Is Filled On ibpsreg.ibps.in. Its RSS Is Useless |
| 24 | SBI Careers | [sbi.bank.in](https://sbi.bank.in/web/careers) | [Open](https://sbi.bank.in/web/careers/current-openings) | PO, Clerk, SO, Apprentice | Opened | sbi.co.in Now Sends You Here |
| 25 | RBI (Main) | [rbi.org.in](https://www.rbi.org.in/) |  | Rules, Press Release | Opened |  |
| 26 | RBI Recruitment | [opportunities.rbi.org.in](https://opportunities.rbi.org.in/) | [Open](https://opportunities.rbi.org.in/Scripts/Vacancies.aspx) | Grade B, Assistant, Result | Opened |  |
| 27 | NABARD | [nabard.org](https://www.nabard.org/) |  | Grade A/B, Development Assistant | No: No Reply Came | Did Not Open In The Browser Either |
| 28 | SIDBI | [sidbi.in](https://www.sidbi.in/en/careers) |  | Grade A/B | Opened |  |
| 29 | IPPB (India Post Payments Bank) | [ippbonline.bank.in](https://ippbonline.bank.in/) |  | Executive Recruitment | Opened | The Old ippbonline.com Does Not Open Now |
| 30 | LIC | [licindia.in](https://licindia.in/web/guest/careers) |  | AAO, ADO, Assistant | Opened |  |

### Centre: NTA And National Entrance Exams

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 31 | NTA (New Main Site) | [nta.gov.in](https://nta.gov.in/) | [Open](https://nta.gov.in/notices/) | All Exams, Notices, Dates | Opened | Even A Wrong Address Shows The Main Page With 200, So Check The Page With Your Own Eyes |
| 32 | NTA (Old Site) | [nta.ac.in](https://nta.ac.in/) |  | Old Notices And PDF | Opened | Still Open, New Notice PDFs Were Also Found Here |
| 33 | NTA Profile And Exam Portal | [exams.nta.gov.in](https://exams.nta.gov.in/) |  | My NTA Profile, Form | Opened (Frame) | Started In December 2026 |
| 34 | JEE Main | [jeemain.nta.nic.in](https://jeemain.nta.nic.in/) | [Open](https://nta.gov.in/exams/jee-main) | Engineering Admission | Opened |  |
| 35 | NEET UG | [neet.nta.nic.in](https://neet.nta.nic.in/) | [Open](https://nta.gov.in/exams/neet-ug) | Medical Admission | Opened | The 2027 Date Has Not Come Yet |
| 36 | CUET UG | [cuet.nta.nic.in](https://cuet.nta.nic.in/) |  | Graduate (UG) Admission | Opened | The Page Title Is Still Of 2025 |
| 37 | CUET PG | [exams.nta.nic.in](https://exams.nta.nic.in/cuet-pg/) | [Open](https://nta.gov.in/exams/cuet-pg) | PG Admission | Opened |  |
| 38 | UGC-NET | [ugcnet.nta.nic.in](https://ugcnet.nta.nic.in/) |  | JRF, Assistant Professor | Opened |  |
| 39 | CSIR-NET | [csirnet.nta.nic.in](https://csirnet.nta.nic.in/) |  | NET For Science Subjects | Opened |  |
| 40 | CMAT | [nta.gov.in](https://nta.gov.in/exams/cmat/) |  | MBA Admission | Opened | The Old exams.nta.nic.in/cmat/ Is 404 |
| 41 | Sainik School (AISSEE) | [exams.nta.nic.in](https://exams.nta.nic.in/sainik-school-society/) |  | Class 6 And 9 | Opened |  |
| 42 | GATE 2027 (IIT Madras) | [gate2027.iitm.ac.in](https://gate2027.iitm.ac.in/) | [Open](https://gate2027.iitm.ac.in/notifications) | M.Tech And PSU Recruitment | Opened | The Address Changes Every Year |
| 43 | JEE Advanced 2027 (IIT Delhi) | [jeeadv.ac.in](https://jeeadv.ac.in/) |  | IIT Admission | Opened |  |
| 44 | CLAT | [consortiumofnlus.ac.in](https://consortiumofnlus.ac.in/) |  | Law (LLB/LLM) | Opened |  |
| 45 | JoSAA | [josaa.nic.in](https://josaa.nic.in/) |  | IIT/NIT Seat Allotment | Opened |  |
| 46 | MCC | [mcc.nic.in](https://mcc.nic.in/) |  | Medical Counselling | Opened |  |
| 47 | AIIMS Exams | [aiimsexams.ac.in](https://www.aiimsexams.ac.in/) | [Open](https://www.aiimsexams.ac.in/landingpage/key-dates) | NORCET, INI-CET, Staff Recruitment | Opened |  |
| 48 | AIIMS Patna | [aiimspatna.edu.in](https://aiimspatna.edu.in/) |  | Nursing, Faculty, Technician | Blocked The Machine (307) | See It Yourself In A Browser |
| 49 | NBEMS | [natboard.edu.in](https://natboard.edu.in/) |  | NEET PG, FMGE | Blocked The Machine (403) | See It Yourself In A Browser |
| 50 | UGC | [ugc.gov.in](https://www.ugc.gov.in/) |  | Rules, List Of Fake Universities | Opened* |  |
| 51 | IGNOU | [ignou.ac.in](https://www.ignou.ac.in/) |  | Admission, Date Sheet, Result | Opened |  |
| 52 | NIOS | [nios.ac.in](https://www.nios.ac.in/) |  | Open School 10th/12th | Opened |  |
| 53 | CTET | [ctet.nic.in](https://ctet.nic.in/) |  | Teacher Eligibility | Opened | Asks For Permission Before Giving A Link |
| 54 | CBSE (Main) | [cbse.gov.in](https://www.cbse.gov.in/) | [Open](https://www.cbse.gov.in/cbsenew/cbse.html) | Date Sheet, Circulars, Recruitment | Opened | results.cbse.nic.in Did Not Open That Night |
| 55 | CBSE Academic | [cbseacademic.nic.in](https://cbseacademic.nic.in/) |  | Syllabus, Sample Papers | Opened |  |
| 56 | NCERT | [ncert.nic.in](https://ncert.nic.in/) | [Open](https://ncert.nic.in/vacancies.php) | Book PDF, Recruitment | Opened |  |

### Centre: Army, Armed Forces, Post, Science, Schools

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 57 | Indian Army | [joinindianarmy.nic.in](https://joinindianarmy.nic.in/) | [Open](https://joinindianarmy.nic.in/whats_new_jco_or_agniveer.htm) | Agniveer, JCO/OR, Officers, Result | Opened |  |
| 58 | Indian Navy | [joinindiannavy.gov.in](https://www.joinindiannavy.gov.in/) |  | Agniveer SSR/MR, Officers | Opened | agniveernavy.cdac.in Gave 503 |
| 59 | Air Force: Agniveervayu | [iafrecruitment.edcil.co.in](https://iafrecruitment.edcil.co.in/) | [Open](https://iafrecruitment.edcil.co.in/agniveervayu/) | Agniveervayu, Airmen | Opened | The Old agnipathvayu.cdac.in Does Not Open Now |
| 60 | Air Force: AFCAT | [afcat.edcil.co.in](https://afcat.edcil.co.in/) |  | Officer Recruitment | Opened | The Old afcat.cdac.in Does Not Open Now |
| 61 | Coast Guard Recruitment | [joinindiancoastguard.cdac.in](https://joinindiancoastguard.cdac.in/) | [Open](https://indiancoastguard.gov.in/recruitment) | Navik, Yantrik, AC | Opened |  |
| 62 | CRPF Recruitment | [rect.crpf.gov.in](https://rect.crpf.gov.in/) | [Open](https://crpf.mha.gov.in/hi/Important-Notification) | Constable, HC, SI | Opened | The Main Site Is Now crpf.mha.gov.in |
| 63 | BSF Recruitment | [rectt.bsf.gov.in](https://rectt.bsf.gov.in/) | [Open](https://rectt.bsf.gov.in/updates) | Constable, HC, Tradesman | Opened | The Main Site Is Now bsf.mha.gov.in |
| 64 | CISF Recruitment | [cisfrectt.cisf.gov.in](https://cisfrectt.cisf.gov.in/) |  | Constable, HC, ASI | Opened | The Main Site Is Now cisf.mha.gov.in |
| 65 | ITBP Recruitment | [recruitment.itbpolice.nic.in](https://recruitment.itbpolice.nic.in/) |  | Constable, SI | Opened |  |
| 66 | SSB Recruitment | [recruitment.ssb.gov.in](https://recruitment.ssb.gov.in/) | [Open](https://ssb.mha.gov.in/recruitment) | Constable, HC, SI | Opened | The Old ssbrectt.gov.in Does Not Open Now |
| 67 | Assam Rifles | [assamrifles.mha.gov.in](https://assamrifles.mha.gov.in/) |  | Technical/Tradesman | Opened (Frame) |  |
| 68 | Ministry Of Home Affairs (IB Recruitment Too) | [mha.gov.in](https://www.mha.gov.in/) |  | IB ACIO, SA, MTS | Opened |  |
| 69 | India Post | [indiapost.gov.in](https://www.indiapost.gov.in/) |  | Postal Recruitment, Notice | No: 503 | Found Closed In The Browser Too |
| 70 | India Post GDS | [indiapostgdsonline.gov.in](https://indiapostgdsonline.gov.in/) |  | Gramin Dak Sevak, Merit List | Opened |  |
| 71 | DRDO | [drdo.gov.in](https://www.drdo.gov.in/) | [Open](https://www.drdo.gov.in/drdo/en/offerings/vacancies) | CEPTAM, JRF, Apprentice | Opened | The Hindi-Script Web Address Of DRDO (drdo.sarkar.bharat Written In Hindi Letters) Is Also Real |
| 72 | DRDO-RAC | [rac.gov.in](https://rac.gov.in/) |  | Scientist B | Opened |  |
| 73 | ISRO | [isro.gov.in](https://www.isro.gov.in/Careers.html) | [Open](https://www.isro.gov.in/CareerOpportunities.html) | Scientist, Technician | Opened |  |
| 74 | BARC | [barc.gov.in](https://www.barc.gov.in/) | [Open](https://www.barc.gov.in/careers/recruitment.html) | OCES/DGFS, Stipendiary Trainee | Opened | Form: recruit.barc.gov.in |
| 75 | NPCIL | [npcilcareers.co.in](https://www.npcilcareers.co.in/) |  | Executive Trainee, Technician | Opened |  |
| 76 | ESIC | [esic.gov.in](https://esic.gov.in/recruitments) |  | UDC, Nursing Officer, Doctor | Opened | Asks For Permission By Email For Linking |
| 77 | EPFO | [epfo.gov.in](https://www.epfo.gov.in/) | [Open](https://www.epfo.gov.in/recruitments/) | SSA, EO/AO, PF Services | Opened | The Old epfindia.gov.in Now Comes Here |
| 78 | FCI | [fci.gov.in](https://fci.gov.in/) | [Open](https://fci.gov.in/whatsnewdetails) | AG-III, Manager | Opened | The Old recruitmentfci.in Is Closed (410) |
| 79 | NVS (Navodaya) | [navodaya.gov.in](https://navodaya.gov.in/nvs/) |  | TGT/PGT, Non-Teaching, Notice | Opened (Frame) | Only The Frame Was Found, See Notices In A Browser |
| 80 | NVS Class 6/9 Admission | [cbseitms.rcil.gov.in](https://cbseitms.rcil.gov.in/nvs/) |  | JNVST Form, Admit Card | Opened |  |
| 81 | KVS (Kendriya Vidyalaya) | [kvs.gov.in](https://kvs.gov.in/) |  | PRT/TGT/PGT, Admission | Opened | kvsangathan.nic.in Sends You Here |
| 82 | EMRS / NESTS | [nests.tribal.gov.in](https://nests.tribal.gov.in/) |  | Eklavya School Recruitment | Opened | It Has Its Own "Fake Alerts" Page |
| 83 | NHM (National) | [nhm.gov.in](https://nhm.gov.in/) |  | Contract Recruitment | Opened |  |
| 84 | Supreme Court | [sci.gov.in](https://www.sci.gov.in/recruitments/) |  | JCA, Law Clerk | Opened |  |
| 85 | NIC | [nic.gov.in](https://www.nic.gov.in/) |  | Scientist B, Scientific Officer | Opened |  |
| 86 | NIELIT | [nielit.gov.in](https://www.nielit.gov.in/) |  | O Level, CCC, Recruitment | Opened |  |
| 87 | ICMR | [icmr.gov.in](https://www.icmr.gov.in/employment-opportunities) |  | Project, Technical | Opened |  |
| 88 | CSIR | [csir.res.in](https://www.csir.res.in/) |  | JSA, SO/ASO | Opened |  |

### Centre: PSUs (Government Companies)

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 89 | NTPC | [careers.ntpc.co.in](https://careers.ntpc.co.in/recruitment/) |  | Engineer, Diploma Trainee | Opened | This Is The Electricity Company, Not The NTPC Of Railway |
| 90 | ONGC | [ongcindia.com](https://ongcindia.com/web/eng/career) | [Open](https://ongcindia.com/web/eng/career/recruitment-notice) | Executive, Apprentice | Opened |  |
| 91 | SAIL | [sailcareers.com](https://sailcareers.com/) |  | Management Trainee, OCT/ACT | Opened |  |
| 92 | BEL | [bel-india.in](https://bel-india.in/job-notifications/) |  | Probationary/Project Engineer | Opened |  |
| 93 | HAL | [hal-india.co.in](https://hal-india.co.in/career) |  | Trainee, Apprentice | Opened |  |
| 94 | Coal India | [coalindia.in](https://www.coalindia.in/career-cil/) | [Open](https://www.coalindia.in/career-cil/jobs-coal-india/) | Management Trainee | Opened |  |
| 95 | HPCL | [hindustanpetroleum.com](https://www.hindustanpetroleum.com/careers) | [Open](https://www.hindustanpetroleum.com/job-openings) | Engineer, Technician | Opened |  |
| 96 | BPCL | [bharatpetroleum.in](https://www.bharatpetroleum.in/) |  | Recruitment | Opened | The Careers Page Had An Error, Only The Main Page Opened |
| 97 | IOCL | [iocl.com](https://iocl.com/latest-job-opening) |  | Apprentice, Engineer | Blocked The Machine (307) | See It Yourself In A Browser |
| 98 | GAIL | [gailonline.com](https://www.gailonline.com/) | [Open](https://www.gailonline.com/vacancies.html) | Executive Trainee | Opened |  |
| 99 | POWERGRID | [powergrid.in](https://www.powergrid.in/) |  | Engineer/Diploma Trainee | Opened | careers.powergrid.in Gave An Empty Reply |
| 100 | BHEL | [careers.bhel.in](https://careers.bhel.in/) |  | Engineer/Supervisor Trainee | Incomplete | Got An Almost Empty Page |
| 101 | AAI (Airports Authority) | [aai.aero.in](https://aai.aero.in/) |  | ATC, Junior Executive | Opened | The Old aai.aero Sends You Here |
| 102 | DFCCIL | [dfccil.com](https://dfccil.com/Home/DynemicPages?MenuId=78) |  | MTS, Executive | Opened |  |
| 103 | DMRC | [delhimetrorail.com](https://www.delhimetrorail.com/career) |  | Metro Recruitment | Opened* |  |
| 104 | NHPC | [nhpcindia.com](https://www.nhpcindia.com/welcome/job) |  | Trainee Engineer | Opened |  |
| 105 | RITES | [rites.com](https://www.rites.com/Career) |  | Contract Engineer | Opened |  |
| 106 | NHAI | [nhai.gov.in](https://nhai.gov.in/) |  | Deputy Manager | Opened |  |
| 107 | ECIL | [ecil.co.in](https://www.ecil.co.in/jobopenings) |  | GET, ITI Trade | Opened |  |

### Centre: Portals, Schemes, Sources For Checking

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 108 | Employment News (Rozgar Samachar) | [employmentnews.gov.in](https://employmentnews.gov.in/) |  | Weekly List Of Recruitment | Opened (Frame) | The Www Address Gives A Certificate Error, Open It Without Www |
| 109 | NCS (National Career Service) | [ncs.gov.in](https://ncs.gov.in/) | [Open](https://ncs.gov.in/job-listing) | Job List, Job Fairs | Opened | It Also Has Jobs Of Private Companies |
| 110 | Apprentice Portal (NAPS) | [apprenticeshipindia.gov.in](https://www.apprenticeshipindia.gov.in/) |  | ITI Apprentice | Opened |  |
| 111 | NATS | [nats.education.gov.in](https://nats.education.gov.in/) |  | Diploma/degree Apprentice | Opened |  |
| 112 | Skill India Digital | [skillindiadigital.gov.in](https://www.skillindiadigital.gov.in/) |  | Free Courses | Opened |  |
| 113 | DGT (ITI) | [dgt.gov.in](https://dgt.gov.in/) |  | ITI, CTS/CITS | Opened |  |
| 114 | myScheme | [myscheme.gov.in](https://www.myscheme.gov.in/) |  | Eligibility For Government Schemes | Opened* |  |
| 115 | PIB | [pib.gov.in](https://www.pib.gov.in/) | [Open](https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3) | Government Press Releases | Opened | The Second Link Is The Hindi RSS, Found Working |
| 116 | PIB Fact Check | [pib.gov.in](https://www.pib.gov.in/factcheck.aspx) |  | Warnings About Fake News And Sites | Opened |  |
| 117 | E-Gazette (Gazette Of India) | [egazette.gov.in](https://egazette.gov.in/) |  | Rules, Recruitment Rules | Opened |  |
| 118 | NSP (National Scholarship) | [scholarships.gov.in](https://scholarships.gov.in/) |  | Scholarship Form | Opened |  |
| 119 | DigiLocker | [digilocker.gov.in](https://www.digilocker.gov.in/) |  | Mark Sheet, Certificate | Opened* |  |
| 120 | UMANG | [web.umang.gov.in](https://web.umang.gov.in/) |  | Government Services | Opened* |  |
| 121 | E-Shram | [eshram.gov.in](https://eshram.gov.in/) |  | Worker Registration | Opened |  |
| 122 | PM-Kisan | [pmkisan.gov.in](https://pmkisan.gov.in/) |  | Farmer Instalment | Opened |  |
| 123 | Ayushman (Beneficiary) | [beneficiary.nha.gov.in](https://beneficiary.nha.gov.in/) |  | Ayushman Card | Opened (Frame) | pmjay.gov.in Did Not Open |
| 124 | UIDAI (Aadhaar) | [uidai.gov.in](https://uidai.gov.in/) |  | Aadhaar Services | Opened |  |

### Bihar: Recruitment Commissions And Boards

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 125 | BPSC | [bpsc.bihar.gov.in](https://bpsc.bihar.gov.in/) | [Open](https://bpsc.bihar.gov.in/exam-calendar/) | CCE, TRE (Teacher), AEDO, Calendar, Result | Opened | TRE Is Also Published Here |
| 126 | BPSC Application Portal | [bpsconline.bihar.gov.in](https://bpsconline.bihar.gov.in/) |  | OTR, Form, Admit Card | Opened (Frame) |  |
| 127 | BSSC | [bssc.bihar.gov.in](https://bssc.bihar.gov.in/) | [Open](https://bssc.bihar.gov.in/NoticeBoard.htm) | CGL, Inter Level, Stenographer | Opened | onlinebssc.com Does Not Open Now |
| 128 | CSBC (Constable) | [csbc.bihar.gov.in](https://csbc.bihar.gov.in/) | [Open](https://csbc.bihar.gov.in/Notices.htm) | Constable, Driver, Prohibition | Opened | Denials Of Fake News Are Also Published In This List |
| 129 | BPSSC (Sub-Inspector) | [bpssc.bihar.gov.in](https://bpssc.bihar.gov.in/) | [Open](https://bpssc.bihar.gov.in/Notices.htm) | SI, ASI, Range Officer | No: Certificate Expired | Notice Page: Certificate Expired; The Browser Will Warn; Do Not Tell People To Go Past The Warning |
| 130 | BTSC | [btsc.bihar.gov.in](https://btsc.bihar.gov.in/) | [Open](https://btsc.bihar.gov.in/notice-board) | JE, Staff Nurse, Doctor, Insect Collector | Opened |  |
| 131 | BSUSC (University Service Commission) | [bsusc.bihar.gov.in](https://bsusc.bihar.gov.in/) | [Open](https://bsusc.bihar.gov.in/Home/Notifications) | Assistant Professor | Opened |  |
| 132 | Patna High Court | [patnahighcourt.gov.in](https://patnahighcourt.gov.in/) | [Open](https://patnahighcourt.gov.in/notices/recruitments) | Assistant, Stenographer, District Judge | Opened |  |
| 133 | BSPHCL (Electricity) | [bsphcl.co.in](https://bsphcl.co.in/) |  | Technician, JE, Clerk | Opened (Frame) | Only The Frame Was Found, See Notices In A Browser |
| 134 | SHS Bihar (NHM) | [shs.bihar.gov.in](https://shs.bihar.gov.in/) | [Open](https://shs.bihar.gov.in/Advertisement.php) | CHO, ANM, Lab Technician | Opened |  |
| 135 | Bihar Police (Main) | [police.bihar.gov.in](https://police.bihar.gov.in/) |  | Notice, Direct Recruitment (Sports) | Opened (Frame) | Only The Frame Was Found |
| 136 | Legislative Assembly | [vidhansabha.bihar.gov.in](https://vidhansabha.bihar.gov.in/) | [Open](https://vidhansabha.bihar.gov.in/Recruitment%20Notice.html) | Secretariat Recruitment | Opened |  |
| 137 | WCDC (Women And Child Development) | [wcdc.bihar.gov.in](https://wcdc.bihar.gov.in/) | [Open](https://wcdc.bihar.gov.in/Careers) | District-Level Contract Recruitment | Opened |  |
| 138 | JEEViKA (BRLPS) | [brlps.in](https://brlps.in/) | [Open](https://brlps.in/Career) | Block Manager, Area Coordinator | Opened |  |

### Bihar: Boards, Admission, Universities

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 139 | BSEB (Government Address) | [biharboardonline.bihar.gov.in](https://biharboardonline.bihar.gov.in/) |  | Matric, Inter, STET | No: Connection Broke | Did Not Open In The Browser Either |
| 140 | BSEB (Working Address) | [biharboardonline.com](https://biharboardonline.com/) |  | Matric, Inter, Registration, Dummy Card | Opened | The Routine Link Is Still Of 2026 |
| 141 | BSEB Inter | [intermediate.biharboardonline.com](https://intermediate.biharboardonline.com/) |  | Second Dummy Card For 2027, Registration | Opened |  |
| 142 | OFSS (Inter/degree Admission) | [ofssbihar.net](https://www.ofssbihar.net/) |  | Admission To Class 11, Merit List | Opened | ofssbihar.in Showed Only A Test Message |
| 143 | BCECEB | [bceceboard.bihar.gov.in](https://bceceboard.bihar.gov.in/) | [Open](https://bceceboard.bihar.gov.in/NoticeBoard.php) | Polytechnic, ITI, Para-Medical, UGEAC | Opened |  |
| 144 | Education Department | [state.bihar.gov.in](https://state.bihar.gov.in/educationbihar/CitizenHome.html) |  | Orders, Teacher Appointment | Opened | With Cookies Off, The Page Keeps Loading |
| 145 | Patna University | [pup.ac.in](https://pup.ac.in/) |  | Admission, Result | Opened | The Www Address Stopped At TLS |
| 146 | Patliputra University | [ppup.ac.in](https://ppup.ac.in/) | [Open](https://ppup.ac.in/notice) | Admission, Result | Opened |  |
| 147 | BRABU Muzaffarpur | [brabu.ac.in](https://brabu.ac.in/) |  | Admission, Result | Opened |  |
| 148 | Magadh University | [magadhuniversity.ac.in](https://www.magadhuniversity.ac.in/) |  | Admission, Result | Opened (Frame) |  |
| 149 | VKSU Arrah | [vksu.ac.in](https://vksu.ac.in/) |  | Admission, Result | Opened |  |
| 150 | LNMU Darbhanga | [lnmu.ac.in](https://lnmu.ac.in/) |  | Admission, Result, B.Ed CET | Blocked The Machine (403) |  |
| 151 | BNMU Madhepura | [bnmu.ac.in](https://bnmu.ac.in/) |  | Admission, Result | Opened (Frame) |  |
| 152 | Munger University | [mungeruniversity.ac.in](https://www.mungeruniversity.ac.in/) |  | Admission, Result | Opened |  |
| 153 | Jai Prakash University Chapra | [jpv.ac.in](https://jpv.ac.in/) |  | Admission, Result | Opened* |  |
| 154 | Nalanda Open University | [nalandaopenuniversity.com](https://www.nalandaopenuniversity.com/) |  | Admission, Result | Opened |  |

### Bihar: Schemes, Scholarships, Services

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 155 | RTPS / ServicePlus | [serviceonline.bihar.gov.in](https://serviceonline.bihar.gov.in/) |  | Caste, Income, Residence Certificate | Opened | rtps.bihar.gov.in Has An Empty Server Page, Do Not Give Its Link |
| 156 | 7 Nischay (MNSSBY) | [7nishchay-yuvaupmission.bihar.gov.in](https://www.7nishchay-yuvaupmission.bihar.gov.in/) | [Open](https://www.7nishchay-yuvaupmission.bihar.gov.in/notifications) | Student Credit Card, Self-Help Allowance, Kushal Yuva | Opened |  |
| 157 | E-Kalyan | [ekalyan.bih.nic.in](https://ekalyan.bih.nic.in/) |  | Kanya Utthan, Incentive Money | No: No Reply Came | Could Not Settle The New Address |
| 158 | Medhasoft | [medhasoft.bihar.gov.in](https://medhasoft.bihar.gov.in/) |  | Incentive Money, DBT | Opened* | The Old medhasoft.bih.nic.in Did Not Open |
| 159 | PMS Scholarship | [pmsonline.bihar.gov.in](https://pmsonline.bihar.gov.in/) |  | Post-Matric Scholarship (SC/ST/BC/EBC) | No: Certificate Expired | Check Again Before Giving The Link |
| 160 | Labour Resources Department | [state.bihar.gov.in](https://state.bihar.gov.in/labour/CitizenHome.html) |  | Job Fair, Labour Schemes | Opened | I Got The Common State Page, Could Not Read The Department's Content |
| 161 | BOCW (Construction Workers) | [bocwscheme.bihar.gov.in](https://bocwscheme.bihar.gov.in/) |  | Worker Registration, Help | No: Certificate Expired | The Page Did Not Come Even After Removing The Warning |
| 162 | Udyami Yojana | [udyami.bihar.gov.in](https://udyami.bihar.gov.in/) |  | Mukhyamantri Udyami, Laghu Udyami | No: Certificate Expired | Check Again Before Giving The Link |
| 163 | SSPMIS (Pension) | [sspmis.bihar.gov.in](https://www.sspmis.bihar.gov.in/) |  | Old Age, Widow, Disability Pension | Opened |  |
| 164 | DBT Agriculture | [dbtagriculture.bihar.gov.in](https://dbtagriculture.bihar.gov.in/) |  | Farmer Registration, Subsidy | Opened |  |
| 165 | E-Suvidha (Social Welfare) | [esuvidha.bihar.gov.in](https://esuvidha.bihar.gov.in/) |  | Disability, Marriage Assistance And So On | Opened |  |
| 166 | Bihar Skill Development Mission | [biharskilldevelopmentmission.in](https://www.biharskilldevelopmentmission.in/) |  | Skill Courses | Opened | The Old skillmissionbihar.org Sends You Here |
| 167 | Bihar Government (Main Portal) | [state.bihar.gov.in](https://state.bihar.gov.in/main/CitizenHome.html) |  | Links Of All Departments | Opened | www.bihar.gov.in Did Not Open |
| 168 | Bihar Gazette | [egazette.bihar.gov.in](https://egazette.bihar.gov.in/GazettePrinting/) |  | Rules, Notifications | Opened |  |

### Uttar Pradesh

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 169 | UPPSC | [uppsc.up.nic.in](https://uppsc.up.nic.in/) | [Open](https://uppsc.up.nic.in/CandidatePages/Notifications.aspx) | PCS, RO/ARO, Calendar | Opened | An Address Like uppsc.gov.in Does Not Open |
| 170 | UPSSSC | [upsssc.gov.in](https://upsssc.gov.in/) | [Open](https://upsssc.gov.in/AllNotifications.aspx) | PET, Lekhpal, VDO | Opened |  |
| 171 | UP Police Recruitment Board | [uppbpb.gov.in](https://uppbpb.gov.in/) | [Open](https://uppbpb.gov.in/Home/Notice) | Constable, SI | Opened |  |
| 172 | UPESSC (Education Service Selection Commission) | [upessc.up.gov.in](https://www.upessc.up.gov.in/) | [Open](https://www.upessc.up.gov.in/Home/Advertisment) | TGT, PGT, UPTET | Opened |  |
| 173 | UP Board (UPMSP) | [upmsp.edu.in](https://upmsp.edu.in/) |  | 10th/12th, Date Sheet | Opened | Result: results.upmsp.edu.in |
| 174 | UP Scholarship | [scholarship.up.gov.in](https://scholarship.up.gov.in/) |  | Pre/Post Matric | Opened |  |
| 175 | Allahabad High Court | [allahabadhighcourt.in](https://www.allahabadhighcourt.in/) |  | RO, ARO, Group C/D | Opened |  |

### Jharkhand

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 176 | JPSC | [jpsc.gov.in](https://www.jpsc.gov.in/) | [Open](https://www.jpsc.gov.in/advertisement.php) | State Civil Service | Opened |  |
| 177 | JSSC | [jssc.jharkhand.gov.in](https://jssc.jharkhand.gov.in/) | [Open](https://jssc.jharkhand.gov.in/whats-new) | CGL, Constable, Teacher | Opened | The Old jssc.nic.in Did Not Open |
| 178 | JAC (Board) | [jac.jharkhand.gov.in](https://jac.jharkhand.gov.in/jac/) | [Open](https://jac.jharkhand.gov.in/jac/notice.html) | 10th/12th, JTET | Opened | Asks For Permission Before Linking. Result: jacresults.com |
| 179 | JCECEB | [jceceb.jharkhand.gov.in](https://jceceb.jharkhand.gov.in/) |  | Engineering, Polytechnic | Opened |  |

### Madhya Pradesh And Chhattisgarh

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 180 | MPPSC | [mppsc.mp.gov.in](https://mppsc.mp.gov.in/) | [Open](https://mppsc.mp.gov.in/Advertisement) | State Service, Forest Service | Opened |  |
| 181 | MPESB (Employees Selection Board) | [esb.mp.gov.in](https://esb.mp.gov.in/) |  | Patwari, Police, Teacher | Opened |  |
| 182 | MP Board (MPBSE) | [mpbse.mp.gov.in](https://mpbse.mp.gov.in/) |  | 10th/12th, Date Sheet | Opened | The Old mpbse.nic.in Did Not Open |
| 183 | CGPSC | [psc.cg.gov.in](https://psc.cg.gov.in/) |  | State Service | Opened |  |
| 184 | CG Vyapam | [vyapamcg.cgstate.gov.in](https://vyapamcg.cgstate.gov.in/) |  | Patwari, Teacher, TET | Opened | The Old vyapam.cgstate.gov.in Did Not Open |
| 185 | CG Board (CGBSE) | [cgbse.nic.in](https://cgbse.nic.in/) |  | 10th/12th, Date Sheet | Opened |  |

### Rajasthan, Delhi, Haryana, Punjab

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 186 | RPSC | [rpsc.rajasthan.gov.in](https://rpsc.rajasthan.gov.in/) | [Open](https://rpsc.rajasthan.gov.in/news) | RAS, Teacher Grade 1/2 | Opened |  |
| 187 | RSSB (Rajasthan Staff Selection Board) | [rssb.rajasthan.gov.in](https://rssb.rajasthan.gov.in/) |  | Patwari, LDC, CET | No: 500 | The Old rsmssb.rajasthan.gov.in Opened |
| 188 | Rajasthan Recruitment Portal | [recruitment.rajasthan.gov.in](https://recruitment.rajasthan.gov.in/) |  | RPSC/RSSB Forms | Opened* | 503 The First Time, Opened With Node The Second Time |
| 189 | Rajasthan Police | [police.rajasthan.gov.in](https://police.rajasthan.gov.in/) |  | Constable | Opened |  |
| 190 | Rajasthan Board (RBSE) | [rajeduboard.rajasthan.gov.in](https://rajeduboard.rajasthan.gov.in/) |  | 10th/12th, REET | Opened, But Error On The Page | Check The Main Page Again |
| 191 | DSSSB | [dsssb.delhi.gov.in](https://dsssb.delhi.gov.in/) | [Open](https://dsssb.delhi.gov.in/dsssb-vacancies) | TGT/PGT, Clerk, Jail Warder | Opened | Certificate Problem On dsssbonline.nic.in |
| 192 | Delhi Police | [delhipolice.gov.in](https://delhipolice.gov.in/) |  | Constable, HC (Recruitment Through SSC) | Opened* |  |
| 193 | HPSC | [hpsc.gov.in](https://hpsc.gov.in/en-us/) |  | HCS, PGT | Opened |  |
| 194 | HSSC | [hssc.gov.in](https://hssc.gov.in/) | [Open](https://hssc.gov.in/advertisement) | CET, Constable, Group C/D | Opened |  |
| 195 | Haryana Board (BSEH) | [bseh.org.in](https://bseh.org.in/home) |  | 10th/12th, HTET | Opened |  |
| 196 | PPSC | [ppsc.gov.in](https://ppsc.gov.in/) |  | State Civil Service | Opened |  |
| 197 | PSSSB | [sssb.punjab.gov.in](https://sssb.punjab.gov.in/) |  | Clerk, Patwari | Opened |  |
| 198 | Punjab Board (PSEB) | [pseb.ac.in](https://www.pseb.ac.in/) |  | 10th/12th, PSTET | Blocked The Machine (403) | See It Yourself In A Browser |

### Uttarakhand, Bengal, Maharashtra, Gujarat, Odisha

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 199 | UKPSC | [psc.uk.gov.in](https://psc.uk.gov.in/) | [Open](https://psc.uk.gov.in/exam%20calendar) | PCS And Other State Exams | Opened |  |
| 200 | UKSSSC | [sssc.uk.gov.in](https://sssc.uk.gov.in/) | [Open](https://sssc.uk.gov.in/exam-calender/) | Group C, Constable | Opened |  |
| 201 | Uttarakhand Board (UBSE) | [ubse.uk.gov.in](https://ubse.uk.gov.in/) |  | 10th/12th, UTET | Opened |  |
| 202 | WBPSC | [psc.wb.gov.in](https://psc.wb.gov.in/) |  | WBCS, Clerkship | Opened | The Old wbpsc.gov.in Did Not Open; wbpsc.in Is A Domain That Is For Sale |
| 203 | WBSSC | [westbengalssc.com](https://www.westbengalssc.com/) |  | Teacher (SLST) | Opened |  |
| 204 | WB Police Recruitment Board | [prb.wb.gov.in](https://prb.wb.gov.in/) |  | Constable, SI | Opened |  |
| 205 | WB Madhyamik Board | [wbbse.wb.gov.in](https://wbbse.wb.gov.in/) |  | Madhyamik (10th) | Opened |  |
| 206 | WB Higher Secondary Council | [wbchse.wb.gov.in](https://wbchse.wb.gov.in/) |  | 12th | Opened |  |
| 207 | WB Health Recruitment Board | [hrb.wb.gov.in](https://www.hrb.wb.gov.in/) |  | Staff Nurse, Doctor | Opened |  |
| 208 | MPSC | [mpsc.gov.in](https://mpsc.gov.in/) |  | State Service, Group B/C | Opened | Form: mpsconline.gov.in |
| 209 | Maharashtra Board (MSBSHSE) | [mahahsscboard.in](https://mahahsscboard.in/) |  | SSC/HSC | Opened (Frame) |  |
| 210 | GPSC | [gpsc.gujarat.gov.in](https://gpsc.gujarat.gov.in/) |  | Class 1/2 | Opened* |  |
| 211 | GSSSB | [gsssb.gujarat.gov.in](https://gsssb.gujarat.gov.in/) |  | Class 3 | Opened |  |
| 212 | OJAS | [ojas.gujarat.gov.in](https://ojas.gujarat.gov.in/) |  | All Forms Of Gujarat | Opened | The Main Page Did Not Open, The Page With The Advertisement List Opened |
| 213 | OPSC | [opsc.gov.in](https://opsc.gov.in/) | [Open](https://opsc.gov.in/recruitment_calendar/) | OCS, ASO, Doctor | Opened |  |
| 214 | OSSC | [ossc.gov.in](https://www.ossc.gov.in/) |  | CGL, Teacher | Opened |  |
| 215 | OSSSC | [osssc.gov.in](https://www.osssc.gov.in/) |  | RI, ARI, Nursing | Opened |  |

### Other States

| No. | Body | Real Address | Notice Page | What Is Published | Check | Please Note |
|---|---|---|---|---|---|---|
| 216 | HPPSC | [hppsc.hp.gov.in](https://hppsc.hp.gov.in/) |  | HAS | Opened | The Www Address Gives A Certificate Error |
| 217 | JKSSB | [jkssb.nic.in](https://jkssb.nic.in/) |  | Clerk, SI | Opened |  |
| 218 | APSC | [apsc.nic.in](https://apsc.nic.in/) |  | CCE | Opened |  |
| 219 | TNPSC | [tnpsc.gov.in](https://www.tnpsc.gov.in/) |  | Group 1, 2, 4 | Opened |  |
| 220 | Kerala PSC | [keralapsc.gov.in](https://www.keralapsc.gov.in/) |  | All State Recruitment | Opened |  |
| 221 | TGPSC | [tgpsc.gov.in](https://www.tgpsc.gov.in/) |  | Group 1 To 4 | Opened |  |
| 222 | APPSC | [psc.ap.gov.in](https://psc.ap.gov.in/) |  | Group 1, 2 | Opened |  |

---

## 3. Addresses That Changed

The Old Addresses Are Still Going Around In Thousands Of Websites, PDFs And WhatsApp Messages. Never Put The Address On The Left Below.

| Body | Old Address | New Address | State Of The Old One |
|---|---|---|---|
| All RRBs | rrbpatna.gov.in, rrbmuzaffarpur.gov.in, rrbcdg.gov.in, rrbkolkata.gov.in And So On | rrb.indianrailways.gov.in/patna (With The City Name At The End) | A Certificate Warning, Then The New Site. Railway Has Written That The 21 Old Sites Will Close Soon [4] |
| NTA | nta.ac.in | nta.gov.in | The Old One Still Working |
| SSC Main | ssc.nic.in | ssc.gov.in | Did Not Open |
| SSC Central Region | ssc-cr.org | ssccr.gov.in | 403 |
| SSC Karnataka-Kerala | ssckkr.kar.nic.in | ssckkr.gov.in | Sends To The New One |
| SSC MP Region | sscmpr.org | sscmpr.gov.in | **No Longer Government**, Sample Page Of A Cement Company |
| CRPF, BSF, CISF, SSB, Assam Rifles | crpf.gov.in, bsf.gov.in And So On | crpf.mha.gov.in, bsf.mha.gov.in And So On | Sends To The New One |
| SSB Recruitment | ssbrectt.gov.in | recruitment.ssb.gov.in | Does Not Open |
| AFCAT | afcat.cdac.in | afcat.edcil.co.in | Does Not Open |
| Agniveervayu | agnipathvayu.cdac.in | iafrecruitment.edcil.co.in | Does Not Open |
| EPFO | epfindia.gov.in | epfo.gov.in | Sends To The New One |
| KVS | kvsangathan.nic.in | kvs.gov.in | Sends To The New One |
| FCI Recruitment | recruitmentfci.in | fci.gov.in | Closed (410) |
| AAI | aai.aero | aai.aero.in | Sends To The New One |
| SBI | sbi.co.in | sbi.bank.in | Sends To The New One |
| IPPB | ippbonline.com | ippbonline.bank.in | Does Not Open |
| CSBC, BPSSC, BTSC | csbc.bih.nic.in, bpssc.bih.nic.in, btsc.bih.nic.in | csbc.bihar.gov.in, bpssc.bihar.gov.in, btsc.bihar.gov.in | Did Not Open |
| BSSC Form | onlinebssc.com | Take The Link From bssc.bihar.gov.in | Does Not Open |
| JSSC | jssc.nic.in | jssc.jharkhand.gov.in | Did Not Open |
| MP Board | mpbse.nic.in | mpbse.mp.gov.in | Did Not Open, Although This Is What Is Printed On The Board's Own Letter |
| CG Vyapam | vyapam.cgstate.gov.in | vyapamcg.cgstate.gov.in | Did Not Open |
| WBPSC | wbpsc.gov.in | psc.wb.gov.in | Did Not Open |
| Rajasthan Selection Board | rsmssb.rajasthan.gov.in | rssb.rajasthan.gov.in | **The Opposite Case:** The New One Was Giving 500, The Old One Opened |

All These States Are From Our Check [1].

---

## 4. How To Tell A Real Address From A Fake One

### 4.1 What The Last Part Of The Address Tells

| Last Part | Who Gets It | How Much Trust |
|---|---|---|
| `.gov.in` | Government Departments, Commissions, Courts. Banks, Government Companies And Autonomous Bodies Are Generally Not Considered Eligible For It [5] | The Most |
| `.nic.in` | Old Sites Of NIC (The Government's IT Body) | The Most, But Many Addresses Are Closing |
| `.sarkar.bharat` (Written In Hindi Letters) | Hindi Address Of A Government Site [6] | Same As `.gov.in`. DRDO Now Opens On It |
| `.bank.in` | Only Banks. IDRBT Alone Does The Registration; Banks Had To Move By 31 October 2025 [7] | A Sure Sign Of Being A Bank |
| `.ac.in`, `.edu.in`, `.res.in` | Education And Research Bodies. ERNET Alone Does The Registration [6][8] | The Body Is Real, But It Can Also Be A **Private College** |
| `.in`, `.com`, `.org`, `.net` | Anyone Can Buy It | No Trust At All By Itself |

`.gov.in` Must Always Be **At The Very End**. `bpsc-gov.in`, `gov.in.example.com` And `bpscgov.in` Are All Three Not Real.

### 4.2 Real, But Not On `.gov.in`

IBPS (ibps.in), LIC (licindia.in), RBI (rbi.org.in), Most Government Companies And Many Boards. Of These, The Ones I **Saw Linked On A Page Of A Government Site** [1]:

| Real Address | On Which Government Page Its Link Was Found |
|---|---|
| sscer.org, sscner.org.in, sscwr.net, sscnwr.org | sscmpr.gov.in |
| nta.ac.in, jeeadv.ac.in | jeemain.nta.nic.in |
| nios.ac.in | cbse.gov.in |
| ignou.ac.in | jac.jharkhand.gov.in |
| bel-india.in, hal-india.co.in | ddpmod.gov.in (Department Of Defence Production) |
| biharboardonline.com, bsphcl.co.in | state.bihar.gov.in |
| westbengalssc.com | wbbse.wb.gov.in |
| mahahsscboard.in | education.maharashtra.gov.in |

For The Other Addresses Without `.gov.in` I Did Not Find Such A Second Proof. Those Of Them That Opened Did Seem To Be Of Their Own Body, Still, Before Putting Them In Our Website's Trusted List, Match Them Once With That Body's **Printed Advertisement** Or A Ministry Page.

Railway Is A Different Case. A New Notice Of RRB Says That The Real Sites Of Railway Are Only On `.gov.in` And The Others May Be Fake [4]. But Many Addresses Of RRC (Railway Recruitment Cell) Run On `.com` And `.org`. So Put Every RRC Recruitment Only After Matching It With The `indianrailways.gov.in` Site Of That Zone.

### 4.3 Addresses Of Outside Companies, Which Are Real While Filling A Form

Many Boards Keep Forms And Admit Cards On The Address Of A Contracted Company: `digialm.com` (TCS), `ibpsreg.ibps.in`, `edcil.co.in`, `cdac.in`, And `cdnbbsr.s3waas.gov.in` For Government Files. **Rule:** Trust Such An Address Only When You Have Reached It Through A Button On The Official Site. Do Not Copy It Directly From Anywhere Else.

### 4.4 Real Examples Of Fake Sites

Warnings Of PIB Fact Check (The Government Unit That Checks Fake News) [9]:

| Fake Or Misleading | Claim | Warning |
|---|---|---|
| sarvashikshaabhiyan.com | Recruitment Of "Sarva Shiksha Abhiyan", Asked For Money | [9 March 2026](https://t.me/PIB_FactCheck/1607) |
| viksitbharatrozgaryojana.org | "Viksit Bharat Rozgar Yojana" | [3 September 2025](https://t.me/PIB_FactCheck/1343) |
| ddcil.org.in | A Name Like A Government Body, Recruitment | [29 May 2025](https://t.me/PIB_FactCheck/1236) |
| nbcfdm.com, nbcfdmvacancy.com | Recruitment, Fee Of ₹299/₹399 | [19 March 2025](https://t.me/PIB_FactCheck/1091) |
| nrrms.com, nrrmsvacancy.in | More Than 10,000 Posts | [20 February 2025](https://t.me/PIB_FactCheck/1071) |
| rashtriyavikasyojna.org | "Rashtriya Vikas Yojana", Fee Of ₹1,675 | [14 July 2024](https://t.me/PIB_FactCheck/791) |
| sarvashikshaedu.org | Recruitment Of "Sarva Shiksha" | [7 March 2024](https://t.me/PIB_FactCheck/704) |
| territorialarmy.in | Territorial Army; The Real Address Is jointerritorialarmy.gov.in | [7 September 2022](https://t.me/PIB_FactCheck/401) |

Problems That Turned Up On Their Own [1]:

| Address | What It Really Is |
|---|---|
| sscnr.net.in | The Title Is "SSC NR", But It Is A Private Blog: A Gmail Address And A WhatsApp Channel. An Old List Of A Big Coaching Site Shows This Very One As SSC Northern Region [10] |
| ww38.rrcer.com | The "Railway Recruitment Cell" Link On The Official Page Of Eastern Railway Goes Here. There Is Nothing Of Railway Here. The Page At Once Sends You To A Page Called "Lander", Which Is A Common Sign Of An Abandoned Domain (My Understanding) [3] |
| sscmpr.org | Old SSC Address, Now A Sample Page Of A Cement Company. Its Links Are Still On A Page Of The New SSC Site [2] |
| wbpsc.in | A Name Like West Bengal PSC, A "This Domain Is For Sale" Page |
| interresult2026.com, bsebinteredu.in | A Name Like Bihar Board, But Betting Pages Opened. I Had Checked These Names By Guessing; Whether They Ever Belonged To The Board Is Not Certain |

**Lesson:** A Government Body Leaves An Old Name And Someone Else Buys It. So Even A Link Checked Once Does Not Always Stay Right.

The Bodies Themselves Also Warn: CISF Writes That It Has No Agent And The Fixed Fee Is Charged Only On The Portal [11]; Denials Of Fake News Are Published In CSBC's Notice List [12]; NESTS Has A Separate "Fake Alerts" Page [13]. The Ministry Of Housing Warned In May 2026 About A Fake Recruitment In The Name "JG Building Group" [14].

### 4.5 Five Questions When You Find A New Address

1. What Is The Last Part? If It Is `.gov.in`, `.nic.in` Or `.sarkar.bharat` (In Hindi Letters), Go To The Next Question; If Not, Be Even Stricter.
2. Is There A Link To It On Any **Other** Government Site?
3. Is This Same Address Written Inside The Printed Advertisement Or PDF?
4. Does The Page Show Its Name, Address And Old Notices, Or Only "Apply Now" And A Demand For Money?
5. Is There A Gmail Address, WhatsApp Number, UPI ID Or A Promise Like "Seat Confirmed"? If Even One Of These Is There, **Leave It**.

Add It To The List Only When You Get Two Sure Proofs.

---

## 5. Rules For Linking And Using Content

The Copyright Law Is In [05-kanoon-copyright-privacy.md](05-kanoon-copyright-privacy.md). Here Is Only What These Sites' Own Policy Pages Say.

| Site | Linking | Reprinting Content |
|---|---|---|
| UPSC | Direct Linking Allowed, But Wants To Be Informed That A Link Has Been Put; Do Not Show It Inside Your Page (In A Frame), Open It In A New Window [15] | Permission Needed [15] |
| NTA | Permission Not Needed, But Says To Inform Them Of Putting A Link; Frame Not Allowed, New Window [16] | Free, But With A Fixed Credit Line; No State Emblem; Question Papers Are Fine For Study, Selling Is Not Allowed [17] |
| SSC | No Clear Rule About Linking Was Found | Free: Reprint Accurately And Write The Source Clearly [18] |
| UPSSSC | Allowed, Frame Not Allowed [19] | Free, With Credit [20] |
| MPPSC | Allowed, Frame Not Allowed, Wants To Be Informed Of Putting A Link [21] | Was Not On This Page |
| JSSC | Allowed, Frame Not Allowed, Wants To Be Informed Of Putting A Link [22] | Permission By Email [22] |
| **CTET** | **Permission First** [23] | Not Seen |
| **JAC** | **Permission First** [24] | Not Seen |
| **ESIC** | **Permission By Email First** [25] | Permission Needed [26] |
| **RRB** | Send The Site's Address And Take Permission; Railway Can Also Refuse [27] | Permission Needed [27] |
| DSSSB, Indian Navy | Not Seen | Permission Needed [28][29] |
| PIB | Not Seen | Free, Not Necessary To Ask First [30] |

**One Safe Way For All (My Opinion):**

- Write The Information In Your Own Words, Do Not Keep The PDF On Your Server, Give The Link Of The Real PDF.
- The Link Should Open In A New Window, Never Inside Our Page.
- Below Every Post Write "Source: Name Of The Body, Notice Number, Date".
- Send A Short Email To CTET, JAC, ESIC And RRB Asking For Permission And Keep The Reply Safe. What To Do Until The Reply Comes, Add That To The Questions For The Lawyer.

---

## 6. Daily Work

The Steps For Making A Post, Publishing It And Sending It Live Are In [04-Updates/01-roz-ka-kaam.md](../04-Updates/01-roz-ka-kaam.md). Here It Is **When, Which Site, And In What Order** To Look. The Times Are My Estimate.

### 8 In The Morning: What Is New (20 Minutes)

Open In This Order, The **Notice Page** Of Each:

1. BPSC, BSSC, CSBC, BPSSC, BTSC
2. Bihar Board (biharboardonline.com) And BCECEB
3. SSC Main, Then SSC Central Region (The Admit Card Comes Here)
4. RRB Patna
5. NTA's Notices
6. UPSC's RSS And IBPS

Only Make A List: What Came, Notice Number, PDF Link. Do Not Start Writing Yet.

**What To Publish First:** (1) A Last Date Of Today Or Tomorrow, Or A Change In An Exam, (2) Admit Card And Result, (3) New Recruitment, (4) The Rest.

### 1 In The Afternoon: Making And Matching (40-60 Minutes)

1. Open The Real PDF And Fill In The Post.
2. Leave A Gap Of 10 Minutes, Then Match Again With The List In Section 7. If You Match At Once, You Do Not See Your Own Mistake.
3. Publish, Then Open The Post On The Live Site And Press Every Link.

### 7 In The Evening: Catching Changes (20 Minutes)

1. The Sites Of The Morning List Once More. Notices Also Come Late In The Evening: The File Names Of NTA's Last Five Notices Showed Times From 4:47 In The Evening To 10:44 At Night (My Estimate From The File Names) [31].
2. For Recruitments Whose Last Date Is Within The Next Three Days, See Their Notice Page To Check Whether The Date Was Extended.
3. See PIB Fact Check. If There Is A Warning Connected To Any Of Our Posts, Add It At Once.
4. Read The Mistakes Reported By Readers And Settle Them The Same Day.

### One Day A Week, One Group

| Day | What To Look At |
|---|---|
| Monday | Banks And Insurance: SBI, RBI, SIDBI, LIC, NABARD |
| Tuesday | Army And Armed Forces: Army, Navy, Air Force, Coast Guard, CRPF, BSF, CISF, ITBP, SSB |
| Wednesday | Uttar Pradesh And Jharkhand |
| Thursday | MP, Rajasthan, Delhi, Haryana, Chhattisgarh, Uttarakhand |
| Friday | Government Companies, ISRO, DRDO, BARC, AIIMS |
| Saturday | Employment News, NCS, Bihar's Schemes And Universities |
| Sunday | Link Check: All Addresses Of The List Once, And Warnings About Fake Sites |

### State Of The RSS

| Site | State |
|---|---|
| [UPSC](https://www.upsc.gov.in/rss-feed/) | **Useful.** The 24 December 2026 Advertisement Was In It. The Date Is Wrong (1970) In Two Entries, So Take The Date From The PDF [32] |
| [PIB Hindi](https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3) | **Useful.** 20 New Releases Were Found [33] |
| BPSC | It Is Detected But The List Is Empty [1] |
| IBPS | A Useless Test Entry Of 2024, Do Not Use [1] |
| OPSC, EPFO, BEL | Old Things, Not Recruitment [1] |
| SSC, RRB, NTA, The Other Boards Of Bihar | No Working RSS Found |

---

## 7. Check Every Post Twice

[02-notice-kaise-padhen.md](../04-Updates/02-notice-kaise-padhen.md) Has The Seven Places Where Mistakes Happen In Reading A Notice. Before Publishing, Run This Whole List:

**Source**
- [ ] I Opened The PDF Myself From The Official Site, Not From WhatsApp Or Another Website
- [ ] Notice Number And Date Written From The PDF
- [ ] Searched The Notice Page For **A Corrigendum Of This Same Notice (Corrigendum: A Correction Printed Later)**

**Dates**
- [ ] Form Start, Last Date Of The Form, Last Date Of The Fee, Correction Date: Matched All Four Separately
- [ ] The Day (Monday, Tuesday) Also Matches The Date
- [ ] The Year Is Right (Most Mistakes Happen In December-January)
- [ ] If It Says "Tentative", The Post Also Says "Tentative"

**Money, Age, Posts**
- [ ] The Fee Is Right Against Every Category, And The Late Fee Is Written Separately
- [ ] It Is Written As On Which Date The Age Will Be Counted
- [ ] Added Up The Posts Myself
- [ ] In The Qualification It Is Written "Whether Final Year Students Can Apply Or Not"

**Links**
- [ ] Pressed Every Button And Checked, And The Address That Opens At The End Is From The List Of Section 2
- [ ] The Page Title Is Of That Same Body. On nta.gov.in Even A Wrong Address Opens The Main Page [1]
- [ ] The Login, Fee And Result Links Go Straight To The Government Site

**At The End**
- [ ] Put Today's Date As The "Last Check Date"
- [ ] Matched The Numbers Again Through Another Person, Or Myself After A Little While

### Why So Strict: Recent Real Examples

| What Happened | Where |
|---|---|
| The CMAT Date Is 7 February In NTA's Calendar PDF, And 11 February 2027 On NTA's CMAT Page | [34] And [35] |
| On That Same CMAT Page The Correction Date Was One Thing At The Top And Something Else In The List Below | [35] |
| The Chhattisgarh 12th Timetable Changed On 22 December, Because It Was Clashing With JEE Main | [36] |
| UKSSSC Printed The Year 2026 Instead Of 2027 In A Notice, And Corrected It Later Itself | [37] |
| The RRB NTPC Exam Of 23 December Will Be Held Again For The Third Shift Of One Centre In Patna. This Is Only For The Candidates Who Sat In That Shift | [38] |

---

## 8. If A Mistake Happens

| How Big | Example | By When To Fix (My Opinion) |
|---|---|---|
| Very Big | Wrong Last Date, Wrong Fee, Fake Or Dead Link | As Soon As Seen, Leaving All Other Work |
| Middle | Wrong Number Of Posts, Wrong Age | The Same Day |
| Small | Spelling, Decoration | Next Time |

**Steps:**

1. Open The Real Notice Again. Make Sure That The Mistake Is Really There.
2. If The Link Is Wrong, Remove It First, Write The Correction Later.
3. Make The Correction **In The Old Post Itself**. Do Not Make A New Post, And Do Not Delete The Old One Silently.
4. Write Clearly In "What Changed": The Date, What Was Written Before, What It Is Now, From Which Notice.
5. Change The "Last Check" Date And Send The Site Live.
6. If The Same Mistake Has Gone Out On Telegram Or WhatsApp, Post There Too With "Correction" Written. Do Not Just Remove The Old Message And Stay Silent.
7. Thank The Reader Who Told You, But Do Not Print Their Name.
8. Write In A Notebook **Why** The Mistake Happened. If The Same Mistake Happens Again, Add One Line To The List Of Section 7.

If The Mistake Is In The Government Notice Itself, Do Not "Correct" It On Your Own. Write Both Things: "The Notice Prints This, The Total Comes To This, Wait For The Commission's Corrigendum."

---

## 9. What Never To Publish

| Thing | Why |
|---|---|
| Leaked, "Viral" Or A Paper Passed Around On The Exam Day | The Law Has A Harsh Punishment, Full Details In [Report 05](05-kanoon-copyright-privacy.md). As Per NTA, Cheats Were Found Asking ₹14,000 To ₹25,000 In The Name Of "Leaked Paper" [39] |
| Calling A Coaching Or YouTube Answer Key The "Answer Key" | Students Raise Objections Or Take Decisions Based On It. Put Only The Board's Answer Key |
| A Candidate's Name, Roll Number, Photo, Mark Sheet, Admit Card | It Is Private Information. Give The **Link** To The Result PDF, Do Not Keep A List Of Names On Your Page |
| A Box On Our Site To See A Result Or Enter A Roll Number | People Will Start Putting Private Information Into Our Site, And It Will Also Become A Target Of Thieves |
| Unconfirmed Talk Such As "Result Will Come Today" Or "Scam In The Result" | After The Final Result Of Delhi Police Constable 2025 Came, Two False Claims Spread: That All Three Toppers Were From The Same Centre, And That Those Above The Cut-Off Were Left Out. PIB Denied Both On 23 December 2026 [40] |
| A Picture Of An Appointment Letter, Agents Saying "Seat Confirmed", A Job In Return For A Fee | A Warning About Fake Appointment Letters In The Name Of PNB Came On 16 December 2026 Itself [41] |
| Government State Emblem, A Board's Logo, The Word "Official" | The Site Will Give The False Impression Of Being Government |
| A Shortened Link (Like bit.ly) | The Real Address Gets Hidden |

---

## 10. Exam Calendar: January To June 2027

**Only From An Official Paper Or Site.** UPSC And NTA Both Write In Their Calendars That A Date Can Change [42][34]. So Open The Source Again While Making A Post.

### 10.1 Exam Dates

| Date | Exam | Body | Source |
|---|---|---|---|
| 28-31 December 2026 (Going On) | NTPC Graduate CBT-1, CEN 06/2026 | RRB | [38] |
| 2, 4 To 9 And 11 January (Tentative) | NTPC Under Graduate CBT-1, CEN 07/2026 | RRB | [43] |
| 3-4 January | Lecturer, Physical Education | OPSC (Odisha) | [44] |
| 4 January | Army Cadet College | NTA | [34] |
| 10 January | Combined Geo-Scientist Prelims | UPSC | [42] |
| 10 January | SHRESHTA; NIFT | NTA | [34] |
| 11-12 January (Tentative) | Isolated Categories, CEN 09/2026 | RRB | [45] |
| **17 January** | **72nd Combined (CCE) Preliminary, 12 To 2 O'clock, 1189 Posts** | **BPSC** | [46][47] |
| 17 January | Assistant Section Officer | OPSC | [44] |
| 17 January | Posts With Science Qualification | UKSSSC (Uttarakhand) | [37] |
| 19 January (Tentative) | JE/DMS/CMA CBT-2, CEN 04/2026 | RRB | [48] |
| 20 To 24 And 28 January | JEE Main Session 1 | NTA | [34] |
| 31 January | Engineering Services Prelims | UPSC | [42] |
| 31 January | AISSEE (Sainik School) | NTA | [34] |
| January To March (Tentative) | Constable GD 2027 | SSC | [49] |
| First Week Of February (Tentative) | Station Master, CEN 08/2026 | RRB | [50] |
| 5 To 24 February | 10th And 12th | UP Board | [51] |
| 6, 7, 13, 14, 20, 21 February | GATE 2027 (Result 19 March) | IIT Madras | [52] |
| 7 February | State Service And State Forest Service Preliminary | MPPSC | [53] |
| 7 February | Scientific Officer | OPSC | [44] |
| 11 February | CMAT (It Was 7 February In The Old Calendar) | NTA | [35] |
| 16 February To 9 March | 10th | CBSE | [54] |
| 16 February To 9 April | 12th | CBSE | [54] |
| 17 February To 19 March | 12th | MP Board | [55] |
| 24 February To 18 March | 10th | MP Board | [55] |
| 18 February | Language Officer | OPSC | [44] |
| 21 February | Insurance Medical Officer | OPSC | [44] |
| 27 February | CBI (DSP) LDCE | UPSC | [42] |
| 2 To 31 March (On The Fixed Dates In Between) | CUET PG | NTA | [34] |
| 12 March To 8 April | 12th (Changed Timetable) | CG Board | [36] |
| 13 March To 5 April | 10th | CG Board | [56] |
| 14 March | CISF AC (EXE) LDCE | UPSC | [42] |
| 2 To 7 April | JEE Main Session 2 | NTA | [34] |
| 11 April | NDA/NA (I) And CDS (I) | UPSC | [42] |
| 23 May | Civil Services Prelims And Forest Service Prelims | UPSC | [42] |
| 23 May | JEE Advanced | IIT Delhi | [57] |
| From 18 June | Engineering Services Mains; IES/ISS | UPSC | [42] |
| From 19 June | Geo-Scientist Mains | UPSC | [42] |

### 10.2 Forms Opening During This Time

| Form | From When To When | Exam | Source |
|---|---|---|---|
| MPPSC State Service 2027 | 26 December To 8 January; 9 To 12 January With A Late Fee Of ₹3,000 | 7 February | [53] |
| CUET PG 2027 | 21 December To 11 January; 12 To 15 January With A Late Fee Of ₹500; Correction 16 To 18 January | March | [31] |
| UPSC Civil Services 2027 | 13 January To 2 February | 23 May | [42] |
| UPSC IES/ISS | 10 February To 2 March | 18 June | [42] |
| UPSC CAPF (AC) | 17 February To 9 March | 4 July | [42] |
| UPSC CMS | 3 To 23 March | 18 July | [42] |
| UPSC NDA (II), CDS (II) | 12 May To 1 June | 19 September | [42] |

### 10.3 Do Not Publish Yet: Confirm First

- **Bihar Board 2027:** The News Says Inter Is 1 To 12 February And Matric 17 To 26 February. I Could Not Match This With The Board's Site, Because The Government Address Did Not Open And The Routine Link On The Working Site Was Still Of 2026 [1]. **Do Not Publish Without Seeing The Board's Timetable Yourself.**
- **NEET UG And CUET UG 2027:** As Per NTA, The Date Is Not Announced Yet [58].
- **BPSC TRE 4.0 (15/2026, 33,320 Posts):** The Commission's Calendar Has No Exam Date [46].
- **IBPS 2027-28, SSC 2027-28, CTET 2027, JPSC, UPPSC And UKPSC 2027:** No New Calendar Found.

---

## Suggestions For Our Website

**Now, Before Making The Site Live**

1. **Fix The Morning List Of `01-roz-ka-kaam.md`.** It Has `rrbcdg.gov.in`, Which Is Now Going To Close; Put `rrb.indianrailways.gov.in/patna` In Its Place. Make NTA's Address `nta.gov.in/notices/`. Bihar Board's `.bihar.gov.in` Address Did Not Open, So Write `biharboardonline.com` Along With It. The SSC GD medical/DV Post Has A `crpf.gov.in` Link, Change It To `crpf.mha.gov.in`.
2. **Make A Trusted List.** Our Site Accepts Addresses Without `.gov.in` Only When They Are In `official-domains.json`, And On 26 December This File Was Not In The Folder. First Put In The Addresses Of The Table In Section 4.2, Then IBPS, SBI, RBI And LIC, Matching Each With A Printed Advertisement.
3. **Do Not Put Whole Addresses Like `digialm.com`, `edcil.co.in`, `cdac.in` In The List.** These Have Pages Of Many Customers. Put Only The Right Sub-Address, Such As `afcat.edcil.co.in`.
4. **Treat The Hindi Government Address As Government Too.** Right Now The Program Has Only `.gov.in`, `.nic.in` And `.mil.in`. Add `.sarkar.bharat` Written In Hindi Letters (In Computer Form `.xn--11b7cb3a6a.xn--h2brj9c`), Otherwise DRDO's Real Link Will Be Blocked.
5. **Keep A List Of "Dead Addresses".** As Soon As Any Old Address From Section 3 Is Entered, The Admin Should Stop It And Suggest The New One. Right Now Even A Closed Address Like `ssc.nic.in` Will Pass Because It Is `.nic.in`.

**In The First Month**

6. **Automatic Link Check Every Sunday.** The Program Should Open Every Link And Tell: It Is Closed, The Certificate Is Bad, The Final Address Is Of Some Other Domain, Or The Page Title Has Changed. Treat It As "Bad" Only When It Does Not Open Twice, At Different Times. A 200 Alone Is Not Enough.
7. **Three Things Should Show Clearly On A Post:** The Source Name And Notice Number, The Last Check Date, And "What Changed".
8. **A Separate Mark For "Tentative".** RRB And SSC Dates Are Mostly Tentative. Do Not Show Them Like Confirmed Dates.
9. **A Warning Line On A Site With An Expired Certificate.** For Example "The Certificate Of The BPSSC Site Was Found Expired On 26 December. Do Not Enter A Password Or Money There For Now." Never Tell A Student To Go Past The Warning.

**Later, Pages That Bring More Traffic**

10. **"Know The Real Site" Page:** From Sections 2, 3 And 4. It Will Really Be Useful To Students And Will Look Different From Other Sites.
11. **"Exam Calendar 2027" Page:** From Section 10, With The Official Source And Check Date On Every Line.
12. **A Permission Email To CTET, JAC, ESIC, RRB, And Only An Information Email To UPSC, NTA, MPPSC And JSSC** That Our Site Has Links To Them. Write The Date Sent And The Reply In The "Notes" Of The CSV.

---

## What Could Not Be Found Out

- **The Official Timetable Of Bihar Board 2027.** See 10.3 Above.
- **The Working Address Of E-Kalyan Bihar.** The Old `.bih.nic.in` Did Not Open And The `.bihar.gov.in` Name Does Not Exist.
- **Labour Department And BOCW Bihar.** The Labour Department Address Showed The Common State Page; The BOCW Page Did Not Come.
- **SSC Northern Region, NABARD, India Post Main Site.** Did Not Open That Night. India Post Was Giving 503, So It Was Probably Closed For A Little While.
- **The Sites That Blocked The Machine** (RRC Northern And North Central, NBEMS, AIIMS Patna, IOCL, LNMU, Punjab Board). Their Addresses Are Working, But I Did Not See The Page Inside.
- **Bihar Legislative Council, JAM 2027 And AFCAT 01/2027 Exam Date** Were Not Found.
- **UGC-NET And CSIR-NET, June 2027 Session** Dates Are Not In NTA's Calendar PDF.
- **PIB Fact Check's Telegram Channel** I Did Not Find Linked From PIB's Own Page; PIB's Pages Show Its X Account. The Channel's Warnings Did Seem To Be Of PIB, Still, Before Publishing Any One Warning, Match It On PIB's Site.
- **The Legal Effect Of Not Taking Permission For Linking.** The Policy Pages Only Say To Ask For Permission; What Happens If You Do Not Was Not Found In Them.

---

## Sources

All Opened On 26 December 2026.

1. Our Own Check: Opened Every Address With Curl And Node, Some In The Browser. Results: `04-Updates/official-sources.csv`
2. New Site Of SSC Madhya Pradesh Region: Links To Other Regional Sites, And Links To The Old sscmpr.org Are Still There: <https://sscmpr.gov.in/newlook/site/index.html>
3. Main Page Of Eastern Railway: The Recruitment Cell Link Goes To ww38.rrcer.com: <https://er.indianrailways.gov.in/>
4. RRB's Announcement: New Shared Site, The 21 Old Sites Will Close, Advice To Check `.gov.in`: <https://rrb.indianrailways.gov.in/-/image/1790253798904HeadLinesImages.pdf/HeadLinesImages>
5. .gov.in Registration Portal: Who Is Eligible And Who Is Not: <https://registry.gov.in/>
6. Questions And Answers On .gov.in Registration: ERNET For Education Bodies, Hindi Address: <https://registry.gov.in/faq>
7. RBI's Order: .bank.in For Banks, Registration Through IDRBT, By 31 October 2025: <https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12837>
8. ERNET: Registration Of .ac.in, .edu.in, .res.in: <https://registry.ernet.in/>
9. PIB Fact Check's Telegram Channel (Direct Link Of Each Warning In The Table): <https://t.me/s/PIB_FactCheck>
10. A Coaching Site's List That Calls sscnr.net.in The SSC Northern Region (Example Of Wrong Information): <https://testbook.com/blog/ssc-regions-and-websites-check-list-of-headquarters-here/>
11. CISF Recruitment Portal: Notice To Beware Of Agents: <https://cisfrectt.cisf.gov.in/>
12. CSBC's Notice List: Denials Of Fake News: <https://csbc.bihar.gov.in/Notices.htm>
13. NESTS (Eklavya School): Link To The "Fake Alerts" Page: <https://nests.tribal.gov.in/>
14. Ministry Of Housing, 14 May 2026: Press Note On A Fake Recruitment: <https://www.mohua.gov.in/static/uploads/2026/05/1fb1f267abb084183619719cf17c699c.pdf>
15. UPSC's Website Policy: Links And Copyright: <https://www.upsc.gov.in/website-policies/>
16. NTA's Linking Policy: <https://nta.gov.in/policies/hyperlinking/>
17. NTA's Copyright Policy: <https://nta.gov.in/policies/copyright/>
18. SSC's Copyright Policy: <https://ssc.gov.in/home/copyright-policies>
19. UPSSSC's Linking Policy: <https://upsssc.gov.in/OuterPages/HyperlinkingPolicy.aspx>
20. UPSSSC's Copyright Policy: <https://upsssc.gov.in/OuterPages/CopyrightStatement.aspx>
21. MPPSC's Linking Policy: <https://mppsc.mp.gov.in/hyperlink-policy>
22. JSSC's Website Policy: <https://jssc.jharkhand.gov.in/website-policy>
23. CTET's Linking Policy: Permission First: <https://ctet.nic.in/hyperlink-policy/>
24. JAC's Linking Policy: Permission First: <https://jac.jharkhand.gov.in/jac/hyperlink-policy.html>
25. ESIC's Linking Policy: Permission By Email: <https://esic.gov.in/hyperlinking-policy>
26. ESIC's Copyright Policy: <https://esic.gov.in/copyright-policy>
27. RRB's Website Policy: <https://rrb.indianrailways.gov.in/patna/footer/websitepolicies>
28. DSSSB's Copyright Policy: <https://dsssb.delhi.gov.in/dsssb/copyright-policy>
29. Indian Navy Recruitment's Copyright Policy: <https://www.joinindiannavy.gov.in/en/page/copyright-policy.html>
30. PIB's Copyright Policy: <https://www.pib.gov.in/content/137_2_CopyrightPolicy.aspx>
31. NTA's Notice About The CUET PG 2027 Form: <https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf>
32. UPSC's RSS: <https://www.upsc.gov.in/rss-feed/>
33. RSS Of PIB's Hindi Releases: <https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3>
34. NTA's Exam Calendar, December 2026 Onwards (Dates Are Written As "Proposed"): <https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf>
35. NTA's CMAT 2027 Page (Updated On 23 December 2026): <https://nta.gov.in/exams/cmat/>
36. CG Board 12th Timetable, Changed On 22 December 2026: <https://cgbse.nic.in/Documents/2026/hr_27_timetable.PDF>
37. UKSSSC's Exam Programme And The Correction Of The Year: <https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/09/20260908350060826.pdf>
38. RRB Patna: Date Notices Of CEN 06/2026 (NTPC Graduate, Also The Re-Exam Of The Patna Centre): <https://rrb.indianrailways.gov.in/getdata?cennum=06/2026&loc=patna&category=Special%20Notice%20on%20Examination>
39. Akashvani News: NTA's Warning On Cheating In The Name Of Leaked Papers: <https://newsonair.gov.in/nta-warns-candidates-against-fake-neet-re-exam-paper-leak-claims/>
40. PIB Fact Check, 23 December 2026: False Claims Of Irregularity In The Final Result Of Delhi Police Constable 2025: <https://t.me/PIB_FactCheck/2060>
41. PIB Fact Check, 16 December 2026: Fake Appointment Letters Of PNB: <https://t.me/PIB_FactCheck/2053>
42. UPSC's 2027 Calendar (As On 20 May 2026): <https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf>
43. RRB Patna: Date Notices Of CEN 07/2026 (NTPC Under Graduate): <https://rrb.indianrailways.gov.in/getdata?cennum=07/2026&loc=patna&category=Exam%20Schedule>
44. OPSC's Recruitment Calendar: <https://opsc.gov.in/recruitment_calendar/>
45. RRB Patna: Date Notices Of CEN 09/2026 (Isolated Categories): <https://rrb.indianrailways.gov.in/getdata?cennum=09/2026&loc=patna&category=Exam%20Schedule>
46. BPSC's Exam Calendar (20 November 2026): <https://bpsc.bihar.gov.in/exam-calendar/>
47. BPSC's Notice About The 72nd Preliminary Exam, 22 December 2026: <https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Important-Notice-Integrated-72nd-Pre-CCE-Exam_BPSC-20261222-3umnvi.pdf>
48. RRB Patna: Date Notices Of CEN 04/2026 (JE/DMS/CMA): <https://rrb.indianrailways.gov.in/getdata?cennum=04/2026&loc=patna&category=Exam%20Schedule>
49. SSC's Tentative Calendar For 2026-27: <https://ssc.gov.in/for-candidates/examination-calendar>
50. RRB Patna: Date Notices Of CEN 08/2026 (Station Master): <https://rrb.indianrailways.gov.in/getdata?cennum=08/2026&loc=patna&category=Exam%20Schedule>
51. UP Board 2027 Timetable: <https://upmsp.edu.in/Downloads/TimeTable_2027_Vigyapti.pdf>
52. GATE 2027, IIT Madras: <https://gate2027.iitm.ac.in/>
53. MPPSC State Service Exam 2027, Advertisement 15/2026 (Also Read The State Forest Service Advertisement 16/2026): <https://mppsc.mp.gov.in/uploads/files/Advt_State_Service_Exam_2027_Dated_24_12_2026.pdf>
54. CBSE's 2027 Date Sheet, 6 November 2026: <https://www.cbse.gov.in/cbsenew/documents/Datesheet_ClassX%20_XII_2027_Main_06112026.pdf>
55. MP Board 10th And 12th Timetable For 2027: <https://mpbse.mp.gov.in/uploads/files/Bse_4723_4724-Time-Table_20271.pdf>
56. CG Board 10th Timetable: <https://cgbse.nic.in/Documents/2026/TIME_TABLE_2027.PDF>
57. JEE Advanced 2027: <https://jeeadv.ac.in/>
58. List Of All NTA Exams: <https://nta.gov.in/exams/>

## Fact Check (26 December 2026)

A Separate Checker Opened The Original Sources Himself And Matched These Claims. The Points Marked "Corrected" Have Been Changed In The Report Above.

| Claim | Result | Source And Remark |
|---|---|---|
| RRB's New Shared Site, The 21 Old Sites Will Close | Correct | [4] |
| Eastern Railway's Recruitment Link Goes To ww38.rrcer.com | Correct | [3] |
| Links To sscmpr.org On The SSC Madhya Pradesh Site, Which Is Now A Page Of A Cement Company | Correct | 16 Links Found In [2]; The Page Title Is Also Of The Cement Company |
| Who Gets `.gov.in`, The `.bank.in` Rule | Correct | [5] And RBI's Circular Of 22 April 2025 |
| Certificates Of Four Bihar Sites Expired | Correct, Date Added | Read The Certificate Myself; Last Check 26 December, Around 3:50 In The Morning |
| PIB's Eight Warnings About Fake Sites, Names, Fees, Dates | Correct | Opened The Link Of Every Message Of [9] |
| PIB Denied The Claim "The Result Will Come Today" | Turned Out Wrong, Corrected | The Message Was About Allegations Of Irregularity In The Final Result [40] |
| PNB's Fake Appointment Letters, 16 December 2026; "JG Building Group", May 2026 | Correct | [41][14] |
| UPSC, NTA, MPPSC And JSSC Allow Linking | Corrected | All Four Also Want To Be Informed Of Putting A Link [15][16][21][22] |
| CTET, JAC, ESIC Permission First; RRB Can Refuse | Correct | [23][24][25][27] |
| NTA's Content Is Free, With Credit, No State Emblem | Correct | [17] |
| BPSC 72nd: 17 January 2027, 12 To 2 O'clock, 1189 Posts | Correct | [46][47] |
| All The Rows Of The UPSC 2027 Calendar | Correct | [42] |
| CMAT: 7 February In The Calendar, 11 February On The Page | Correct | [34][35] |
| RRB CEN 06/2026 And 07/2026, Patna's Re-Exam | Correct | [38][43] |
| CBSE, UP, MP And CG Board 2027 | Correct | [36][51][54][55][56] |
| The Year Mistake At UKSSSC | Correct | [37] |
| Form Dates And Late Fee Of MPPSC And CUET PG | Correct | [53][31]; NTA Has Written The CUET PG Dates As Tentative |
| JEE Advanced 23 May, GATE Result 19 March, OPSC | Correct | [57][52][44] |
| Tentative Dates Of RRB CEN 04, 08, 09/2026 And SSC GD | Correct | [48][50][45][49]; Read The Notices And SSC's Calendar In A Browser |
| Policy Of UPSSSC, SSC, DSSSB, Navy | Correct | [18][19][20][28][29] |
| The Telegram Channel Is PIB's Own | Could Not Be Confirmed | No Direct Link From PIB's Page Was Found; The Report Also Says The Same |
| All The Other Addresses Are Working (201 Out Of 222) | Could Not Be Confirmed | The Count Matches The CSV, But All Were Not Opened Again |
