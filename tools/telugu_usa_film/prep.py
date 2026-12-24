# photo -> 2560x1440 crop, cut-out mask, depth.  spec: key: (path, (x,y,w) in fractions of width, or full)
import cv2,numpy as np,onnxruntime as ort,glob,sys,os
cv2.setNumThreads(2); so=ort.SessionOptions(); so.intra_op_num_threads=2
R='/mnt/project-files/long_03_telugu_usa/photos/'; D=R+'documentary_photos/'
J=dict(  # x,y offsets and width as fraction of source width; 16:9
 paigah=(D+'*/D2_2*',(0,.04,1)), consn=(R+'batch3/us_consulate_hyderabad_photo.png',(0,.03,1)), consd=(R+'batch3/us_consulate_hyderabad_design*',(0,.02,1)),
 barr=(R+'batch2/01*/02*6288*',(0,0,1)), boat=(R+'batch2/01*/02*6000*',(0,.06,1)), doc64=(R+'batch2/01*/03*',(0,.35,1)), farmer=(R+'batch2/01*/04*',(0,.05,1)), acc=(R+'batch2/01*/05*',(0,0,1)),
 lbj2=(D+'*/D6_2*',(.10,.13,.86)), lbj1=(D+'*/D6_1*',(0,.08,1)), lib3=(D+'*/D6_3*',(0,.05,1)), pad1=(D+'*/D3_1*',(0,.12,1)), road=(D+'*/D3_3*',(0,.1,1)), panam=(D+'*/D4_1*',(.02,.09,.95)),
 holdh=(D+'*/C7_3*',(0,0,1)), cap2=(R+'america_new/capitol*',(0,.06,1)), worker=(R+'batch2/1587*',(0,.08,1)), empire=(R+'batch2/1743*',(0,.05,1)), osm=(R+'batch3/osmania*',(.09,0,.81)),
 lane=(R+'batch4/ameerpet_lane*',(0,.28,1)), boards=(R+'batch4/ameerpet_boards_front*',(0,0,1)), bye=(R+'batch4/AI_goodbye_from*',(0,0,1)), bye2=(R+'batch4/AI_goodbye_faces*',(0,0,1)),
 study=(R+'found_free/engineering*',(0,.05,1)), friends=(R+'found_free/students_group*',(0,.05,1)), pink=(R+'found_free/simple_house*',(0,.05,1)), gold=(R+'found_free/gold*',(0,.06,1)), ushome=(R+'found_free/us_house*',(0,.05,1)), uscar=(R+'found_free/house_with*',(0,.03,1)),
 suit=(R+'found_free/traveller*',(.18,.38,.82)), corr=(R+'found_free/airport_corr*',(0,0,1)), delhi=(R+'found_free/delhi*',(0,.1,1)), cash=(R+'found_free/rupee_500_pile*',(0,.05,1)), cashh=(R+'found_free/rupee_500_hand*',(0,.05,1)), towers=(R+'found_free/hyderabad_office*',(0,.55,1)), oldcity=(R+'found_free/hyderabad_street*',(0,.05,1)),
 nyc=(R+'america_new/nyc*',(.14,0,.71)))
if __name__=='__main__':
    s1=ort.InferenceSession('/tmp/op/m/isnet.onnx',so,providers=['CPUExecutionProvider']); s2=ort.InferenceSession('/tmp/op/m/midas.onnx',so,providers=['CPUExecutionProvider'])
    n=None; os.makedirs('q',exist_ok=True); ks=list(J) if sys.argv[1]!='k' else sys.argv[2:]; p=int(sys.argv[1]) if sys.argv[1]!='k' else 0; st=2 if sys.argv[1]!='k' else 1
    for k in ks[p::st]:
        f,(x,y,w)=J[k]; im=cv2.imread(glob.glob(f)[0]); W=im.shape[1]; x0,y0,w0=round(x*W),round(y*W),round(w*W); h0=round(w0*9/16); h0=min(h0,im.shape[0]-y0) if y0+h0<=im.shape[0]+4 else h0; y0=max(0,min(y0,im.shape[0]-h0)); im=im[y0:y0+h0,x0:x0+w0]
        if w0<1700:
            if n is None:
                os.chdir('/tmp/op'); exec(open('prep2.py').read().split("im=cv2.imread('dollar.png')")[0]); torch.set_num_threads(2); os.chdir('/tmp/fm')
            hh=im.shape[0]; parts=[]
            with torch.no_grad():
                for a in range(0,hh,240):
                    t=im[max(0,a-12):min(hh,a+252)]; o=n(torch.from_numpy(t[...,::-1].copy()).permute(2,0,1)[None].float()/255)[0].clamp(0,1).permute(1,2,0).numpy()[...,::-1]; c=(a-max(0,a-12))*4; parts.append((o[c:c+(min(hh,a+240)-a)*4]*255).astype('uint8'))
            u=np.vstack(parts); im=cv2.addWeighted(u,.75,cv2.resize(im,(u.shape[1],u.shape[0]),interpolation=cv2.INTER_CUBIC),.25,0)
        a=cv2.resize(im,(2560,1440),interpolation=cv2.INTER_AREA if im.shape[1]>2560 else cv2.INTER_CUBIC)
        q=cv2.resize(a[...,::-1],(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32); q=q/q.max()-.5
        m=s1.run(None,{s1.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); m=cv2.resize(m,(2560,1440),interpolation=cv2.INTER_CUBIC).clip(0,1)
        q=cv2.resize(a[...,::-1],(384,384),interpolation=cv2.INTER_AREA).astype(np.float32)/255; q=(q-[.485,.456,.406])/[.229,.224,.225]
        d=s2.run(None,{s2.get_inputs()[0].name:q.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
        cv2.imwrite(f'a/{k}.png',a,[16,1]); cv2.imwrite(f'a/{k}_m.png',(m*255).astype('uint8'),[16,1]); np.save(f'a/{k}_d.npy',(d-d.min())/(d.max()-d.min()))
        v=(a*m[...,None]+(1-m[...,None])*np.array([200,60,255])).astype('uint8'); t=np.hstack([cv2.resize(a,(400,225),interpolation=cv2.INTER_AREA),cv2.resize(v,(400,225),interpolation=cv2.INTER_AREA)]); cv2.putText(t,k,(6,22),0,.7,(0,255,255),2); cv2.imwrite(f'q/{k}.jpg',t); print(k,flush=True)
