# Rows and changes of the night of 29 December with the corrections of the second reader. Whatever has no yes of the second reader is held.
# python -X utf8 jodo.py            -> rows-29.json, hold-29.json (with __fix for changed rows), dom-29.json; prints everything a person has to look at
import json
import os

B = "C:/Users/kumar/.claude/projects/D--Research-Website/efbe3899-d559-4eba-b87c-d68934279cdf/subagents/workflows/"
W = "D:/Research Website/.claude/worktrees/jod3/02-Website/"
OLD = {r["id"]: r for r in json.load(open(W + "content/vacancies.json", encoding="utf-8"))["items"]}
found, changes, verdict, said, open_sites = [], [], {}, {}, []
for run in ("wf_b76385b1-a9a", "wf_3a2e7ea2-44c"):
    f = B + run + "/journal.jsonl"
    if not os.path.exists(f):
        continue
    for d in map(json.loads, open(f, encoding="utf-8")):
        r = d.get("result")
        if d.get("type") != "result" or not isinstance(r, dict):
            continue
        if "unreadable" in r:
            found += r["rows"]
            changes += r.get("changes", r.get("corrections", []))
            open_sites += r["unreadable"]
        else:
            verdict.update({v["id"]: v for v in r["rows"]})
            said.update({(c["id"], c["field"]): c for c in r.get("changes", r.get("corrections", []))})


def right(k, x):
    if k == "posts":
        return int(x) if str(x).strip().isdigit() else None
    if k == "quals" and isinstance(x, str):
        return [q.strip() for q in x.replace("[", "").replace("]", "").replace('"', "").split(",") if q.strip()]
    if k == "cancelled":
        return str(x).lower() in ("true", "yes", "1")
    return x


out, hold, fix, seen = [], {}, {}, set()
for r in found:
    if r["id"] in seen:
        print("DOUBLE between the finders", r["id"])
        continue
    seen.add(r["id"])
    twin = next((o for o in out if o["notice"] == r["notice"] and o["posts"] == r["posts"]), None)
    if twin:
        print("DOUBLE, same notice:", r["id"], "=", twin["id"], "| the first stays")
        continue
    v = verdict.get(r["id"])
    if not v or not v["ok"]:
        hold[r["id"]] = "no yes of the second reader: " + (v["why"][:200] if v else "no verdict yet")
    for f in (v or {}).get("fixed", []):
        r[f["field"]] = right(f["field"], f["value"])
        print("fixed", r["id"], f["field"], "->", str(f["value"])[:200])
    r["place"] = r.get("place") or ""
    if len(r["note"]) > 220:
        print("LONG", r["id"], len(r["note"]), r["note"])
    out.append(r)
for c in changes:
    v = said.get((c["id"], c["field"]))
    if c["id"] not in OLD:
        print("CHANGE of an unknown row", c["id"])
    elif not v or not v["ok"]:
        print("CHANGE held", c["id"], c["field"], "|", v["why"][:200] if v else "no verdict yet")
    else:
        x = right(c["field"], v["to"] or c["to"])
        fix.setdefault(c["id"], {})[c["field"]] = x
        print("CHANGE", c["id"], c["field"], OLD[c["id"]].get(c["field"]), "->", x)
hold["__fix"] = fix
for n, x in (("rows-29.json", out), ("hold-29.json", hold)):
    json.dump(x, open(n, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "rows,", len(hold) - 1, "held,", len(fix), "changed rows,", len(open_sites), "sites unread")
