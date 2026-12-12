import json,subprocess,sys
D={}
for i in range(9):
    D[i]=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'/tmp/vo/seg_{i:02d}.wav'],capture_output=True,text=True).stdout)
pre={0:0.25,7:0.35}; post={0:0.2,2:1.0,6:0.2,7:0.55,8:2.4}
scenes=[];vo=[];t=0.0
for k in range(9):
    p=pre.get(k,0.2); vo.append((k,round(t+p,3))); e=t+p+D[k]+post.get(k,0.25); scenes.append([round(t,3),round(e,3)]); t=e
st={k:s for k,s in vo}
hits=[[st[0]+4.85,'drum',1.0],[st[2]+4.98,'boom',1.0],[st[8]+D[8]-0.25,'drum',0.7]]
json.dump({'scenes':scenes,'end':round(t,3),'vo':vo,'hits':hits,'D':D},open(sys.argv[1],'w'),indent=0)
print(round(t,2),scenes,hits)
