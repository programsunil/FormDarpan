import json,sys,re,collections
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))["items"]
c=collections.Counter(v["mode"] for v in d if re.search("by e-mail",v.get("note","")) and re.search("appl|Form",v.get("note",""),re.I)); print("mail",c)
print(collections.Counter((v["level"]) for v in d if re.search("medical college|medical institute",v["org"],re.I)))
F={
"sms1":("Data Entry Operator: graduate degree and 2 years of experience in data entry, age up to 28. Scientist: PG (in Engineering/IT/CS a 4-year degree) and research experience in NGS, age up to 35. Form on 30 December, 10:30 am to 11:30 am."),
"sms2":("Nurse: 4-year Nursing Course. Technical Support: graduate degree in the relevant subject and 3 years of experience, or PG, or a 4-year degree in Engineering/IT/CS. Both up to 35. Scientist: doctor, up to 45. Form on 29 December, 10:30 am to 11:30 am."),
"churu":("21 departments. Qualification as per NMC/RUHS rules, permanent medical registration is required. Not eligible if a Senior Resident in a government or RajMES college on the day of the Interview. Form from 1 to 5 January, 10 am to 5 pm, at the college office. Interview on 7 and 8 January."),
}
for k,a in F.items(): print(k,len(a), set(re.findall(r"\d+",a)))
for t in ["SMS Medical College Jaipur Research Scientist-III, Nurse-III, Technical Support-III Walk-in"]: print(len(t))
