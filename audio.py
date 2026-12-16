"""Synth music bed + SFX stems for 'Tugas Mengamati Antrean Kantin'. Writes music.wav + sfx.wav (mono 48k). Mix with mix.py."""
import numpy as np, wave
SR = 48000; FRAMES = 2377; DUR = FRAMES / 30; N = int(DUR * SR)
rng = np.random.default_rng(11)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def lp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / c) ** 4), len(x)).astype(np.float32)
def hp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (1 - 1 / (1 + (f / c) ** 4)), len(x)).astype(np.float32)
def bp(x, a, b): return hp(lp(x, b), a)
def place(buf, sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: buf[i:j] += sig[: j - i] * g
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.004, r=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def pluck(f, d=0.4, br=0.55):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum((br ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(5)) * env(n, 0.002, d * 0.3)).astype(np.float32)
def xylo(f, d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t)) * env(n, 0.001, d * 0.18)).astype(np.float32)
def kick():
    n = int(0.28 * SR); t = np.arange(n) / SR; fr = 55 + 80 * np.exp(-t * 35)
    return (np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 11)).astype(np.float32)
def clap():
    n = int(0.16 * SR); t = np.arange(n) / SR; return bp(noise(0.16), 900, 4500) * np.exp(-t * 28)
def shaker():
    n = int(0.07 * SR); t = np.arange(n) / SR; return hp(noise(0.07), 5000) * np.exp(-t * 55)

# ---------------- music ----------------
MUSIC_END = 2106 / 30
music = np.zeros(N, np.float32); BPM = 112; beat = 60 / BPM
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]  # C Am F G
mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
bar = 0; tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4]
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END: break
        if b % 2 == 0: place(music, kick(), tb, 0.45)
        if b % 2 == 1: place(music, clap(), tb, 0.22)
        place(music, pluck(midi(root), 0.32, 0.4), tb, 0.45 if b % 2 == 0 else 0.25)
        for h in range(2):
            th = tb + h * beat / 2
            place(music, shaker(), th, 0.16)
            place(music, pluck(midi(ch[(b * 2 + h) % 3]), 0.2, 0.6), th, 0.2)
    if bar >= 2:
        for k in range(4):
            tk = tt + k * beat + (beat / 2 if k % 2 else 0)
            if tk < MUSIC_END: place(music, xylo(midi(mel[(bar * 4 + k) % len(mel)]), 0.35), tk, 0.12)
    bar += 1; tt += beat * 4
i0 = int((MUSIC_END - 0.06) * SR); music[i0:] *= np.linspace(1, 0, N - i0) ** 6

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32); F = lambda f: f / 30
def whoosh(d=0.5, c=1800):
    n = int(d * SR); t = np.arange(n) / SR; return (bp(noise(d), 300, c) * np.sin(np.pi * t / d) ** 2 * 0.7).astype(np.float32)
def pop(f0=700):
    n = int(0.16 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.2 * np.exp(-t * 40))) / SR) * np.exp(-t * 28)).astype(np.float32)
def tick(f0=1800):
    n = int(0.05 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 90)).astype(np.float32)
def thud(f0=80, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f0 * (1 + 0.5 * np.exp(-t * 30)) * t) * np.exp(-t * 12) + lp(noise(d), 900) * np.exp(-t * 35) * 0.4).astype(np.float32)
def sizzle(d):
    n = int(d * SR); t = np.arange(n) / SR; return (hp(noise(d), 3500) * (0.5 + 0.5 * rng.random(n).astype(np.float32)) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)).astype(np.float32)
def ting():
    n = int(1.0 * SR); t = np.arange(n) / SR; return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 5), (3136, 7), (4186, 9)]) * 0.3).astype(np.float32)
def step(): return (lp(noise(0.07), 1400) * np.exp(-np.arange(int(0.07 * SR)) / SR * 60)).astype(np.float32)
def boing():
    n = int(0.45 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * np.cumsum(300 + 250 * np.sin(2 * np.pi * 6 * t)) / SR) * np.exp(-t * 7)).astype(np.float32)
def laugh(d):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k in range(int(d * 5.5)):
        t0 = k / 5.5 + rng.uniform(-0.04, 0.04); m = int(0.12 * SR); tt_ = np.arange(m) / SR
        for v in range(5):
            f1 = rng.uniform(320, 620); h = np.sin(2 * np.pi * f1 * tt_) * 0.5 + np.sin(2 * np.pi * f1 * 2 * tt_) * 0.3
            g = (h * np.sin(np.pi * tt_ / 0.12) ** 2).astype(np.float32); i = int((t0 + rng.uniform(0, 0.05)) * SR)
            if i + m < n: s[i:i + m] += g * 0.25
    return (s + bp(noise(d), 500, 3000) * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.5 * t))) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.3)
def sting():
    n = int(1.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 45 * t) * np.exp(-t * 2.2) * 1.2 + lp(noise(1.6), 900) * np.exp(-t * 7) * 0.7 + (np.sin(2 * np.pi * midi(52) * t) + np.sin(2 * np.pi * midi(58) * t)) * np.exp(-t * 3) * 0.35).astype(np.float32)
def hiss(d):
    n = int(d * SR); t = np.arange(n) / SR; return (hp(noise(d), 4000) * np.sin(np.pi * t / d) * 0.5).astype(np.float32)
def sigh(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR; return (bp(noise(d), 400, 2500) * np.sin(np.pi * t / d) ** 1.5 * 0.5).astype(np.float32)
def chalk(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR; return (bp(noise(d), 2000, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.sin(np.pi * t / d) * 0.4).astype(np.float32)

place(sfx, whoosh(0.8), F(100), 0.6); place(sfx, whoosh(0.3, 3000), F(150), 0.6)
for k in range(9): place(sfx, tick(2200), F(218 + 7 * k), 0.8)
for k in range(24): place(sfx, tick(1500), F(284) + k * 0.5, 0.45)
place(sfx, ting(), F(414), 0.35)
place(sfx, sizzle(2.3), F(453), 0.7); place(sfx, ting(), F(516), 0.5)
place(sfx, pop(500), F(540), 0.6); place(sfx, whoosh(0.3), F(576), 0.4)
place(sfx, whoosh(0.4, 2500), F(672), 0.4); place(sfx, whoosh(0.4, 2500), F(690), 0.4)
for k in range(11): place(sfx, step(), F(745 + 8 * k), 0.8)
place(sfx, whoosh(0.4), F(831), 0.5)
for k in range(3): place(sfx, pop(600 + 80 * k), F(880 + 3 * k), 0.7)
for fr in (942, 994, 1044): place(sfx, pop(520), F(fr), 0.9)
place(sfx, boing(), F(1085), 0.8)
for k in range(5): place(sfx, whoosh(0.35), F(1096 + 19 * k), 0.5)
for k in range(10): place(sfx, step(), F(1100 + 9 * k), 0.7)
place(sfx, hiss(1.6), F(1190), 0.5)
place(sfx, thud(90, 0.3), F(1256), 0.9); place(sfx, hiss(2.0), F(1262), 0.4)
place(sfx, thud(70, 0.5), F(1340), 1.0); place(sfx, whoosh(0.3, 3500), F(1338), 0.6)
place(sfx, whoosh(0.6), F(1429), 0.7)
place(sfx, chalk(0.7), F(1628), 0.6); place(sfx, ting(), F(1640), 0.3)
place(sfx, pop(450), F(1758), 0.6)
place(sfx, tick(900), F(1862), 1.0); place(sfx, thud(55, 0.6), F(1868), 0.7); place(sfx, whoosh(0.5), F(1866), 0.4)
place(sfx, laugh(1.8), F(1958), 0.7)
for k in range(5): place(sfx, pop(380 + 60 * k), F(2034 + 17 * k), 0.8)
place(sfx, sting(), 2113 / 30 - 0.02, 1.0)
place(sfx, sigh(1.1), F(2172), 0.7)
place(sfx, laugh(2.2), F(2152), 0.35)
place(sfx, whoosh(0.4), F(2331), 0.4); place(sfx, thud(65, 0.5), F(2370), 1.0); place(sfx, boing(), F(2372), 0.5)

for name, a in (("music.wav", music), ("sfx.wav", sfx)):
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
print("stems ok", DUR)
