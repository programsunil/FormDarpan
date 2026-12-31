import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N=[("पात्रता परीक्षा है, नौकरी नहीं। Notice में Fee की Last Date 23 दिसंबर है, पर आवेदन पोर्टल पर 30 दिसंबर तक Form लिखा है। D.El.Ed या B.Ed पास या पढ़ रहे लोग भरें। Fee ₹1000, SC/ST ₹500, दिव्यांग ₹300।",
"This is an eligibility exam, not a job. The Notice has 23 December as the Last Date of the Fee, but the application portal says forms are open until 30 December. People who have passed or are studying D.El.Ed or B.Ed can apply. Fee ₹1000, SC/ST ₹500, persons with disabilities ₹300."),
("PG के साथ 3 साल का अनुभव, या PhD चाहिए। उम्र 40 साल तक। Google Form से आवेदन 10 जनवरी शाम 5 बजे से पहले। Interview 16 जनवरी 2027 को, सुबह 10 बजे से।",
"PG with 3 years of experience, or PhD, is needed. Age up to 40 years. Apply by Google Form before 5 pm on 10 January. Interview on 16 January 2027, from 10 am."),
("1st class PG के साथ 3 साल का अनुभव या PhD; 2nd class PG हो तो PhD और 3 साल का अनुभव दोनों। उम्र 40 साल तक। आवेदन विभाग के दफ्तर में 11 जनवरी दोपहर 3 बजे तक। Interview 12 जनवरी 2027, सुबह 11 बजे।",
"1st class PG with 3 years of experience or PhD. With 2nd class PG both PhD and 3 years of experience are needed. Age up to 40 years. Application in the office of the department by 3 pm on 11 January. Interview on 12 January 2027 at 11 am."),
("सिर्फ सेवानिवृत्त MBBS Medical Officer के लिए, संविदा पर। तारीख बढ़ाकर 28 फरवरी 2027 की गई है। बाकी शर्तें 12 नवंबर 2026 के पहले Notice वाली ही हैं।",
"Only for retired MBBS Medical Officers, on contract. The date has been extended to 28 February 2027. The other conditions stay as in the first Notice of 12 November 2026.")]
for h,e in N:
    print(len(h),len(e),sorted(re.findall(r"\d+",h))==sorted(re.findall(r"\d+",e)))
