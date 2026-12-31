# post-lagao.py <02-Website> draft|publish <slug> ... : puts a checked post from this folder into the content of the site.
# draft: copies the file as a draft. publish: only after the owner's yes; marks it published today and names it in its short row, so that the row gives way to it.
import datetime, json, os, sys
sys.stdout.reconfigure(encoding="utf-8")
W, how, slugs = sys.argv[1].rstrip("/") + "/", sys.argv[2], sys.argv[3:]
H = os.path.dirname(os.path.abspath(__file__)) + "/"
today = datetime.date.today().isoformat()
def write(p, x, indent):
    open(p, "w", encoding="utf-8", newline="").write(json.dumps(x, ensure_ascii=False, indent=indent) + "\n")
raw = open(W + "content/vacancies.json", encoding="utf-8", newline="").read(); V = json.loads(raw); rows = V["items"] if isinstance(V, dict) else V
for s in slugs:
    f = f"{W}content/posts/{s}.json"
    if how == "draft":
        p = json.load(open(H + s + ".json", encoding="utf-8")); p["status"] = "draft"; p["publishedOn"] = ""
        write(f, p, 2); print("draft", s)
    elif how == "publish":
        p = json.load(open(f, encoding="utf-8")); assert p["status"] == "draft", s
        row = [r for r in rows if r["id"] == p["exam"]]; assert len(row) == 1, (s, p["exam"], len(row))
        p.update(status="published", publishedOn=today, updatedOn=today); row[0]["post"] = s
        write(f, p, 2); print("published", s, "for the row", p["exam"])
if how == "publish":
    new = json.dumps(V, ensure_ascii=False, indent=1) + "\n"
    print("other bytes of the list changed:", abs(len(new) - len(raw)) > 100 * len(slugs)); open(W + "content/vacancies.json", "w", encoding="utf-8", newline="").write(new)
