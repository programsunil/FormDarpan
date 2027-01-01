# python -X utf8 banao.py : makes D:/FormDarpan new (what stood there before is kept beside it under another name)
#   1-Hosting            the finished website, a zip of it for the host, and the whole code as a git repository. No password or key, but work notes.
#   2-NIJI-Skill-Memory  memory, skills, agents and the search tools of Claude. Personal, therefore apart.
import datetime, glob, hashlib, os, re, shutil, subprocess, sys, zipfile

SRC, OUT = "D:/Research Website", "D:/FormDarpan"
MEM = os.path.expanduser("~").replace("\\", "/") + "/.claude/projects/D--Research-Website/memory"
HERE = os.path.dirname(os.path.abspath(__file__))
# every program and paper of our own; not what was thrown away after one look (check-*) and nothing saved from other sites
TOOLS = sorted({p.replace("\\", "/") for d in ("", "zila/", "report/", "nayi-post/", "bharti/", "pariksha/", "aaj-28/", "aaj-29/", "english/", "shart-en/", "subah-29/", "saajha/") for e in ("mjs", "py", "sh", "md", "txt" if d == "saajha/" else "md") for p in glob.glob(f"{d}*.{e}", root_dir=SRC + "/08-Khoj") if not os.path.basename(p).startswith("check-")})
NEUTRAL = ("-c", "user.name=FormDarpan", "-c", "user.email=formdarpan@localhost.invalid")
now = datetime.datetime.now()


def run(*a, cwd=None):
    r = subprocess.run(a, cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit(f"STOPPED: {' '.join(a)[:200]}\n{r.stdout[-1500:]}{r.stderr[-1500:]}")
    return r.stdout.strip()


if run("git", "status", "--porcelain", cwd=SRC):
    sys.exit("STOPPED: something in the project is not saved in git yet")
head = run("git", "rev-parse", "--short", "HEAD", cwd=SRC)
if not os.path.exists(MEM + "/MEMORY.md") or len(TOOLS) < 30:
    sys.exit("STOPPED before anything was changed: memory or tools not found here")
if os.path.exists(OUT):
    old = f"{OUT}-purana-{now:%Y-%m-%d-%H%M}"
    os.rename(OUT, old)
    print("kept the former folder as", old)
A, B = OUT + "/1-Hosting", OUT + "/2-NIJI-Skill-Memory"
os.makedirs(OUT)
# the same lock as on the project folder (06-Security/01), before anything is put in: only the owner, Windows itself and administrators
run("icacls", OUT.replace("/", "\\"), "/inheritance:r", "/grant:r", os.environ["USERNAME"] + ":(OI)(CI)F", "*S-1-5-18:(OI)(CI)F", "*S-1-5-32-544:(OI)(CI)F")
os.makedirs(A)
print(run("node", HERE + "/hosting.mjs", SRC, A + "/website-taiyar"))


def zipped(folder, to, inside=""):
    n = 0
    with zipfile.ZipFile(to, "w", zipfile.ZIP_DEFLATED) as z:
        for d, dirs, files in os.walk(folder):
            dirs.sort()
            if not dirs and not files:  # git is no repository without its empty folders
                z.writestr(zipfile.ZipInfo(inside + os.path.relpath(d, folder).replace("\\", "/") + "/"), "")
            for f in sorted(files):
                p = os.path.join(d, f)
                z.write(p, inside + os.path.relpath(p, folder).replace("\\", "/"))
                n += 1
    with zipfile.ZipFile(to) as z:
        assert z.testzip() is None
    return n


print("website zip", zipped(A + "/website-taiyar", A + "/website-taiyar.zip"), "files")
C = A + "/poora-code"
run("git", *NEUTRAL, "-c", "core.autocrlf=false", "clone", "-q", "--no-hardlinks", "--single-branch", "--branch", "main", SRC, C)
run("git", "remote", "remove", "origin", cwd=C)
for k, v in (("core.autocrlf", "false"), ("core.safecrlf", "false"), ("core.hooksPath", "02-Website/tools/git-hooks"), ("user.name", "FormDarpan"), ("user.email", "formdarpan@localhost.invalid"), ("commit.gpgsign", "false")):
    run("git", "config", k, v, cwd=C)
run("git", "-c", "gc.packRefs=false", "gc", "-q", "--prune=now", cwd=C)
# the branch also stands in a file of its own, so that the folder stays a repository when a program drops empty folders
full = run("git", "rev-parse", "HEAD", cwd=C)
os.makedirs(C + "/.git/refs/heads", exist_ok=True)
open(C + "/.git/refs/heads/main", "w", newline="\n").write(full + "\n")
shutil.rmtree(C + "/.git/logs", ignore_errors=True)  # the diary of this computer's git: it names whoever copied
run("git", "fsck", "--no-progress", cwd=C)
assert run("git", "rev-parse", "--short", "HEAD", cwd=C) == head and not run("git", "status", "--porcelain", cwd=C)
print("repository at", head, "with", run("git", "rev-list", "--count", "HEAD", cwd=C), "commits")
os.makedirs(B)
shutil.copytree(MEM, B + "/memory")
shutil.copytree(SRC + "/.claude/skills", B + "/skills")
shutil.copytree(SRC + "/.claude/agents", B + "/agents")
for t in TOOLS:
    os.makedirs(os.path.dirname(f"{B}/khoj-ke-auzaar/{t}"), exist_ok=True)
    shutil.copy2(f"{SRC}/08-Khoj/{t}", f"{B}/khoj-ke-auzaar/{t}")
fill = {"{DATE}": f"{now.day} December {now.year}" if now.month == 12 else now.strftime("%d-%m-%Y"), "{HEAD}": head}
for name, to in (("PEHLE-PADHEN.txt", OUT + "/0-PEHLE-PADHEN.txt"), ("KAISE-LAGAYEN.txt", B + "/KAISE-LAGAYEN.txt")):
    s = open(f"{HERE}/{name}", encoding="utf-8").read()
    for a, b in fill.items():
        s = s.replace(a, b)
    open(to, "w", encoding="utf-8-sig", newline="\r\n").write(s)
# nothing private may stand in the first folder: login, backups, keys, the list of accounts, personal mail addresses
bad = []
for f in ("config", "packed-refs", "FETCH_HEAD", "ORIG_HEAD", "description", "logs/HEAD"):
    p = f"{C}/.git/{f}"
    if os.path.exists(p) and re.search(r"noreply\.github|@gmail|://|kumar", open(p, encoding="utf-8", errors="ignore").read(), re.I):
        bad.append("a name in .git/" + f)
if set(run("git", "log", "--all", "--format=%an <%ae> %cn <%ce>", cwd=C).split("\n")) != {"FormDarpan <formdarpan@localhost.invalid> FormDarpan <formdarpan@localhost.invalid>"}:
    bad.append("another name in the history")
for d, dirs, files in os.walk(A):
    if ".git" in dirs:
        dirs.remove(".git")
    for f in files:
        p = os.path.join(d, f).replace("\\", "/")
        if re.search(r"/(data|09-Niji|worktrees|memory)/|admin\.json$|settings\.local|\.env|\.(key|pem)$|\.copy$", p):
            bad.append(p)
        elif f.endswith((".md", ".json", ".mjs", ".js", ".txt", ".html", ".bat", ".xml")) and "/02-Website/content/" not in p and "/website-taiyar/" not in p:
            if re.search(r"[\w.+-]+@gmail\.com", open(p, encoding="utf-8", errors="ignore").read()):
                bad.append("mail address in " + p)
if bad:
    sys.exit("STOPPED, private things in the first folder: " + "; ".join(bad[:10]))
for d, dirs, files in os.walk(B):
    for f in files:
        t = open(os.path.join(d, f), encoding="utf-8", errors="ignore").read()
        if re.search(r"(password|passwd|token|secret|api_?key)['\"]? *[:=] *['\"][^'\"]{6,}|[\w.+-]+@gmail\.com|noreply\.github\.com['\"]", t, re.I) and f != "banao.py":
            sys.exit("STOPPED, looks like a password or a private address: " + f)
for n, d in (("FormDarpan-1-Hosting.zip", A), ("FormDarpan-2-NIJI-Skill-Memory.zip", B)):
    c = zipped(d, f"{OUT}/{n}", os.path.basename(d) + "/")
    b = open(f"{OUT}/{n}", "rb").read()
    print(n, c, "files", round(len(b) / 1e6, 1), "MB sha256", hashlib.sha256(b).hexdigest()[:16])
# the zip is opened once as another computer would do it, and git has to know it again
T = f"{OUT}/probe-{now:%H%M%S}"
with zipfile.ZipFile(f"{OUT}/FormDarpan-1-Hosting.zip") as z:
    z.extractall(T)
assert run("git", "rev-parse", "--short", "HEAD", cwd=T + "/1-Hosting/poora-code") == head and not run("git", "status", "--porcelain", cwd=T + "/1-Hosting/poora-code")
shutil.rmtree(T, onexc=lambda f, q, e: (os.chmod(q, 0o700), f(q)))  # made by this program a moment ago; files of git are read-only
print("done, the zip opens as a repository")
