exec(open('b3.py').read().split("if __name__=='__main__'")[0].replace("dd=c(d); far","im=im; dd=c(d); far"))
# ---------- one film look, split: background goes cool and quiet, subject goes warm and crisp ----------
def tone(x,sat,shadow,high,gam,con):
    x=np.clip(x/255,0,1).astype(F32)**gam; x=x+con*(x*x*(3-2*x)-x); l=(x@F32([.11,.59,.30]))[...,None]; x=l+(x-l)*sat
    return (x*(1+l*np.array(high,F32))+(1-l)**2*np.array(shadow,F32)).clip(0,1)*255
def gbg(x,k=1.): return tone(x,1-.30*k,(.050*k,.022*k,-.012*k),(-.13*k,-.02*k,.05*k),1+.22*k,.55)
def gfg(x,a=None,k=1.):
    y=tone(x,1.02,(.018*k,.006*k,-.004*k),(-.12*k,.0,.07*k),1.0,.55)
    if a is not None:       # thin warm light on the edge that faces the sun (upper right)
        r=np.clip(a-cv2.warpAffine(blur(a,5),F32([[1,0,-7],[0,1,7]]),(a.shape[1],a.shape[0])),0,1); y=y+(r*70*k)[...,None]*np.array([.62,.86,1.],F32)
    return y
def look(s,k=1.): s['bg']=gbg(s['bg'],k); s['im']=gfg(s['im'],s['a'],k); return s
