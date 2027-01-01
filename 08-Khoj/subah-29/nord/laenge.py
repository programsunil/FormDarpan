import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N=[("This is an eligibility exam, not a job. The Notice has 23 December as the Last Date of the Fee, but the application portal says forms are open until 30 December. People who have passed or are studying D.El.Ed or B.Ed can apply. Fee ₹1000, SC/ST ₹500, persons with disabilities ₹300."),
("PG with 3 years of experience, or PhD, is needed. Age up to 40 years. Apply by Google Form before 5 pm on 10 January. Interview on 16 January 2027, from 10 am."),
("1st class PG with 3 years of experience or PhD. With 2nd class PG both PhD and 3 years of experience are needed. Age up to 40 years. Application in the office of the department by 3 pm on 11 January. Interview on 12 January 2027 at 11 am."),
("Only for retired MBBS Medical Officers, on contract. The date has been extended to 28 February 2027. The other conditions stay as in the first Notice of 12 November 2026.")]
for e in N:
    print(len(e),sorted(re.findall(r"\d+",e)))
