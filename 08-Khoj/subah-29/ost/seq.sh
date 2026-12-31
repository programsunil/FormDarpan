#!/bin/bash
# reads "name url" lines, blocks split by blank lines run side by side (one site a block), 2 s pause inside a block
cd "D:/Research Website/08-Khoj/subah-29/ost"
blk=(); run(){ ( while read -r n u; do [ -n "$n" ] && ./get.sh "$n" "$u" && sleep 2; done <<< "$1" ) & }
B=""; while IFS= read -r l; do if [ -z "$l" ]; then [ -n "$B" ] && run "$B"; B=""; else B="$B$l"$'\n'; fi; done; [ -n "$B" ] && run "$B"; wait
