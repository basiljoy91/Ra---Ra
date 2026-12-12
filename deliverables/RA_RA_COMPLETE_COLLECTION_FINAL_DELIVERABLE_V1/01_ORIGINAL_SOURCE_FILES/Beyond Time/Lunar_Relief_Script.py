from pathlib import Path
import cv2,numpy as np
from PIL import Image
P=Path('/mnt/data'); S=7; w,h=1044*S,676*S
old=P/'RA_RA_Beyond_Time_V4_600PPI/03_Editable_Master/Moon_Texture_Original_Restored.png'
base=np.asarray(Image.open(old).getchannel('A').resize((w,h),Image.Resampling.LANCZOS)); detail=np.asarray(Image.open(P/'Moon_Surface_Native_Procedural.png').getchannel('A'));out=np.empty_like(base)
for j in range(0,h,256):
 a=max(0,j-40);b=min(h,j+296);f=base[a:b].astype('float32');s=detail[a:b].astype('float32'); hp=s-cv2.GaussianBlur(s,(0,0),4.5); med=f-cv2.GaussianBlur(f,(0,0),4);fine=f-cv2.GaussianBlur(f,(0,0),1.6);weight=np.minimum(f/20,1)*np.clip((255-f)/30,0,1);v=np.clip(f+.8*med+.5*fine+.38*hp*weight,0,255);v[f<2]=0;out[j:min(j+256,h)]=np.uint8(v[j-a:min(j+256,h)-a]+.5)
im=Image.new('RGBA',(w,h),(255,255,255,0));im.putalpha(Image.fromarray(out));im.save(P/'Moon_Surface_Source_Faithful_V6.png',compress_level=3)
