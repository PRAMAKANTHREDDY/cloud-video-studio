import sys; exec(open('/tmp/fm/core.py').read()); exec(open('/tmp/fm/timing.py').read())
for _q in('part_a','part_b','part_c'):
    if os.path.exists(f'/tmp/fm/{_q}.py'): exec(open(f'/tmp/fm/{_q}.py').read())
exec(open('/tmp/fm/board.py').read())
for _q in('board_b','board_c'):
    if os.path.exists(f'/tmp/fm/{_q}.py'): exec(open(f'/tmp/fm/{_q}.py').read())
SH=[]; _i=0
for fn,cue,subs in BOARD:
    _i=at(cue,_i); j=_i; S_=[]
    for q in subs:
        if isinstance(q,(int,float)): S_.append(q); continue
        j=at(q,j); S_.append(TM_[j])
    SH.append([fn,TM_[_i],S_])
F=[round(x[1]*24) for x in SH]+[round(END*24)]; F[0]=0
def make(n):
    fn,_,S_=SH[n]; T0=F[n]/24; D=(F[n+1]-F[n])/24; return globals()[fn](D,[q if isinstance(q,float) and q<0 else (q if isinstance(q,int) else max(.001,q-T0)) for q in S_])
CUR=None
def fr(a): n,i=a; return finish(CUR((i-F[n])/24),i,.13)
if __name__=='__main__':
    if sys.argv[1]=='list':
        for n,x in enumerate(SH): print(n,x[0],round(F[n]/24,1),round((F[n+1]-F[n])/24,1))
    elif sys.argv[1]=='sheet':      # shots a..b, three frames each
        a,b=int(sys.argv[2]),min(len(SH),int(sys.argv[3])); R=[]
        for n in range(a,b):
            try: CUR=make(n)
            except Exception as e: import traceback; traceback.print_exc(); R+=[np.zeros((270,480,3),'uint8')]*3; continue
            L=F[n+1]-F[n]
            with Pool(3) as p: Z=p.map(fr,[(n,F[n]+1),(n,F[n]+L//2),(n,F[n+1]-1)])
            for z in Z: z=cv2.resize(z,(480,270),interpolation=cv2.INTER_AREA); cv2.putText(z,f'{n} {SH[n][0]}',(4,16),0,.45,(0,255,255),1); R.append(z)
        while len(R)%6: R.append(R[0]*0)
        cv2.imwrite(sys.argv[4],np.vstack([np.hstack(R[k:k+6]) for k in range(0,len(R),6)]))
    else:
        a,b=int(sys.argv[2]),min(len(SH),int(sys.argv[3])); np_=int(sys.argv[4]) if len(sys.argv)>4 else 4
        for n in range(a,b):
            CUR=make(n); q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','2','-crf','15','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'{sys.argv[1]}/{n:03d}.mp4'],stdin=subprocess.PIPE)
            with Pool(np_) as p:
                for r in p.imap(fr,[(n,i) for i in range(F[n],F[n+1])],chunksize=2): q.stdin.write(r[...,::-1].tobytes())
            q.stdin.close(); q.wait(); print(n,flush=True)
