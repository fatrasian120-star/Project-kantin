"""Level-lock mix: music and SFX at 50% of the voice's gated RMS (-6 dB), SFX peaks capped at 0.7x voice peak.
Usage: python3 mix.py voice.wav music.wav sfx.wav  ->  mix_raw.wav"""
import sys, subprocess, numpy as np, wave
SR = 48000
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def grms(x, blk=0.4):
    n = int(blk * SR); b = [x[i:i + n] for i in range(0, len(x) - n, n)]
    r = np.array([np.sqrt(np.mean(c ** 2)) for c in b]); g = r > 0.1 * r.max()
    return float(np.sqrt(np.mean(r[g] ** 2)))
db = lambda v: 20 * np.log10(max(v, 1e-9))
v, m, s = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3]); N = len(v)
m = np.pad(m, (0, max(0, N - len(m))))[:N]; s = np.pad(s, (0, max(0, N - len(s))))[:N]
Lv = grms(v); m *= 0.5 * Lv / grms(m); gs = 0.5 * Lv / grms(s)
cap = 0.7 * np.abs(v).max() / max(np.abs(s).max() * gs, 1e-9); s *= gs * min(1, cap)
mix = v + m + s
print(f"voice {db(Lv):.1f} dB | music {db(grms(m)):.1f} dB (vs voice {db(grms(m))-db(Lv):+.1f}) | sfx {db(grms(s)):.1f} dB (vs voice {db(grms(s))-db(Lv):+.1f}) | sfx peak {np.abs(s).max()/np.abs(v).max():.2f}x voice peak")
with wave.open("mix_raw.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
