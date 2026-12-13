import json,subprocess,sys
D={}
for i in range(9):
    D[i]=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'/tmp/vo/seg_{i:02d}.wav'],capture_output=True,text=True).stdout)
pre={0:0.15,7:0.12}; post={0:0.1,2:0.45,7:0.2,8:1.8}
scenes=[];vo=[];t=0.0
for k in range(9):
    p=pre.get(k,0.05); vo.append((k,round(t+p,3))); e=t+p+D[k]+post.get(k,0.1); scenes.append([round(t,3),round(e,3)]); t=e
st={k:s for k,s in vo}
O=json.load(open('/tmp/v3/offs.json')); AI=O['AI']; WH=O['WH']
hits=[[st[0]+WH,'drum',1.0],[st[2]+AI,'boom',1.0],[st[8]+D[8]-0.3,'drum',0.7]]
json.dump({'slam':round(st[2]+AI-scenes[2][0],3),'wheel':round(st[0]+WH,3),'qpop':round(st[8]+D[8]-0.3-scenes[8][0],3),'scenes':scenes,'end':round(t,3),'vo':vo,'hits':hits,'D':D},open(sys.argv[1],'w'),indent=0)
print(round(t,2),scenes,hits)
