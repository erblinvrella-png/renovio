"""Erzeugt Takes mit dem Base-Modell im Klon-Modus: die per VoiceDesign entworfene Stimme als Referenz.
Aufruf: python klon.py <ausgabeordner> <takes> <ref.wav> <ref-text> [zeilen-ids ...]"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import warnings; warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from zeilen import ZEILEN

M = os.environ.get("QWEN_TTS_KLON", "Qwen/Qwen3-TTS-12Hz-1.7B-Base")  # Hugging-Face-ID oder lokaler Ordner
out, n, ref, ref_text = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
ids = sys.argv[5:] or list(ZEILEN)
os.makedirs(out, exist_ok=True)
torch.set_num_threads(4)
model = Qwen3TTSModel.from_pretrained(M, device_map="cpu", dtype=torch.bfloat16, attn_implementation="sdpa")
x, sr = sf.read(ref)
prompt = model.create_voice_clone_prompt(ref_audio=(x.astype(np.float32), sr), ref_text=ref_text)
for k in ids:
    text = ZEILEN[k][0]
    for t in range(n):
        torch.manual_seed(int(os.environ.get("SEED_BASE", "2000")) + t)
        t1 = time.time()
        # Obergrenze gegen "Weiterplappern": doppelte erwartete Dauer + 2 s (12,5 Codec-Schritte pro Sekunde)
        cap = int(12.5 * (2 * len(text) / 13 + 2))
        wavs, sr2 = model.generate_voice_clone(text=text, language="German", voice_clone_prompt=prompt, max_new_tokens=cap)
        y = np.asarray(wavs[0], dtype=np.float32)
        sf.write(f"{out}/{k}_t{t}.wav", y, sr2)
        print(f"{k}_t{t}: {len(y) / sr2:.2f}s Audio in {time.time() - t1:.0f}s", flush=True)
