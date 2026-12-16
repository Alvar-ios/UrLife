import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, fftconvolve
SR = 48000; DUR = 24.5; N = int(SR * DUR); BEAT = 60 / 128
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
def trombon(v=.4):  # «wah wah wah waaah»
    notas = [(58, .32), (57, .32), (56, .32), (55, 1.0)]; out = []
    for i, (m, d) in enumerate(notas):
        t = tt(d); vib = 1 + (.012 * np.sin(2 * np.pi * 6 * t) if i == 3 else 0 * t)
        ph = np.cumsum(f(m) * vib * (1 - .03 * (t / d if i == 3 else 0))) / SR
        saw = 2 * (ph % 1) - 1
        wah = .5 + .5 * np.sin(np.pi * np.minimum(1, t / (d * .9)))
        s = np.zeros_like(t); pasos_ = 600
        for k in range(0, len(t), pasos_): s[k:k + pasos_] = lp(saw[k:k + pasos_ + 200], 300 + 1500 * wah[k])[:len(s[k:k + pasos_])]
        s *= np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05).clip(0)
        out.append(s)
    return np.concatenate(out) * v
def confeti(v=.3):
    out = np.zeros(int(SR * 1.2)); out[:int(SR * .1)] += pop(1.0, 200)[:int(SR * .1)]
    for k in range(40):
        t0 = int(SR * (.05 + rng.random() * .9)); c = hp(rng.standard_normal(int(SR * .012)), 3000) * .3
        out[t0:t0 + len(c)] += c[:len(out) - t0]
    return out * v
def subida(d, v=.25):
    t = tt(d); return (whoosh(d, 1.0, True) * .8 + np.sin(2 * np.pi * np.cumsum(300 + 900 * (t / d) ** 2) / SR) * .15) * (t / d) ** 1.5 * v

# --- música: Jingle Bells (dominio público), en clave de chiste ---
MEL = [(76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),
       (77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(76,1),(74,1),(74,1),(76,1),(74,2),(79,2)]
ACO = [[48, 55], [48, 55], [48, 55], [48, 55], [53, 60], [48, 55], [50, 57], [43, 50]]  # bajo: raíz y quinta por compás
def musica(t0, t1, vol=1.0, mel=True, bajo=True, casc=True, kickv=.0):
    nb = int((t1 - t0) / BEAT + 1e-6)
    for b in range(nb):
        t = t0 + b * BEAT; comp = (b // 4) % 8; r, q = ACO[comp]
        if bajo: put(M, pizz(r if b % 2 == 0 else q, .3 * vol), t)
        if casc:
            put(M, cascabel(.05 * vol), t); put(M, cascabel(.035 * vol), t + BEAT / 2)
        if kickv and b % 2 == 0: put(M, kick(kickv * vol), t)
        if kickv and b % 2 == 1: put(M, clap(.18 * vol), t)
    if mel:
        t = t0; i = 0
        while t < t1 - .05:
            m, d = MEL[i % len(MEL)]; put(M, glock(m + 12, .15 * vol), t); put(M, glock(m, .06 * vol), t)
            t += d * BEAT; i += 1


H = 7.4  # empieza la app
musica(0.05, 5.5, .6, kickv=0)                       # el chat: Jingle Bells suave
for t in [0.35, 1.15, 1.95, 3.25, 4.05, 4.8]: put(S, pop(.28, 650), t)
put(S, rayado(.45), 5.45); put(S, golpe(.7), 5.55)
put(M, acorde([57, 60, 64], 1.8, .04), 5.6)           # «el mismo lío»: un acorde quieto
put(S, whoosh(.6, .3, True), H - .45); put(S, golpe(.6), H)
musica(H, H + 12.6, .95, kickv=.45)                   # la app, con ritmo
put(S, campanilla(88, .14), H + .9)
for t in [2.4, 6.5]: put(S, clic(.3), H + t)
put(S, golpe(.85), H + 7.7); put(S, kaching(.45), H + 7.75); put(S, confeti(.3), H + 7.75)
for i, m in enumerate([84, 88, 91, 96]): put(S, campanilla(m, .1), H + 7.8 + i * .06)
put(S, whoosh(.5, .2, False), H + 10.2)
F = H + 12.6                                          # cierre de marca
put(M, acorde([60, 64, 67, 72, 76], 2.6, .05), F)
for i, m in enumerate([72, 76, 79, 84]): put(M, glock(m + 12, .15), F + i * .09)
put(M, campanilla(84, .12), F + .4); put(M, campanilla(91, .08), F + .9)
fade = np.ones(N); i0, i1 = int((DUR - 1.6) * SR), N; fade[i0:i1] = np.linspace(1, 0, i1 - i0); M *= fade
wavfile.write('/home/claude/nochebuena/musica.wav', SR, (M / max(1e-9, np.max(np.abs(M))) * .9).astype(np.float32))
wavfile.write('/home/claude/nochebuena/efectos.wav', SR, (S / max(1e-9, np.max(np.abs(S))) * .9).astype(np.float32))
print('ok')
