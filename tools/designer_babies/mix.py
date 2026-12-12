import sys, json, subprocess
sys.path.insert(0,'/home/user/cloud-video-studio/scripts')
import sound_design as sd
from pathlib import Path
kn=json.load(open('knots.json')); d,a=kn['d'],kn['a']
def act(td):
    for i in range(1,len(d)):
        if td<=d[i]: return a[i-1]+(a[i]-a[i-1])*(td-d[i-1])/(d[i]-d[i-1])
    return a[-1]
total=a[-1]
work=Path('snd'); lib=sd.build_sfx_library(work/'lib')
scenes=[{'mood':'reveal'},{'mood':'tension'},{'mood':'heartbeat'},{'mood':'calm'}]
music=sd.build_music(scenes,[0,19.84,31.21,42.7],total,work/'music.wav',work)
cues=[('softhit',0.0,1.0),('chime',act(15.85),1.0),('slam',act(18.05),1.0),('subdrop',act(18.05),0.8),
      ('slam',act(25.6),1.1),('subdrop',31.21,0.9),('tensionriser',act(38.6)-1.4,0.8),('slam',act(38.6),0.7),('chime',act(43.4),0.9)]
json.dump([{'cue':c,'t':round(t,2)} for c,t,_ in cues],open('sound_cues.json','w'),indent=1)
sfx=sd.build_sfx_track([(c,t,g) for c,t,g in cues],lib,total,1.0,work/'sfx.wav')
print(music,sfx,cues)
