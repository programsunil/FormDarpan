f(){ timeout ${T:-40} node ../hol.mjs "$1" "$2" > "$2.log" 2>&1; echo "== $2: $(head -c 220 $2.log | tr '\n' ' ')"; }
t(){ for p in "$@"; do pdftotext -layout $p.pdf $p.txt 2>/dev/null; echo "-- $p: $(wc -c < $p.txt 2>/dev/null) chars"; done; }
