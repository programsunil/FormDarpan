#!/bin/bash
# pdfs.sh <list "name address"> -> p/<name>.pdf
export H="D:/Research Website/08-Khoj/hol.mjs"
one(){ n="$1"; u="$2"; r=$(timeout 55 node "$H" "$u" "p/$n.pdf" 2>&1 | tr '\n' ' '); echo "$n | $u | $r" | cut -c1-260; }
export -f one
xargs -P 6 -L 1 bash -c 'one "$0" "$1"' < "$1" | tee -a many.log
