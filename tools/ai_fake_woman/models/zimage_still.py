import sys,time,torch,json,os
from diffusers import ZImagePipeline,ZImageTransformer2DModel,AutoencoderKL,FlowMatchEulerDiscreteScheduler
R='Tongyi-MAI/Z-Image-Turbo';torch.set_num_threads(4)
tr=ZImageTransformer2DModel.from_single_file('/tmp/zi/dm.safetensors',config=R,subfolder='transformer',torch_dtype=torch.bfloat16)
va=AutoencoderKL.from_single_file('/tmp/zi/vae.safetensors',config=R,subfolder='vae',torch_dtype=torch.float32)
p=ZImagePipeline(scheduler=FlowMatchEulerDiscreteScheduler.from_pretrained(R,subfolder='scheduler'),vae=va,text_encoder=None,tokenizer=None,transformer=tr)
E=torch.load('/tmp/zi/emb.pt');os.makedirs('/tmp/zi/out',exist_ok=True)
for a in sys.argv[1:]:
    k,w,h,s=a.split(':');t=time.time()
    p(prompt=None,prompt_embeds=[x.to(torch.bfloat16) for x in E[k]],width=int(w),height=int(h),num_inference_steps=9,guidance_scale=0.0,generator=torch.Generator().manual_seed(int(s))).images[0].save(f'/tmp/zi/out/{k}_{s}.png');print(a,round(time.time()-t),'s',flush=True)
