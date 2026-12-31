# python -I m.py out.png a.png b.png ... : side by side
import sys
from PIL import Image
im=[Image.open(x).convert('RGB') for x in sys.argv[2:]]
h=max(i.height for i in im); w=sum(i.width for i in im); o=Image.new('RGB',(w,h),'white'); x=0
for i in im: o.paste(i,(x,0)); x+=i.width
o.save(sys.argv[1])
