# r.sh : "name url" per line, through render.mjs only
F="D:/Research Website/08-Khoj/subah-29/koyla/f"
while read -r n u; do [ -z "$n" ] && continue; ( r=$(node "D:/Research Website/08-Khoj/render.mjs" "$u" "$F/$n" 2>&1 | tr '\n' ' '); echo "$n | $r" ) & done
wait
