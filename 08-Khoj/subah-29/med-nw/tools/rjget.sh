#!/bin/bash
# rjget.sh id... : details, then PDFs, through hol.mjs
cd "D:/Research Website/08-Khoj/subah-29/med-nw"; A=(); for i in "$@"; do [ -s rj-api-$i.json ] || A+=("rj-api-$i.json=https://departmentfrontwebapi.rajasthan.gov.in/api/OrderPortal/GetById?id=$i&isBase64File=false"); done
[ ${#A[@]} -gt 0 ] && node tools/viele.mjs "${A[@]}" | grep -v " ok "
B=(); for i in "$@"; do u=$(grep -oE '"MediaUrls":"[^"]*"' rj-api-$i.json | sed 's/"MediaUrls":"//;s/"$//' | cut -d, -f1); [ -n "$u" ] && [ ! -s rj-$i.pdf ] && B+=("rj-$i.pdf=$u"); done
[ ${#B[@]} -gt 0 ] && node tools/viele.mjs "${B[@]}"
