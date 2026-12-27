"""prep.py lines.json : writes build/imgs.js and build/lines.js from build/img and the timing file."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(os.listdir(f'{H}/build/img'))) + ';'); open(f'{H}/build/lines.js', 'w').write('const TL=' + open(sys.argv[1]).read() + ';')
