import sys
from PIL import Image
fs=sys.argv[2:]; im=[Image.open(f).convert('RGB') for f in fs]; h=max(i.height for i in im); w=sum(i.width for i in im)
o=Image.new('RGB',(w,h),'white'); x=0
for i in im: o.paste(i,(x,0)); x+=i.width
o.save(sys.argv[1]); print(o.size)
