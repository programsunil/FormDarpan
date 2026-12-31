import sys
from PIL import Image
n=sys.argv[1]; pages=sys.argv[2].split(','); w=int(sys.argv[3]) if len(sys.argv)>3 else 700
ims=[Image.open(f'img/{n}-{p}.png').convert('RGB') for p in pages]
ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
o=Image.new('RGB',(w*len(ims),max(i.height for i in ims)),'white'); x=0
for i in ims: o.paste(i,(x,0)); x+=w
o.save(f'img/m-{n}.png'); print(o.size)
