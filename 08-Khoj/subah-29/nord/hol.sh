#!/bin/bash
# hol.sh name url : one request, 30 s, saves roh/name
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
r=$(curl -sS -L --compressed -m 30 -A "$UA" -o "roh/$1" -w "%{http_code} %{size_download} %{content_type} %{url_effective}" "$2" 2>&1)
echo "$1 | $r"
