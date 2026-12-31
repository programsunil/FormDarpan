# bash zeig.sh <list.txt> : draws pages one after the other with render.mjs (name address)
while read n u; do [ -z "$n" ] && continue; [ -s "$n.r.txt" ] && continue; echo "$n $(node ../../render.mjs "$u" "$n.r.txt" 2>&1 | tail -1 | cut -c1-200)"; sleep 1; done < "$1"
