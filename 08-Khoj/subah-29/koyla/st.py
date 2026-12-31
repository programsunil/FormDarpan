import json,sys
# st.py board open missing note   (rows/changes as json file optional)
o={"board":sys.argv[1],"open":int(sys.argv[2]),"missing":int(sys.argv[3]),"rows":[],"changes":[],"note":sys.argv[4]}
if len(sys.argv)>5: o["rows"]=json.load(open(sys.argv[5],encoding="utf-8"))
open("state.jsonl","a",encoding="utf-8").write(json.dumps(o,ensure_ascii=False)+"\n")
