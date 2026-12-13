# X: Born to Rocket · Episode 1 — synthesized sound track, synced to the beats in ep1.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep1_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 26.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep1.js
    s = np.sin(np.asarray(n, float) * 127.1 + 311.7) * 43758.5453
    return s - np.floor(s)
def seg(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
def sm(x): x = np.clip(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10)
def idx(a, b): return slice(int(a * SR), min(N, int(b * SR)))
def filt(x, lo=None, hi=None, order=2):
    if lo and hi: sos = butter(order, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: sos = butter(order, lo, 'high', fs=SR, output='sos')
    else: sos = butter(order, hi, 'low', fs=SR, output='sos')
    return sosfilt(sos, x)
def noise(n): return rng.standard_normal(n)
def put(sig, start, gain=1.0, pan=0.0):  # pan -1 left .. 1 right (equal power)
    a = int(start * SR); b = min(N, a + len(sig))
    if b <= a: return
    s = sig[:b - a] * gain; th = (pan + 1) * np.pi / 4
    L[a:b] += s * np.cos(th); R[a:b] += s * np.sin(th)
def env(n, att, rel):  # attack/release in seconds
    e = np.ones(n); na, nr = int(att * SR), int(rel * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def tone(f, d, shape='sine'):  # f may be an array (sweep)
    n = int(d * SR); f = np.broadcast_to(np.asarray(f, float), (n,)) if np.ndim(f) == 0 else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(f)), f)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == 'sine': return np.sin(ph)
    if shape == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if shape == 'square': return np.sign(np.sin(ph))
    if shape == 'tri': return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1

# ---- room tone + night wind (until the freeze) --------------------------------------------------
room = filt(noise(N), 60, 400) * 0.02 + filt(noise(N), 1500, 5000) * 0.004
room *= 1 - sm(seg(t, 23.0, 23.15))
put(room, 0, 1.0, 0)
put(filt(noise(N), 40, 120, 1) * 0.015 * (1 - sm(seg(t, 23.0, 23.15))), 0, 1.0, 0.3)

# ---- 3D printer: stepper song while printing (0-4.2), fast park (4.2-5.2), stop clunk ---------------
seg_t, f = 0.0, []
rr = np.random.default_rng(3)
pitch = np.zeros(N)
while seg_t < 4.2:
    d = rr.uniform(0.12, 0.38); pitch[idx(seg_t, seg_t + d)] = rr.choice([420, 520, 610, 700, 780, 880]); seg_t += d
s = idx(0, 4.2); p = pitch[s]
step = tone(p, 4.2, 'square') * 0.5 + tone(p * 2, 4.2, 'tri') * 0.3
put(filt(step, 300, 3000) * env(len(p), 0.3, 0.05), 0, 0.08, 0.15)
put(filt(noise(int(4.2 * SR)), 2000, 6000) * 0.4 * env(int(4.2 * SR), .3, .05), 0, 0.02, 0.15)  # fan hiss
park = tone(np.r_[np.linspace(700, 1300, 30), np.linspace(1300, 900, 10)], 1.0, 'square')
put(filt(park, 300, 3500) * env(len(park), .03, .08), 4.2, 0.035, 0.15)
put(filt(noise(int(.08 * SR)), 100, 1200) * np.exp(-np.arange(int(.08 * SR)) / SR * 50), 5.2, 0.35, 0.15)  # clunk

# ---- power surge: bulb buzz synced to the flicker, rumble, arcs, flashes --------------------------
s = idx(5.0, 7.9); ts = t[s]
bul = (h1(np.floor(ts * 11) + 3) > .5) * sm(seg(ts, 5, 5.4)); bul[(ts > 6.3) & (ts < 6.5)] = 1.4
hum = tone(100, len(ts) / SR, 'saw') * 0.6 + tone(200, len(ts) / SR, 'square') * 0.2
put(filt(hum, 80, 2500) * np.convolve(bul, np.ones(240) / 240, 'same'), 5.0, 0.12, -0.1)
rum = filt(noise(int(1.6 * SR)), 25, 140, 2) * sm(seg(np.arange(int(1.6 * SR)) / SR, 0, .9)) * env(int(1.6 * SR), 0, .7)
put(rum, 5.4, 0.6, 0)
def zap(d=.12, f0=3000):
    n = int(d * SR); x = filt(noise(n), f0 * .4, min(f0 * 2.5, 20000)) * np.exp(-np.arange(n) / SR * (8 / d))
    return x * (rng.random(n) > .3)
put(zap(.1), 5.75, 0.5, 0.1)
k = 5.9
while k < 7.9:  # electric arcs crackling
    put(zap(rng.uniform(.03, .12), rng.uniform(1500, 5000)), k, rng.uniform(.15, .45), rng.uniform(-.6, .6)); k += rng.uniform(.03, .14)
def boom(d=2.4, crack=0.6):
    n = int(d * SR); e = np.exp(-np.arange(n) / SR * 2.3)
    low = filt(noise(n), 25, 160, 2) * e * 3 + tone(np.linspace(70, 30, 50), d) * e * 0.6
    hi = filt(noise(n), 1000, 9000) * np.exp(-np.arange(n) / SR * 18) * crack
    return low + hi
put(boom(), 6.3, 0.9, 0)
put(boom(1.4, 0.4), 7.25, 0.45, 0.2)
lf = tone(np.geomspace(500, 2400, 40), 1.75) * np.sin(np.pi * np.linspace(0, 1, int(1.75 * SR)))  # spark of life
put(lf * (0.7 + 0.3 * np.sin(2 * np.pi * 40 * np.arange(len(lf)) / SR)), 7.25, 0.06, 0)
put(tone(np.geomspace(1200, 1800, 20), 1.75, 'tri') * np.sin(np.pi * np.linspace(0, 1, int(1.75 * SR))), 7.3, 0.03, -0.2)
pd = tone(np.geomspace(220, 35, 40), 0.9, 'saw') * env(int(.9 * SR), .01, .5)  # power-down at 7.9
put(filt(pd, 30, 1500), 7.9, 0.12, 0)

# ---- X wakes: headlights click on, wiggle squeaks ------------------------------------------------
def click(f=2500):
    n = int(.05 * SR); return filt(noise(n), f * .5, f * 2) * np.exp(-np.arange(n) / SR * 90)
def tink(f):
    n = int(.4 * SR); return tone(f, .4) * np.exp(-np.arange(n) / SR * 9)
for a, b, pan in ((10.0, 10.32, -0.25), (10.95, 11.18, 0.25)):
    put(click(), a, 0.9, pan); put(click(1800), b, 0.4, pan); put(tink(1760 if pan < 0 else 2093), b, 0.06, pan)
    put(filt(noise(int(.35 * SR)), 2000, 8000) * np.linspace(0, 1, int(.35 * SR)) ** 2 * env(int(.35 * SR), 0, .05), b - .1, 0.05, pan)
wp0 = 11.6
for kk in range(int((13.9 - 11.6) * 2.1 * 2)):  # rubber squeak each swing
    tt = wp0 + kk / (2.1 * 2) + 0.06; we = np.sin(np.pi * (tt - 11.6) / 2.3)
    if we <= 0.05: continue
    f0 = 900 + 250 * (kk % 2)
    sq = tone(f0 * (1 + 0.15 * np.sin(np.linspace(0, np.pi, 30))), .13, 'tri') * np.sin(np.pi * np.linspace(0, 1, int(.13 * SR)))
    put(filt(sq, 400, 4000), tt, 0.22 * we, 0.3 * (1 if kk % 2 else -1))

# ---- rocket: spool-up, fire (with the sputter at 15.55), fizzle, sad slide whistle --------------
sp = tone(np.geomspace(150, 1100, 40), 0.55, 'saw') * sm(np.linspace(0, 1, int(.55 * SR)))
put(filt(sp, 100, 4000), 14.6, 0.14, 0)
n = int(.85 * SR); tt = 15.1 + np.arange(n) / SR
fa = 1 - seg(tt, 15.1, 15.95); ff = (.55 + .45 * h1(np.floor(tt * 48))) * fa; ff[(tt > 15.55) & (tt < 15.65)] *= .2
ff = np.convolve(ff, np.ones(200) / 200, 'same')
roar = filt(noise(n), 60, 3000) * 1.0 + filt(noise(n), 3000, 9000) * 0.3
put(roar * ff, 15.1, 0.5, 0); put(filt(noise(int(.3 * SR)), 30, 200) * np.exp(-np.arange(int(.3 * SR)) / SR * 12), 15.1, 0.5, 0)
for tc in (15.62, 15.8, 15.93):  # coughs
    put(filt(noise(int(.09 * SR)), 80, 900) * np.exp(-np.arange(int(.09 * SR)) / SR * 40), tc, 0.35, 0)
put(filt(noise(int(1.2 * SR)), 300, 2500) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3) * 0.5, 15.95, 0.1, 0)  # fizz
slide = tone(np.r_[np.linspace(1100, 1150, 6), np.geomspace(1150, 260, 40)], 1.5) * env(int(1.5 * SR), .03, .25)
slide *= 1 + 0.08 * np.sin(2 * np.pi * 6 * np.arange(len(slide)) / SR)
put(slide, 15.95, 0.07, 0)

# ---- Blaze (left) and Shifter (right) roll in, land, honk-laugh ---------------------------------
for name, sd, ph, f0 in (('blaze', -1, 0.0, 55), ('shifter', 1, 0.37, 43)):
    n = int((23.0 - 17.7) * SR); tt = 17.7 + np.arange(n) / SR
    k = sm(seg(tt, 18, 19.9)); x = sd * (14 + (2.85 - 14) * k)
    vol = np.clip(1.6 / (1 + (np.abs(x) / 4) ** 2), 0, 1) * sm(seg(tt, 17.7, 18.1))
    rpm = f0 * (1 + 0.6 * np.gradient(k) * SR * 0.6)
    eng = tone(rpm, n / SR, 'saw') * 0.6 + tone(rpm * 0.5, n / SR, 'square') * 0.4
    eng = filt(eng * (1 + 0.3 * tone(rpm / 4, n / SR)), 30, 900)
    pan = np.clip(x / 8, -1, 1); th = (pan + 1) * np.pi / 4; g = 0.13 * vol
    a = int(17.7 * SR); L[a:a + n] += eng * g * np.cos(th); R[a:a + n] += eng * g * np.sin(th)
    put(filt(noise(int(.35 * SR)), 30, 250) * np.exp(-np.arange(int(.35 * SR)) / SR * 10), 19.95, 0.45, sd * 0.5)  # landing thud
    # one "HA" honk each time the car hops (bounce at 5.4 Hz from 20.2, offset by phase)
    kk = 0
    while True:
        th0 = 20.2 + (kk + 0.0) / 5.4 - ph * .4 + 0.02
        kk += 1
        if th0 < 20.25: continue
        if th0 > 22.95: break
        d = 0.11; hf = (330 if sd < 0 else 262) * (1.0 + 0.06 * (kk % 3 == 0))
        hn = (tone(hf, d, 'square') + 0.7 * tone(hf * 1.26, d, 'square')) * env(int(d * SR), .008, .04)
        hn *= 1 - 0.3 * np.linspace(0, 1, len(hn))
        put(filt(hn, 200, 3500), th0, 0.17 * sm(seg(np.array(th0), 20.2, 20.5)), sd * 0.55)

# ---- freeze frame at 23.0: record scratch, then a "wah-wah" sting --------------------------------
n = int(.32 * SR); sc = filt(noise(n), 400, 5000) * tone(np.r_[np.linspace(300, 1400, 20), np.linspace(1400, 200, 20)], .32, 'saw')
put(sc * env(n, .005, .08), 23.0, 0.8, 0)
def brass(f, d, wah=True):
    n = int(d * SR); x = tone(f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * np.arange(n) / SR)), d, 'saw')
    cut = 600 + 1800 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * np.arange(n) / SR - np.pi / 2)) if wah else 2000
    out = np.zeros(n); blk = 480
    for i in range(0, n, blk):  # time-varying low-pass for the mute "wah"
        c = cut[i] if wah else cut; out[i:i + blk] = filt(x[i:i + blk + 240], hi=c, order=1)[:min(blk, n - i)]
    return out * env(n, .03, .1)
for i, (f, d) in enumerate(((233.1, .38), (220.0, .38), (207.7, .38), (196.0, 1.5))):
    put(brass(f, d) + 0.5 * brass(f / 2, d), 23.35 + i * 0.4, 0.15, 0)
put(filt(noise(int(.6 * SR)), 30, 120) * np.exp(-np.arange(int(.6 * SR)) / SR * 6), 23.0, 0.25, 0)

# ---- master: gentle limit, fade out, write ------------------------------------------------------
mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.6, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep1_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
