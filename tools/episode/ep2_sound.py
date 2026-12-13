# X: Born to Rocket · Episode 2 — synthesized sound track, synced to the beats in ep2.js (26 s, 48 kHz stereo).
# Every cue uses the same times (and the same h1() flicker hash) as EP.render(t), so it lines up frame-exactly.
# Usage: python3 ep2_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR, DUR = 48000, 26.0
N = int(SR * DUR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def h1(n):  # same hash as ep2.js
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

# ---- night: room tone, crickets outside, the rivals snoring (right) -------------------------------
room = filt(noise(N), 60, 400) * 0.02 + filt(noise(N), 1500, 5000) * 0.003
put(room * (1 - 0.5 * sm(seg(t, 24.0, 24.2))), 0, 1.0, 0)
for k in np.arange(0.3, 24, 0.9):  # cricket chirps through the window
    c = tone(4300, .18, 'sine') * (np.sin(2 * np.pi * 30 * np.arange(int(.18 * SR)) / SR) > 0) * env(int(.18 * SR), .01, .05)
    put(c, k + 0.07 * np.sin(k * 3), 0.006 if k < 15 else 0.003, -0.4)
snore_t = t[idx(0, 20.0)]; br = 0.5 + 0.5 * np.sin(snore_t * 2.1)
sn = filt(noise(len(snore_t)), 60, 260) * br ** 3 + tone(70, len(snore_t) / SR, 'saw') * 0.15 * br ** 4
put(filt(sn, 40, 600) * (1 - seg(snore_t, 19.8, 20.0)), 0, 0.3, 0.55)

# ---- X wakes: headlight clicks, little look-around squeaks ----------------------------------------
for a, pan in ((1.9, -0.2), (2.2, 0.2)):
    put(click(), a, 0.6, pan); put(click(1800), a + .2, 0.5, pan); put(tink(1760 if pan < 0 else 2093), a + .2, 0.05, pan)
for a in (2.5, 2.9, 3.3, 4.5): put(squeak(1100), a, 0.06, 0)

# ---- printer boots, moves, prints the booster, done chime -----------------------------------------
put(tone(880, .12) * env(int(.12 * SR), .005, .05), 4.85, 0.06, 0.2); put(tone(1320, .18) * env(int(.18 * SR), .005, .08), 5.0, 0.06, 0.2)
put(filt(noise(int(3.4 * SR)), 2000, 6000) * env(int(3.4 * SR), .4, .3), 4.9, 0.012, 0.2)  # fan
mv = tone(np.r_[np.linspace(900, 1300, 20), np.linspace(1300, 700, 20)], .8, 'square'); put(filt(mv, 300, 3500) * env(len(mv), .03, .1), 4.9, 0.08, 0.1)
pr = np.zeros(int(1.5 * SR)); rr = np.random.default_rng(9); k = 0
while k < len(pr):
    d = int(rr.uniform(.06, .16) * SR); pr[k:k + d] = rr.choice([520, 610, 700, 820, 940]); k += d
st = tone(pr, 1.5, 'square') * .5 + tone(pr * 2, 1.5, 'tri') * .3
put(filt(st, 300, 3000) * env(len(pr), .05, .05), 6.4, 0.06, 0.0)
put(filt(noise(int(1.5 * SR)), 3000, 8000) * 0.5, 6.4, 0.008, 0.0)  # hot extrusion hiss
for i, f in enumerate((1568, 2093, 2637)): put(tone(f, .5) * np.exp(-np.arange(int(.5 * SR)) / SR * 6), 7.85 + i * .08, 0.05, 0)  # sparkle
put(zap(.2, 4000), 7.85, 0.15, 0)
put(tone(1046, .15) * env(int(.15 * SR), .005, .06), 8.0, 0.06, .2); put(tone(1568, .3) * env(int(.3 * SR), .005, .15), 8.12, 0.06, .2)

# ---- X loves it: pop, wiggle squeaks ---------------------------------------------------------------
put(boing(320, .35), 8.05, 0.12, 0)
for k in range(6): put(squeak(950 + 220 * (k % 2)), 8.65 + k / 6, 0.07, .3 * (1 if k % 2 else -1))

# ---- the jump down ----------------------------------------------------------------------------------
put(whoosh(.75, 300, 4000), 10.0, 0.18, 0); put(boing(200, .25), 10.0, 0.05, 0)
put(thud(.45, 220), 10.8, 1.2, 0); put(squeak(700, .18), 10.82, 0.1, 0)
put(filt(noise(int(.25 * SR)), 1500, 5000) * env(int(.25 * SR), .02, .1), 10.82, 0.05, 0)  # tyre turn

# ---- test 1: cough --------------------------------------------------------------------------------
for tc in (11.6, 11.7, 11.78): put(filt(noise(int(.1 * SR)), 80, 900) * np.exp(-np.arange(int(.1 * SR)) / SR * 40), tc, 1.0, 0.2)
put(filt(noise(int(1.0 * SR)), 300, 2500) * np.exp(-np.arange(int(1.0 * SR)) / SR * 4) * .4, 11.85, 0.1, .2)

# ---- test 2: medium burn + jolt ---------------------------------------------------------------------
n = int(.6 * SR); tt = 12.7 + np.arange(n) / SR; m = .7 + .3 * h1(np.floor(tt * 48)); m = np.convolve(m, np.ones(200) / 200, 'same')
put(roar(.6, 60, 2500, m * env(n, .02, .1)), 12.7, 0.3, 0.2); put(thud(.3, 120), 12.7, 0.4, 0)
put(filt(noise(int(.35 * SR)), 1500, 5000) * env(int(.35 * SR), .01, .15) * (1 + .5 * tone(60, .35)), 12.75, 0.12, 0)  # tyre chirp

# ---- brace + spool-up -----------------------------------------------------------------------------
sp = tone(np.geomspace(120, 1400, 60), 1.55, 'saw') * sm(np.linspace(0, 1, int(1.55 * SR)))
put(filt(sp, 100, 5000), 13.9, 0.2, 0); put(filt(noise(int(1.55 * SR)), 30, 150) * np.linspace(0, 1, int(1.55 * SR)) ** 2, 13.9, 0.6, 0)

# ---- FULL ROCKET: ignition boom, roar, then brakes, skid and spin --------------------------------
n = int(2.4 * SR); e = np.exp(-np.arange(n) / SR * 2.3)
put(filt(noise(n), 25, 160, 2) * e * 3 + filt(noise(n), 1000, 9000) * np.exp(-np.arange(n) / SR * 18) * .6, 15.45, 0.4, 0)
n = int(1.25 * SR); tt = np.arange(n) / SR; m = (.8 + .2 * np.sin(tt * 90)) * np.minimum(1, tt / .05) * np.clip((1.25 - tt) / .12, 0, 1)
put(roar(1.25, 50, 4000, m), 15.45, 0.85, 0)
put(whoosh(1.2, 600, 7000), 15.6, 0.25, -0.3)
n = int(1.2 * SR); tt = np.arange(n) / SR
scr = (tone(np.linspace(1700, 900, 40), 1.2, 'saw') * .4 + filt(noise(n), 1200, 5000)) * np.clip(1 - tt / 1.2, 0, 1) ** .7 * (1 + .4 * np.sin(tt * 2 * np.pi * 9))
put(filt(scr, 600, 6000) * env(n, .02, .1), 16.62, 0.22, -0.2)
put(thud(.4, 180), 17.8, 0.5, 0); put(squeak(600, .2), 17.85, 0.08, 0)

# ---- celebration: three hops + happy horn ------------------------------------------------------------
for k in range(3): put(boing(380 + 60 * k, .28), 18.45 + k * 1.3 / 3, 0.15, 0)
for k, f in enumerate((660, 880)):
    hn = (tone(f, .12, 'square') + .6 * tone(f * 1.26, .12, 'square')) * env(int(.12 * SR), .005, .04); put(filt(hn, 300, 3500), 19.3 + k * .16, 0.06, 0)

# ---- they wake up: heavy headlight clunks + low sting; engines roll in; X gulps; rev ----------------
for a, pan in ((20.0, 0.4), (20.45, 0.6)): put(thud(.25, 400), a, 0.7, pan); put(click(1200), a, 0.4, pan)
put(tone(55, 1.6, 'saw') * np.exp(-np.arange(int(1.6 * SR)) / SR * 1.8), 20.0, 0.14, 0); put(tone(58.3, 1.4, 'saw') * np.exp(-np.arange(int(1.4 * SR)) / SR * 2), 20.45, 0.1, 0)
engine(3.0, 48, 0.7, 0.3, 20.9, 0.11); engine(3.0, 41, 0.9, 0.5, 21.0, 0.1)
put(tone(np.geomspace(900, 300, 20), .25) * env(int(.25 * SR), .01, .08), 21.25, 0.08, -0.2)  # gulp
for a in (23.3, 23.62, 23.9):
    rv = tone(np.r_[np.linspace(50, 130, 10), np.linspace(130, 60, 10)], .32, 'saw'); put(filt(rv * env(len(rv), .02, .1), 30, 1200), a, 0.15, 0.3)
# ---- freeze sting: dun dun DUNN ----------------------------------------------------------------------
for i, (f, d) in enumerate(((98, .22), (98, .22), (92.5, 1.6))):
    put(brass(f, d, wah=False) + .6 * brass(f * 1.5, d, wah=False) + filt(noise(int(d * SR)), 30, 120) * np.exp(-np.arange(int(d * SR)) / SR * 6), 24.0 + i * .28, 0.16, 0)

# ---- master --------------------------------------------------------------------------------------
mix = np.stack([L, R], 1)
mix *= np.clip((DUR - t) / 0.4, 0, 1)[:, None]
peak = np.max(np.abs(mix)); mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'ep2_sound.wav', SR, (mix * 32767).astype(np.int16))
print('peak', round(float(peak), 3), 'dur', DUR)
