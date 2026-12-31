import sys,re
sys.stdout.reconfigure(encoding="utf-8")
h="पैनल है, पक्की नौकरी नहीं; हर केस पर ₹10,000। समाज कार्य, कानून आदि में PG, या Graduate और बाल शिक्षा/संरक्षण में 3 साल अनुभव। उम्र 25 से। Police Verification या रसीद ज़रूरी। Form 8 जनवरी शाम 5 बजे तक पहुँचे। इसी जिले को प्राथमिकता।"
h2="पैनल है, पक्की नौकरी नहीं; हर केस ₹10,000। समाज कार्य, कानून आदि में PG, या Graduate और बाल शिक्षा/संरक्षण में 3 साल अनुभव। उम्र 25 से। Police जाँच का कागज़ या रसीद लगाएँ। Form 8 जनवरी शाम 5 बजे तक पहुँचे। जिले वालों को प्राथमिकता।"
h3="पैनल है, पक्की नौकरी नहीं; हर केस ₹10,000। समाज कार्य, कानून आदि में PG, या Graduate और बाल संरक्षण आदि में 3 साल अनुभव। उम्र 25 से। Police जाँच या रसीद ज़रूरी। Form 8 जनवरी शाम 5 बजे तक पहुँचे। जिले वालों को प्राथमिकता।"
e="A panel, not a permanent job. ₹10,000 for each case. PG in social work, law etc., or a graduate with 3 years of experience in child protection etc. Age from 25. Police Verification or its receipt is required. The form must arrive by 8 January, 5 pm. People of the district are preferred."
for x in(h,h2,h3,e): print(len(x))
