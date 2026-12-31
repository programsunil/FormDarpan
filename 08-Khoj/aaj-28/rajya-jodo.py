# Rows of both finders of the states with the corrections of the second reader, for likho.mjs. Rows without a yes are held.
import json

T = "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/wf_84ea3c5d-673/journal.jsonl"
R = [json.loads(l) for l in open(T, encoding="utf-8")]
R = [d["result"] for d in R if d.get("type") == "result" and isinstance(d.get("result"), dict)]
found = [x for r in R if "unreadable" in r for x in r["rows"]]
fixes = [x for r in R if "unreadable" in r for x in r["corrections"]]
verdict = {v["id"]: v for r in R if "unreadable" not in r for v in r["rows"]}
said = [c for r in R if "unreadable" not in r for c in r["corrections"]]
out, hold, seen = [], {}, set()
for r in found:
    if r["id"] in seen:
        print("DOUBLE between the finders", r["id"])
        continue
    seen.add(r["id"])
    v = verdict.get(r["id"])
    if not v or not v["ok"]:
        hold[r["id"]] = "no yes of the second reader: " + (v["why"][:160] if v else "no verdict yet")
    for f in (v or {}).get("fixed", []):
        k, x = f["field"], f["value"]
        if k == "posts":
            x = int(x) if str(x).strip().isdigit() else None
        if k == "quals":
            x = [q.strip() for q in x.replace("[", "").replace("]", "").replace('"', "").split(",") if q.strip()]
        r[k] = x
        print("fixed", r["id"], k, "->", str(x)[:120])
    r["place"] = r.get("place") or ""
    if len(r["note"]) > 220:
        print("LONG", r["id"], len(r["note"]), r["note"])
    out.append(r)
json.dump(out, open("rows-rajya.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(hold, open("hold-rajya.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "rows,", len(hold), "held")
for c in fixes:
    print("CORRECTION", c["id"], c["field"], c["from"], "->", c["to"], "|", c["quote"][:160])
for c in said:
    print("VERDICT", c["id"], c["field"], c["ok"], c["to"], "|", c["why"][:200])
