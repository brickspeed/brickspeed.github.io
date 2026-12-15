# X: Born to Rocket · Episode 5 — synthesized sound track, synced to the beats in ep5.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep5_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 27.5
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep5.js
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

def pad(freqs, d, lo=200, hi=1800, det=.004):
    n = int(d * SR); s = np.zeros(n)
    for f in freqs:
        for dd in (-det, 0, det): s += tone(f * (1 + dd), d, 'saw') / 3
    return filt(s / len(freqs), lo, hi) * sm(np.linspace(0, 1, n) * 4) * sm((1 - np.linspace(0, 1, n)) * 3)
def pluck(f, d=.3):
    n = int(d * SR); return filt(tone(f, d, 'tri') * np.exp(-np.arange(n) / SR * 14), 80, 3000)
def cricket(start, dur, f=4400, g=.006, pan=.3):
    for k in np.arange(start, start + dur, .85):
        c = tone(f, .14) * (np.sin(2 * np.pi * 32 * np.arange(int(.14 * SR)) / SR) > 0) * env(int(.14 * SR), .01, .05); put(c, k + .1 * h1(k * 7), g, pan)
# ================= EP5 "Partners" =================
def diesel(prof, start, g, pan=0):
    n = len(prof); tb = np.arange(n) / SR; f = 32 * (0.7 + 0.8 * prof); ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sign(np.sin(ph)) * .6 + np.sin(ph * 2) * .4 + filt(noise(n), 40, 300) * .6
    s = filt(s, 25, 900) * (0.5 + 0.5 * prof) * (1 + .3 * np.sin(2 * np.pi * 7 * tb))
    put(s, start, g, pan)
def servo(d, f0, f1):
    n = int(d * SR); return filt(tone(np.linspace(f0, f1, 40), d, 'saw'), 200, 3000) * env(n, .03, .08)
def clang(f=420, d=1.2):
    n = int(d * SR); tb = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * m * tb) * np.exp(-tb * (3 + m)) for m in (1, 2.76, 5.4, 8.9)) / 3
    return s + filt(noise(n), 1500, 8000) * np.exp(-tb * 30) * .8
def kick(): n = int(.25 * SR); tb = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(np.geomspace(160, 45, n)) / SR) * np.exp(-tb * 14)
def snare(): n = int(.2 * SR); tb = np.arange(n) / SR; return (filt(noise(n), 1500, 7000) * .8 + np.sin(2 * np.pi * 190 * tb) * .4) * np.exp(-tb * 22)
# --- cold open: night track wind, rally engine, the claw
n = int(2.6 * SR); put(filt(noise(n), 200, 1600) * .03, 0, 1.0, -.2)
car_engine(np.r_[np.ones(int(1.4 * SR)) * .8, np.linspace(.9, 1.0, int(1.2 * SR))], 58, 0.0, .13, -.2)
diesel(np.ones(int(2.6 * SR)) * .5, 0.0, .18, .2)
put(servo(.55, 300, 140), .85, .12, 0); put(clang(380, 1.0), 1.4, .45, 0)
for k in range(5): put(horn(880 if k % 2 else 740, .1), 1.55 + k * .16, .05, -.1)          # Rally panics
put(servo(.9, 150, 420), 1.5, .1, 0)
for k in np.arange(1.5, 2.6, .07): put(filt(noise(int(.03 * SR)), 2000, 7000) * env(int(.03 * SR), .001, .02), k, .04, .3)   # chain rattle
put(boom(1.2, .5) * .6, 2.45, .35, 0)
# --- lair 2.6-6.4
put(filt(noise(int(3.8 * SR)), 40, 200) * .05, 2.6, 1.0, 0); put(tone(120, 3.8, 'saw') * .002, 2.6, 1.0, -.3)
put(pad([110, 165, 220], 2.0, 200, 2400), 2.6, .14, 0); put(brass(55, 1.2, wah=False), 2.6, .2, 0)       # title hit
car_engine(np.r_[np.ones(int(2.4 * SR)) * .2, np.linspace(.2, .9, int(.6 * SR)), np.linspace(.9, .6, int(.8 * SR))], 52, 2.6, .1, -.3)
car_engine(np.r_[np.ones(int(2.4 * SR)) * .2, np.linspace(.2, .8, int(.6 * SR)), np.linspace(.8, .6, int(.8 * SR))], 36, 2.6, .1, .3)
# --- the track 6.4-26.4
n = int(21 * SR); put(filt(noise(n), 300, 2500) * .025, 6.4, 1.0, 0)
prof = np.r_[np.ones(int(7.2 * SR)) * .75, np.linspace(.75, 1.0, int(.5 * SR)), np.ones(int(5.8 * SR)) * .8, np.linspace(.8, .2, int(3 * SR)), np.ones(int(4.6 * SR)) * .15]
car_engine(prof, 52, 6.4, .12, -.25); car_engine(prof * .95, 36, 6.4, .1, .25)
for k in np.arange(7.45, 8.9, .3): put(tone(1500 + 300 * ((k * 10) % 3), .07) * env(int(.07 * SR), .002, .03), k, .05, .3)   # scan blips
put(tone(np.geomspace(800, 1600, 30), .6) * env(int(.6 * SR), .05, .2), 8.3, .04, .3)
diesel(np.r_[np.ones(int(8.6 * SR)) * .7, np.linspace(.7, 1, int(1 * SR)), np.ones(int(2 * SR)), np.linspace(1, .2, int(2 * SR))], 9.0, .26, 0)
put(filt(tone(55, 1.6, 'saw') + tone(58.3, 1.6, 'saw'), 40, 900) * env(int(1.6 * SR), .05, .4), 9.05, .2, 0)   # the truck's horn
# action score 9.0-17.6: kick/snare 140 bpm + bass ostinato
beat = 60 / 140
for i in range(int((17.6 - 9.0) / (beat / 2))):
    tt = 9.0 + i * beat / 2
    if i % 4 == 0: put(kick(), tt, .45, 0)
    if i % 4 == 2: put(snare(), tt, .22, 0)
    put(pluck([55, 55, 65.4, 55, 73.4, 55, 65.4, 49][i % 8] * 2, .22), tt, .16, 0)
put(whoosh(1.4, 150, 3000), 10.5, .35, -.3); put(screech(.8, 1600, 800), 11.1, .12, -.3)
put(filt(noise(int(.7 * SR)), 2500, 9000) * np.exp(-np.arange(int(.7 * SR)) / SR * 5), 11.15, .12, -.3)          # scrape
for k in range(6): put(tone(1200 + 200 * k, .08) * env(int(.08 * SR), .003, .03), 12.35 + k * .14, .07, .3)   # lock-on
put(tone(2400, .5) * env(int(.5 * SR), .01, .2), 13.2, .05, .3)
put(tone(np.geomspace(150, 1200, 40), .35) * env(int(.35 * SR), .05, .05), 13.6, .08, 0)                     # spool
put(roar(1.2, 60, 6000, np.r_[np.linspace(0, 1, int(.15 * SR)), np.linspace(1, .6, int(1.05 * SR))]), 13.95, .42, 0)
put(whoosh(.8, 200, 6000), 14.2, .35, .2)
put(clang(300, 1.6), 15.0, .7, 0); put(boom(1.4, .4), 15.0, .6, 0); put(clang(640, .8), 15.08, .3, .3)
put(thud(.4, 90), 15.6, .8, .2); put(boing(220, .3), 15.65, .08, .2); put(thud(.4, 80), 15.85, .6, -.2)
for k in range(3): put(horn(880, .09) + horn(1108, .09), 16.3 + k * .2, .06, .3)                          # Rally: thanks!
put(pad([131, 165, 196, 262], 1.2, 300, 3000), 16.2, .12, 0)
# the claw glares, the truck roars off
put(tone(np.geomspace(90, 300, 30), .9) * env(int(.9 * SR), .05, .3), 17.6, .08, 0)
put(filt(tone(49, 1.4, 'saw') + tone(52, 1.4, 'saw'), 40, 700) * env(int(1.4 * SR), .05, .5), 17.7, .3, 0)
d = np.r_[np.linspace(1, .3, int(2.2 * SR))]; diesel(d, 18.0, .2, 0)
for k in np.arange(18.4, 19.8, .11): put(filt(noise(int(.05 * SR)), 1500, 6000) * env(int(.05 * SR), .002, .03), k, .03, .4 * np.sin(k * 6))   # paper flutter
# tension + resolve
put(pad([55, 65.4, 82.4], 6.0, 60, 700), 20.0, .2, 0)
put(brass(49, 1.8, wah=False) * .8, 22.2, .22, 0); put(boom(1.6, .2) * .6, 22.2, .3, 0)
put(tone(np.geomspace(120, 700, 30), .4) * env(int(.4 * SR), .05, .1), 24.3, .07, 0)
put(pad([98, 147, 196, 247], 2.4, 200, 3000), 24.6, .15, 0)
for i, (f, dd) in enumerate(((98, .22), (98, .22), (110, 1.6))):
    put(brass(f, dd, wah=False) + .6 * brass(f * 1.5, dd, wah=False), 26.4 + i * .28, .22, 0)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep5_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
