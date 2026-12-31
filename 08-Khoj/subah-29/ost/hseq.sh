#!/bin/bash
# reads "name url" lines; blocks split by blank lines run side by side; every fetch through hol.mjs
cd "D:/Research Website/08-Khoj/subah-29/ost"
run(){ ( while read -r n u; do [ -n "$n" ] && node ../../hol.mjs "$u" "$n" 2>&1 | cut -c1-230 | sed "s/^/$n: /"; done <<< "$1" ) & }
B=""; while IFS= read -r l; do if [ -z "$l" ]; then [ -n "$B" ] && run "$B"; B=""; else B="$B$l"$'\n'; fi; done; [ -n "$B" ] && run "$B"; wait
