# Música de fundo da cena do café: composta e sintetizada aqui, sem gravação de ninguém.
# python3 musica.py saida.wav  (22,4 s, 80 bpm, acordes de piano elétrico, baixo, vassourinha e chiado de vinil)
import sys, wave
import numpy as np
SR, DUR, B = 44100, 22.4, 0.75
rnd = np.random.default_rng(7)
N = int(SR * DUR)
L, R = np.zeros(N), np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def poe(s, t, pan=0.0, v=1.0):
    i = int(t * SR); s = s[: max(0, N - i)] * v
    L[i:i + len(s)] += s * np.cos((pan + 1) * np.pi / 4); R[i:i + len(s)] += s * np.sin((pan + 1) * np.pi / 4)

def passa_baixa(x, f):
    # FFT com queda suave: serve para trechos curtos
    q = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(q / np.sqrt(1 + (w / f) ** 4), len(x))

def piano(m, d, forca):
    t = np.arange(int((d + 0.5) * SR)) / SR; f = hz(m)
    fm = 1.3 * forca * np.exp(-t * 5) * np.sin(2 * np.pi * f * t)
    x = np.sin(2 * np.pi * f * t + fm) + 0.10 * forca * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9)
    env = np.minimum(1, t / 0.008) * np.exp(-t * (0.55 + (m - 50) * 0.012)) * np.clip((d + 0.45 - t) / 0.45, 0, 1)
    return x * env * (1 + 0.10 * np.sin(2 * np.pi * 4.2 * t)) * forca

def baixo(m, d):
    t = np.arange(int((d + 0.12) * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.012) * np.exp(-t * 0.8) * np.clip((d + 0.12 - t) / 0.12, 0, 1)

def ruido(d, queda, grave, agudo):
    t = np.arange(int(d * SR)) / SR; x = rnd.standard_normal(len(t))
    return (passa_baixa(x, agudo) - passa_baixa(x, grave)) * np.minimum(1, t / 0.004) * np.exp(-t * queda)

def bumbo():
    t = np.arange(int(0.3 * SR)) / SR
    return np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 28)) / 2.2)) * np.exp(-t * 13) * np.minimum(1, t / 0.003)

# baixo, acorde, melodia [(tempo no compasso, nota, duração)]
COMP = [
    (41, [57, 60, 64, 67], [(1.5, 72, 1), (2.5, 76, 1.4)]),                 # Fmaj9
    (40, [55, 59, 62, 66], [(1.0, 74, 1), (2.5, 71, 1.4)]),             # Em9
    (38, [57, 60, 64, 65], [(0.5, 69, 1), (1.5, 72, 1), (3.0, 76, 1)]),     # Dm9
    (43, [53, 57, 59, 64], [(1.0, 74, 1.5), (3.0, 71, 1)]),                 # G13
    (41, [57, 60, 64, 67], [(0.5, 76, 1), (1.5, 79, 1.6)]),                 # Fmaj9
    (43, [53, 57, 59, 64], [(0.5, 77, 1), (1.5, 74, 1), (2.5, 71, 1.4)]),   # G13
]
hum = lambda: rnd.uniform(-0.008, 0.008)
for c, (g, ac, mel) in enumerate(COMP):
    t0 = c * 4 * B
    for tb, d, v in ((0, 2.3, 0.8), (2.5, 1.4, 0.55)):
        for i, m in enumerate(ac): poe(piano(m, d * B, v), t0 + tb * B + i * 0.012 + 0.01, -0.3 + i * 0.2, 0.085)
    for tb, m, d in mel: poe(piano(m, d * B, 0.75), max(0, t0 + tb * B + hum()), 0.25, 0.10)
    for tb, m, d in ((0, g, 1.8), (2.5, g, 0.45), (3, g + 7 if g < 41 else g - 5, 0.9)): poe(baixo(m, d * B), t0 + tb * B, 0, 0.17)
    if c >= 1:
        for tb in (0, 2.5): poe(bumbo(), t0 + tb * B, 0, 0.20)
        for tb in (1, 3): poe(ruido(0.35, 14, 900, 4200), max(0, t0 + tb * B + hum()), 0.1, 0.035)
        for k in range(8): poe(ruido(0.09, 60, 5000, 9000), t0 + (k // 2 + (0.6 if k % 2 else 0)) * B, -0.35, 0.05 if k % 2 else 0.032)
# compasso final: Cmaj9 que fica soando enquanto a câmera entra na tela
t0 = 24 * B
for i, m in enumerate([52, 55, 59, 62, 67]): poe(piano(m, 3.7, 0.8), t0 + i * 0.03, -0.3 + i * 0.15, 0.09)
poe(piano(76, 3.4, 0.6), t0 + 0.4, 0.25, 0.09); poe(baixo(36, 3.4), t0, 0, 0.19); poe(bumbo(), t0, 0, 0.2)
# chiado de vinil: liga com o disco da cena anterior
for _ in range(int(DUR * 9)):
    poe(ruido(0.006, 500, 1500, 7000), rnd.uniform(0, DUR - 0.1), rnd.uniform(-0.6, 0.6), rnd.uniform(0.02, 0.09))
s = np.stack([L, R]); s = np.stack([passa_baixa(x, 6500) for x in s]) + 0.0
# eco curto de sala
for d, v in ((0.031, 0.16), (0.047, 0.13), (0.083, 0.09), (0.127, 0.06)):
    k = int(d * SR); s[:, k:] += s[::-1, :-k] * v
t = np.arange(N) / SR
s *= np.minimum(1, t / 0.25) * np.clip((DUR - 0.05 - t) / 1.6, 0, 1)
s = np.tanh(s * 1.1); s *= 0.5 / np.abs(s).max()
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s.T * 32767).astype('<i2').tobytes())
