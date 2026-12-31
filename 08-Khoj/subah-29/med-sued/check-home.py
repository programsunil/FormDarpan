import re,html,sys,glob,warnings
warnings.filterwarnings("ignore")
import pymupdf
sys.stdout.reconfigure(encoding="utf-8")
for f in sorted(glob.glob("check-home-*.html")):
    t=open(f,encoding="utf-8",errors="replace").read()
    ti=re.search(r"(?is)<title[^>]*>(.*?)</title>",t)
    b=re.sub(r"(?s)<(script|style).*?</\1>"," ",t)
    s=re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",b)))
    bad=re.findall(r"(?i)\b(casino|slot gacor|betting|togel|domain (?:is )?for sale|1xbet|poker)\b",t)
    print("##",f,"|",html.unescape(ti.group(1)).strip() if ti else None,"| bad:",set(bad),"|",s[:260],"...",s[-250:])
d=pymupdf.open("check-simet-form.pdf")
for p in d:
    print("--form",p.number+1,p.get_text()[:1800]); p.get_pixmap(dpi=90).save(f"check-simet-form-p{p.number+1}.png")
