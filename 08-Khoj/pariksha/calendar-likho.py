# calendar-likho.py <02-Website folder> [write] : takes the rows of the exam readers that a second reader has confirmed, leaves out what has no
# proved site, and writes content/exams.json. Rows that stand in the file already and are not read again stay as they are.
import glob, json, re, sys
from urllib.parse import urlparse

sys.stdout.reconfigure(encoding="utf-8")
W = sys.argv[1].rstrip("/") + "/"
HERE = "D:/Research Website/08-Khoj/pariksha/"
RUNS = "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"
import datetime
TODAY = datetime.date.today().isoformat()
FIELDS = ["id", "exam", "examHi", "org", "state", "from", "to", "tentative", "notice", "noticeDate", "checkedOn", "post", "note"]
# our posts about the same exam
POST = {"mppsc-state-service-exam-2027": lambda r: r["id"] in ("mppsc-state-service-2027-pre", "mppsc-state-service-2027-mains"), "ssc-chsl-2026-tier-1-admit-card": lambda r: "CHSL 2026 Tier 1" in r["exam"], "up-board-practical-exam-2027-date": lambda r: r["id"] == "up-board-practical-2027", "bpsc-72-cce-pt-exam-date": lambda r: r["id"].startswith("bpsc-72-cce"), "ssc-stenographer-2026-cbe-result": lambda r: "Stenographer" in r["exam"] and "2026" in r["exam"] and r["notice"].startswith("https://ssc.gov.in")}

# names that would not fit into 120 letters
SHORT = {"gpsc-engineer-2026-subject-prelim": "GPSC Engineer (Gujarat Maritime Board, Sports Authority) 2026, preliminary exam, subject paper, advertisement 60-66"}
# after the second review: the last day is not known (to = month until which the line stays), leftovers of the collecting work, names
FIX = {
    "nta-cuet-pg-2027": {"to": "2027-03"}, "upsc-civil-services-2027-mains": {"to": "2027-08"}, "upsc-forest-service-2027-mains": {"to": "2027-11"},
    "tnpsc-technical-services-diploma-iti-2027": {"to": "2027-07"}, "tnpsc-technical-services-non-interview-2027": {"to": "2027-09"}, "tnpsc-technical-services-interview-2027": {"to": "2027-11"},
    "htet-2026": {"note": ""}, "hp-board-10th-2027": {"note": ""}, "hp-board-12th-2027": {"note": ""},
}
yes, no, first = {}, {}, {}
for run in ("wf_cdfaa8f6-5b2", "wf_632af625-7f8", "wf_2f35e4c1-d6e"):
    for l in open(RUNS + run + "/journal.jsonl", encoding="utf-8"):
        r = json.loads(l).get("result")
        for part in r if isinstance(r, list) else [r]:
            if not isinstance(part, dict):
                continue
            for x in part.get("rows", []):
                first[x["id"]] = x
            for v in part.get("verdicts", []):
                (yes if v["ok"] else no)[v["id"]] = v["row"] if v["ok"] else v["reason"]
# found by the second reader only and read by the lead in person on 27 December 2026
for f in glob.glob(HERE + "khud-*.json"):
    for x in json.load(open(f, encoding="utf-8")):
        yes[x["id"]] = x

listed = [d["domain"] for d in json.load(open(W + "official-domains.json", encoding="utf-8"))["domains"]]
rows, hold, ids = [], [], set()
for k, r in yes.items():
    if k in no or r["id"] in ids:
        continue
    r = {**r, "note": re.sub(r"HOST\?\s*", "", r["note"]).strip(), "checkedOn": r.get("checkedOn") or ("2026-12-28" if k in ("up-board-practical-2027",) else "2026-12-27"), "post": ""}
    r["post"] = next((s for s, f in POST.items() if f(r)), "")
    h = urlparse(r["notice"]).hostname or ""
    if not (re.search(r"\.(gov|nic|mil)\.in$", h) or any(h == d or h.endswith("." + d) for d in listed)):
        hold.append(f"{r['id']}: {h}")
        continue
    if (r["to"] or r["from"]) < TODAY[: len(r["to"] or r["from"])]:
        hold.append(f"{r['id']}: over")
        continue
    r["examHi"] = SHORT.get(r["id"], r["examHi"])
    r.update(FIX.get(r["id"], {}))
    for k in ("org", "examHi", "note"):
        # Escaped Hindi: two spellings of "Mizoram" made one
        r[k] = r[k].replace("\u092e\u093f\u091c\u093c\u094b\u0930\u092e", "\u092e\u093f\u091c\u094b\u0930\u092e").replace("\u092e\u093f\u091c\u093c\u094b\u0930\u092e", "\u092e\u093f\u091c\u094b\u0930\u092e")
    ids.add(r["id"])
    rows.append({f: r[f] for f in FIELDS})
old = json.load(open(W + "content/exams.json", encoding="utf-8"))
rows += [{**r, **{k: v for k, v in FIX.get(r["id"], {}).items() if k == "note"}} for r in old["items"] if r["id"] not in ids and r["id"] not in no]
rows.sort(key=lambda r: (r["from"], r["to"], r["id"]))
print(len(first), "read once |", len(yes), "confirmed |", len(no), "refused |", len([k for k in first if k not in yes and k not in no]), "without a second reader |", len(rows), "to the calendar")
for x in hold:
    print("  held", x)
for k, v in no.items():
    print("  refused", k, "|", v[:160])
if len(sys.argv) > 2 and sys.argv[2] == "write":
    open(W + "content/exams.json", "w", encoding="utf-8", newline="").write(json.dumps({"v": 1, "items": rows}, ensure_ascii=False, indent=1) + "\n")
    print("written")
