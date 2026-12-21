"""Lädt die gemeinfreien Einzelaufnahmen (FSD50K, CC0) und legt sie als 48-kHz-Mono in ton/klaenge/cache ab."""
import json, os, io, urllib.request, numpy as np, soundfile as sf, soxr
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); os.makedirs(D+'/klaenge/cache',exist_ok=True); L=json.load(open(D+'/klaenge.json'))
def one(r):
    z=f"{D}/klaenge/cache/{r['id']}.npy"
    if os.path.exists(z): return
    y,sr=sf.read(io.BytesIO(urllib.request.urlopen(f"https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{r['set']}/{r['id']}.wav",timeout=60).read()),dtype='float32')
    y=y if y.ndim==1 else y.mean(1); y=soxr.resample(y,sr,48000) if sr!=48000 else y
    F=np.array([np.sqrt(np.mean(y[max(0,i-256):i+256]**2)) for i in range(0,len(y),128)]); on=np.where(F>F.max()*.02)[0]; y=y[max(0,int(on[0])*128-256):min(len(y),int(on[-1])*128+4000)]; np.save(z,(y-y.mean()).astype(np.float32))
with ThreadPoolExecutor(8) as ex: list(ex.map(one,L))
print(len(L),'Klänge bereit')
