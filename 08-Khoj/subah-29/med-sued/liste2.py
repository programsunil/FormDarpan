import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
st=set("karnataka kerala tamil-nadu puducherry andhra-pradesh telangana".split())
for r in L:
    t=(r["office"]+" "+r["title"]).lower()
    o=r["office"].lower()
    if (r["state"] in st and re.search(r"medical|hospital|dental|nursing|ayush|resident|cancer|mcri|gmc|dme|mnj|vaidya|health scien|homoe|ayurved|unani|siddha|physician",t) and not re.search("esic|panchayat|iit|iisc",o)) or re.search("nimhans|jipmer|cancer cent|sctimst|chitra|jayadeva|kidwai|malabar can|nizam|igmcri",t):
        print(r["id"],"|",r["office"][:55],"|",r["title"][:75],"|",r["posts"],"|",r["last"],"|",r["no"][:45])
