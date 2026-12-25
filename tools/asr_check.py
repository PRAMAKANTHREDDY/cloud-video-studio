import sys,json,os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'scripts')
from google import genai
from google.genai import types
from media_guard import gemini_client,gemini_models
c=gemini_client();c=genai.Client(api_key=os.environ['GEMINI_API_KEY'],http_options=types.HttpOptions(timeout=50000))
M=gemini_models(c,'flash')[:3];print(M)
def f(p):
    full='full' in p
    q='Transcribe this Telugu speech exactly as pronounced, in Telugu script.'+(' Output one line per word: start seconds, end seconds (two decimals), word.' if full else ' It may start or end in the middle of a word. Output only what you hear.')
    o=[]
    for m in M:
        try: o.append((m,c.models.generate_content(model=m,contents=[types.Part.from_bytes(data=Path(p).read_bytes(),mime_type='audio/mpeg'),q]).text))
        except Exception as e:o.append((m,'ERR '+str(e)[:120]))
        if sum(not x[1].startswith('ERR') for x in o)>=2:break
    return p,o
fs=sys.argv[1].split(',')
r=list(ThreadPoolExecutor(6).map(f,fs))
json.dump(r,open('asr_report.json','w'),ensure_ascii=False)
for p,o in r:
    for m,t in o:print('##',p,m,'\n',t,flush=True)
