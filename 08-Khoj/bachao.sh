#!/usr/bin/env bash
# keeps the search tools and the rows found so far in the project folder
S="C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad"; D="D:/Research Website/08-Khoj"
cd $S/bharti && cp -u *.mjs *.py *.js *.md *.json leads-all.txt "$D/bharti/" 2>/dev/null
for g in [ghz][0-9][0-9]; do mkdir -p "$D/bharti/$g"; for f in found.json final.json states.txt done.txt candidates.json; do [ -e $g/$f ] && cp -u $g/$f "$D/bharti/$g/"; done; done
mkdir -p "$D/bharti/p" "$D/bharti/hosts" "$D/bharti/copy"; cp -u p/*.json p/*.txt "$D/bharti/p/" 2>/dev/null; cp -u hosts/*.json "$D/bharti/hosts/"; cp -u copy/*.json "$D/bharti/copy/" 2>/dev/null
cd $S/zila && cp -u *.mjs districts2.json crawl2.json "$D/zila/"; cp -u $S/render.mjs $S/scan-now.mjs $S/sab-jaanch.sh $S/bachao.sh "$D/"; du -sh "$D" | cut -f1
