import subprocess,sys,re,concurrent.futures as cf,os,tempfile,html
sys.stdout.reconfigure(encoding="utf-8")
T=tempfile.mkdtemp()
J=[l.split("|") for l in """amravaticorporation.in|https://igod.gov.in/sector/25/organizations
asmcjaunpur.edu.in|https://dgme.up.gov.in/assets/admin/news/jaunpur.pdf
asmckaushambi.in|https://dgme.up.gov.in/assets/admin/news/kaushambhi.pdf
asmckushinagar.in|https://dgme.up.gov.in/assets/admin/news/Kushinagar.pdf
asmclalitpur.edu.in|https://dgme.up.gov.in/assets/admin/news/Lalitpur.pdf
asmclalitpur.edu.in|https://dgme.up.gov.in/assets/admin/news/lalitpur.pdf
asmcfirozabad.edu.in|https://dgme.up.gov.in/assets/admin/news/Firozabad.pdf
asmcfirozabad.edu.in|https://dgme.up.gov.in/assets/admin/news/firozabad.pdf
mlbmcj.edu.in|https://dgme.up.gov.in/assets/admin/news/Jhansi.pdf
mlbmcj.edu.in|https://dgme.up.gov.in/assets/admin/news/jhansi.pdf
mlnmc.edu.in|https://dgme.up.gov.in/assets/admin/news/Prayagraj.pdf
mlnmc.edu.in|https://dgme.up.gov.in/assets/admin/news/prayagraj.pdf
cnci.ac.in|https://www.indiascienceandtechnology.gov.in/allstinstitutions/chittaranjan-national-cancer-institute-cnci
iitj.ac.in|https://igod.gov.in/search?keyword=Indian+Institute+of+Technology+Jodhpur
gmersmcjunagadh.org|https://gmers.gujarat.gov.in/home
gmersmcvalsad.com|https://gmers.gujarat.gov.in/home
iimr.res.in|https://icar.gov.in/en/institutes
iite.ac.in|https://www.ugc.gov.in/universitydetails/university?type=LZ1FUMk6U2JWGNLvhWfVSA==
saurashtrauniversity|https://www.ugc.gov.in/universitydetails/university?type=LZ1FUMk6U2JWGNLvhWfVSA==
madrasfert.co.in|https://igod.gov.in/search?keyword=Madras%20Fertilizers
mnit.ac.in|https://igod.gov.in/search?keyword=Malaviya+National+Institute+of+Technology
nhmpunjab.com|https://health.punjab.gov.in/
nhmpunjab.com|https://health.punjab.gov.in/?q=node/952
nriipm.res.in|https://ncipm.icar.gov.in/
nriipm.res.in|https://icar.gov.in/en/institutes
rrcpryj.org|https://ncr.indianrailways.gov.in/offerings/vacancies/preview/630
sschittorgarh.edu.in|https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/1780001
tnau.ac.in|https://coimbatore.nic.in/public-utility-category/colleges/
aiimsexams.ac.in|https://www.icmr.gov.in/icmrobject/uploads/Recruitment/1771493262_1770038862142-119417992.pdf
caluniv.ac.in|https://banglaruchchashiksha.wb.gov.in/university_education
deshbandhucollege.ac.in|https://www.du.ac.in/index.php?page=work-with-du
muhs.ac.in|https://nashik.gov.in/en/public-utility/muhs/
nimhans.ac.in|https://www.indiascienceandtechnology.gov.in/allstinstitutions/national-institute-mental-health-neuro-sciences-nimhans
nrccamel.res.in|https://www.dst.gov.in/static/uploads/2025/10/d90321cfbacc24cdb58f9766c2229c81.pdf""".splitlines()]
def go(i):
    d,u=J[i]; f=os.path.join(T,f"{i}"); r=subprocess.run(["curl","-sL","-m","25","-A","Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140","-o",f,"-w","%{http_code}",u],capture_output=True,text=True)
    b=open(f,"rb").read() if os.path.exists(f) else b""
    if b[:4]==b"%PDF":
        x=subprocess.run(["pdftotext",f,"-"],capture_output=True).stdout.decode("utf-8","replace"); kind="pdf"
    else: x=html.unescape(b.decode("utf-8","replace")); kind="html"
    c=re.sub(r"\s","",x).lower(); m=re.findall(r"[a-z0-9.\-/:@]{0,25}"+re.escape(d)+r"[a-z0-9./\-]{0,12}",c)
    return d,u,r.stdout,kind,len(b),m[:2]
with cf.ThreadPoolExecutor(8) as ex:
    for o in ex.map(go,range(len(J))): print("YES" if o[5] else "no ",*o)
