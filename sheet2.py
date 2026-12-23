import sys
from PIL import Image
# sheet2.py out cols a.jpg b.jpg ...
o,c=sys.argv[1],int(sys.argv[2]);I=[Image.open(f) for f in sys.argv[3:]];w,h=I[0].size;S=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for i,m in enumerate(I): S.paste(m.resize((w,h)),((i%c)*w,(i//c)*h))
S.save(o,quality=88);print(S.size)
