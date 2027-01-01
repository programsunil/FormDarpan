# shabd-milao.py <02-Website folder> [write] : writes everyday job words in English letters in the posts and in the remarks of vacancies
# (docs/WORDS.md). Only words, no facts: every number, date and address must be the same before and after, or the text is left alone.
# Words between "double quotes" are names of buttons on government sites and stay as they are.
import glob, json, random, re, sys

sys.stdout.reconfigure(encoding="utf-8")
W = sys.argv[1].rstrip("/") + "/"
# the full stop (U+0964) is no letter
A, Z = r"(?<![\u0900-\u0963\u0966-\u097f\u200c\u200d])", r"(?![\u0900-\u0963\u0966-\u097f\u200c\u200d])"
# Escaped Hindi: each pair is (the everyday job word in Hindi, its English word)
PAIRS = [
    ("\u0917\u0942\u0917\u0932 \u092b\u0949\u0930\u094d\u092e", "Google Form"), ("\u0939\u094b\u092e \u092a\u0947\u091c", "Home Page"), ("\u0939\u094b\u092e\u092a\u0947\u091c", "Home Page"), ("\u092e\u0949\u0921\u0932 \u092a\u0947\u092a\u0930", "Model Paper"), ("\u092a\u094d\u0930\u0936\u094d\u0928 \u092a\u0924\u094d\u0930", "Question Paper"),
    ("\u0911\u0928\u0932\u093e\u0907\u0928 \u0906\u0935\u0947\u0926\u0928 \u0915\u0930", "Online Apply \u0915\u0930"), ("\u0911\u0928\u0932\u093e\u0907\u0928 \u0906\u0935\u0947\u0926\u0928", "Online Form"), ("\u0911\u092b\u0932\u093e\u0907\u0928 \u0906\u0935\u0947\u0926\u0928 \u0915\u0930", "Offline Apply \u0915\u0930"), ("\u0911\u092b\u0932\u093e\u0907\u0928 \u0906\u0935\u0947\u0926\u0928", "Offline Form"),
    ("\u0906\u0935\u0947\u0926\u0928 \u092b\u0949\u0930\u094d\u092e", "Application Form"), ("\u0906\u0935\u0947\u0926\u0928 \u092b\u0940\u0938", "Application Fee"), ("\u0906\u0935\u0947\u0926\u0928 \u0936\u0941\u0932\u094d\u0915", "Application Fee"), ("\u092a\u0930\u0940\u0915\u094d\u0937\u093e \u0936\u0941\u0932\u094d\u0915", "Exam Fee"),
    ("\u0906\u0935\u0947\u0926\u0928 \u0915\u0930", "Apply \u0915\u0930"), ("\u0906\u0935\u0947\u0926\u0928 \u0928\u0939\u0940\u0902 \u0915\u0930", "Apply \u0928\u0939\u0940\u0902 \u0915\u0930"), ("\u0906\u0935\u0947\u0926\u0928 \u0928 \u0915\u0930", "Apply \u0928 \u0915\u0930"), ("\u0906\u0935\u0947\u0926\u0928 \u0915\u0940 \u0906\u0916\u093f\u0930\u0940 \u0924\u093e\u0930\u0940\u0916", "Form \u0915\u0940 Last Date"),
    ("\u0906\u0916\u093f\u0930\u0940 \u0924\u093e\u0930\u0940\u0916", "Last Date"), ("\u0905\u0902\u0924\u093f\u092e \u0924\u093e\u0930\u0940\u0916", "Last Date"), ("\u0905\u0902\u0924\u093f\u092e \u0924\u093f\u0925\u093f", "Last Date"), ("\u0906\u0916\u093f\u0930\u0940 \u0924\u093f\u0925\u093f", "Last Date"),
    ("\u090f\u0921\u092e\u093f\u091f \u0915\u093e\u0930\u094d\u0921", "Admit Card"), ("\u0906\u0902\u0938\u0930 \u0915\u0940", "Answer Key"), ("\u092e\u0947\u0930\u093f\u091f \u0932\u093f\u0938\u094d\u091f", "Merit List"), ("\u092e\u0947\u0930\u093f\u091f \u0938\u0942\u091a\u0940", "Merit List"), ("\u0935\u0949\u0915-\u0907\u0928 \u0907\u0902\u091f\u0930\u0935\u094d\u092f\u0942", "Walk-in Interview"), ("\u0935\u0949\u0915-\u0907\u0928", "Walk-in"),
    ("\u092b\u0949\u0930\u094d\u092e", "Form"), ("\u092b\u0940\u0938", "Fee"), ("\u0936\u0941\u0932\u094d\u0915", "Fee"), ("\u0928\u094b\u091f\u093f\u0938", "Notice"), ("\u0930\u093f\u091c\u0932\u094d\u091f", "Result"), ("\u0938\u093f\u0932\u0947\u092c\u0938", "Syllabus"), ("\u092f\u094b\u0917\u094d\u092f\u0924\u093e", "Qualification"), ("\u0935\u0947\u092c\u0938\u093e\u0907\u091f", "Website"), ("\u0932\u093f\u0902\u0915", "Link"),
    ("\u0911\u0928\u0932\u093e\u0907\u0928", "Online"), ("\u0911\u092b\u0932\u093e\u0907\u0928", "Offline"), ("\u0921\u093e\u0909\u0928\u0932\u094b\u0921", "Download"), ("\u092a\u0947\u091c", "Page"), ("\u092b\u094b\u091f\u094b", "Photo"), ("\u0939\u0938\u094d\u0924\u093e\u0915\u094d\u0937\u0930", "Signature"), ("\u0905\u092a\u0932\u094b\u0921", "Upload"), ("\u0932\u0949\u0917\u093f\u0928", "Login"), ("\u0932\u0949\u0917 \u0907\u0928", "Login"),
    ("\u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928", "Registration"), ("\u0921\u093f\u092a\u094d\u0932\u094b\u092e\u093e", "Diploma"), ("\u0917\u094d\u0930\u0947\u091c\u0941\u090f\u091f", "Graduate"), ("\u0917\u094d\u0930\u0947\u091c\u0941\u090f\u0936\u0928", "Graduation"), ("\u0938\u0930\u094d\u091f\u093f\u092b\u093f\u0915\u0947\u091f", "Certificate"), ("\u0907\u0902\u091f\u0930\u0935\u094d\u092f\u0942", "Interview"), ("\u092e\u0947\u0930\u093f\u091f", "Merit"), ("\u092a\u0947\u092a\u0930", "Paper"), ("\u0926\u0938\u094d\u0924\u093e\u0935\u0947\u091c\u093c", "Document"),
    ("\u092a\u094d\u0930\u093f\u0902\u091f", "Print"), ("\u0935\u0947\u0915\u0947\u0902\u0938\u0940", "Vacancy"), ("\u0905\u092a\u094d\u0930\u0947\u0902\u091f\u093f\u0938", "Apprentice"), ("\u091f\u094d\u0930\u0947\u0921", "Trade"), ("\u0915\u091f \u0911\u092b", "Cut Off"), ("\u0915\u091f\u0911\u092b", "Cut Off"),
]
RULES = [(re.compile(A + re.escape(a) + (Z if not a.endswith("\u0915\u0930") else ""), re.U), b) for a, b in PAIRS]
# sentences the panel itself puts in front of a remark: it has to know them again
# Escaped Hindi: "last date changed from .. to ..", "posts changed", "qualification changed", "form/notice address changed"
TOLD = re.compile(r"^((?:\u0906\u0916\u093f\u0930\u0940 \u0924\u093e\u0930\u0940\u0916 \d+ \S+ \d{4} \u0938\u0947 \u092c\u0926\u0932\u0915\u0930 \d+ \S+ \d{4} \u0939\u0941\u0908\u0964|\u092a\u0926 [\d,]+ \u0938\u0947 \u092c\u0926\u0932\u0915\u0930 [\d,]+ \u0939\u0941\u090f\u0964|\u092f\u094b\u0917\u094d\u092f\u0924\u093e \u092c\u0926\u0932\u0940 \u0939\u0948, \u092a\u0939\u0932\u0947 [^\u0964]* \u0925\u0940\u0964|\u092b\u0949\u0930\u094d\u092e \u0915\u093e \u092a\u0924\u093e \u092c\u0926\u0932\u093e \u0939\u0948\u0964|\u0928\u094b\u091f\u093f\u0938 \u0915\u093e \u092a\u0924\u093e \u092c\u0926\u0932\u093e \u0939\u0948\u0964) ?)+")
hard = lambda t: (re.findall(r"\d+", t), re.findall(r"https?://\S+", t))


# Below, the escaped word is "yogyata" (qualification) and the words before it mean general, mental, numerical, reasoning
def mix(t, limit=None):
    m = TOLD.match(t)
    head, rest = (m.group(0), t[m.end():]) if m else ("", t)
    parts = re.split(r'("[^"]*"|“[^”]*”|https?://\S+|\]\([^)]*\))', rest)
    for i in range(0, len(parts), 2):
        # aptitude (a subject of an exam) and a certificate of competency are no "Qualification"; "under graduate" (written in Hindi letters) is one word
        parts[i] = re.sub(r"((?:\u0938\u093e\u092e\u093e\u0928\u094d\u092f|\u092e\u093e\u0928\u0938\u093f\u0915|\u0938\u0902\u0916\u094d\u092f\u093e\u0924\u094d\u092e\u0915|\u0924\u093e\u0930\u094d\u0915\u093f\u0915|\u092c\u094c\u0926\u094d\u0927\u093f\u0915) )\u092f\u094b\u0917\u094d\u092f\u0924\u093e|\u092f\u094b\u0917\u094d\u092f\u0924\u093e(?= \(Aptitude|( \u0914\u0930 \u092e\u093e\u0928\u0938\u093f\u0915)| \u092a\u094d\u0930\u092e\u093e\u0923\u092a\u0924\u094d\u0930| \u092a\u094d\u0930\u092e\u093e\u0923 \u092a\u0924\u094d\u0930)", lambda m: m.group(0).replace("\u092f\u094b\u0917\u094d\u092f\u0924\u093e", "\x00"), parts[i])
        parts[i] = re.sub(r"\u0905\u0902\u0921\u0930[ -]?\u0917\u094d\u0930\u0947\u091c\u0941\u090f\u091f", "Undergraduate", parts[i])
        for r, b in RULES:
            parts[i] = r.sub(b, parts[i])
        parts[i] = parts[i].replace("\x00", "\u092f\u094b\u0917\u094d\u092f\u0924\u093e")
    new = head + "".join(parts)
    new = re.sub(r"Fee \u0915\u0940 Fee", "Fee", new)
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
