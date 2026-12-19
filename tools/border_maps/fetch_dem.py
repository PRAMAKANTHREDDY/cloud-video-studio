import math, os, sys, urllib.request, concurrent.futures as cf
"""Download Terrarium elevation tiles (AWS open data, free) for the relief layer into build/dem/."""
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'build','dem'); os.makedirs(D,exist_ok=True)
def tx(lon,z): return int((lon+180)/360*2**z)
def ty(lat,z):
    r=math.radians(lat); return int((1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*2**z)
jobs=[]
for z,(w,s,e,n) in {6:(62,12,108,48),9:(74.0,29.0,84.0,39.0)}.items():
    for x in range(tx(w,z),tx(e,z)+1):
        for y in range(ty(n,z),ty(s,z)+1): jobs.append((z,x,y))
def get(j):
    z,x,y=j; p=os.path.join(D,f'{z}_{x}_{y}.png')
    if not os.path.exists(p): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',p)
with cf.ThreadPoolExecutor(16) as ex: list(ex.map(get,jobs))
print(len(jobs))
