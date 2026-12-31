import json,sys,re,collections
sys.stdout.reconfigure(encoding="utf-8")
d=json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))["items"]
c=collections.Counter(v["mode"] for v in d if re.search("ईमेल से",v.get("note","")) and re.search("आवेदन|Form",v.get("note",""))); print("mail",c)
print(collections.Counter((v["level"]) for v in d if re.search("medical college|medical institute",v["org"],re.I)))
F={
"sms1":("Data Entry Operator: Graduate और Data Entry में 2 साल का अनुभव, उम्र 28 तक। Scientist: PG (Engineering/IT/CS में 4 साल की डिग्री) और NGS का Research अनुभव, उम्र 35 तक। Form 30 दिसंबर को सुबह 10:30 से 11:30 बजे।",
"Data Entry Operator: graduate degree and 2 years of experience in data entry, age up to 28. Scientist: PG (in Engineering/IT/CS a 4-year degree) and research experience in NGS, age up to 35. Form on 30 December, 10:30 am to 11:30 am."),
"sms2":("Nurse: 4 साल का Nursing Course। Technical Support: संबंधित विषय में Graduate और 3 साल का अनुभव, या PG, या Engineering/IT/CS की 4 साल की डिग्री। दोनों 35 तक। Scientist: डॉक्टर, 45 तक। Form 29 दिसंबर, सुबह 10:30 से 11:30 बजे।",
"Nurse: 4-year Nursing Course. Technical Support: graduate degree in the relevant subject and 3 years of experience, or PG, or a 4-year degree in Engineering/IT/CS. Both up to 35. Scientist: doctor, up to 45. Form on 29 December, 10:30 am to 11:30 am."),
"churu":("21 विभाग; योग्यता NMC/RUHS के नियम से, स्थायी मेडिकल Registration ज़रूरी। Interview के दिन सरकारी या RajMES कॉलेज में Senior Resident हों तो पात्र नहीं। Form 1 से 5 जनवरी, सुबह 10 से शाम 5 बजे, कॉलेज Office में। Interview 7 और 8 जनवरी।",
"21 departments. Qualification as per NMC/RUHS rules, permanent medical registration is required. Not eligible if a Senior Resident in a government or RajMES college on the day of the Interview. Form from 1 to 5 January, 10 am to 5 pm, at the college office. Interview on 7 and 8 January."),
}
for k,(a,b) in F.items(): print(k,len(a),len(b), set(re.findall(r"\d+",b))-set(re.findall(r"\d+",a)))
for t in ["SMS Medical College Jaipur Research Scientist-III, Nurse-III, Technical Support-III Walk-in","SMS मेडिकल कॉलेज जयपुर रिसर्च साइंटिस्ट, नर्स, टेक्निकल सपोर्ट वॉक-इन"]: print(len(t))
