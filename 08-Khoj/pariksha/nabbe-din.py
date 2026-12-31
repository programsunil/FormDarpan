# nabbe-din.py <project folder> [02-Website folder] : writes 04-Updates/07-90-din-ki-suchi.md, the plan for the next 90 days.
# It asks the program of the site itself for the finished calendar (rows and posts together), so nothing a reader sees can be missing here.
import datetime as D, json, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
P = sys.argv[1].rstrip("/") + "/"
W = sys.argv[2].rstrip("/") + "/" if len(sys.argv) > 2 else P + "02-Website/"
MON = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"]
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
    guess = " (संभावित)" if l["tentative"] else ""
    if not is_day(a):
        return month(a) + (f" से {month(b)}" if b else "") + guess
    if b and not is_day(b):
        return f"{hi(day(a))} से शुरू{guess}"
    return hi(day(a)) + (f" से {hi(day(b))}" if b and b != a else "") + guess


have = lambda l: "है" if l["page"] else "-"
running = [l for l in lines if is_day(l["from"]) and day(l["from"]) <= today]
coming = sorted((l for l in lines if is_day(l["from"]) and today < day(l["from"]) <= end), key=lambda l: l["from"])
months = sorted((l for l in lines if not is_day(l["from"]) and l["from"] <= end.isoformat()[:7]), key=lambda l: l["from"])
out = f"""# अगले 90 दिन: कौन-सी पोस्ट कब तक तैयार हो

**{today.day} {MON[today.month - 1]} {today.year} को बनी, {end.day} {MON[end.month - 1]} {end.year} तक की।** यह सूची साइट के बने हुए [Exam Calendar](06-exam-calendar.md) से बनी है: पूरे भारत, बिहार, UP और झारखंड की परीक्षाएँ, हर तारीख सरकारी नोटिस से। दूसरे राज्यों की तारीखें साइट के Exam Calendar में हैं।

**तरीका:** Admit Card आम तौर पर परीक्षा से 4 से 10 दिन पहले आता है। इसलिए "देखना शुरू" वाले दिन से उस विभाग की साइट रोज़ देखें। Admit Card आते ही पोस्ट छापें, परीक्षा के अगले दिन से Answer Key देखें। मुझसे कहें "आज की 90 दिन वाली सूची देखो", तो मैं यह काम करूँगा।

"""
if running:
    out += "## अभी चल रही हैं: खत्म होते ही Answer Key देखनी है\n\n| परीक्षा | किसकी | तारीख | हमारी पोस्ट |\n|---|---|---|---|\n"
    out += "".join(f"| {l['name']} | {l['org']} | {when(l)} | {have(l)} |\n" for l in running) + "\n"
out += "## आने वाली\n\n| देखना शुरू | परीक्षा | किसकी | तारीख | हमारी पोस्ट |\n|---|---|---|---|---|\n"
for l in coming:
    start = max(today + D.timedelta(days=1), day(l["from"]) - D.timedelta(days=12))
    out += f"| {hi(start)} | {l['name']} | {l['org']} | {when(l)} | {have(l)} |\n"
out += "\n## महीना पता है, दिन अभी नहीं\n\n| परीक्षा | महीना |\n|---|---|\n" + "".join(f"| {l['name']} | {when(l)} |\n" for l in months)
out += """
## हर महीने

- [ ] महीने की पहली तारीख को मुझसे कहें: "Exam Calendar और 90 दिन की सूची नई करो"। मैं बदली हुई तारीखें नोटिस से मिलाकर दोनों बदलूँगा।
- [ ] बिहार बोर्ड के मैट्रिक और इंटर 2027 का कार्यक्रम 27 दिसंबर 2026 तक बोर्ड की साइट पर नहीं मिला। आते ही सबसे पहले वही जोड़ना है।
"""
open(P + "04-Updates/07-90-din-ki-suchi.md", "w", encoding="utf-8", newline="").write(out)
print(len(running), "running,", len(coming), "with a day,", len(months), "with a month")
