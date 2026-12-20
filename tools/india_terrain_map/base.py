import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('INDIA_MAP_WORK', os.path.join(ROOT, 'out', 'india_terrain_map'))
os.makedirs(WORK, exist_ok=True)
import math, numpy as np
from PIL import Image, ImageFilter
D=os.path.join(WORK,'dl'); O=os.path.join(WORK,'base')
import os; os.makedirs(O,exist_ok=True)
def tx(lon,z): return int((lon+180)/360*2**z)
def ty(lat,z):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z)
LV={3:(-179.99,-84.9,179.99,84.9),5:(48,-14,112,54),7:(66,5,96,35),8:(73,10,84.5,25),9:(76.3,15.2,80.7,19.6)}
for z,(w,s,e,n) in LV.items():
    x0,x1,y0,y1=tx(w,z),tx(e,z),ty(n,z),ty(s,z)
    W,H=(x1-x0+1)*256,(y1-y0+1)*256
    img=Image.new('RGB',(W,H)); dem=np.zeros((H,W),np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            img.paste(Image.open(f'{D}/'+(f'BlueMarble_NextGeneration_{z}_{x}_{y}.jpg' if z<9 else f's2_{z}_{x}_{y}.jpg')).convert('RGB'),((x-x0)*256,(y-y0)*256))
            a=np.asarray(Image.open(f'{D}/dem_{z}_{x}_{y}.png').convert('RGB')).astype(np.float32)
            dem[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    # hillshade
    latc=(n+s)/2; mpp=156543*math.cos(math.radians(latc))/2**z
    ex={3:4.0,5:3.0,7:2.4,8:2.0,9:1.8}[z]
    p=np.pad(dem,1,mode="edge"); dsm=sum(p[i:i+dem.shape[0],j:j+dem.shape[1]] for i in range(3) for j in range(3))/9
    gy,gx=np.gradient(np.maximum(dsm,0)*ex,mpp)
    az,alt=math.radians(315),math.radians(40)
    slope=np.arctan(np.hypot(gx,gy)); aspect=np.arctan2(-gx,gy)
    hs=np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect)
    hs=np.clip(hs,0,1)/math.sin(alt)  # flat=1
    rgb=np.asarray(img,np.float32)/255
    if z==9:  # match EOX colours to Blue Marble z7 stats of the same area
        ref=np.asarray(Image.open(os.path.join(WORK,'bm7_ref.png')),np.float32)/255
        m=rgb.reshape(-1,3); r=ref.reshape(-1,3)
        rgb=np.clip((rgb-m.mean(0))/m.std(0)*r.std(0)+r.mean(0),0,1)
    # grade land: lift + warm + saturation
    lum=rgb.mean(2,keepdims=True)
    rgb=np.clip(lum+(rgb-lum)*1.25,0,1)
    rgb=np.clip(rgb**0.72*1.10,0,1)
    rgb[...,0]*=1.04; rgb[...,2]*=0.95
    shade=(0.5+0.5*np.clip(hs,0,1.6))[...,None]
    land=np.clip(rgb*shade,0,1)
    # ocean: depth colour (bright turquoise -> blue)
    depth=np.clip(-dem/4500,0,1)[...,None]
    shallow=np.array([0.22,0.70,0.80]); deep=np.array([0.06,0.33,0.62])
    sea=shallow*(1-depth**0.5)+deep*depth**0.5
    seam=(dem<=0).astype(np.float32)
    seam=np.asarray(Image.fromarray((seam*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)),np.float32)[...,None]/255
    out=land*(1-seam)+(0.55*sea+0.45*np.clip(rgb*1.6,0,1)*sea/sea.mean())*seam if False else land*(1-seam)+sea*seam
    if z==7:  # save raw BM crop of the z9 area for colour matching
        import math as M
        def px(lon,lat,zz=7):
            r=M.radians(lat); return ((lon+180)/360*2**zz*256-x0*256, (1-M.log(M.tan(r)+1/M.cos(r))/M.pi)/2*2**zz*256-y0*256)
        (ax,ay),(bx,by)=px(76.3,19.6),px(80.7,15.2)
        img.crop((int(ax),int(ay),int(bx),int(by))).save(os.path.join(WORK,'bm7_ref.png'))
    Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(f'{O}/z{z}.jpg',quality=92)
    print(z,W,H,x0,y0)
