# sabut.py host... : looks a host up in the government's own directories and prints the entry; [take] writes the good ones to hosts/mine.json
import json,re,sys,os,glob,pymupdf
sys.stdout.reconfigure(encoding="utf-8")
SRC=json.load(open("hosts/dirs.json",encoding="utf-8")) # [{file,url,name}]
def text(f):
    c=f+".pages.json"
    if not os.path.exists(c): json.dump([p.get_text() for p in pymupdf.open(f)],open(c,"w",encoding="utf-8"),ensure_ascii=False)
    return json.load(open(c,encoding="utf-8"))
if __name__=="__main__":
    for h in sys.argv[1:]:
        hit=False
        for s in SRC:
            for i,t in enumerate(text(s["file"])):
                for m in re.finditer(r"(?<![a-z0-9.@-])(?:https?://)?(?:www\.)?"+re.escape(h)+r"(?![a-z0-9-]|\.[a-z])",t,re.I):
                    hit=True; print("OK",h,"|",s["name"],"p",i+1,"|",re.sub(r"\s+"," ",t[max(0,m.start()-230):m.end()+20])[-250:]); break
                if hit: break
            if hit: break
        if not hit: print("--",h)
