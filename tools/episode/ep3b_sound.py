# X: Born to Rocket · Episode 3 (path B) — synthesized sound track, synced to the beats in ep3b.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep3b_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 26.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep3b.js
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
def zap(d=.12, f0=3000):
    n = int(d * SR); x = filt(noise(n), f0 * .4, min(f0 * 2.5, 20000)) * np.exp(-np.arange(n) / SR * (8 / d))
    return x * (rng.random(n) > .3)
def boom(d=2.4, crack=0.6):
    n = int(d * SR); e = np.exp(-np.arange(n) / SR * 2.3)
    low = filt(noise(n), 25, 160, 2) * e * 3 + tone(np.linspace(70, 30, 50), d) * e * 0.6
    hi = filt(noise(n), 1000, 9000) * np.exp(-np.arange(n) / SR * 18) * crack
    return low + hi

# ---- X wakes: headlights click on, wiggle squeaks ------------------------------------------------
def click(f=2500):
    n = int(.05 * SR); return filt(noise(n), f * .5, f * 2) * np.exp(-np.arange(n) / SR * 90)
def tink(f):
    n = int(.4 * SR); return tone(f, .4) * np.exp(-np.arange(n) / SR * 9)
def brass(f, d, wah=True):
    n = int(d * SR); x = tone(f * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * np.arange(n) / SR)), d, 'saw')
    cut = 600 + 1800 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * np.arange(n) / SR - np.pi / 2)) if wah else 2000
    out = np.zeros(n); blk = 480
    for i in range(0, n, blk):  # time-varying low-pass for the mute "wah"
        c = cut[i] if wah else cut; out[i:i + blk] = filt(x[i:i + blk + 240], hi=c, order=1)[:min(blk, n - i)]
    return out * env(n, .03, .1)

def thud(d=.35, f=200):
    n = int(d * SR); return filt(noise(n), 30, f) * np.exp(-np.arange(n) / SR * (3 / d))
def whoosh(d=.4, lo=400, hi=5000):
    n = int(d * SR); return filt(noise(n), lo, hi) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def boing(f0=300, d=.3):
    return tone(f0 * (1 + .8 * np.sin(np.linspace(0, np.pi, 40))) , d, 'sine') * env(int(d * SR), .005, .15) * (1 + .3 * tone(18, d))
def squeak(f0=1000, d=.12):
    return filt(tone(f0 * (1 + .15 * np.sin(np.linspace(0, np.pi, 30))), d, 'tri') * np.sin(np.pi * np.linspace(0, 1, int(d * SR))), 400, 4000)
def roar(d, lo=60, hi=3000, mod=None):
    n = int(d * SR); x = filt(noise(n), lo, hi) + .3 * filt(noise(n), 3000, 9000)
    return x * (mod if mod is not None else 1)
def engine(d, f, pan_from, pan_to, start, gain):
    n = int(d * SR); tt = np.arange(n) / SR
    e = tone(f, d, 'saw') * .6 + tone(f * .5, d, 'square') * .4; e = filt(e * (1 + .35 * tone(f / 4, d)), 30, 900)
    a = int(start * SR); b = min(N, a + n); pn = np.linspace(pan_from, pan_to, n)[:b - a]; th = (pn + 1) * np.pi / 4
    vol = np.minimum(1, tt / .4)[:b - a] * gain
    L[a:b] += e[:b - a] * vol * np.cos(th); R[a:b] += e[:b - a] * vol * np.sin(th)


def horn(f, d=.18):
    return filt((tone(f, d, 'square') + .6 * tone(f * 1.26, d, 'square')) * env(int(d * SR), .006, .05), 250, 3500)
def screech(d, f0=1600, f1=1100):
    n = int(d * SR); tt = np.arange(n) / SR
    x = tone(np.linspace(f0, f1, 40), d, 'saw') * .35 + filt(noise(n), 1500, 6000)
    return filt(x * (1 + .4 * np.sin(tt * 2 * np.pi * 11)), 700, 7000) * env(n, .03, .15)
def car_engine(prof, f0, start, gain, pan):
    """prof: speed 0..1 per sample from start; pitch and loudness follow it"""
    n = len(prof); f = f0 * (0.55 + 1.25 * prof) * (1 + .03 * np.sin(np.arange(n) / SR * 2 * np.pi * 7))
    d = n / SR; e = tone(f, d, 'saw') * .55 + tone(f * .5, d, 'square') * .35 + tone(f * 2.01, d, 'saw') * .12
    e = filt(e * (1 + .25 * tone(f / 3, d)), 40, 2600) * (.35 + .65 * prof)
    put(e, start, gain, pan)

# ---- night ambience -------------------------------------------------------------------------------------
put(filt(noise(N), 60, 400) * 0.02 + filt(noise(N), 1500, 5000) * 0.003, 0, 1.0, 0)
for k in np.arange(0.4, 24.4, 1.1):
    c = tone(4300, .16) * (np.sin(2 * np.pi * 30 * np.arange(int(.16 * SR)) / SR) > 0) * env(int(.16 * SR), .01, .05); put(c, k, 0.004, -0.5)
# rivals idling, creeping in (1.5-4.2)
idle = np.r_[np.ones(int(1.5 * SR)) * .25, np.linspace(.25, .45, int(1.4 * SR)), np.linspace(.45, .25, int(1.3 * SR)), np.ones(int(11.2 * SR)) * .22]
car_engine(idle, 46, 0, 0.09, 0.5); car_engine(idle * .95, 40, 0, 0.08, 0.7)
# ---- panic ------------------------------------------------------------------------------------------------
for k in range(4): put(thud(.18, 90), .1 + k * .38, 0.5, 0)                      # heartbeat
put(whoosh(.35, 600, 5000), 1.6, 0.3, -0.2)
# reversing beeper + cardboard thump
for k in range(4): put(tone(1150, .16, 'square') * env(int(.16 * SR), .005, .03), 3.0 + k * .32, 0.035, -0.3)
put(squeak(700, .25), 3.05, 0.06, 0); put(filt(noise(int(.3 * SR)), 60, 500) * np.exp(-np.arange(int(.3 * SR)) / SR * 14), 4.3, 0.9, -0.3)
# sneaky pizzicato while they look closer (6.0-10.8)
notes = [110, 0, 131, 0, 110, 0, 98, 104, 110, 0, 131, 0, 147, 0, 131, 123]
for i, f in enumerate(notes * 2):
    tt0 = 6.0 + i * .15
    if f and tt0 < 10.75: put(filt(tone(f * 2, .14, 'tri') * np.exp(-np.arange(int(.14 * SR)) / SR * 22), 80, 2000), tt0, 0.12, 0.2)
# Shifter circling: engine pans across
pr = np.r_[np.linspace(.25, .5, int(1.4 * SR)), np.linspace(.5, .3, int(1.4 * SR))]
n = len(pr); tb = np.arange(n) / SR; e = filt(tone(40 * (0.55 + 1.25 * pr), n / SR, 'saw') * .55, 40, 2400) * (.35 + .65 * pr)
a = int(7.6 * SR); pn = np.sin(np.linspace(0, 2.4, n)); th = (pn + 1) * np.pi / 4; L[a:a + n] += e * .14 * np.cos(th); R[a:a + n] += e * .14 * np.sin(th)
# innocent honk-whistle
for i, f in enumerate([784, 659, 784, 880, 784]): put(horn(f, .14), 9.35 + i * .26, 0.05, 0)
# HICCUP
put(thud(.2, 300), 10.86, 0.8, -0.2); put(roar(.4, 200, 6000, np.sin(np.pi * np.linspace(0, 1, int(.4 * SR)))), 10.86, 0.35, -0.2)
put(filt(noise(int(2.2 * SR)), 2500, 9000) * np.exp(-np.arange(int(2.2 * SR)) / SR * 1.2) * (np.random.default_rng(5).random(int(2.2 * SR)) > .75), 10.95, 0.1, -0.2)   # crackle
put(boing(500, .2), 10.9, 0.05, 0)
# awkward silence: one cricket, close
for k in range(3):
    c = tone(4600, .12) * (np.sin(2 * np.pi * 34 * np.arange(int(.12 * SR)) / SR) > 0) * env(int(.12 * SR), .01, .04); put(c, 12.5 + k * .28, 0.03, 0.3)
# they laugh, then roll away
for k in range(8): put(horn(330 if k % 2 else 262, .1) + horn(220, .1) * .5, 14.05 + k * .19, 0.07, 0.4 * (1 if k % 2 else -1))
car_engine(np.r_[np.linspace(.3, .9, int(.8 * SR)), np.linspace(.9, .3, int(1.6 * SR))], 46, 15.4, 0.16, 0.5)
car_engine(np.r_[np.linspace(.3, .9, int(.8 * SR)), np.linspace(.9, .3, int(1.6 * SR))], 40, 15.6, 0.14, 0.7)
# relief: deflate
put(tone(np.geomspace(700, 180, 40), .9) * env(int(.9 * SR), .02, .3), 17.15, 0.06, 0); put(filt(noise(int(.9 * SR)), 300, 2500) * env(int(.9 * SR), .05, .4), 17.15, 0.05, 0)
# HUNTER: drone, eye power-on, lock-on beeps, laser hum, gulp
n = int((26 - 18.8) * SR); tb = np.arange(n) / SR
dr = (tone(55, n / SR, 'saw') * .5 + tone(58.3, n / SR, 'saw') * .4) * sm(seg(tb, 0, 1.5)) * (1 + .6 * sm(seg(tb, 2, 5.8)))
put(filt(dr, 30, 400), 18.8, 0.12, 0)
put(tone(np.geomspace(200, 1800, 30), .5) * env(int(.5 * SR), .02, .2), 18.9, 0.04, 0.3)
for k in range(5): put(tone(1200 + 180 * k, .08) * env(int(.08 * SR), .003, .03), 20.95 + k * .16, 0.06, 0.3)
put(filt(tone(120, 3.6, 'saw') * (1 + .3 * tone(30, 3.6)), 100, 3000) * sm(np.linspace(0, 1, int(3.6 * SR))), 21.0, 0.02, 0)
put(tone(np.geomspace(900, 300, 20), .25) * env(int(.25 * SR), .01, .08), 22.0, 0.07, -0.1)
# freeze sting
for i, (f, d) in enumerate(((98, .22), (98, .22), (87.3, 1.6))):
    put(brass(f, d, wah=False) + .6 * brass(f * 1.5, d, wah=False) + filt(noise(int(d * SR)), 30, 120) * np.exp(-np.arange(int(d * SR)) / SR * 6), 24.6 + i * .28, 0.22, 0)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep3b_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
