import sys,json,os,hashlib;from pathlib import Path
sys.path[:0]=['scripts','tools']
from google import genai;from google.genai import types
from media_guard import gemini_client,gemini_models
from asr_check import diff
c=genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=45000))
f='qa_audio/gamer_sea_lion_take1.mp3';E=json.load(open('scripts_in/gamer_sea_lion_onetake.json'))['segments'][0];d=Path(f).read_bytes()
q="Transcribe this English speech exactly as spoken. Do not correct mistakes; if a name is mispronounced, spell it the way it was said. Output only the transcript.\nFor reference this is the text the speaker was given (it may have been misread; transcribe what you HEAR, not this text):\n"+E
import time
M=[m for m in gemini_models(c,'flash') if 'latest' not in m][:5]
try: M=[x.name.split('/')[-1] for x in c.models.list() if 'flash-lite' in x.name and 'latest' not in x.name and 'image' not in x.name and 'live' not in x.name and 'tts' not in x.name][::-1][:3]+M
except Exception as e: print(e)
print(M,flush=True)
for n,m in enumerate(M*4):
    if n>=len(M): time.sleep(6)
    try:
        t=c.models.generate_content(model=m,contents=[types.Part.from_bytes(data=d,mime_type='audio/mpeg'),q]).text.strip()
        r={"expect":E,"model":m,"takes":[{"file":f,"sha256":hashlib.sha256(d).hexdigest(),"source_sha256":Path(f+'.sha256').read_text().split()[0],"transcript":t,"mismatches":diff(E,t)}]}
        json.dump(r,open('asr_fast.json','w'),ensure_ascii=False,indent=1);print(m,t,r['takes'][0]['mismatches']);break
    except Exception as e:print(m,'ERR',str(e)[:200],flush=True)
