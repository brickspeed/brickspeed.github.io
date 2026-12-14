# X: Born to Rocket · Episode 4 — synthesized sound track, synced to the beats in ep4.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep4_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 46.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep4.js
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

# ================= EP4 "The Hunter's Trail" =================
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
# --- workshop 0-9: room tone, faint clock, crickets through the window
put(filt(noise(int(9.2 * SR)), 50, 300) * .02, 0, 1.0, 0)
for k in np.arange(.3, 9, 1.0): put(filt(noise(int(.02 * SR)), 2000, 6000) * env(int(.02 * SR), .001, .015), k, .05, -.4)   # clock tick
cricket(0, 9, 4300, .004, .5)
# box scrape + cardboard creak as X noses out
put(filt(noise(int(1.4 * SR)), 300, 1800) * sm(np.linspace(0, 1, int(1.4 * SR)) * 3) * (1 - np.linspace(0, 1, int(1.4 * SR))), .2, .12, -.2)
# X idle, rev, dash, ramp climb
prof = np.r_[np.ones(int(5.4 * SR)) * .2, np.linspace(.2, .55, int(.9 * SR)), np.linspace(.6, 1.0, int(.6 * SR)), np.ones(int(.7 * SR)) * .95, np.linspace(.8, .7, int(1.4 * SR))]
car_engine(prof, 52, 0.0, .11, 0)
put(whoosh(.6, 300, 4000), 6.4, .25, -.5); put(whoosh(.5, 300, 4000), 7.0, .2, .5)
for k in range(6): put(thud(.08, 160 + 20 * k), 7.75 + k * .2, .1, 0)                       # ruler ticks under the wheels
# --- outside 9-14: wind, window hum, the look down, booster launch
n = int((14.2 - 9) * SR); gust = .5 + .5 * np.sin(np.linspace(0, 7, n)) * np.sin(np.linspace(0, 3.1, n))
put(filt(noise(n), 200, 1800) * gust * .05, 9.0, 1.0, -.3); put(filt(noise(n), 400, 3000) * gust[::-1] * .03, 9.0, 1.0, .3)
put(tone(np.geomspace(300, 120, 40), 1.4) * env(int(1.4 * SR), .3, .6) * .5, 10.7, .05, 0)       # vertigo dip
put(tone(np.geomspace(120, 900, 40), .7) * env(int(.7 * SR), .05, .1), 12.2, .07, 0)              # spool-up
put(roar(1.4, 60, 6000, np.r_[np.linspace(0, 1, int(.2 * SR)), np.linspace(1, .5, int(1.2 * SR))]), 12.8, .35, 0)
put(whoosh(1.2, 200, 6000), 12.9, .35, .4)
put(thud(.5, 70), 14.0, 1.0, 0); put(filt(noise(int(.8 * SR)), 200, 2000) * np.exp(-np.arange(int(.8 * SR)) / SR * 5), 14.02, .25, 0)
# --- garden 14-21: crickets, frogs, firefly sparkles, sneaking pizzicato
cricket(14, 8, 4600, .008, -.4); cricket(14.4, 8, 3900, .006, .5)
for k in (15.2, 17.8, 19.9): put(filt(tone(np.r_[np.geomspace(180, 120, 30)], .25, 'saw'), 100, 900) * env(int(.25 * SR), .01, .1), k, .05, .6)   # frog
for k in np.arange(14.5, 21, .55): put(tone(2600 + 900 * h1(k), .25) * np.exp(-np.arange(int(.25 * SR)) / SR * 16), k, .012, (h1(k * 3) - .5))
notes = [110, 0, 131, 0, 147, 0, 131, 123, 110, 0, 165, 0, 147, 0, 131, 0]
for i, f in enumerate(notes * 3):
    tt = 15.4 + i * .17
    if f and tt < 21.0: put(pluck(f * 2), tt, .13, .2)
car_engine(np.r_[np.ones(int(7 * SR)) * .3], 50, 14.2, .06, 0)
# --- lair 21-46: room tone, lamp buzz, radar pings, the drone score
n = int(25 * SR); put(filt(noise(n), 40, 200) * .05 + tone(100, 25) * .004, 21.0, 1.0, 0)
put(tone(120, 25, 'saw') * .002, 21.0, 1.0, -.3)                                                  # lamp buzz
for k in np.arange(21.3, 44.4, 1.25): put(tone(1320, .12) * np.exp(-np.arange(int(.12 * SR)) / SR * 30), k, .02, .5)
put(pad([55, 82.4, 110], 6.0, 80, 900), 21.0, .22, 0)
put(pad([110, 131, 165, 220], 2.4, 200, 2600), 25.45, .16, 0)                                    # "that's ME" sting chord
put(brass(73.4, 1.6, wah=False) * .7, 25.45, .18, 0)
# Hunter: eye power-on, bass hit
put(tone(np.geomspace(200, 1600, 30), .5) * env(int(.5 * SR), .02, .2), 27.3, .05, .3); put(thud(.6, 55), 27.3, .7, 0)
put(pad([49, 73.4, 98, 116.5], 6.0, 60, 700), 27.3, .26, 0)
# X spin + jump
put(screech(.4, 1800, 900), 29.4, .1, 0); put(boing(260, .3), 29.45, .08, 0); put(thud(.25, 120), 29.95, .4, 0)
# Hunter rolls in
car_engine(np.r_[np.linspace(.15, .5, int(1 * SR)), np.linspace(.5, .2, int(1.2 * SR))], 34, 31.2, .16, .3)
# laser on + hum
put(zap(.25, 2500), 33.9, .2, 0); put(filt(tone(150, 4.6, 'saw') * (1 + .3 * tone(31, 4.6)), 100, 3000) * sm(np.linspace(0, 1, int(4.6 * SR)) * 6) * sm((1 - np.linspace(0, 1, int(4.6 * SR))) * 6), 33.9, .03, 0)
# THE COLLECTOR: low hit + thunder rumble
put(boom(3.0, .2), 35.05, .55, 0); put(brass(55, 2.2, wah=False) + .6 * brass(82.4, 2.2, wah=False), 35.05, .25, 0)
# tension ostinato under "your rocket is next"
for i in range(26):
    tt = 36.9 + i * .2
    if tt < 42.2: put(pluck([55, 55, 65.4, 55][i % 4] * 2, .25), tt, .2 * (.6 + .4 * i / 26), 0)
for k in np.arange(40.4, 42.2, .5): put(thud(.18, 75), k, .5, 0)                                      # heartbeat
put(pad([55, 65.4, 82.4], 3.0, 60, 600), 41.6, .2, 0)
# freeze sting
for i, (f, d) in enumerate(((98, .22), (98, .22), (87.3, 1.6))):
    put(brass(f, d, wah=False) + .6 * brass(f * 1.5, d, wah=False) + filt(noise(int(d * SR)), 30, 120) * np.exp(-np.arange(int(d * SR)) / SR * 6), 44.6 + i * .28, 0.22, 0)

mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep4_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
