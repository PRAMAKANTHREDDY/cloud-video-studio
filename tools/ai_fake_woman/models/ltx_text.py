import torch
from transformers import T5EncoderModel, AutoTokenizer
P=dict(
woman="A front-camera selfie video of a friendly Indian woman in a cotton kurta sitting in a bright sunlit living room. She looks into the camera and talks naturally, her lips moving with speech, she blinks, tilts her head slightly, raises her eyebrows and smiles between words. Her shoulders move gently as she breathes. Handheld phone camera with tiny natural motion, white wall behind her stays plain and empty. Realistic smartphone footage, natural daylight, sharp detail.",
p_man="A selfie video of an Indian man in a checked shirt on a bright street. He talks to the camera, blinking and nodding, people pass softly out of focus behind him. Handheld phone footage, daylight, realistic.",
p_old="A video of an elderly Indian woman in a cotton saree laughing in a sunny garden, she looks at the camera, laughs and nods, leaves move in the breeze behind her. Realistic phone footage.",
p_chef="A video of an Indian cook in a white shirt and apron talking to the camera in a bright kitchen, blinking and nodding with a small smile. Realistic phone footage.",
date="A video of an Indian woman in a green kurta in a bright cafe, she smiles calmly at the camera, blinks and tilts her head. Realistic phone footage.")
t=AutoTokenizer.from_pretrained('/tmp/ltx/tok'); m=T5EncoderModel.from_pretrained('/tmp/ltx/te',dtype=torch.bfloat16,low_cpu_mem_usage=True).eval()
o={}
with torch.no_grad():
    for k,p in P.items():
        x=t(p,padding='max_length',max_length=128,truncation=True,return_tensors='pt'); o[k]=(m(x.input_ids,attention_mask=x.attention_mask)[0],x.attention_mask); print(k,o[k][0].shape,o[k][0].isnan().any().item(),flush=True)
torch.save(o,'/tmp/ltx/emb.pt')
