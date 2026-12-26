import sys,json,os,hashlib;from pathlib import Path
sys.path[:0]=['scripts','tools']
from google import genai;from google.genai import types
from media_guard import gemini_client,gemini_models
from asr_check import diff
c=genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=70000))
f='qa_audio/bank_money_safe_take1.mp3';E=json.load(open('scripts_in/bank_money_safe_onetake.json'))['segments'][0];d=Path(f).read_bytes()
q="Transcribe this Telugu speech EXACTLY as pronounced, in Telugu script. Do not correct mistakes: if a vowel or consonant is said wrong, write it the way it was said. Output only the transcript.\nFor reference this is the text the speaker was given (it may have been misread; transcribe what you HEAR, not this text):\n"+E
for m in gemini_models(c,'flash')[:4]:
    try:
        t=c.models.generate_content(model=m,contents=[types.Part.from_bytes(data=d,mime_type='audio/mpeg'),q]).text.strip()
        r={"expect":E,"model":m,"takes":[{"file":f,"sha256":hashlib.sha256(d).hexdigest(),"source_sha256":Path(f+'.sha256').read_text().split()[0],"transcript":t,"mismatches":diff(E,t)}]}
        json.dump(r,open('asr_fast.json','w'),ensure_ascii=False,indent=1);print(m,t,r['takes'][0]['mismatches']);break
    except Exception as e:print(m,'ERR',str(e)[:200],flush=True)
