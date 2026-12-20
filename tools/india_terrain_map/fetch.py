import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('INDIA_MAP_WORK', os.path.join(ROOT, 'out', 'india_terrain_map'))
os.makedirs(WORK, exist_ok=True)
import math, os, urllib.request, concurrent.futures as cf
D=os.path.join(WORK,'dl')
def tx(lon,z): return int((lon+180)/360*2**z)
def ty(lat,z):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z)
LV={3:(-179.99,-84.9,179.99,84.9),5:(48,-14,112,54),7:(66,5,96,35),8:(73,10,84.5,25),9:(76.3,15.2,80.7,19.6)}
jobs=[]
for z,(w,s,e,n) in LV.items():
    for x in range(tx(w,z),tx(e,z)+1):
        for y in range(ty(n,z),ty(s,z)+1): jobs+= ([('s2',z,x,y)] if z==9 else [])+[('dem',z,x,y)]
def get(j):
    k,z,x,y=j; p=f'{D}/{k}_{z}_{x}_{y}'+('.jpg' if k=='s2' else '.png')
    if os.path.exists(p): return
    u=(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg' if k=='s2'
       else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png')
    for _ in range(3):
        try: urllib.request.urlretrieve(u,p); return
        except Exception as e: err=e
    print('fail',u,err)
with cf.ThreadPoolExecutor(12) as ex: list(ex.map(get,jobs))
print(len(jobs))
