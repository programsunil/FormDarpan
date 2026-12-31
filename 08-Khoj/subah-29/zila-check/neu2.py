import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N={
"kanchi":("मासिक वेतन नहीं, हर केस पर ₹10,000। समाज कार्य, समाजशास्त्र, कानून, मनोविज्ञान या बाल विकास में PG, या Graduate के साथ बाल संरक्षण/विकास में 3 साल का अनुभव। Form डाक या Courier से 16 जनवरी शाम 5:45 बजे तक पहुँचे।",
"No monthly pay, ₹10,000 for each case. PG in social work, sociology, law, psychology or child development, or a graduate with 3 years of experience in child protection/development. The form must arrive by post or courier by 16 January, 5:45 pm."),
"trichy":("पैनल, पक्की नौकरी नहीं; हर केस पर ₹10,000। समाज कार्य, कानून, मनोविज्ञान आदि में PG, या Graduate और बाल शिक्षा/संरक्षण में 3 साल अनुभव। उम्र 25 से। Police Verification या रसीद ज़रूरी। Form 8 जनवरी शाम 5 बजे तक पहुँचे। इसी जिले को प्राथमिकता।",
"A panel, not a permanent job. ₹10,000 for each case. PG in social work, law, psychology etc., or a graduate with 3 years of experience in child education/protection. Age from 25. Police Verification or its receipt is required. The form must arrive by 8 January, 5 pm. People of this district are preferred."),
}
for k,(h,e) in N.items():
    nh=set(re.findall(r"\d[\d,:]*\d|\d",h)); ne=set(re.findall(r"\d[\d,:]*\d|\d",e))
    print(k,len(h),len(e),ne^nh)
