import json
K="https://cetonline.karnataka.gov.in/keawebentry456/"
def row(code,posts,no,cadre_en,notice,extra_en,proof):
    return {"id":f"karnataka-st-welfare-school-teacher-{code}-2026","org":"Karnataka Scheduled Tribes Welfare Department (KEA)","title":f"Karnataka ST Welfare Residential School Teacher Recruitment 2026 ({cadre_en})","posts":posts,"state":"karnataka","quals":["bed"],"kind":"regular","advt":f"ED/KEA/{no}/2026 ({code.upper()})","applyStart":"2026-12-21","applyEnd":"2027-01-20","notice":K+notice,"apply":"https://cetonline.karnataka.gov.in/stwrt_2026/Account/Login","mode":"online","level":"state","place":"",
     "note":"12th with 50% marks (45% for SC/ST), D.El.Ed or B.El.Ed, and a pass in TET (KARTET Paper 1 or CTET) are required. You must have studied Kannada in 10th or later. Age 18 to 40 years (reserved categories up to 43 or 45)."+extra_en+" Fee until 21 January.",
     "post":"","checkedOn":"2026-12-29","checkedBy":"","addedOn":"2026-12-29","proof":proof,"hidden":False}
R=[row("rpc",187,55,"Residual Cadre","stwdrstrrpc2026/20261220204326_rpckannada.pdf","","Kannada scan dated 20.12.2026: p1 table 36 Kannada + 36 English + 115 Science and Maths = 187; p5 point 4: start 21-12-2026, last date 20-01-2027, fee till 21-01-2027; p1-p3 qualification; p4 age 40/43/45"),
   row("kk",13,56,"Kalyana Karnataka","stwdrstrkk2026/20261220203932_KKkannada.pdf"," The posts are for the Kalyana Karnataka region.","Kannada scan dated 20.12.2026: p1 table 4 + 4 + 5 = 13; p4 point 4: start 21-12-2026, last date 20-01-2027, fee till 21-01-2027; p4 age 40/43/45")]
json.dump(R,open("rows.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
for r in R: print(len(r["note"]),r["note"])
