# bgm.py master.mp4 out.mp4 "t0:track,t1:track,..." [bed_lufs]
# Continuous music bed: each section plays its track (looped with 3 s crossfades), sections crossfade over 3 s,
# bed normalised to bed_lufs, then ducked a further ~5 dB under the master's own audio (voice+sfx) and mixed in.
import sys,subprocess
src,out,plan=sys.argv[1:4]; bed_lufs=float(sys.argv[4]) if len(sys.argv)>4 else -33
D=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src],capture_output=True,text=True).stdout)
secs=[(float(a),b) for a,b in (p.split(":") for p in plan.split(","))]
M="/tmp/w/music/"; X=3.0
def dur(f): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
def run(*a): subprocess.run(["ffmpeg","-v","error","-y",*a],check=True)
parts=[]
for i,(t0,tr) in enumerate(secs):
    t1=secs[i+1][0] if i+1<len(secs) else D
    L=t1-t0+X; td=dur(M+tr+".mp3")-1.0   # drop the track's own fade-out tail
    n=1; 
    while n*td-(n-1)*X < L: n+=1
    inp=[]; 
    for k in range(n): inp+=["-t",f"{td:.2f}","-i",M+tr+".mp3"]
    if n==1: fc="[0]anull[a]"
    else:
        fc=""; prev="[0]"
        for k in range(1,n):
            o=f"[x{k}]" if k<n-1 else "[a]"; fc+=f"{prev}[{k}]acrossfade=d={X}:c1=tri:c2=tri{o};"; prev=o
        fc=fc.rstrip(";")
    f=f"{M}sec{i}.wav"
    fi="0.02" if i==0 else str(X)
    run(*inp,"-filter_complex",fc+f";[a]atrim=0:{L:.3f},afade=t=in:d={fi},afade=t=out:st={L-X:.3f}:d={X},aresample=48000,aformat=channel_layouts=stereo[o]","-map","[o]",f)
    parts.append((t0,f))
inp=[];fl=[]
for i,(t0,f) in enumerate(parts):
    inp+=["-i",f]; d=int(t0*1000)
    fl.append(f"[{i}]adelay={d}|{d}[s{i}]")
n=len(parts)
fl.append("".join(f"[s{i}]" for i in range(n))+f"amix=inputs={n}:normalize=0:duration=longest,atrim=0:{D:.3f}[b]")
run(*inp,"-filter_complex",";".join(fl),"-map","[b]",f"{M}bed_raw.wav")
run("-i",f"{M}bed_raw.wav","-af",f"loudnorm=I={bed_lufs}:TP=-6:LRA=11",f"{M}bed.wav")
# duck under voice+sfx, mix; video copied
run("-i",src,"-i",f"{M}bed.wav","-filter_complex",
    "[0:a]asplit=2[v][k];[1:a]aresample=48000[m];[m][k]sidechaincompress=threshold=0.02:ratio=3:attack=80:release=700:makeup=1[md];"
    "[v][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]",
    "-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",out)
run("-i",f"{M}bed.wav","-af","volume=1","-c:a","pcm_s16le",f"{M}bed_check.wav")
print("ok",D)
