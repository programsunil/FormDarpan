# bash h.sh <list>: lines "name address" ; each through hol.mjs, side by side (hol.mjs itself queues per site)
while read -r n u; do [ -z "$n" ] && continue; ( echo "$n: $(node "D:/Research Website/08-Khoj/hol.mjs" "$u" "D:/Research Website/08-Khoj/subah-29/psu/$n" 2>&1 | tr '\n' ' ')" ) & done < "$1"; wait
