# g.sh: reads "name url" lines from stdin, fetches in parallel
while read -r n u; do [ -z "$n" ] && continue; ( r=$(timeout 50 node "D:/Research Website/08-Khoj/hol.mjs" "$u" "$n" 2>&1 | tr '\n' ' '); echo "$n | $u | ${r:0:260}" ) & done; wait
