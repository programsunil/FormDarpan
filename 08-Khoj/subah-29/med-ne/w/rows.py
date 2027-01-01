import json,sys
sys.stdout.reconfigure(encoding='utf-8')
T={
'niepmd':("11 contract posts: Occupational Therapy, Physiotherapy, Special Educator, Assistant and others. Schooling and experience differ for each post and are in the Notice. Age up to 56 years. Fee ₹590, no fee for SC/ST, persons with disabilities, women and transgender candidates."),
'bhopal':("Contract for 1 year. RCI Certificate for Caregiver, Nursing Diploma for Nurse, graduate degree and computer knowledge for Data Entry Operator. Fill the prescribed Form and send it with copies of the certificates to the Director, CRC Bhopal."),
'tinsukia':("Only doctors: MBBS with PG Degree or Diploma. Age up to 45 years on the day of the Interview. Send the Form by e-mail, the Interview date comes after the Form is received. ₹30,000 security deposit if selected."),
}
for k,a in T.items(): print(k,len(a))
