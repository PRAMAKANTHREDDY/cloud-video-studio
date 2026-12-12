import sys
from rembg import remove, new_session
from PIL import Image
sess=new_session(sys.argv[1])
for a in sys.argv[2:]:
    src,dst=a.split(':')
    im=Image.open(src).convert('RGB')
    if '/ai/' in src:
        from PIL import ImageDraw
        w,h=im.size; im=im.crop((0,0,w,int(h*.95)))
    im.thumbnail((1400,1400))
    out=remove(im,session=sess,post_process_mask=True)
    bb=out.getbbox(); out=out.crop(bb); out.save(dst); print(dst,out.size)
