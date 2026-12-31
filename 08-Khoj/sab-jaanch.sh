#!/usr/bin/env bash
# build, tests in three groups, both scans, then the screen check. Prints one line each.
S="C:/Users/kumar/AppData/Local/Temp/claude/s/770030618557/scratchpad"; cd "D:/Research Website/02-Website" || exit 1
node build.mjs | tail -n 2 | head -n 1
r(){ node --test --test-concurrency=1 "$@" 2>&1 | grep -E "^✖|^ℹ (pass|fail)|Error" | cut -c1-300 | tr '\n' ' '; }
r tests/publish.test.mjs tests/pages.test.mjs tests/load.test.mjs tests/window.test.mjs > $S/t1.txt & r tests/admin.test.mjs tests/auth.test.mjs tests/build.test.mjs tests/core.test.mjs tests/editor.test.mjs tests/harden.test.mjs > $S/t2.txt & r tests/links.test.mjs tests/strict.test.mjs tests/vacancies.test.mjs tests/vacancies-admin.test.mjs > $S/t3.txt & wait
cat $S/t1.txt $S/t2.txt $S/t3.txt; echo; node $S/scan-now.mjs | tail -n 2 | cut -c1-300; node $S/scan-now.mjs ads | tail -n 2 | cut -c1-300
node tools/check-screen.mjs dist "$@" 2>&1 | tail -n 8 | cut -c1-300; ls -la dist/assets/*.json dist/sabhi-bharti/index.html dist/index.html | awk '{print $5,$9}'; for f in dist/assets/bharti.*.json; do gzip -c "$f" | wc -c; done; date
