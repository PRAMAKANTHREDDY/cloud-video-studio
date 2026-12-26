"""Flat country shapes and US states -> build/maps.js. prep_maps.py ne_50m_admin_0_countries.geojson
Only the United Kingdom, Australia and Mexico are read from Natural Earth (no India on screen); the US comes from assets/maps/us_states_albers.json."""
import json, math, os, sys
H = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(sys.argv[1]))['features']
BOX = {'United Kingdom': (-8.7, 49.8, 2, 61), 'Australia': (112, -44, 154.5, -10), 'Mexico': (-118.5, 14, -86, 33)}
out = {}
for f in N:
    k = f['properties']['ADMIN']
    if k not in BOX: continue
    a, b, c, d = BOX[k]; R = []
    for p in f['geometry']['coordinates']:
        r = p[0]
        if all(a <= x <= c and b <= y <= d for x, y in r) and len(r) > 6: R.append([(x * math.cos(math.radians((b + d) / 2)), -y) for x, y in r])
    X = [x for r in R for x, _ in r]; Y = [y for r in R for _, y in r]; s = 1000 / (max(Y) - min(Y))
    out[k] = {'w': round((max(X) - min(X)) * s, 1), 'h': 1000, 'd': ''.join('M' + 'L'.join(f'{(x - min(X)) * s:.1f},{(y - min(Y)) * s:.1f}' for x, y in r) + 'Z' for r in R)}
U = json.load(open(f'{H}/../../assets/maps/us_states_albers.json'))
out['US'] = {'w': U['w'], 'h': U['h'], 'states': [[s['name'], s['d']] for s in U['states'] if s['name'] not in ('Puerto Rico',)]}
US = next(f for f in N if f['properties']['ADMIN'] == 'United States of America')['geometry']['coordinates']
def inset(a, b, c, d, x0, y0, wd):                       # Alaska and Hawaii as the usual small insets
    k = math.cos(math.radians((b + d) / 2)); R = [[(x * k, -y) for x, y in p[0]] for p in US if all(a <= x <= c and b <= y <= d for x, y in p[0])]
    X = [x for r in R for x, _ in r]; Y = [y for r in R for _, y in r]; s = wd / (max(X) - min(X))
    return ''.join('M' + 'L'.join(f'{(x - min(X)) * s + x0:.1f},{(y - min(Y)) * s + y0:.1f}' for x, y in r) + 'Z' for r in R)
out['US']['states'] += [['Alaska', inset(-180, 51, -129, 72, 15, 500, 190)], ['Hawaii', inset(-161, 18, -154, 23, 235, 585, 95)]]
open(f'{H}/build/maps.js', 'w').write('window.MAPS=' + json.dumps(out)); print({k: (v['w'], v['h']) for k, v in out.items()}, os.path.getsize(f'{H}/build/maps.js'))
