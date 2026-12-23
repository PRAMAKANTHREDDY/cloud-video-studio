FPS=24; CUT=[0,30,38,46,53,59,65,71,79,79+48]; SPD=1.2          # everything before the bell plays 1.2x
OFF0=CUT[8]/24+.43; PAUSE=.72; VP=10.98; VR=11.42            # gap after "Visa Balaji ani pilustaru": 2.96 s -> 1.48 s
# silences of voice 2 (start, end, what to keep). Only silence is removed, never speech. Kept as they are: the beats
# after "Chilkur Balaji!", after "health, no" and before the last question.
_G=[(6.84,7.38,.36),(15.35,15.87,.30),(16.21,16.46,.15),(21.51,22.26,.32),(24.25,24.51,.16),(25.25,25.96,.38),(28.31,29.27,.32),(32.31,32.79,.18),(36.03,36.94,.38),(38.95,39.40,.28),(44.07,44.53,.30),(45.05,45.31,.15)]
REM=[(a+k*.6,b-k*.4) for a,b,k in _G]
def V(v): return OFF0+v+(PAUSE if v>VP else 0)-sum(max(0,min(v,b)-a) for a,b in REM if v>a)
CUTS=[('open',0),('crowd',V(1.35)),('garland',V(3.95)),('pills',V(5.20)),('money',V(6.24)),('visa',V(7.31)),('vbalaji',V(8.44)),('news',V(9.50)),('news2',V(9.50)+1.2),('tmap',V(11.46)),('women',V(13.32)),('seven',V(14.64)),('consul',V(15.8)),('visas',V(17.68)),('p56',V(19.9)),('p44',V(22.2)),('pboth',V(24.46)),('hitec',V(25.9)),('years',V(29.2)),('field',V(32.7)),('air',V(34.42)),('doors',V(36.9)),('ten',V(39.34)),('loan',V(44.46)),('ready',V(46.15)),('why',V(48.62)),('end',V(51.2)+1.1)]
F0=[round(t*FPS) for _,t in CUTS]; N=F0[-1]; AT={n:f/FPS for (n,_),f in zip(CUTS,F0)}
KH=V(5.72)-AT['pills']; KM=V(6.60)-AT['money']; KT=V(12.95)-AT['tmap']; KX=V(27.5)-AT['hitec']; KY=V(32.2)-AT['years']
ST=[V(42.90)+.19*i-AT['ten'] for i in range(6)]
