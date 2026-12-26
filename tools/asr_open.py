"""asr_open.py : word check with open Telugu speech models, for when the Gemini key has no daily quota left.
Reads qa_audio/al/s.json + seg_XX.wav (the lines of one take) and writes asr_open.json {model: [transcript per line]}.
These models never see the script, so what they write is independent of it. They spell English words loosely."""
import json, re, sys, torch, torchaudio, soundfile as sf
from transformers import pipeline, AutoProcessor, GenerationConfig, Wav2Vec2ForCTC
S = [x if isinstance(x, str) else x['text'] for x in json.load(open('qa_audio/al/s.json'))['segments']]
def wav(i):
    x, sr = sf.read(f'qa_audio/al/seg_{i:02d}.wav', dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
    return torchaudio.functional.resample(torch.tensor(x), sr, 16000).numpy()
X = [wav(i) for i in range(len(S))]; out = {'script': S}
def save(): json.dump(out, open('asr_open.json', 'w'), ensure_ascii=False, indent=1)
def mms():
    p = AutoProcessor.from_pretrained('facebook/mms-1b-all', target_lang='tel'); m = Wav2Vec2ForCTC.from_pretrained('facebook/mms-1b-all', target_lang='tel', ignore_mismatched_sizes=True).eval(); r = []
    for x in X:
        with torch.inference_mode(): r.append(p.decode(m(**p(x, sampling_rate=16000, return_tensors='pt')).logits[0].argmax(-1)))
    return r
def whisper(repo, base):
    a = pipeline('automatic-speech-recognition', model=repo, device='cpu'); g = GenerationConfig.from_pretrained(base); a.model.config.forced_decoder_ids = None; a.model.generation_config = g; a.generation_config = g
    return [a({'raw': x, 'sampling_rate': 16000}, generate_kwargs={'language': 'te', 'task': 'transcribe'})['text'] for x in X]
for n, f in (('mms-1b-all', mms), ('whisper-telugu-medium', lambda: whisper('vasista22/whisper-telugu-medium', 'openai/whisper-medium')), ('whisper-telugu-large-v2', lambda: whisper('vasista22/whisper-telugu-large-v2', 'openai/whisper-large-v2'))):
    try: out[n] = f()
    except Exception as e: out[n] = 'ERROR ' + repr(e)[:600]
    save(); print(json.dumps(out[n], ensure_ascii=False, indent=1), flush=True)
