#!/bin/bash
# usage: hol.sh listfile (name url per line) ; up to 10 side by side; hol.mjs keeps the two seconds per site
cd "D:/Research Website/08-Khoj/subah-29/med-sued"
while read -r n u; do [ -z "$n" ] && continue
 ( r=$(node "D:/Research Website/08-Khoj/hol.mjs" "$u" "p/$n" 2>&1 | tr '\n' ' '); echo "$(date +%H:%M:%S) $n $u => $r" | tee -a hol.log ) &
 while [ $(jobs -rp | wc -l) -ge 10 ]; do sleep 0.3; done
done < "$1"; wait
