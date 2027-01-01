import sys,json
sys.stdout.reconfigure(encoding='utf-8')
T={
'p_note':'MBBS with completed internship. Age up to 35 years on 31 March 2026. First the 2020-25 batch of this college, then others. Put the Form in the drop box at the office by 5:15 pm. Counselling on 5 January. The work lasts until 30 April 2027.',
'p_proof':'p.2: "submit the above mentioned documents in sealed envelope in the drop box ... from 19.12.2026 to 31.12.2026 during office hours (up to 5:15 PM)"; "Date of Counselling: 05/01/2027"; "Vacancy Position: 17 (Seventeen) + R"; p.1: "must not be more than 35 years of age as on 31.03.2026"; "tenure till 30.04.2027"',
'j_note':'BDS, internship and Council Registration required. The work lasts 6 months and no stipend is paid. First those who have not done 1 year of house staffship. The Form must reach the principal\'s office by 4 pm. Interview on 6 January.',
'j_proof':'p.1: "Number of Posts: - 06 (Six) (Non Stipendiary). The session will for 6 (Six) Month"; "Application will be received within 30th December 2026 by 4:00 P.M."; "Interview will be held on 6th January 2027 at 12:30 pm onwards at Office of the Principal"',
}
for k,v in T.items(): print(k,len(v))
