# cover9.py OUT.jpg : the picture for the grid
import sys,os
sys.argv=[sys.argv[0]]+sys.argv[1:]
import comp9 as C
from comp9 import *
im=grade(cover(shot('a3',int(sys.argv[2]) if len(sys.argv)>2 else 74),1.0,0,215))
sh=np.zeros((H,W,3),np.uint8);k=np.clip(1-np.abs(np.arange(H)-380)/330.,0,1)*.35;im=(im.astype(np.float32)*(1-k)[:,None,None]).astype(np.uint8)
put(im,word('WHO STOLE',WH,176,900),W/2,325,1,-2);put(im,word('CHRISTMAS?',YE,205,960),W/2,500,1,1.4)
put(im,word('BRICK TALK',RE,210,960),W/2,1530,1,-2);put(im,word('NEW SEASON',WH,110,800),W/2,1665,1,1)
cv2.imwrite(sys.argv[1],im,[1,94]);cv2.imwrite(sys.argv[1][:-4]+'_s.jpg',cv2.resize(im,(405,720),interpolation=cv2.INTER_AREA),[1,85])
