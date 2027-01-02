# python -I seite.py <file.pdf> <first> <last> [dpi] : draws pages to bild/<name>-NN.png
import fitz,sys,os,warnings
warnings.filterwarnings('ignore');f,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);dpi=int(sys.argv[4]) if len(sys.argv)>4 else 110
d=fitz.open(f);n=os.path.basename(f)[:-4]
for i in range(a-1,min(b,len(d))): d[i].get_pixmap(dpi=dpi).save(f'bild/{n}-{i+1:02d}.png');print(f'bild/{n}-{i+1:02d}.png')
