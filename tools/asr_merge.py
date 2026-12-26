"""asr_merge.py open.json out.json take.wav take.mp3 : turns tools/asr_open.py transcripts into a word-check report.
The report is for information only: the exact check is still tools/asr_check.py.
A script word counts as heard when at least one of the open models wrote it (same spelling rules as asr_check.py).
Every other word is listed as a mismatch with what each model wrote there; none is dropped."""
import difflib, hashlib, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); from asr_check import words
o, out, take, mp3 = sys.argv[1:]; d = json.load(open(o)); M = [k for k in d if k != 'script' and isinstance(d[k], list)]; mm = []
for i, line in enumerate(d['script']):
    a = words(line); ok = [False] * len(a); seen = [dict() for _ in a]
    for m in M:
        b = words(d[m][i])
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
            same = op == 'equal' or ''.join(a[i1:i2]) == ''.join(b[j1:j2])
            for k in range(i1, i2): ok[k] |= same; seen[k][m] = ' '.join(b[j1:j2])
    mm += [{'op': 'replace', 'line': i, 'expected': w, 'heard': ' / '.join(dict.fromkeys(s.values()))} for w, g, s in zip(a, ok, seen) if not g]
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
json.dump({'checked_with': M, 'note': 'Open speech models, used because the Gemini key had no daily quota left. Re-run tools/asr_check.py when it has.', 'expect': ' '.join(d['script']),
           'takes': [{'file': mp3, 'sha256': sha(mp3), 'source_sha256': sha(take), 'transcript': {m: d[m] for m in M}, 'mismatches': mm}]}, open(out, 'w'), ensure_ascii=False, indent=1)
for x in mm: print(x['line'], x['expected'], '>', x['heard'])
