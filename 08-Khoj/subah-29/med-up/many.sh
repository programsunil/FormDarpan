#!/bin/bash
# many.sh <list file: "name address" per line>  -> h/<name>.html ; at most 6 at a time, one result line each into many.log
export H="D:/Research Website/08-Khoj/hol.mjs"
one(){ n="$1"; u="$2"; r=$(timeout 100 node "$H" "$u" "h/$n.html" 2>&1 | tr '\n' ' '); echo "$n | $u | $r" | cut -c1-260; }
export -f one
xargs -P 6 -L 1 bash -c 'one "$0" "$1"' < "$1" | tee -a many.log
