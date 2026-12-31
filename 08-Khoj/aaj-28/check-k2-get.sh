# name url
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
r=$(curl -sS -L --max-time 30 -g -A "$UA" -o "check-k2-$1.bin" -w "%{http_code} %{content_type} %{size_download} %{url_effective}" "$2" 2>&1)
echo "$1 | $r | $(head -c 8 "check-k2-$1.bin" 2>/dev/null | tr -cd '[:print:]')"
