# python -X utf8 merge.py <02-Website> [slug…] : puts the English parts into the posts, changes nothing else; key "en" stands behind "body"
import glob, json, os, sys
W, only = sys.argv[1], sys.argv[2:]
n = 0
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__)) + "/*.json")):
    s = os.path.basename(f)[:-5]
    p = f"{W}/content/posts/{s}.json"
    if s == "teile" or (only and s not in only) or not os.path.exists(p):
        continue
    t = open(p, encoding="utf-8", newline="").read()
    d = json.loads(t)
    form = [(i, e) for i in (1, 2) for e in ("\n", "") if json.dumps(d, ensure_ascii=False, indent=i) + e == t]
    if not form:
        sys.exit("other form of file: " + s)
    en = json.load(open(f, encoding="utf-8"))
    out = {}
    for k, v in d.items():
        if k == "en":
            continue
        out[k] = v
        if k == "body":
            out["en"] = {x: en[x] for x in ("title", "org", "lead", "points")}
    if "en" not in out:
        out["en"] = {x: en[x] for x in ("title", "org", "lead", "points")}
    assert {k: v for k, v in out.items() if k != "en"} == {k: v for k, v in d.items() if k != "en"}
    open(p, "w", encoding="utf-8", newline="").write(json.dumps(out, ensure_ascii=False, indent=form[0][0]) + form[0][1])
    n += 1
print(n, "posts")
