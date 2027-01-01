import json,sys
sys.stdout.reconfigure(encoding="utf-8")
F="D:/Research Website/08-Khoj/subah-29/med-up/"
lal=dict(id="asmc-lalitpur-faculty-regular-2026",org="Autonomous State Medical College, Lalitpur",title="ASMC Lalitpur Professor, Associate and Assistant Professor (Regular) 2026-27",posts=49,state="uttar-pradesh",quals=["medical"],kind="regular",advt="ASMC/Lalitpur/Faculty/Vigyapti/2026-27/1857",applyStart="2026-05-05",applyEnd="2026-12-31",lateEnd="",notice="https://asmclalitpur.edu.in/wp-content/uploads/2026/12/8th-Advertisment-Extend.pdf",apply="",mode="offline",level="district",place="Lalitpur",
 note="The date was extended: Form by 5 pm on 31 December, only by Speed Post or registered post. MD, MS or DNB is needed. Age 26 to 65 years on 1 July 2026. The Fee is a draft of ₹500. Those who have already applied need not apply again.",
 proof="p1 (26.12.2026): 'The said advertisement is extended up to 05:00 pm on 31 December 2026'; total 13, 17, 19 = 49 (sum counted)",savedAs=F+"asmc-lalitpur-faculty-regular-2026.pdf",
 why_held="no government page prints asmclalitpur.edu.in or asmclalitpur.org exactly: MCC profile (boardId=140032621, InstituteId=902824) prints 'www.asmc.lalitpur.org', a DGME-hosted advert of 2023 prints 'asmclalitpur.org.in' (does not resolve)")
rolling=[
("Etah SR",15,"no 2372, 19.12.2026","Tue+Thu until filled","etah-sr"),("Etah faculty",78,"no 2331, 15.12.2026","Tue+Thu until filled","etah-fac"),("Etah JR/tutor",None,"no 2373, 19.12.2026","Tue+Thu if posts fall vacant","etah-jr"),
("Ambedkar Nagar SR/JR",28,"22.12.2026","every Wednesday","mramc-dec22"),("Sultanpur contract faculty",49,"no 2473, 17.12.2026","Tue+Fri","sultan-2473"),("Gorakhpur BRD faculty",None,"no 124, 18.12.2026","every Tuesday","brd-1812"),
("Azamgarh faculty",None,"no 1823, 02.12.2026","every Tuesday 10-15 h","azamgarh-fac"),("Jhansi tutor / non PG JR",None,"no 6321 and 6322, 10.12.2026","1st and 3rd Saturday of the month (next 02.01.2027)","jhansi-tutor"),
("Bijnor non PG JR",None,"no 5376, 08.12.2026","Tue+Fri until filled","bijnor-jr"),("Bijnor SR",18,"no 4039, 14.10.2026","Tue+Fri","bijnor-sr"),("Bijnor contract faculty",None,"no 4040, 14.10.2026","Tue+Fri","bijnor-fac"),
("Lakhimpur Kheri SR",9,"no 2245, 30.10.2026","every day 10-14 h","lakhimpur-2245"),("Firozabad contract faculty",38,"no 2021, 15.10.2026","Tue+Fri","firo-fac"),("Kannauj contract faculty",None,"no 8359-65, 17.10.2026","every Monday until filled","kannauj-1710"),
("Lalitpur non PG JR",10,"no 1443, 21.10.2026","Tue+Fri until filled","lalitpur-jr"),("UPUMS homoeopathy, unani, siddha MO and yoga teacher",None,"no 2970, 08.10.2026","Wed+Fri until filled","upums-homoeo2"),("UPUMS fire safety officer 1, staff 3",4,"no 1844, 23.07.2026","every Friday","upums-1844"),("Bulandshahr contract faculty",None,"no 1492, 27.07.2026","daily","buland-wi")]
json.dump({"held_row":lal,"walkins_without_end":[dict(zip(("what","posts","number_and_date","days","saved"),x[:4]+(F+"p/"+x[4]+".pdf",))) for x in rolling]},open("warte.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(lal["note"]),len(lal["note"]))
