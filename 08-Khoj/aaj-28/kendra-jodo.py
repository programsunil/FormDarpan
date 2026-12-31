# Puts the corrections of the second reader into the rows and writes the three files likho.mjs asks for.
import json, sys

T = "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/wf_b8310f3f-123/journal.jsonl"
which = sys.argv[1]  # kendra or rajya
R = [json.loads(l) for l in open(T, encoding="utf-8")]
R = [d["result"] for d in R if d.get("type") == "result" and isinstance(d.get("result"), dict)]
found = [r for r in R if "sitesRead" in r][0 if which == "kendra" else 1]["rows"]
said = [r for r in R if r.get("rows") and "sitesRead" not in r]
verdict = {v["id"]: v for r in said for v in r["rows"]}
out, hold = [], {}
for r in found:
    v = verdict.get(r["id"])
    if not v or not v["ok"]:
        hold[r["id"]] = "no yes of the second reader: " + (v["why"][:120] if v else "no verdict")
    for f in (v or {}).get("fixed", []):
        k, x = f["field"], f["value"]
        if k == "posts":
            x = int(x) if str(x).strip().isdigit() else None
        if k == "quals":
            x = [q.strip() for q in x.replace("[", "").replace("]", "").replace('"', "").split(",") if q.strip()]
        r[k] = x
        print("fixed", r["id"], k)
    r["place"] = r.get("place") or ""
    if len(r["note"]) > 220:
        print("LONG", r["id"], len(r["note"]), r["note"])
    out.append(r)
if which == "kendra":
    hold["tiss-mumbai-counsellor-2026"] = "no government page prints tiss.ac.in"
json.dump(out, open(f"rows-{which}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(hold, open(f"hold-{which}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "rows,", len(hold), "held:", hold)
