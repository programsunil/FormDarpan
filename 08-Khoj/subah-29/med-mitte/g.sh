#!/bin/bash
# lines "name url" on stdin; fetches all in parallel (hol.mjs spaces per host)
D="D:/Research Website/08-Khoj/subah-29/med-mitte"
while read -r n u; do [ -z "$n" ] && continue
 ( r=$(timeout 55 node "D:/Research Website/08-Khoj/hol.mjs" "$u" "$D/$n" 2>&1 | tail -2 | tr '\n' ' '); echo "$n :: ${r:0:260}" ; echo "$n $u ${r:0:200}" >> "$D/fetch.log" ) &
done; wait
