# X: Born to Rocket · Episode 6 — synthesized sound track, synced to the beats in ep6.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep6_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 33.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep6.js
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
# ================= EP6 "Wake Up, Blaze" =================
def snore(start, dur, f0=70, g=.05, pan=0):
    for k in np.arange(start, start + dur, 1.6):
        n = int(.9 * SR); tb = np.arange(n) / SR; s = filt(noise(n), 80, 600) * (np.sin(np.pi * tb / .9) ** 2) * (1 + .6 * np.sin(2 * np.pi * f0 * tb))
        put(s, k, g, pan)
def beeper(start, n, g=.04, pan=0):
    for k in range(n): put(tone(1200, .14, 'square') * env(int(.14 * SR), .005, .03), start + k * .28, g, pan)
# room tone + clock all the way through the workshop scenes
put(filt(noise(int(30.4 * SR)), 50, 300) * .02, 0, 1.0, 0)
for k in np.arange(.2, 30.4, 1.0): put(filt(noise(int(.02 * SR)), 2000, 6000) * env(int(.02 * SR), .001, .015), k, .04, -.4)
# --- hook: snoring Blaze, the claw creeping down, ominous drone
snore(0, 2.4, 60, .06, .1)
put(servo(1.2, 260, 120), 0, .12, 0); put(pad([49, 52, 73.4], 2.4, 50, 500), 0, .22, 0)
put(tone(np.geomspace(800, 1600, 30), .3) * env(int(.3 * SR), .01, .1), .3, .03, 0)
# X rockets in, skids
put(roar(1.0, 60, 6000, np.r_[np.linspace(.3, 1, int(.2 * SR)), np.linspace(1, .2, int(.8 * SR))]), 1.15, .3, -.4)
put(screech(.5, 1700, 900), 1.95, .1, -.2)
put(filt(tone(55, 2.2, 'saw') + tone(58, 2.2, 'saw'), 40, 500) * env(int(2.2 * SR), .1, .5), 2.2, .07, 0)       # claw hum
# Blaze turbo + the slam
put(whoosh(.5, 400, 7000), 4.4, .4, -.3); car_engine(np.r_[np.linspace(.4, 1, int(.2 * SR)), np.linspace(1, .3, int(.6 * SR))], 58, 4.4, .14, -.3)
put(clang(260, 1.4), 4.6, .7, 0); put(boom(1.2, .5), 4.6, .6, 0)
for k in range(8): put(filt(noise(int(.06 * SR)), 1500, 7000) * env(int(.06 * SR), .002, .04), 4.7 + k * .07, .06, (k % 3 - 1) * .5)
# Shifter snores, claw moves over
snore(5.2, 3.2, 50, .07, .3); put(servo(1.4, 140, 330), 5.6, .1, .2); put(servo(.6, 330, 200), 7.4, .08, .2)
# X bumps Shifter, the race, J-turns, reverse beepers
put(thud(.2, 140), 8.7, .5, .2); put(horn(523, .1), 8.75, .05, .2)
beat = 60 / 150
for i in range(int(2.0 / (beat / 2))):
    tt = 9.0 + i * beat / 2
    if i % 4 == 0: put(kick(), tt, .4, 0)
    if i % 4 == 2: put(snare(), tt, .2, 0)
car_engine(np.r_[np.linspace(.4, 1, int(.3 * SR)), np.ones(int(1.0 * SR)) * .9], 52, 9.0, .1, -.2)
car_engine(np.r_[np.linspace(.4, 1, int(.3 * SR)), np.ones(int(1.0 * SR)) * .9], 58, 9.0, .1, 0)
car_engine(np.r_[np.linspace(.4, 1, int(.3 * SR)), np.ones(int(1.0 * SR)) * .9], 40, 9.0, .1, .2)
for k, p in ((10.2, -.3), (10.25, 0), (10.32, .3)): put(screech(.35, 1800, 1000), k, .08, p)
beeper(10.5, 3, .035, -.2); beeper(10.56, 3, .03, .2)
# inside the box: muffled heartbeat, claw outside
for k in np.arange(11.2, 18.4, .62): put(thud(.16, 80), k, .35, 0)
put(filt(servo(2.6, 200, 240), 100, 900), 11.2, .1, 0)
notes = [110, 0, 116.5, 0, 110, 0, 123.5, 0]
for i in range(int((18.4 - 13.9) / .2)):
    tt = 13.9 + i * .2; f = notes[i % 8]
    if f: put(pluck(f * 2 * (1 + i / 60), .2), tt, .1 + i * .004, 0)
for k in (14.72, 15.76, 16.8): put(tone(np.geomspace(300, 900, 20), .5) * env(int(.5 * SR), .05, .2), k, .03, 0)   # rising "ah"s
# ACHOO -> box jumps, the claw clamps and lifts it away
put(thud(.3, 110), 18.5, .6, 0); put(boing(240, .35), 18.52, .1, 0)
put(clang(420, .9), 18.95, .45, 0); put(servo(.6, 150, 500), 19.0, .12, 0); put(whoosh(1.2, 200, 3000), 19.6, .3, .3)
# "...Sorry." - one cricket
for k in range(3):
    c = tone(4600, .12) * (np.sin(2 * np.pi * 34 * np.arange(int(.12 * SR)) / SR) > 0) * env(int(.12 * SR), .01, .04); put(c, 20.3 + k * .3, .03, .3)
# warm beat: partners?
put(pad([131, 165, 196], 7.0, 200, 2400), 21.4, .12, 0)
mel = [392, 0, 440, 494, 0, 440, 392, 0, 330, 0, 392, 0]
for i, f in enumerate(mel):
    if f: put(pluck(f, .35), 22.2 + i * .45, .1, .1)
put(thud(.15, 160), 28.0, .35, 0); put(horn(659, .08), 28.05, .04, 0)
# Hunter + the eyes in the dark
put(pad([49, 58.3, 73.4], 4.6, 50, 600), 28.6, .24, 0)
for i in range(16): put(brass(55 + 2 * i, .4, wah=False) * .5, 30.6 + i * .1, .05, (i % 3 - 1) * .4)
for i, (f, dd) in enumerate(((98, .22), (98, .22), (92.5, 1.4))):
    put(brass(f, dd, wah=False) + .6 * brass(f * 1.5, dd, wah=False), 32.0 + i * .28, .22, 0)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep6_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
