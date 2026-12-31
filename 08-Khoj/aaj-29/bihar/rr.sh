# rr.sh name url ... : render several pages one after another (render.mjs itself lets two run at a time)
while [ $# -gt 1 ]; do timeout 100 node ../../render.mjs "$2" "r-$1.txt"; shift 2; done
