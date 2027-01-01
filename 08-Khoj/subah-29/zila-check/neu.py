import sys,re
sys.stdout.reconfigure(encoding="utf-8")
N={
"mayil":("Therapeutic Assistant (5): 2 year Diploma in Nursing Therapy. Yoga and Naturopathy Doctor (2): BNYS. Lab Technician (1): B.Sc MLT or DMLT. Contract for 11 months. The form must arrive by Speed Post, registered post or by hand by 11 January, 5 pm."),
"salem":("Graduate in Social Work, Sociology or Social Science, Computer knowledge and 2 years of experience in social work for women and children or in a voluntary organisation. Age up to 42. Pay ₹18,536, contract for 1 year. Form by 12 January, 5:30 pm."),
"kanchi":("No monthly pay, ₹10,000 for each case (in 4 parts). PG in social work, sociology, law, psychology or child development, or a graduate with 3 years of experience in child protection/development. The form must arrive by post or courier by 16 January, 5:45 pm."),
"trichy":("A panel, not a permanent job: ₹10,000 for each case. PG in a subject like social work, law or psychology, or a graduate with 3 years of experience in work for children. Age from 25. Police Verification or its receipt is required. The form must arrive by 8 January, 5 pm."),
"sivag":("MSc in wildlife, botany, zoology, forestry or environment with 60% marks. Tamil studied in 10th. Age up to 30, up to 5 years relaxation for SC/ST, women, backward classes and persons with disabilities. ₹31,100 a month. The form must arrive by post by 5 January, 5 pm."),
}
for k,e in N.items():
    ne=set(re.findall(r"\d[\d,:]*",e))
    print(k,len(e),ne)
