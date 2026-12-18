# X: Born to Rocket · Episode 7 "The Trap" — synthesized sound track synced to ep7.js (53 s story + 11 s A/B tail, 48 kHz stereo).
# Ambience beds per place (lair drone / workshop night), a music cue with an arc (tension -> warm -> silence -> action -> cheer ->
# dread -> cliffhanger sting), and foley for every visible action, all on the same times as EP.render(t).
# Usage: python3 ep7_sound.py OUT.wav
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR, DUR = 48000, 64.0
N = int(SR * DUR); T = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7)
def filt(x, lo=None, hi=None, o=2):
    sos = butter(o, [lo, hi], 'band', fs=SR, output='sos') if lo and hi else butter(o, lo or hi, 'high' if lo else 'low', fs=SR, output='sos')
    return sosfilt(sos, x)
def noise(n): return rng.standard_normal(n)
def put(sig, start, gain=1.0, pan=0.0):
    a = int(start * SR); b = min(N, a + len(sig))
    if b <= a or a < 0: return
    th = (pan + 1) * np.pi / 4; s = sig[:b - a] * gain; L[a:b] += s * np.cos(th); R[a:b] += s * np.sin(th)
def env(n, att, rel):
    e = np.ones(n); na, nr = int(att * SR), int(rel * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def tone(f, d, shape='sine'):
    n = int(d * SR); f = np.full(n, float(f)) if np.ndim(f) == 0 else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(f)), f)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return {'sine': np.sin(ph), 'saw': 2 * ((ph / (2 * np.pi)) % 1) - 1, 'square': np.sign(np.sin(ph)), 'tri': 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1}[shape]
def dec(n, k): return np.exp(-np.arange(n) / SR * k)
def hit(d, lo, hi, k): n = int(d * SR); return filt(noise(n), lo, hi) * dec(n, k)
def pad(freqs, d, att=.4, rel=.6, bright=1200):
    x = sum(tone(f * (1 + .003 * i), d, 'saw') for i, f in enumerate(freqs)) / len(freqs); return filt(x, None, bright) * env(len(x), att, rel)
def place_bed(sig, a, b, g, fade=.25):
    n = int((b - a) * SR); s = np.resize(sig, n) * env(n, fade, fade); put(s, a, g)

# ---------------- ambience beds ----------------
lair_bed = filt(noise(int(6 * SR)), 30, 220) * 2.2 + tone(48, 6) * .35 + tone(96.5, 6) * .12
ws_bed = filt(noise(int(6 * SR)), 2500, 7000) * .08 + filt(noise(int(6 * SR)), 60, 300) * .25
def crickets(d):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * 3)):
        s = int(rng.uniform(0, d - .3) * SR); c = tone(4300 + rng.uniform(-200, 200), .18) * (np.sin(2 * np.pi * 30 * np.arange(int(.18 * SR)) / SR) > 0) * env(int(.18 * SR), .01, .05)
        x[s:s + len(c)] += c * .05
    return x
LAIR = [(0, 6.6), (26.8, 29.4)]
WS = [(6.6, 26.8), (29.4, 64)]
for a, b in LAIR: place_bed(lair_bed, a, b, .5)
for a, b in WS: place_bed(ws_bed, a, b, .5); put(crickets(b - a), a, 1.0, .3)

# ---------------- music (tension -> warm -> cut -> action -> cheer -> dread -> sting) ----------------
Dm = [73.4, 110, 146.8, 174.6]; Bb = [58.3, 116.5, 146.8, 174.6]; F = [87.3, 130.8, 174.6, 220]; C = [65.4, 130.8, 164.8, 196]
put(pad([36.7, 55, 73.4], 6.6, .2, .4, 500), 0, .22)                                  # lair cold open: low dread
put(tone(np.linspace(220, 233, 10), 6.6) * .05 * env(int(6.6 * SR), 1, .5), 0, 1)
for i, ch in enumerate([Dm, Bb, F, C, Dm]):                                           # workshop plan: soft adventure pulse
    s = 6.6 + i * 2.9; d = 2.9
    put(pad(ch, d, .3, .5, 1500), s, .12)
    for k in range(6):
        put(tone(ch[k % 4] * 2, .22, 'tri') * env(int(.22 * SR), .005, .15), s + k * .48, .06, (-.3 if k % 2 else .3))
put(pad([87.3, 130.8, 174.6, 261.6], 4.4, .8, 1.2, 900), 21.3, .14)                   # heart beat (X / Blaze)
put(tone(523.3, 1.4) * env(int(1.4 * SR), .3, .9) * .5 + tone(659.3, 1.4) * env(int(1.4 * SR), .5, .9) * .3, 24.2, .08)
put(pad([36.7, 55, 73.4, 77.8], 2.6, .1, .3, 600), 26.8, .22)                          # cross-cut: back to dread
for k in range(10):                                                                     # claw arrives: rising ostinato
    put(tone(110 * (1 + k * .06), .14, 'saw') * env(int(.14 * SR), .003, .08), 29.4 + k * .28, .1)
put(pad([55, 82.4, 110, 164.8], 3.6, .05, .4, 2400), 32.2, .16)                        # the trap springs: action
for k in range(14): put(hit(.12, 60, 180, 30) * 2, 32.3 + k * .27, .35)                # drums
put(pad(F + [349.2], 3.2, .02, 1.4, 3000), 37.0, .2)                                   # WE GOT HIM: cheer swell
for f, s in [(523.3, 37.0), (659.3, 37.2), (784, 37.4), (1046.5, 37.6)]: put(tone(f, .5, 'tri') * env(int(.5 * SR), .005, .4), s, .07)
put(pad([36.7, 38.9, 55], 6.0, 1.0, .6, 700), 41.6, .2)                                # "still glowing?": dread creeps
put(tone(np.linspace(40, 30, 10), 3) * env(int(3 * SR), .05, 1.5), 46.8, .5)           # "I caught YOU": sub drop
put(pad([36.7, 55, 73.4, 77.8, 110], 15, .3, 3, 1400), 48.1, .2)                        # Grabbers + A/B question bed
for k in range(24): put(hit(.1, 50, 160, 35) * 1.6, 48.4 + k * .5, .3)                  # heartbeat drums under the question
put(hit(1.5, 40, 4000, 3) * 1.2 + tone(np.linspace(220, 110, 10), 1.5, 'saw') * dec(int(1.5 * SR), 3) * .3, 52.4, .5)  # freeze sting

# ---------------- foley ----------------
def creak(d=.6): n = int(d * SR); return filt(tone(np.linspace(180, 140, 8) + 30 * rng.random(8), d, 'saw'), 300, 2500) * env(n, .05, .3) * .5
put(creak(), .4, .25, .4); put(creak(.8), 1.8, .3, .2)                                 # chain creaks
put(tone(880, 1.3) * .15 * env(int(1.3 * SR), .2, .5) + tone(1320, 1.3) * .06, 2.6, .3)   # glass hum
put(filt(noise(int(1.3 * SR)), 1500, 8000) * .25 * (rng.random(int(1.3 * SR)) > .5), 4.05, .35)   # static
for s in [4.2, 4.6]: put(tone(1800, .07, 'square') * .2, s, .3)                         # monitor beeps
def servo(d, f0=300, f1=600): n = int(d * SR); return filt(tone(np.linspace(f0, f1, 20), d, 'saw'), 200, 3000) * env(n, .05, .1) * .25
put(servo(.9, 120, 90), 5.3, .5); put(hit(.8, 30, 120, 4) * 2.5, 5.9, .5)              # the Collector's eye opens
def rip(d=.35): n = int(d * SR); return filt(noise(n), 1500, 7000) * (rng.random(n) > .45) * env(n, .01, .1)
put(rip(), 8.7, .35, -.2); put(rip(.25), 9.2, .3, .2)
for k in range(5): put(hit(.04, 2000, 6000, 80), 10.8 + k * .22, .25, .4)             # ratchet clicks (Shifter)
def twang(f=140, d=.7): n = int(d * SR); return (tone(f * (1 + .05 * dec(n, 20)), d, 'tri') * dec(n, 6))
put(twang(), 12.6, .35)
put(tone(2200, 1.8) * .05 + filt(noise(int(1.8 * SR)), 2000, 3000) * .05, 15.6, .5, .5) # laser hum
for a in [(17.3, 1.7), (21.0, 1.3), (28.4, .9)]: put(filt(noise(int(a[1] * SR)), 100, 900) * .3 * env(int(a[1] * SR), .1, .3), a[0], .5, -.2)   # tyres rolling
put(tone(np.linspace(600, 1200, 8), .25, 'tri') * env(int(.25 * SR), .01, .15), 19.5, .12)      # Blaze's headlight wink
put(servo(1.2, 200, 260), 26.9, .4); put(hit(.05, 3000, 7000, 60), 27.4, .4)           # iris snaps
for k in range(21): put(hit(.05, 2500, 6000, 70) * .7, 28.25 + k * .055, .3, .6)       # Grabbers wake (clicks)
def hiss(d): n = int(d * SR); return filt(noise(n), 2500, 9000) * env(n, .05, .4)
put(hiss(1.0), 29.5, .25, .3); put(servo(1.5, 140, 220), 29.6, .3); put(hiss(.8), 31.0, .25)
for k in range(8): put(tone(2000, .06, 'square') * .08, 29.5 + k * .35, .6, (-.5 if k % 2 else .5))   # alarm beacons
put(servo(.6, 400, 900), 31.6, .3)                                                      # fingers open
put(hit(.15, 400, 5000, 25) * 1.5, 33.0, .6); put(twang(90, .5), 33.0, .6)                            # SNAP
for k in range(6): put(rip(.18), 33.02 + k * .04, .2, (k - 3) / 3)
put(filt(noise(int(.5 * SR)), 300, 3000) * env(int(.5 * SR), .01, .3) + tone(np.linspace(300, 900, 8), int(.5 * SR) / SR, 'saw') * .2, 33.0, .4, -.4)   # Blaze TURBO
for k in range(3): put(tone(1600, .08, 'square') * .15, 33.95 + k * .13, .5, .5)       # lock-on beeps
def roar(d): n = int(d * SR); return (filt(noise(n), 60, 900) * 1.4 + filt(noise(n), 900, 5000) * .4) * env(n, .03, .2)
put(roar(1.1), 34.75, .55)
def crash(): n = int(1.8 * SR); return (filt(noise(n), 30, 200) * 3 * dec(n, 3) + filt(noise(n), 1500, 9000) * dec(n, 10) + sum(tone(f, 1.8) * dec(n, 4) * .2 for f in [430, 610, 980, 1530]))
put(crash(), 35.82, .7)
for k in range(10): put(hit(.03, 3000, 9000, 90), 35.85 + k * .07, .25, rng.uniform(-.6, .6))   # sparks
put(filt(noise(int(1.6 * SR)), 300, 3000) * env(int(1.6 * SR), .1, .8) * .35, 37.05, .4)  # cheer noise
def crackle(d): n = int(d * SR); return filt(noise(n), 1000, 9000) * (rng.random(n) > .985) * 6
put(crackle(1.0), 42.6, .35); put(tone(60, 1.0, 'square') * .05, 42.6, .4)              # electric crackle + hum
put(servo(1.2, 160, 120) * .7, 43.6, .3)
put(filt(noise(int(1.4 * SR)), 200, 4000) * np.linspace(0, 1, int(1.4 * SR)) ** 2 * .4, 45.2, .5)   # dolly-zoom whoosh
sk = np.zeros(int(6 * SR))
for k in range(300):
    s = int(rng.uniform(0, 5.9) * SR); c = hit(.025, 2500, 8000, 120) * rng.uniform(.3, 1); sk[s:s + len(c)] += c
put(sk * env(len(sk), 1.0, 1.0), 48.0, .3, .2); put(sk[::-1] * env(len(sk), 1.0, 1.0), 48.6, .25, -.3)

# ---------------- dialogue + narration (from humanize_vo.py) ----------------
pk = max(np.abs(L).max(), np.abs(R).max()); L *= .45 / pk; R *= .45 / pk   # effects + music peak at -7 dB under the voices
if len(sys.argv) > 2:
    sr, v = wavfile.read(sys.argv[2]); v = v.astype(float) / 32768
    if v.ndim > 1: v = v.mean(1)
    n = min(N, len(v)); duck = np.ones(N); e = np.abs(v[:n]); k = int(.15 * SR)
    sm_ = np.convolve(e, np.ones(k) / k, 'same'); duck[:n] = 1 - .45 * np.clip(sm_ / (sm_.max() * .25 + 1e-9), 0, 1)
    L *= duck; R *= duck; L[:n] += v[:n] * .9; R[:n] += v[:n] * .9
m = max(np.abs(L).max(), np.abs(R).max()); out = np.stack([L, R], 1) / m * .92
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16)); print('sound', DUR)
