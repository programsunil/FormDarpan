# python -X utf8 lagao.py <02-Website> : puts the changes confirmed by the second reader into the Hindi posts, their field "en" and the English files; a published post gets a line about it
import json, os, sys
W, D = sys.argv[1], "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/wf_f46a7869-8f2/journal.jsonl"
E, TODAY = "D:/Research Website/08-Khoj/english/", "2026-12-29"
LINE = {
 "bpsc-jila-kala-sanskriti-padadhikari-2026": "मुख्य परीक्षा में भी महिला और दिव्यांग को 32% का फायदा सिर्फ बिहार के मूल निवासी को मिलेगा, यह जोड़ा।",
 "bpsc-associate-professor-engineering-college-2026": "शोध-पत्र और अनुभव की शर्त Notice के शब्दों के हिसाब से साफ की।",
 "bpsc-otr-kaise-kare": "Signature की फाइल की चौड़ाई और ऊँचाई जोड़ी।",
 "bssc-sub-statistical-officer-734-pad": "भूतपूर्व सैनिकों की 5 साल वाली अलग शर्त पूरी लिखी।",
 "bpsc-krishi-vibhag-sahayak-nideshak-2026": "विज्ञापन 18/2026 में डिग्री किस संस्थान की हो, यह शर्त तीनों डिग्रियों पर है, यह साफ किया।",
 "rrc-western-railway-apprentice-2026-27": "Contract की शर्तें न मानने पर देनी वाली रकम की बात और PASSA Trade का नाम ठीक किया।",
 "delhi-police-constable-2025-final-result": "Result पर शिकायत की आखिरी तारीख दोनों जगह एक जैसी लिखी: 20 जनवरी 2027।",
 "rpcau-pusa-sms-bharti-2026": "दिव्यांग वर्ग के 2 पद किसके लिए हैं, यह Notice के हिसाब से साफ किया।",
 "jharkhand-paramedical-2026-result-counselling": "तीसरे राउंड के आखिरी दिन का समय Notice में नहीं लिखा है, यह जोड़ा।",
 "iit-delhi-non-academic-bharti-2026": "Technical Officer के लिए Notice में Diploma का नाम नहीं है, यह ठीक किया।",
}
R = [d["result"] for d in map(json.loads, open(D, encoding="utf-8")) if d.get("result")][1]
def swap(x, old, new):
    n = 0
    def go(v):
        nonlocal n
        if isinstance(v, str):
            n += v.count(old); return v.replace(old, new)
        if isinstance(v, list): return [go(i) for i in v]
        if isinstance(v, dict): return {k: go(i) for k, i in v.items()}
        return v
    y = go(x); assert n == 1, (n, old[:80]); return y
by = {}
for p in R["points"]:
    if p["ok"] and p["changes"]: by.setdefault(p["slug"], []).extend(p["changes"])
for s, C in by.items():
    f = f"{W}/content/posts/{s}.json"; t = open(f, encoding="utf-8", newline="").read(); d = json.loads(t)
    form = next((i, e) for i in (1, 2) for e in ("\n", "") if json.dumps(d, ensure_ascii=False, indent=i) + e == t)
    en = d.pop("en"); hindi = False; order = list(json.loads(t))
    for c in C:
        if c["file"] == "hindi": d = swap(d, c["old"], c["new"]); hindi = True
        else: en = swap(en, c["old"], c["new"])
    if hindi and d["status"] == "published":
        d["changes"] = d.get("changes", []) + [{"on": TODAY, "text": LINE[s]}]; d["updatedOn"] = TODAY
    d["en"] = en; d = {k: d[k] for k in order} | {k: v for k, v in d.items() if k not in order}
    open(f, "w", encoding="utf-8", newline="").write(json.dumps(d, ensure_ascii=False, indent=form[0]) + form[1])
    json.dump({k: en[k] for k in ("title", "org", "lead", "points")}, open(E + s + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(s, d["status"], len(C), "changes", "+ line" if hindi and d["status"] == "published" else "")
