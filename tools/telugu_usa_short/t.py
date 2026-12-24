# raw time in the approved voice take -> time in the Short (only silence is removed)
KEEPS=[(0,.99),(1.39,6.03),(6.29,6.86),(7.36,8.05),(8.5,10.80),(11.52,15.36),(15.89,16.22),(16.45,21.54),(22.24,24.27),(24.5,25.28),(36.94,38.98),(39.39,44.06),(44.53,45.07),(45.3,48.22),(48.67,51.2)]
GAPS=[.30,.16,.30,.28,.34,.32,.16,.32,.18,.38,.28,.30,.16,.34]; PC=[]; _t=.0
for i,(a,b) in enumerate(KEEPS): a_=max(0,a-.04); b_=b+.06; PC.append((a_,b_,_t)); _t+=b_-a_+(GAPS[i]-.10 if i<len(GAPS) else 0)
def V(v):
    for a,b,t in PC:
        if v<b: return t+max(0,v-a)
    return PC[-1][2]+PC[-1][1]-PC[-1][0]
VEND=V(51.3)
CUTS=[('chil',0),('crowd',V(1.35)),('gods',V(3.95)),('pills',V(5.20)),('money',V(6.27)),('visa',V(7.33)),('vbal',V(8.46)),('tmap',V(11.50)),('women',V(13.32)),('seven',V(14.64)),('consul',V(15.86)),('visas',V(17.70)),('p56',V(19.92)),('p44',V(22.2)),('pboth',V(24.46)),('doors',V(36.92)),('ten',V(39.36)),('loan',V(44.5)),('ready',V(46.15)),('why',V(48.64)),('end',VEND+1.1)]
F0=[round(t*24) for _,t in CUTS]; AT={n:f/24 for (n,_),f in zip(CUTS,F0)}
T_H=V(5.72)-AT['pills']; T_M=V(6.60)-AT['money']; T_ST=V(12.95)-AT['tmap']; T_VB=V(VBAL)-AT['vbal'] if 'VBAL' in globals() else V(9.6)-AT['vbal']; T_6=[V(42.90)+.17*i-AT['ten'] for i in range(6)]; T_E=V(51.0)-AT['why']
