import json
R = json.load(open("rows-29.json", encoding="utf-8")); H = json.load(open("hold-29.json", encoding="utf-8")); r = {x["id"]: x for x in R}
n = r["nit-arunachal-pradesh-professor-2027"]
n.update(place="Jote", note="A PhD is needed. Fee ₹2000 (SC/ST/PwD/women ₹500). About 6 posts, the number may go up or down. A single PDF of the filled Form and papers must also be sent through Google Form by 27 January.")
c = r["npc-consultant-bengaluru-146-2027"]; assert "more than 6 years of" in c["note"]; c["note"] = c["note"].replace("more than 6 years of", "6 years or more of")
A = "https://nitaprec.samarth.edu.in/"
H["__fix"]["nit-arunachal-pradesh-associate-professor-2026"] = {"apply": A}
H["__fix"]["nit-arunachal-pradesh-assistant-professor-grade-ii-assistant"] = {"apply": A, "notice": "https://api.nitap.ac.in/nitap/documents/0BbS3ef3AkCMWtyufXuerYUiii48GSsQ/1798095601513-NOTIFICATION.pdf"}
D = [{"domain": "iitp.ac.in", "note": "IIT Patna; listed in igod.gov.in (the list of government websites)"}, {"domain": "nalandauniv.edu.in", "note": "Nalanda University; listed in igod.gov.in (the list of government websites)"}]
for f, x in (("rows-29.json", R), ("hold-29.json", H), ("dom-29.json", D)): json.dump(x, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in R: print(x["applyEnd"] or "ohne", x["posts"], x["id"], len(x["note"]))
