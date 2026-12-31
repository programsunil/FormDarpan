import json,sys
sys.stdout.reconfigure(encoding='utf-8')
T={
'niepmd':("Contract के 11 पद: Occupational Therapy, Physiotherapy, Special Educator, Assistant आदि। योग्यता और अनुभव हर पद का अलग, Notice में। उम्र 56 साल तक। Fee ₹590; SC/ST, दिव्यांग, महिला, ट्रांसजेंडर की माफ।",
"11 contract posts: Occupational Therapy, Physiotherapy, Special Educator, Assistant and others. Schooling and experience differ for each post and are in the Notice. Age up to 56 years. Fee ₹590, no fee for SC/ST, persons with disabilities, women and transgender candidates."),
'bhopal':("Contract 1 साल का। Caregiver के लिए RCI Certificate, Nurse के लिए Nursing Diploma, Data Entry Operator के लिए Graduate और Computer। तय Form भरकर Certificate की Copy के साथ Director, CRC भोपाल को भेजें।",
"Contract for 1 year. RCI Certificate for Caregiver, Nursing Diploma for Nurse, graduate degree and computer knowledge for Data Entry Operator. Fill the prescribed Form and send it with copies of the certificates to the Director, CRC Bhopal."),
'tinsukia':("सिर्फ डॉक्टर: MBBS के साथ PG Degree या Diploma। उम्र Interview के दिन 45 साल तक। Form ईमेल से भेजें, Interview की तारीख Form मिलने के बाद। चुने जाने पर ₹30,000 Security जमा।",
"Only doctors: MBBS with PG Degree or Diploma. Age up to 45 years on the day of the Interview. Send the Form by e-mail, the Interview date comes after the Form is received. ₹30,000 security deposit if selected."),
}
for k,(a,b) in T.items(): print(k,len(a),len(b))
