# X: Born to Rocket · Episode 3 — synthesized sound track, synced to the beats in ep3.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep3_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 38.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep3.js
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

# ---- WORKSHOP (0-5.6): X revs his booster, the rivals grin, flash, drive off --------------------------
room = filt(noise(int(5.8 * SR)), 60, 400) * 0.02
put(room, 0, 1.0, 0)
for a, b in ((.25, .55), (.75, 1.05), (1.15, 1.6)):
    n = int((b - a) * SR); m = np.sin(np.pi * np.linspace(0, 1, n)) ** .7
    put(roar(b - a, 50, 3500, m), a, 0.55, -0.2); put(thud(.25, 140), a, 0.35, -0.2)
idle = np.ones(int(4.4 * SR)) * .25; car_engine(idle, 46, 0, 0.08, 0.4); car_engine(idle * .9, 40, 0, 0.07, 0.6)
for k in range(5): put(horn(330 if k % 2 else 262, .09), 2.02 + k * .11, 0.06, 0.5)       # honk-chuckle
for a in (3.0, 3.2, 3.4, 3.6): put(click(1400), a, 0.5, 0.5)
pr = np.r_[np.linspace(.25, 1, int(.6 * SR)), np.ones(int(.8 * SR))]; car_engine(pr, 46, 4.3, 0.22, 0.6); car_engine(pr, 40, 4.45, 0.2, 0.3)
put(roar(1.0, 60, 3000, np.linspace(0, 1, int(1.0 * SR))), 4.6, 0.3, -0.1)
put(whoosh(.5, 300, 6000), 5.2, 0.5, 0)

# ---- TRACK: night ambience, arrival, crowd moments, countdown --------------------------------------------
amb = filt(noise(int(32.4 * SR)), 80, 600) * .03 + filt(noise(int(32.4 * SR)), 2000, 7000) * .006
put(amb, 5.6, 1.0, 0)
arr = np.r_[np.linspace(.75, .35, int(5.2 * SR)), np.ones(int(3.8 * SR)) * .22]
car_engine(arr, 44, 5.6, 0.12, -0.2); car_engine(arr, 46, 5.7, 0.11, 0.3); car_engine(arr, 40, 5.8, 0.11, 0.0)
put(whoosh(.6, 200, 4000), 7.35, 0.4, 0.3); put(thud(.4, 200), 8.33, 0.7, 0.3)            # Techno flip
for k in range(4): put(horn(523 if k % 2 else 440), 8.05 + k * .2, 0.07, 0.4 * (1 if k % 2 else -1))   # Glider + Rally
for k in range(6): put(horn(196, .1) + horn(247, .1) * .7, 8.85 + k * .185, 0.07, 0.3)      # Bomber laughs
for k in range(5): put(tone(1200 + 180 * k, .08) * env(int(.08 * SR), .003, .03), 9.95 + k * .2, 0.05, -0.3)   # Hunter lock-on beeps
put(tone(55, 1.2, 'saw') * env(int(1.2 * SR), .1, .5), 9.9, 0.1, 0)
for k in range(8): put(roar(.22, 50, 2500, np.sin(np.pi * np.linspace(0, 1, int(.22 * SR)))), 11.2 + k * .42, 0.25, (k % 3 - 1) * .4)   # revs on the grid
for a in (12.6, 13.3, 14.0): put(tone(440, .22) * env(int(.22 * SR), .005, .05), a, 0.25, 0)
put(tone(880, .6) * env(int(.6 * SR), .005, .2), 14.6, 0.3, 0)

# ---- THE RACE (14.6-36): engines follow the speed, beat underneath ----------------------------------------
n = int((36.0 - 14.6) * SR); tt = 14.6 + np.arange(n) / SR
sp = sm(seg(tt, 14.6, 16.4)) * (1 - .4 * (sm(seg(tt, 17.4, 17.9)) * (1 - sm(seg(tt, 19.4, 19.9))) + sm(seg(tt, 21.4, 21.9)) * (1 - sm(seg(tt, 23.4, 23.9))) + sm(seg(tt, 25.4, 25.9)) * (1 - sm(seg(tt, 27.4, 27.9)))))
car_engine(sp, 52, 14.6, 0.16, -0.25)      # Blaze
car_engine(sp * .97, 48, 14.6, 0.15, 0.25)  # Shifter
car_engine(sp * .95, 44, 14.6, 0.12, 0.0)   # X (his rocket takes over later)
put(screech(.7), 14.6, 0.2, 0)
put(screech(1.8, 1500, 900), 18.2, 0.3, 0.3); put(screech(1.2, 1300, 800), 18.8, 0.22, -0.3)        # hairpin 1
n2 = int(1.5 * SR); put(roar(1.5, 300, 7000, np.minimum(1, np.arange(n2) / SR / .1) * np.clip((1.5 - np.arange(n2) / SR) / .2, 0, 1)), 20.0, 0.3, -0.2)    # TURBO
put(whoosh(.6, 600, 8000), 20.0, 0.4, -0.2)
n3 = int(.7 * SR); put(filt(noise(n3), 1500, 7000) * (1 + .6 * np.sin(np.arange(n3) / SR * 2 * np.pi * 23)), 22.75, 0.12, 0)   # door to door scrape
for a in (22.8, 23.05, 23.3): put(thud(.15, 400), a, 0.4, 0)
put(screech(1.6, 1400, 900), 21.8, 0.2, 0.2); put(screech(1.6, 1500, 950), 25.8, 0.2, 0.3)
put(filt(tone(np.geomspace(150, 1600, 60), 1.25, 'saw') * sm(np.linspace(0, 1, int(1.25 * SR))), 100, 6000), 23.6, 0.2, 0)   # spool
n4 = int(2.4 * SR); e4 = np.exp(-np.arange(n4) / SR * 2.3)
put(filt(noise(n4), 25, 160, 2) * e4 * 3 + filt(noise(n4), 1000, 9000) * np.exp(-np.arange(n4) / SR * 18) * .6, 24.85, 0.5, 0)   # IGNITION
n5 = int((36.0 - 24.85) * SR); t5 = np.arange(n5) / SR
put(roar(36.0 - 24.85, 50, 4500, (.8 + .2 * np.sin(t5 * 90)) * np.minimum(1, t5 / .05)), 24.85, 0.55, 0)
put(whoosh(.8, 500, 7000), 26.4, 0.4, 0.4); put(whoosh(.8, 500, 7000), 29.0, 0.35, -0.3)
n6 = int(1.4 * SR); put(roar(1.4, 300, 7000, np.minimum(1, np.arange(n6) / SR / .1) * np.clip((1.4 - np.arange(n6) / SR) / .2, 0, 1)), 29.6, 0.28, -0.3)   # turbo again
n7 = int(5.8 * SR); t7 = np.arange(n7) / SR; heat = sm(seg(t7, 0, 2.4))
put(filt(noise(n7), 2500, 9000) * heat * (np.random.default_rng(3).random(n7) > .7) * .8, 30.2, 0.14, 0)      # sizzle / crackle
for k in range(int(5.6 / .32)): put(tone(1760, .12, 'square') * env(int(.12 * SR), .003, .03), 30.4 + k * .32, 0.03 + .03 * min(1, k / 6), 0.2)   # overheat alarm
n8 = int(.6 * SR); put(filt(noise(n8), 1500, 7000) * (1 + .6 * np.sin(np.arange(n8) / SR * 2 * np.pi * 19)), 33.2, 0.1, 0)
for k in range(8): put(horn([392, 440, 523, 587][k % 4], .14), 34.0 + k * .13, 0.06, (k % 3 - 1) * .6)   # crowd horns
put(filt(noise(int(3 * SR)), 400, 6000) * np.linspace(0, 1, int(3 * SR)) ** 2, 33.0, 0.18, 0)                   # riser to the line
# driving beat 14.6-36 (140 bpm)
bt = 60 / 140; kick = np.sin(2 * np.pi * np.cumsum(np.geomspace(120, 45, int(.22 * SR))) / SR) * np.exp(-np.arange(int(.22 * SR)) / SR * 15)
k = 14.6
while k < 35.9:
    put(kick, k, 0.22, 0); put(filt(noise(int(.05 * SR)), 6000, 12000) * np.exp(-np.arange(int(.05 * SR)) / SR * 70), k + bt / 2, 0.06, 0.2)
    k += bt
# freeze sting
for i, (f, d) in enumerate(((98, .22), (98, .22), (87.3, 1.8))):
    put(brass(f, d, wah=False) + .6 * brass(f * 1.5, d, wah=False) + filt(noise(int(d * SR)), 30, 120) * np.exp(-np.arange(int(d * SR)) / SR * 6), 36.0 + i * .28, 0.28, 0)

# ---- master --------------------------------------------------------------------------------------
mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep3_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
