#!/bin/bash
# g.sh : reads "name url" lines from stdin; robots first (once per host and run), then fetch, 2 s pause on the same host; hosts in parallel
cd "D:/Research Website/08-Khoj/subah-29/sued"
tmp=$(mktemp); cat > $tmp
host(){ echo "$1" | sed -E 's#https?://([^/]+).*#\1#'; }
hs=$(awk 'NF>1{u=$2;sub(/https?:\/\//,"",u);sub(/\/.*/,"",u);print u}' $tmp | sort -u)
for h in $hs; do
 (
  while read -r n u; do [ -z "$u" ] && continue; [ "$(host "$u")" = "$h" ] || continue
   r=$(node "D:/Research Website/08-Khoj/robots.mjs" "$u"); case "$r" in yes*) ;; *) echo "$n ROBOTS-NO $u"; continue;; esac
   sleep 2; bash f.sh "$n" "$u"
  done < $tmp
 ) &
done; wait; rm -f $tmp
