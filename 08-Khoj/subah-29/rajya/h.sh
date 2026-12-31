#!/bin/bash
# h.sh name url [name url ...] parallel
cd "D:/Research Website/08-Khoj/subah-29/rajya"
while [ $# -gt 1 ]; do ( r=$(node ../../hol.mjs "$2" "$1" 2>&1 | tail -2 | tr '\n' ' '); echo "$1: $r" | tee -a fetch.log ) & shift 2; done; wait
