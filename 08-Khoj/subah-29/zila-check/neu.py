import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N={
"mayil":("थेरेपी असिस्टेंट (5): 2 साल का Nursing Therapy Diploma। योग और नेचुरोपैथी डॉक्टर (2): BNYS। लैब टेक्नीशियन (1): B.Sc MLT या DMLT। 11 महीने का ठेका। Form स्पीड पोस्ट, रजिस्टर्ड डाक या हाथ से 11 जनवरी शाम 5 बजे तक पहुँचे।",
"Therapeutic Assistant (5): 2 year Diploma in Nursing Therapy. Yoga and Naturopathy Doctor (2): BNYS. Lab Technician (1): B.Sc MLT or DMLT. Contract for 11 months. The form must arrive by Speed Post, registered post or by hand by 11 January, 5 pm."),
"salem":("Social Work, Sociology या Social Science में Graduate, Computer का ज्ञान और महिला-बाल कल्याण के सामाजिक काम या स्वयंसेवी संस्था में 2 साल का अनुभव। उम्र 42 तक। वेतन ₹18,536, 1 साल का ठेका। Form 12 जनवरी शाम 5:30 बजे तक।",
"Graduate in Social Work, Sociology or Social Science, Computer knowledge and 2 years of experience in social work for women and children or in a voluntary organisation. Age up to 42. Pay ₹18,536, contract for 1 year. Form by 12 January, 5:30 pm."),
"kanchi":("मासिक वेतन नहीं, हर केस पर ₹10,000 (4 किस्तों में)। समाज कार्य, समाजशास्त्र, कानून, मनोविज्ञान या बाल विकास में PG, या Graduate के साथ बाल संरक्षण/विकास में 3 साल का अनुभव। Form डाक या Courier से 16 जनवरी शाम 5:45 बजे तक पहुँचे।",
"No monthly pay, ₹10,000 for each case (in 4 parts). PG in social work, sociology, law, psychology or child development, or a graduate with 3 years of experience in child protection/development. The form must arrive by post or courier by 16 January, 5:45 pm."),
"trichy":("पैनल है, पक्की नौकरी नहीं: हर केस पर ₹10,000। समाज कार्य, कानून, मनोविज्ञान जैसे विषय में PG, या Graduate के साथ बच्चों के काम का 3 साल का अनुभव। उम्र 25 से। Police Verification या उसकी रसीद ज़रूरी। Form 8 जनवरी शाम 5 बजे तक पहुँचे।",
"A panel, not a permanent job: ₹10,000 for each case. PG in a subject like social work, law or psychology, or a graduate with 3 years of experience in work for children. Age from 25. Police Verification or its receipt is required. The form must arrive by 8 January, 5 pm."),
"sivag":("वन्यजीव, वनस्पति, प्राणी विज्ञान, वानिकी या पर्यावरण में MSc, 60% अंक; 10वीं में तमिल पढ़ी हो। उम्र 30 तक; SC/ST, महिला, पिछड़े और दिव्यांग को 5 साल तक छूट। ₹31,100 महीना। Form डाक से 5 जनवरी शाम 5 बजे तक पहुँचे।",
"MSc in wildlife, botany, zoology, forestry or environment with 60% marks. Tamil studied in 10th. Age up to 30, up to 5 years relaxation for SC/ST, women, backward classes and persons with disabilities. ₹31,100 a month. The form must arrive by post by 5 January, 5 pm."),
}
for k,(h,e) in N.items():
    nh=set(re.findall(r"\d[\d,:]*",h)); ne=set(re.findall(r"\d[\d,:]*",e))
    print(k,len(h),len(e),"only en:",ne-nh,"only hi:",nh-ne)
