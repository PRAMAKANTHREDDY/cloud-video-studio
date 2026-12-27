import torch,json
from safetensors.torch import load_file
from transformers import AutoTokenizer,AutoConfig,Qwen3Model
from diffusers import ZImagePipeline
R='Tongyi-MAI/Z-Image-Turbo'
c=AutoConfig.from_pretrained(R,subfolder='text_encoder')
with torch.device('meta'): m=Qwen3Model(c)
sd=load_file('/tmp/zi/te.safetensors'); sd={k.removeprefix('model.'):v.to(torch.bfloat16) for k,v in sd.items() if not k.startswith('lm_head')}
print(m.load_state_dict(sd,assign=True,strict=False)); 
from transformers.models.qwen3.modeling_qwen3 import Qwen3RotaryEmbedding
m.rotary_emb=Qwen3RotaryEmbedding(c); m.eval()
p=ZImagePipeline(scheduler=None,vae=None,text_encoder=m,tokenizer=AutoTokenizer.from_pretrained(R,subfolder='tokenizer'),transformer=None)
P=json.load(open('/tmp/zi/prompts.json'));o={}
with torch.no_grad():
    for k,t in P.items(): o[k]=p.encode_prompt(t,do_classifier_free_guidance=False,device='cpu')[0]; print(k,o[k][0].shape,o[k][0].isnan().any().item())
torch.save(o,'/tmp/zi/emb.pt')
