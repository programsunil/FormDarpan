import sys,glob
from PIL import Image
def m(name,pages,out,w=820):
    ims=[]
    for p in pages:
        f=f"pataimg/{name}__{p:02d}.png"
        import os
        if not os.path.exists(f): f=f"patanaya/{name}__{p}.png"
        i=Image.open(f).convert("L"); ims.append(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS))
    H=max(i.height for i in ims); o=Image.new("L",(w*len(ims),H),255)
    for k,i in enumerate(ims): o.paste(i,(k*w,0))
    o.save(f"pm/{out}.png"); print(out,o.size)
for n in ["ramtek-nagpur-kotwal-2026","patna-smart-city-managers-2026","iari-fruits-yp2-2027","sha-kerala-assistant-medical-auditor-2027","iit-indore-junior-research-fellow-2026-6","university-of-hyderabad-guest-faculty-statistics-2026","pgimer-project-technical-staff-i-biochemistry-2026","gbu-gandhinagar-jrf-enzyme-2026","kuhi-nagpur-kotwal-2026","tn-forest-hardware-engineer-2026","tn-forest-software-engineer-2026","andaman-dhs-specialist-doctors-2027","aiims-delhi-project-research-scientist-ii-2026","begusarai-creche-worker-2026-2","sgpgi-research-associate-3-nephrology-2027"]:
    k=len(glob.glob(f"pataimg/{n}__*.png")) or len(glob.glob(f"patanaya/{n}__*.png")); print(n,k)
try:
    m("university-of-hyderabad-guest-faculty-statistics-2026",[1],"a1",900)
    m("pgimer-project-technical-staff-i-biochemistry-2026",[1],"a2",900)
    m("iit-indore-junior-research-fellow-2026-6",[1,2],"a3")
    m("gbu-gandhinagar-jrf-enzyme-2026",[1],"a4",900)
    m("sgpgi-research-associate-3-nephrology-2027",[1],"a5",900)
    m("begusarai-creche-worker-2026-2",[1],"a6",900)
except Exception as e: print("ERR",e)
