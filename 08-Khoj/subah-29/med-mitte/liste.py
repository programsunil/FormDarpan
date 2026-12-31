import json,sys,re
sys.stdout.reconfigure(encoding="utf-8")
L=json.load(open("D:/Research Website/08-Khoj/subah-29/list-short-2.json",encoding="utf-8"))
pat=sys.argv[1] if len(sys.argv)>1 else r"medic|hospital|health|nurs|dental|ayur|GMC|GMERS|resident|NHM|homoe|cancer|UN Mehta|kidney|AIIMS"
st=sys.argv[2].split(",") if len(sys.argv)>2 else ["maharashtra","madhya-pradesh","chhattisgarh","gujarat","goa","dadra-daman-diu"]
for r in L:
    if r["state"] in st and re.search(pat,r["office"]+" "+r["title"]+" "+r["notice"],re.I):
        print(r["id"],"|",r["office"],"|",r["title"],"|",r["posts"],"|",r["last"],"|",r["no"],"|",r["notice"][:140])
