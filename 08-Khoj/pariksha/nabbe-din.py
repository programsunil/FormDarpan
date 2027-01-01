# nabbe-din.py <project folder> [02-Website folder] : writes 04-Updates/07-90-din-ki-suchi.md, the plan for the next 90 days.
# It asks the program of the site itself for the finished calendar (rows and posts together), so nothing a reader sees can be missing here.
import datetime as D, json, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
P = sys.argv[1].rstrip("/") + "/"
W = sys.argv[2].rstrip("/") + "/" if len(sys.argv) > 2 else P + "02-Website/"
MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
OURS = ("all-india", "bihar", "uttar-pradesh", "jharkhand")
today = D.date.today()
end = today + D.timedelta(days=90)
hi = lambda d: f"{d.day} {MON[d.month - 1]}" + ("" if d.year == end.year else f" {d.year}")
JS = """
import { readFileSync, readdirSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const [w, today] = process.argv.slice(1), mod = (f) => import(pathToFileURL(w + f).href), { loadExams, openExams, examLines } = await mod('src/lib/exams.mjs'), { cleanPost } = await mod('src/lib/content.mjs');
const listed = JSON.parse(readFileSync(w + 'official-domains.json', 'utf8')).domains.map((d) => d.domain);
const posts = readdirSync(w + 'content/posts').map((f) => cleanPost(JSON.parse(readFileSync(w + 'content/posts/' + f, 'utf8')))).filter((p) => p.status === 'published' && !p.sample);
console.log(JSON.stringify(examLines(openExams(loadExams(w + 'content/exams.json'), { today, listed }), posts, today)));
"""
r = subprocess.run(["node", "--input-type=module", "-e", JS, W, today.isoformat()], capture_output=True, encoding="utf-8")
if r.returncode:
    sys.exit(r.stderr[:800])
lines = [l for l in json.loads(r.stdout) if l["state"] in OURS]
is_day = lambda s: len(s) == 10
day = D.date.fromisoformat
month = lambda s: MON[int(s[5:7]) - 1] + ("" if s[:4] == str(end.year) else " " + s[:4])


def when(l):
    a, b = l["from"], l["to"]
    guess = " (likely)" if l["tentative"] else ""
    if not is_day(a):
        return month(a) + (f" to {month(b)}" if b else "") + guess
    if b and not is_day(b):
        return f"starts {hi(day(a))}{guess}"
    return hi(day(a)) + (f" to {hi(day(b))}" if b and b != a else "") + guess


have = lambda l: "yes" if l["page"] else "-"
running = [l for l in lines if is_day(l["from"]) and day(l["from"]) <= today]
coming = sorted((l for l in lines if is_day(l["from"]) and today < day(l["from"]) <= end), key=lambda l: l["from"])
months = sorted((l for l in lines if not is_day(l["from"]) and l["from"] <= end.isoformat()[:7]), key=lambda l: l["from"])
out = f"""# Next 90 days: which post must be ready by when

**Made on {today.day} {MON[today.month - 1]} {today.year}, covering up to {end.day} {MON[end.month - 1]} {end.year}.** This list is made from the [Exam Calendar](06-exam-calendar.md) of the site: exams of all India, Bihar, UP and Jharkhand, every date from a government notice. The dates of other States are in the Exam Calendar of the site.

**Method:** the Admit Card usually comes 4 to 10 days before the exam. So from the “Start watching” day, look at the site of that department every day. Publish the post as soon as the Admit Card comes, and watch for the Answer Key from the day after the exam. Tell me “Show today the 90-day list” and I will do this work.

"""
if running:
    out += "## Running now: watch for the Answer Key as soon as they end\n\n| Exam | Whose | Date | Our post |\n|---|---|---|---|\n"
    out += "".join(f"| {l['name']} | {l['org']} | {when(l)} | {have(l)} |\n" for l in running) + "\n"
out += "## Coming up\n\n| Start watching | Exam | Whose | Date | Our post |\n|---|---|---|---|---|\n"
for l in coming:
    start = max(today + D.timedelta(days=1), day(l["from"]) - D.timedelta(days=12))
    out += f"| {hi(start)} | {l['name']} | {l['org']} | {when(l)} | {have(l)} |\n"
out += "\n## Month known, day not yet\n\n| Exam | Month |\n|---|---|\n" + "".join(f"| {l['name']} | {when(l)} |\n" for l in months)
out += """
## Every month

- [ ] On the first day of the month tell me: “Update the Exam Calendar and the 90-day list”. I will compare the changed dates with the notices and update both.
- [ ] The programme of Bihar Board Matric and Inter 2027 was not found on the board site up to 27 December 2026. Add it first of all as soon as it comes.
"""
open(P + "04-Updates/07-90-din-ki-suchi.md", "w", encoding="utf-8", newline="").write(out)
print(len(running), "running,", len(coming), "with a day,", len(months), "with a month")
