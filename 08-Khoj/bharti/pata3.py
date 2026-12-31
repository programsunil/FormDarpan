import json,subprocess,sys,re,zipfile,html,os,pymupdf
sys.stdout.reconfigure(encoding="utf-8"); pymupdf.TOOLS.mupdf_display_errors(False)
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36"
MAIL=re.compile(r"[\w.+-]+\s?(?:@|\[at\]|\(at\))\s?[\w-]+(?:\s?(?:\.|\[dot\]|\(dot\))\s?[\w-]+)+",re.I)
for x in json.load(open("pata.json",encoding="utf-8")):
    if x["k"]!="nofile": continue
    f="patanaya/"+x["id"]+".bin"; u=x["notice"].split("#")[0]
    r=subprocess.run(["curl","-s","-L","-m","60","-A",UA,"-o",f,"-w","%{http_code} %{content_type} %{size_download}",u],capture_output=True,text=True).stdout
    b=open(f,"rb").read() if os.path.exists(f) else b""; t="";ln=[]
    if b[:5]==b"%PDF-":
        d=pymupdf.open(stream=b,filetype="pdf"); t=" ".join(p.get_text() for p in d); ln=[l.get("uri") for p in d for l in p.get_links() if l.get("uri")]
        if len(t)<200*len(d):
            for i,p in enumerate(list(d)[:6]): p.get_pixmap(dpi=150,colorspace=pymupdf.csGRAY).save(f"patanaya/{x['id']}__{i+1}.png")
    elif b[:2]==b"PK":
        z=zipfile.ZipFile(f); t=html.unescape(re.sub(r"<[^>]+>"," ",z.read("word/document.xml").decode("utf-8","replace"))); ln=re.findall(r'Target="([^"]+)" TargetMode="External"',z.read("word/_rels/document.xml.rels").decode("utf-8","replace")) if "word/_rels/document.xml.rels" in z.namelist() else []
    else: t=html.unescape(re.sub(r"<[^>]+>"," ",b.decode("utf-8","replace")))
    print("##",x["id"],r,len(t),"letters | mail",sorted(set(MAIL.findall(t)))[:5],"| links",ln[:5]); 
    for m in list(re.finditer(r"google form|e-?mail|link|samarth|portal",t,re.I))[:5]: print("    ",re.sub(r"\s+"," ",t[max(0,m.start()-90):m.end()+130]))
