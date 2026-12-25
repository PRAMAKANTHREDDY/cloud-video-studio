import rasterio,numpy as np,concurrent.futures as cf,urllib.request,io,json,math
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_bounds
from PIL import Image,ImageFilter
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/37/R/CQ/'
R=6378137*math.pi
mx=lambda l:(l+180)/360; my=lambda l:(1-math.log(math.tan(math.radians(l))+1/math.cos(math.radians(l)))/math.pi)/2
c=(mx(37.7245),my(31.011)); hw=1/360*.21
b=[c[0]-hw,c[1]-hw,c[0]+hw,c[1]+hw]
P=lambda b:(b[0]*2*R-R,R-b[3]*2*R,b[2]*2*R-R,R-b[1]*2*R)
N=4000;tr=from_bounds(*P(b),N,N)
def band(a):
    k,x=a
    with rasterio.open(f'{B}{k}/{x}.tif') as d, WarpedVRT(d,crs='EPSG:3857',transform=tr,width=N,height=N,resampling=rasterio.enums.Resampling.cubic) as v: return v.read(1)
def s2(k):
    with cf.ThreadPoolExecutor(4) as e: return np.stack(list(e.map(band,[(k,x) for x in('B04','B03','B02','B08')])),-1).astype(np.float32)
for n,k in (('26','2026/4/S2A_37RCQ_20260413_0_L2A'),('17','2017/4/S2A_37RCQ_20170428_0_L2A'),('17b','2017/3/S2A_37RCQ_20170329_0_L2A')):
    try: a=s2(k)
    except Exception as e: print(n,'ERR',str(e)[:80]);continue
    np.save(f'b/s{n}.npy',a.astype(np.uint16));print(n,a.shape,np.percentile(a[::9,::9].reshape(-1,4),[1,20,50,80,99],axis=0).round().tolist())
def weld(t):
    lo=lambda x:x*360-180; la=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y))))
    u=f"https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual&SRS=EPSG:3857&BBOX={','.join(map(str,P(b)))}&WIDTH=1600&HEIGHT=1600&FORMAT=image/jpeg&TIME={t}"
    d=urllib.request.urlopen(u,timeout=60).read();Image.open(io.BytesIO(d)).convert('RGB').save(f'b/w{t[:4]}.png');print(t,len(d))
for t in('1984-12-01','1989-12-01','1999-12-01'): weld(t)
json.dump(b,open('b/site.json','w'))
