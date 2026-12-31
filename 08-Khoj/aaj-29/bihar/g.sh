curl -sSL --compressed -m 30 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" -o "$2" -w "%{http_code} %{size_download} $2\n" "$1"
