#!/bin/bash
# f.sh name url
cd "D:/Research Website/08-Khoj/subah-29/sued/p"
r=$(curl -sL -m 30 --compressed -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" -o "$1" -w "%{http_code} %{size_download} %{url_effective}" "$2"); echo "$1 rc=$? $r"
