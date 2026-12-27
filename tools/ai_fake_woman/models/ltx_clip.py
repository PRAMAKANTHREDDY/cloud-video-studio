# gen.py key image out.mp4 w h frames seed
import sys,time,torch,numpy as np
from PIL import Image
from diffusers import LTXConditionPipeline,LTXVideoTransformer3DModel,AutoencoderKLLTXVideo,FlowMatchEulerDiscreteScheduler
from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition
from diffusers.utils import export_to_video
torch.set_num_threads(4);R='Lightricks/LTX-Video-0.9.5';S='/tmp/ltx/m.safetensors'
tr=LTXVideoTransformer3DModel.from_single_file(S,config=R,subfolder='transformer',torch_dtype=torch.bfloat16)
va=AutoencoderKLLTXVideo.from_single_file(S,config=R,subfolder='vae',torch_dtype=torch.bfloat16)
sc=FlowMatchEulerDiscreteScheduler.from_pretrained(R,subfolder='scheduler');va.enable_tiling()
p=LTXConditionPipeline(scheduler=sc,vae=va,text_encoder=None,tokenizer=None,transformer=tr);E=torch.load('/tmp/ltx/emb.pt')
A=sys.argv[1:]
while A:
    k,im,out,w,h,n,seed=A[:7];A=A[7:];w,h,n=int(w),int(h),int(n);t=time.time()
    i=Image.open(im).convert('RGB');s=max(w/i.width,h/i.height);i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS);x=(i.width-w)//2;y=(i.height-h)//2;i=i.crop((x,y,x+w,y+h))
    e,m=E[k]
    v=p(conditions=[LTXVideoCondition(image=i,frame_index=0)],prompt_embeds=e,prompt_attention_mask=m,width=w,height=h,num_frames=n,frame_rate=24,timesteps=[1000,993,987,981,975,909,725,0.03],guidance_scale=1.0,image_cond_noise_scale=0.0,decode_timestep=0.05,decode_noise_scale=0.025,generator=torch.Generator().manual_seed(int(seed)),max_sequence_length=128).frames[0]
    export_to_video(v,out,fps=24,quality=9);print(out,round(time.time()-t),'s',flush=True)
