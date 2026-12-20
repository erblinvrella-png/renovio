"""Erzeugt Takes mit dem VoiceDesign-Modell: Persona + Stimmung je Zeile.
Aufruf: python entwurf.py <ausgabeordner> <takes> [zeilen-ids ...]"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from zeilen import PERSONA, ZEILEN

M = os.environ.get("QWEN_TTS_ENTWURF", "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign")  # Hugging-Face-ID oder lokaler Ordner
out, n = sys.argv[1], int(sys.argv[2])
ids = sys.argv[3:] or list(ZEILEN)
os.makedirs(out, exist_ok=True)
torch.set_num_threads(4)
t0 = time.time()
model = Qwen3TTSModel.from_pretrained(M, device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
print(f"geladen in {time.time() - t0:.0f}s; Sprachen: {model.get_supported_languages() if hasattr(model, 'get_supported_languages') else '?'}", flush=True)
for k in ids:
    text, mood = ZEILEN[k]
    for t in range(n):
        torch.manual_seed(1000 + t)
        t1 = time.time()
        wavs, sr = model.generate_voice_design(text=text, language="German", instruct=PERSONA + " " + mood)
        x = np.asarray(wavs[0], dtype=np.float32)
        sf.write(f"{out}/{k}_t{t}.wav", x, sr)
        print(f"{k}_t{t}: {len(x) / sr:.2f}s Audio in {time.time() - t1:.0f}s", flush=True)
