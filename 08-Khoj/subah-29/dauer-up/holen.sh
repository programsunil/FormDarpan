#!/bin/bash
# holen.sh <list> <dir> <ext>
export H="D:/Research Website/08-Khoj/hol.mjs" D="$2" X="$3"
one(){ r=$(timeout 90 node "$H" "$2" "$D/$1.$X" 2>&1 | tr '\n' ' '); echo "$(date +%H:%M) $1 | $2 | $r" | cut -c1-400; }
export -f one
xargs -P 6 -d '\n' -L 1 bash -c 'n="${0%% *}"; u="${0#* }"; one "$n" "$u"' < "$1" >> fetch.log 2>&1
echo FERTIG "$1" >> fetch.log
