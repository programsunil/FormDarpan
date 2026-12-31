import sys,json
# python -I st.py < one json object : appends one line to state.jsonl
o=json.loads(sys.stdin.buffer.read().decode("utf-8")); open("D:/Research Website/08-Khoj/subah-29/psu/state.jsonl","a",encoding="utf-8").write(json.dumps(o,ensure_ascii=False)+"\n"); print("saved",o["board"])
