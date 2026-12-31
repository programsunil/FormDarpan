# g.sh list.txt : "name url" per line, through hol.mjs only, different sites side by side
F="D:/Research Website/08-Khoj/subah-29/koyla/f"
while read -r n u; do [ -z "$n" ] && continue; ( r=$(timeout 55 node "D:/Research Website/08-Khoj/hol.mjs" "$u" "$F/$n" 2>&1 | tr '\n' ' '); echo "$n | $r" ) & done
wait
