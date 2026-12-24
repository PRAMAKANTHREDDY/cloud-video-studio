_L=open('/tmp/op/intro.py').read().split('\n')
I0=INK
for _l in _L:
    if _l.startswith(('CV=','CR=','GT=','LN=','ink(_pg','put(LN','HN=','VS=','for q in range(22): put(VS','for x,y,r in((430,1080')) or _l.startswith(('def vbal','def G(')):
        if _l.startswith(('def vbal','def G(')) and _l.endswith(':'): _l+='\n'+_L[_L.index(_l)+1]
        exec(_l)
GTA=np.clip(cv2.resize(_k[640:640+698,1180:2420],(W,H),interpolation=cv2.INTER_CUBIC).astype(F32)/255*2-.8,0,1)
