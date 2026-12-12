import sys
from rembg import remove, new_session
from PIL import Image
s=new_session("birefnet-general")
for a in sys.argv[1:]:
    src,dst=a.split("=")
    im=Image.open(src).convert("RGB")
    out=remove(im,session=s); out=out.crop(out.getbbox()); out.save(dst); print(dst,out.size,flush=True)
