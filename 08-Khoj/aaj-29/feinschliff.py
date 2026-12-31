import json
R = json.load(open("rows-29.json", encoding="utf-8")); H = json.load(open("hold-29.json", encoding="utf-8")); r = {x["id"]: x for x in R}
n = r["nit-arunachal-pradesh-professor-2027"]
n.update(orgHi="एनआईटी अरुणाचल प्रदेश", titleHi="एनआईटी अरुणाचल प्रदेश: प्रोफेसर", place="जोटे", note="पीएचडी चाहिए; Fee ₹2000 (SC/ST/PwD/महिला ₹500)। पद करीब 6, घट-बढ़ सकते हैं। भरे Form और कागजों की एक PDF 27 जनवरी तक Google Form से भी भेजनी है।")
c = r["npc-consultant-bengaluru-146-2027"]; assert "6 साल से ज़्यादा का" in c["note"]; c["note"] = c["note"].replace("6 साल से ज़्यादा का", "6 साल या ज़्यादा का")
A = "https://nitaprec.samarth.edu.in/"
H["__fix"]["nit-arunachal-pradesh-associate-professor-2026"] = {"apply": A}
H["__fix"]["nit-arunachal-pradesh-assistant-professor-grade-ii-assistant"] = {"apply": A, "notice": "https://api.nitap.ac.in/nitap/documents/0BbS3ef3AkCMWtyufXuerYUiii48GSsQ/1798095601513-NOTIFICATION.pdf"}
D = [{"domain": "iitp.ac.in", "note": "IIT पटना; igod.gov.in (सरकारी वेबसाइट सूची) में दर्ज"}, {"domain": "nalandauniv.edu.in", "note": "नालंदा विश्वविद्यालय; igod.gov.in (सरकारी वेबसाइट सूची) में दर्ज"}]
for f, x in (("rows-29.json", R), ("hold-29.json", H), ("dom-29.json", D)): json.dump(x, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in R: print(x["applyEnd"] or "ohne", x["posts"], x["id"], len(x["note"]))
