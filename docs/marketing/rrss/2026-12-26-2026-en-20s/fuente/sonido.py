import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, fftconvolve
SR = 48000; DUR = 21.0; N = int(SR * DUR); BEAT = 60 / 112
rng = np.random.default_rng(22)
def f(m): return 440 * 2 ** ((m - 69) / 12)
M = np.zeros(N); S = np.zeros(N)
def put(buf, sig, t0, g=1.0):
    i = int(t0 * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig))
    if i < N: buf[i:j] += sig[:j - i] * g
def tt(d): return np.arange(int(SR * d)) / SR
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, fc, o=2): b, a = butter(o, fc / (SR / 2)); return lfilter(b, a, x)
def hp(x, fc, o=2): b, a = butter(o, fc / (SR / 2), 'high'); return lfilter(b, a, x)

# --- instrumentos ---
def glock(m, v=.16):
    t = tt(1.4); fr = f(m)
    return (np.sin(2 * np.pi * fr * t) + .4 * np.sin(2 * np.pi * fr * 2.76 * t) * np.exp(-t * 7) + .18 * np.sin(2 * np.pi * fr * 5.4 * t) * np.exp(-t * 14)) * np.exp(-t * 3.2) * np.minimum(1, t / .002) * v
def pizz(m, v=.32):
    t = tt(.5); fr = f(m)
    s = np.sin(2 * np.pi * fr * t) + .5 * np.sin(2 * np.pi * 2 * fr * t) + .25 * np.sin(2 * np.pi * 3 * fr * t)
    return s * np.minimum(1, t / .004) * np.exp(-t * 9) * v
def cascabel(v=.05):
    t = tt(.16); n = rng.standard_normal(len(t))
    s = bp(n, 6000, 12000) * np.exp(-t * 30)
    for fr in (5300, 6800, 8100): s += .25 * np.sin(2 * np.pi * fr * t + rng.random() * 6) * np.exp(-t * 26)
    return s * v
def kick(v=.6):
    t = tt(.35); fr = 50 + 100 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 9) * v
def clap(v=.25):
    t = tt(.2); n = rng.standard_normal(len(t)); return bp(n, 900, 3500) * np.exp(-t * 24) * v
def acorde(ms, d, v=.035):
    t = tt(d); s = sum(np.sin(2 * np.pi * f(m) * t) + .5 * np.sin(2 * np.pi * f(m) * 1.005 * t) + .2 * np.sin(2 * np.pi * f(m) * 2 * t) for m in ms)
    return s * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .25).clip(0) * v

# --- efectos ---
def paso(v=.35):
    t = tt(.18); fr = 120 * np.exp(-t * 18) + 70; return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 22) * v
def whoosh(d=.6, v=.3, sube=True):
    t = tt(d); n = rng.standard_normal(len(t)); out = np.zeros_like(n); paso_ = 1200
    for k in range(0, len(t), paso_):
        p = k / len(t); fc = 400 + 5000 * (p if sube else 1 - p)
        out[k:k + paso_] = bp(n[k:k + paso_ + 400], max(150, fc * .5), min(15000, fc * 1.6))[:len(out[k:k + paso_])]
    e = np.sin(np.pi * np.linspace(0, 1, len(t))) ** 1.5
    return out * e * v
def rayado(v=.5):  # disco rayado
    t = tt(.55); fr = 900 * (1 - t / .55) ** 1.5 + 80; ph = np.cumsum(fr) / SR
    s = np.sign(np.sin(2 * np.pi * ph)) * .5 + bp(rng.standard_normal(len(t)), 500, 4000) * .8
    am = (np.sin(2 * np.pi * 18 * t) > -.2).astype(float)
    return s * am * np.exp(-t * 3) * v
def golpe(v=.7):
    t = tt(.9); fr = 40 + 90 * np.exp(-t * 10); sub = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4)
    ns = lp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 12) * .5; return (sub + ns) * v
def pop(v=.35, fr0=500):
    t = tt(.14); fr = fr0 + 900 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30) * v
def clic(v=.25):
    t = tt(.05); return (hp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 120) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * .5) * v
def campanilla(m, v=.18):
    t = tt(1.8); fr = f(m); return (np.sin(2 * np.pi * fr * t) + .5 * np.sin(2 * np.pi * fr * 2.01 * t) + .3 * np.sin(2 * np.pi * fr * 3.0 * t) * np.exp(-t * 3)) * np.exp(-t * 2.2) * np.minimum(1, t / .002) * v
def kaching(v=.5):
    out = np.zeros(int(SR * 1.6)); t = tt(.06)
    clk = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 80) * .6
    out[:len(clk)] += clk; b = campanilla(96, .5) + campanilla(100, .35); out[int(.07 * SR):int(.07 * SR) + len(b)] += b[:len(out) - int(.07 * SR)]
    return out * v
def confeti(v=.3):
    out = np.zeros(int(SR * 1.2)); out[:int(SR * .1)] += pop(1.0, 200)[:int(SR * .1)]
    for k in range(40):
        t0 = int(SR * (.05 + rng.random() * .9)); c = hp(rng.standard_normal(int(SR * .012)), 3000) * .3
        out[t0:t0 + len(c)] += c[:len(out) - t0]
    return out * v
def subida(d, v=.25):
    t = tt(d); return (whoosh(d, 1.0, True) * .8 + np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / SR) * .15) * (t / d) ** 1.5 * v

# --- música original: arpegio alegre en Do, campanillas y bajo pizzicato (hecha aquí) ---
PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]  # Do, lam, Fa, Sol
def musica(t0, t1, vol=1.0):
    nb = int((t1 - t0) / BEAT + 1e-6)
    for b in range(nb):
        tb = t0 + b * BEAT; ac = PROG[(b // 4) % 4]
        if b % 4 == 0: put(M, acorde([m - 12 for m in ac], BEAT * 4, .03 * vol), tb)
        put(M, pizz(ac[0] - 24, .30 * vol), tb)
        if b % 2 == 1: put(M, pizz(ac[2] - 24, .18 * vol), tb)
        for k, m in enumerate([ac[0], ac[1], ac[2], ac[1] + 12]):
            put(M, glock(m + 12, .07 * vol if k else .09 * vol), tb + k * BEAT / 4)
        put(M, cascabel(.035 * vol), tb + BEAT / 2)
musica(0.0, 21.0, 1.0)
# --- efectos al ritmo del vídeo ---
put(S, whoosh(.5, .22), 0.05); put(S, golpe(.45), 0.18); put(S, campanilla(84, .12), 0.6)
put(S, whoosh(.55, .25, False), 2.35)
IPC = [2.9, 2.3, 2.3, 3.4, 3.2, 3.2, 3.2, 3.6, 4.3, 4.9, 4.9, 4.0]
for i, v in enumerate(IPC):
    put(S, pop(.28, 380 + (v - 2) * 260), 3.0 + i * .6)
put(S, confeti(.5), 8.65); put(S, campanilla(91, .16), 8.7)
put(S, subida(.7, .2), 10.45); put(S, campanilla(79, .14), 11.0)
put(S, clic(.25), 11.7)
put(S, whoosh(.5, .25), 13.45)
put(S, pop(.3, 600), 14.0)
for k in range(9): put(S, clic(.10), 15.0 + k * .1)
put(S, kaching(.42), 15.85)
put(S, whoosh(.6, .25), 17.0)
put(S, whoosh(.5, .22, False), 19.55); put(S, campanilla(84, .2), 19.75); put(S, campanilla(88, .16), 19.95); put(S, campanilla(91, .14), 20.15)
# mezcla: la música baja cuando hay frases importantes
env = np.ones(N); 
def bajar(a, b, g):
    i, j = int(a * SR), int(b * SR); env[i:j] = np.minimum(env[i:j], g)
bajar(10.4, 13.4, .75); bajar(13.6, 17.0, .8)
out = M * .55 * env + S * 1.0
fin = int(20.6 * SR); out[fin:] *= np.linspace(1, 0, N - fin)
out = out / max(1e-9, np.max(np.abs(out))) * .89
wavfile.write('/home/claude/v2026/audio.wav', SR, out.astype(np.float32))
print('audio listo')
