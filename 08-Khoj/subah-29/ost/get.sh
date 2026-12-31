#!/bin/bash
# get.sh name url : fetches one page or file into this folder, never past a certificate error
cd "D:/Research Website/08-Khoj/subah-29/ost"
r=$(curl -sS -L --max-time 28 --max-redirs 5 --max-filesize 25000000 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" -o "$1" -w "%{http_code} %{size_download} %{url_effective}" "$2" 2>&1 | tr '\n' ' ')
echo "$1 | $r"
