import json,os,re
TXT=''.join(s+'\n' for s in json.load(open('/home/user/cloud-video-studio/scripts_in/telugu_usa_units.json'))['segments']) if not os.path.exists('/tmp/fm/text.txt') else open('/tmp/fm/text.txt').read()
_p=0
def _est():      # characters -> seconds, with small pauses, until the real voice is aligned
    t=0; o=[]
    for c in TXT: o.append(t); t+=1/19.0+(.22 if c in '.!?' else .08 if c==',' else .25 if c=='\n' else 0)
    return o+[t]
ALN='/tmp/fm/align.json'; TM_=json.load(open(ALN)) if os.path.exists(ALN) else _est(); END=TM_[-1]
def at(cue,frm=0):
    i=TXT.find(cue,frm)
    if i<0: raise SystemExit('cue not found: '+cue)
    return i
