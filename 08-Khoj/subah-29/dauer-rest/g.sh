#!/bin/bash
D="D:/Research Website/08-Khoj/subah-29/dauer-rest"
while read -r n u; do [ -z "$n" ] && continue
 ( r=$(timeout 55 node "D:/Research Website/08-Khoj/hol.mjs" "$u" "$D/$n" 2>&1 | tail -2 | tr '\n' ' '); echo "$n :: ${r:0:220}" ; echo "$(date +%H:%M:%S) $n $u ${r:0:200}" >> "$D/fetch.log" ) &
done; wait
