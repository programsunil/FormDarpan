# python -X utf8 lagao.py <02-Website> : puts the changes confirmed by the second reader into the Hindi posts, their field "en" and the English files; a published post gets a line about it
import json, os, sys
W, D = sys.argv[1], "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/wf_f46a7869-8f2/journal.jsonl"
E, TODAY = "D:/Research Website/08-Khoj/english/", "2026-12-29"
LINE = {
 "bpsc-jila-kala-sanskriti-padadhikari-2026": "Added that in the main exam too, women and persons with disabilities get the benefit of 32% only if they are original residents of Bihar.",
 "bpsc-associate-professor-engineering-college-2026": "Made the condition on research papers and experience clear, following the words of the Notice.",
 "bpsc-otr-kaise-kare": "Added the width and height of the Signature file.",
 "bssc-sub-statistical-officer-734-pad": "Wrote the separate 5-year condition for ex-servicemen in full.",
 "bpsc-krishi-vibhag-sahayak-nideshak-2026": "Made clear that in advertisement 18/2026 the condition on which institute the degree must be from applies to all three degrees.",
 "rrc-western-railway-apprentice-2026-27": "Corrected the point about the amount to be paid for not keeping the Contract terms, and the name of the PASSA Trade.",
 "delhi-police-constable-2025-final-result": "Wrote the last date for a complaint about the Result the same in both places: 20 January 2027.",
 "rpcau-pusa-sms-bharti-2026": "Made clear, following the Notice, who the 2 posts of the disability category are for.",
 "jharkhand-paramedical-2026-result-counselling": "Added that the Notice does not give the time on the last day of the third round.",
 "iit-delhi-non-academic-bharti-2026": "Corrected that the Notice does not name a Diploma for Technical Officer.",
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
