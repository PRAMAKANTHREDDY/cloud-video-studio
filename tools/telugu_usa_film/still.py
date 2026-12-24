exec(open('/tmp/fm/film.py').read().split("if __name__")[0])
for a in sys.argv[1:]:
    n,u=a.split(':'); n=int(n); CUR=make(n); L=F[n+1]-F[n]; cv2.imwrite(f'/tmp/fm/st_{n}.jpg',fr((n,F[n]+int(float(u)*(L-1)))),[1,90])
