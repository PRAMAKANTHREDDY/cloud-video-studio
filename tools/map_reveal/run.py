#!/usr/bin/env python3
"""One command for a map reveal clip: render the globe frames, then compose people, colours and labels.

    python3 tools/map_reveal/run.py tools/map_reveal/presets/two_countries_two_people.json --format 9:16
    python3 tools/map_reveal/run.py my_shot.json --format 16:9 --preview      # quick check (1x pixel ratio)
    python3 tools/map_reveal/run.py my_shot.json --set spin=1.2 --set pin_style=circle --set look=grey

--set key=value overrides any top-level config key (numbers and JSON are parsed). Frames are cached per
config + format, so changing only people, timing, labels or styles re-runs compose.py alone (seconds),
not the map render (minutes). Cloud or CI only.
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
MAP_KEYS = ('format', 'fps', 'duration', 'dpr', 'camera', 'look', 'projection', 'terrain', 'graticule', 'borders',
            'spin', 'orbit', 'intro_zoom', 'intro_settle', 'push', 'countries', 'places', 'allow_india_region')


def parse_val(v):
    try:
        return json.loads(v)
    except json.JSONDecodeError:
        return v


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('config')
    ap.add_argument('--format', choices=['9:16', '16:9'])
    ap.add_argument('--preview', action='store_true')
    ap.add_argument('--name')
    ap.add_argument('--set', action='append', default=[], metavar='KEY=VALUE')
    A = ap.parse_args()
    if not Path(A.config).exists() and (HERE / 'presets' / f'{A.config}.json').exists():
        A.config = str(HERE / 'presets' / f'{A.config}.json')  # bare preset name
    cfg = json.loads(Path(A.config).read_text())
    if A.format:
        cfg['format'] = A.format
    for kv in A.set:
        k, v = kv.split('=', 1)
        cfg[k] = parse_val(v)
    name = A.name or Path(A.config).stem + '_' + cfg.get('format', '9:16').replace(':', 'x') + ('_preview' if A.preview else '')
    work = ROOT / 'out' / 'map_reveal' / name
    work.mkdir(parents=True, exist_ok=True)
    # countries only need geometry for the map pass; strip compose-only fields from the cache key
    map_part = {k: cfg.get(k) for k in MAP_KEYS}
    map_part['countries'] = [{k: c.get(k) for k in ('name', 'label_at', 'keep_within_deg', 'include_far_islands')} for c in cfg.get('countries', [])]
    key = hashlib.sha1(json.dumps([map_part, A.preview], sort_keys=True).encode()).hexdigest()[:12]
    frames = ROOT / 'out' / 'map_reveal' / '_frames' / key
    cfg_path = work / 'config.json'
    cfg_path.write_text(json.dumps(cfg, indent=1))
    if not (HERE / 'node_modules' / 'maplibre-gl').exists():
        subprocess.run(['npm', 'install', '--no-audit', '--no-fund'], cwd=HERE, check=True)
    if not (frames / 'meta.json').exists():
        cmd = ['node', str(HERE / 'render_map.mjs'), '--config', str(cfg_path), '--out', str(frames)]
        if A.preview:
            cmd.append('--preview')
        subprocess.run(cmd, check=True, env=os.environ.copy())
    else:
        print(f'map frames cached: {frames}')
    cmd = [sys.executable, str(HERE / 'compose.py'), '--config', str(cfg_path), '--frames', str(frames), '--out', str(work / f'{name}.mp4')]
    if A.preview:
        cmd.append('--preview')
    subprocess.run(cmd, check=True)


if __name__ == '__main__':
    main()
