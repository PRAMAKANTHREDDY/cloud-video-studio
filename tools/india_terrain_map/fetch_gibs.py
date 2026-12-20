import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('INDIA_MAP_WORK', os.path.join(ROOT, 'out', 'india_terrain_map'))
os.makedirs(WORK, exist_ok=True)
import math, os, sys, urllib.request, concurrent.futures as cf
D=os.path.join(WORK,'dl')
def tx(lon,z): return int((lon+180)/360*2**z)
def ty(lat,z):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z)
LV={3:(-179.99,-84.9,179.99,84.9),5:(48,-14,112,54),7:(66,5,96,35),8:(73,10,84.5,25)}
layers=sys.argv[1:]
jobs=[(L,z,x,y) for L in layers for z,(w,s,e,n) in LV.items() for x in range(tx(w,z),tx(e,z)+1) for y in range(ty(n,z),ty(s,z)+1)]
def get(j):
    L,z,x,y=j; p=f'{D}/{L}_{z}_{x}_{y}.jpg'
    if os.path.exists(p): return
    u=f'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{L}/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'
    for _ in range(3):
        try: urllib.request.urlretrieve(u,p); return
        except Exception as e: err=e
    print('fail',u,err)
with cf.ThreadPoolExecutor(12) as ex: list(ex.map(get,jobs))
print(len(jobs))
