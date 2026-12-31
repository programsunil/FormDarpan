# python -I tools/get.py list.txt : lines "name<TAB>url"; saves raw/name, prints status, type, size
import sys,subprocess,os,threading,re
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit
sys.stdout.reconfigure(encoding='utf-8')
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
sem={};lk=threading.Lock()
os.makedirs('raw',exist_ok=True)
def one(l):
    n,u=l.rstrip('\n').split('\t')[:2]
    h=urlsplit(u).netloc
    with lk: s=sem.setdefault(h,threading.Semaphore(3))
    with s:
        p=subprocess.run(['curl','-sS','-L','--compressed','-m','28','-A',UA,'-H','Accept: text/html,application/pdf,*/*','-H','Accept-Language: en-IN,en;q=0.9,hi;q=0.8','-o','raw/'+n,'-w','%{http_code} %{content_type} %{size_download} %{url_effective}',u],capture_output=True,text=True,encoding='utf-8',errors='replace')
    return f"{n} | {p.stdout} {p.stderr.strip()[:200]}"
ls=[l for l in open(sys.argv[1],encoding='utf-8') if l.strip()]
with ThreadPoolExecutor(14) as ex:
    for r in ex.map(one,ls): print(r,flush=True)
