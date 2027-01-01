#!/usr/bin/env bash
# jodo.sh : writes the checked list into the site, builds, scans, tests and shows what is new. Saving in git stays a step of its own.
S=C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad; cd $S/bharti
node final.mjs write | grep -E "vacancies,|^Central Govt|not back|unproved site:|mistakes"
cd "D:/Research Website/02-Website"; node build.mjs | grep "Site built"
(node $S/scan-now.mjs; node $S/scan-now.mjs ads) & node --test tests/realsite.test.mjs tests/vacancies.test.mjs 2>&1 | grep -E "^✖|^ℹ (pass|fail)"; wait
python -I - <<'P'
import json,sys,subprocess
sys.stdout.reconfigure(encoding="utf-8")
new={r["id"]:r for r in json.load(open("D:/Research Website/02-Website/content/vacancies.json",encoding="utf-8"))["items"]}
old={r["id"]:r for r in json.loads(subprocess.run(["git","-C","D:/Research Website","show","HEAD:02-Website/content/vacancies.json"],capture_output=True).stdout.decode("utf-8"))["items"]}
add=[i for i in new if i not in old]; print("new",len(add),"gone",sorted(set(old)-set(new)),"changed",[i for i in new if i in old and new[i]!=old[i]][:20])
for i in add: r=new[i]; print(" ",i,r["posts"],r["applyEnd"],r["level"],"|",r["title"][:80])
P
