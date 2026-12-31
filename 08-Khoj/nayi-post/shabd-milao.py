# shabd-milao.py <02-Website folder> [write] : writes everyday job words in English letters in the posts and in the remarks of vacancies
# (docs/WORDS.md). Only words, no facts: every number, date and address must be the same before and after, or the text is left alone.
# Words between "double quotes" are names of buttons on government sites and stay as they are.
import glob, json, random, re, sys

sys.stdout.reconfigure(encoding="utf-8")
W = sys.argv[1].rstrip("/") + "/"
# the full stop (U+0964) is no letter
A, Z = r"(?<![\u0900-\u0963\u0966-\u097f\u200c\u200d])", r"(?![\u0900-\u0963\u0966-\u097f\u200c\u200d])"
PAIRS = [
    ("गूगल फॉर्म", "Google Form"), ("होम पेज", "Home Page"), ("होमपेज", "Home Page"), ("मॉडल पेपर", "Model Paper"), ("प्रश्न पत्र", "Question Paper"),
    ("ऑनलाइन आवेदन कर", "Online Apply कर"), ("ऑनलाइन आवेदन", "Online Form"), ("ऑफलाइन आवेदन कर", "Offline Apply कर"), ("ऑफलाइन आवेदन", "Offline Form"),
    ("आवेदन फॉर्म", "Application Form"), ("आवेदन फीस", "Application Fee"), ("आवेदन शुल्क", "Application Fee"), ("परीक्षा शुल्क", "Exam Fee"),
    ("आवेदन कर", "Apply कर"), ("आवेदन नहीं कर", "Apply नहीं कर"), ("आवेदन न कर", "Apply न कर"), ("आवेदन की आखिरी तारीख", "Form की Last Date"),
    ("आखिरी तारीख", "Last Date"), ("अंतिम तारीख", "Last Date"), ("अंतिम तिथि", "Last Date"), ("आखिरी तिथि", "Last Date"),
    ("एडमिट कार्ड", "Admit Card"), ("आंसर की", "Answer Key"), ("मेरिट लिस्ट", "Merit List"), ("मेरिट सूची", "Merit List"), ("वॉक-इन इंटरव्यू", "Walk-in Interview"), ("वॉक-इन", "Walk-in"),
    ("फॉर्म", "Form"), ("फीस", "Fee"), ("शुल्क", "Fee"), ("नोटिस", "Notice"), ("रिजल्ट", "Result"), ("सिलेबस", "Syllabus"), ("योग्यता", "Qualification"), ("वेबसाइट", "Website"), ("लिंक", "Link"),
    ("ऑनलाइन", "Online"), ("ऑफलाइन", "Offline"), ("डाउनलोड", "Download"), ("पेज", "Page"), ("फोटो", "Photo"), ("हस्ताक्षर", "Signature"), ("अपलोड", "Upload"), ("लॉगिन", "Login"), ("लॉग इन", "Login"),
    ("रजिस्ट्रेशन", "Registration"), ("डिप्लोमा", "Diploma"), ("ग्रेजुएट", "Graduate"), ("ग्रेजुएशन", "Graduation"), ("सर्टिफिकेट", "Certificate"), ("इंटरव्यू", "Interview"), ("मेरिट", "Merit"), ("पेपर", "Paper"), ("दस्तावेज़", "Document"),
    ("प्रिंट", "Print"), ("वेकेंसी", "Vacancy"), ("अप्रेंटिस", "Apprentice"), ("ट्रेड", "Trade"), ("कट ऑफ", "Cut Off"), ("कटऑफ", "Cut Off"),
]
RULES = [(re.compile(A + re.escape(a) + (Z if not a.endswith("कर") else ""), re.U), b) for a, b in PAIRS]
# sentences the panel itself puts in front of a remark: it has to know them again
TOLD = re.compile(r"^((?:आखिरी तारीख \d+ \S+ \d{4} से बदलकर \d+ \S+ \d{4} हुई।|पद [\d,]+ से बदलकर [\d,]+ हुए।|योग्यता बदली है, पहले [^।]* थी।|फॉर्म का पता बदला है।|नोटिस का पता बदला है।) ?)+")
hard = lambda t: (re.findall(r"\d+", t), re.findall(r"https?://\S+", t))


def mix(t, limit=None):
    m = TOLD.match(t)
    head, rest = (m.group(0), t[m.end():]) if m else ("", t)
    parts = re.split(r'("[^"]*"|“[^”]*”|https?://\S+|\]\([^)]*\))', rest)
    for i in range(0, len(parts), 2):
        # aptitude (a subject of an exam) and a certificate of competency are no "Qualification"; "अंडर ग्रेजुएट" is one word
        parts[i] = re.sub(r"((?:सामान्य|मानसिक|संख्यात्मक|तार्किक|बौद्धिक) )योग्यता|योग्यता(?= \(Aptitude|( और मानसिक)| प्रमाणपत्र| प्रमाण पत्र)", lambda m: m.group(0).replace("योग्यता", "\x00"), parts[i])
        parts[i] = re.sub(r"अंडर[ -]?ग्रेजुएट", "Undergraduate", parts[i])
        for r, b in RULES:
            parts[i] = r.sub(b, parts[i])
        parts[i] = parts[i].replace("\x00", "योग्यता")
    new = head + "".join(parts)
    new = re.sub(r"Fee की Fee", "Fee", new)
    if hard(new) != hard(t) or (limit and len(new) > limit):
        return t
    return new


seen = []


def go(o, k, limit=None):
    old = o[k]
    if isinstance(old, str) and old:
        o[k] = mix(old, limit)
        if o[k] != old:
            seen.append((old, o[k]))


LIM = {"title": 140, "titleHi": 160, "shortTitle": 80, "summary": 600, "feeNote": 600, "note": 600}
for f in sorted(glob.glob(W + "content/posts/*.json")):
    raw = open(f, encoding="utf-8", newline="").read()
    p = json.loads(raw)
    for k in ("title", "shortTitle", "summary", "feeNote", "body"):
        go(p, k, LIM.get(k))
    go(p["age"], "note", 1000)
    for k in ("selection", "howTo", "documents"):
        for i in range(len(p[k])):
            go(p[k], i, 600)
    for q in p["faq"]:
        go(q, "q", 240), go(q, "a", 900)
    for x in p["otherDates"]:
        go(x, "label", 120), go(x, "text", 160)
    for x in p["fees"]:
        go(x, "label", 160), go(x, "amount", 80)
    for x in p["links"]:
        go(x, "label", 140)
    for x in p["changes"]:
        go(x, "text", 300)
    for t in p["tables"]:
        go(t, "title", 160)
        for i in range(len(t["head"])):
            go(t["head"], i, 120)
        for r in t["rows"]:
            for i in range(len(r)):
                go(r, i, 400)
    new = json.dumps(p, ensure_ascii=False, indent=2) + "\n"
    if len(sys.argv) > 2 and sys.argv[2] == "write" and new != raw:
        open(f, "w", encoding="utf-8", newline="").write(new)
posts = len(seen)
f = W + "content/vacancies.json"
raw = open(f, encoding="utf-8", newline="").read()
j = json.loads(raw)
step = 1 if raw.startswith('{\n "') else 2
longest = max(len(r["note"]) for r in j["items"])
for r in j["items"]:
    go(r, "note", longest)
if len(sys.argv) > 2 and sys.argv[2] == "write":
    open(f, "w", encoding="utf-8", newline="").write(json.dumps(j, ensure_ascii=False, indent=step) + "\n")
print(posts, "texts in posts,", len(seen) - posts, "remarks; longest remark", longest, "->", max(len(r["note"]) for r in j["items"]))
random.seed(int(sys.argv[3]) if len(sys.argv) > 3 else 5)
for a, b in random.sample(seen[:posts], min(28, posts)) + random.sample(seen[posts:], min(34, len(seen) - posts)):
    print("-", b[:230])
