# X: Born to Rocket · Episode 9 "Nobody Left Behind" — synthesized sound track synced to ep9.js (47.6 s story + 16 s A/B tail, 48 kHz stereo).
# Lair drone bed all through, a music cue with an arc (menace -> Grabbers wake -> TURBO chase -> comedy bowling gag -> hero rise
# (rocket jump, the drop) -> smash -> warm heart beat -> alarm + dread -> twist sting -> cliffhanger), foley on the ep9.js beats.
# Usage: python3 ep9_sound.py OUT.wav [dialogue.wav]
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR, DUR = 48000, 63.6
N = int(SR * DUR); T = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(9)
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

# ---------------- ambience ----------------
lair_bed = filt(noise(int(6 * SR)), 30, 220) * 2.2 + tone(48, 6) * .35 + tone(96.5, 6) * .12
place_bed(lair_bed, 0, DUR, .5)
put(filt(noise(int(DUR * SR)), 2000, 6000) * .02, 0, 1, .3)                               # steam hiss
alarm = np.zeros(int(14 * SR))
for k in range(28): a = tone(np.linspace(700, 950, 6), .45, 'square') * env(int(.45 * SR), .02, .05); i = int(k * .5 * SR); alarm[i:i + len(a)] += filt(a, 300, 2500) * .05
put(alarm, 34.0, .55, -.2)                                                                  # red alarm (34 s ->)

# ---------------- music ----------------
Dm = [73.4, 110, 146.8, 174.6]; Bb = [58.3, 116.5, 146.8, 174.6]; F = [87.3, 130.8, 174.6, 220]; C = [65.4, 130.8, 164.8, 196]; Am = [55, 110, 130.8, 164.8]; G_ = [49, 98, 123.5, 146.8]
put(pad([36.7, 55, 73.4, 77.8], 4.8, .3, .5, 800), 0, .22)                               # trapped: menace
for k in range(8): put(tone([146.8, 155.6][k % 2], .3, 'tri') * env(int(.3 * SR), .01, .25), .4 + k * .5, .06)
put(pad([36.7, 55, 73.4], 3.0, .1, .4, 1400), 4.8, .2)                                    # the rack wakes
for k in range(14): put(hit(.1, 50, 160, 35) * 1.6, 4.8 + k * .45, .3)                     # heartbeat drums
for k in range(12): put(tone(110 * (1 + k * .05), .14, 'saw') * env(int(.14 * SR), .003, .08), 8.0 + k * .25, .1)   # rising to "Go!"
for i, ch in enumerate([Dm, Bb, C]):                                                       # TURBO chase: adventure pulse
    put(pad(ch, 1.6, .05, .3, 2400), 11.0 + i * 1.6, .14)
    for k in range(8): put(tone(ch[k % 4] * 2, .14, 'saw') * env(int(.14 * SR), .003, .1), 11.0 + i * 1.6 + k * .2, .05, (-.4 if k % 2 else .4))
for k in range(10): put(hit(.1, 60, 200, 30) * 1.8, 11.0 + k * .5, .3)
for k in range(6): put(tone([392, 349.2, 329.6, 293.7, 261.6, 246.9][k], .22, 'tri') * env(int(.22 * SR), .005, .15), 14.3 + k * .22, .08)   # nervous descending plucks
put(pad(F + [349.2], 2.4, .02, 1.0, 3000), 16.1, .16)                                     # STRIKE! comedy swell
for f, s in [(523.3, 16.9), (659.3, 17.05), (784, 17.2), (1046.5, 17.35)]: put(tone(f, .35, 'tri') * env(int(.35 * SR), .005, .3), s, .07)
put(pad([55, 82.4, 110, 164.8], 2.2, .1, .4, 2400), 18.4, .16)                            # lock on
for k in range(10): put(tone(110 * 2 * (1 + k * .06), .12, 'saw') * env(int(.12 * SR), .003, .08), 19.6 + k * .14, .08)  # rise to the jump
put(pad(C + [261.6, 329.6], 2.4, .02, 1.2, 3600), 20.7, .18)                             # hero rise
for k in range(8): put(hit(.12, 60, 180, 30) * 2, 20.7 + k * .2, .35)
put(pad(G_ + [196], 2.6, .1, .8, 2600), 23.1, .14)                                        # Rally is down
for k in range(10): put(hit(.1, 60, 200, 30) * 1.8, 23.3 + k * .3, .3)
for k in range(8): put(tone(Dm[k % 4] * 2, .14, 'saw') * env(int(.14 * SR), .003, .1), 24.0 + k * .24, .05)
put(pad(F + [261.6, 349.2], 2.4, .05, 1.4, 3200), 26.5, .16)                             # the orb flies home: wonder
for f, s in [(523.3, 26.9), (659.3, 27.3), (784, 27.7), (1046.5, 28.1), (1318.5, 28.4)]: put(tone(f, .7, 'sine') * env(int(.7 * SR), .01, .6), s, .06)
put(pad([87.3, 130.8, 174.6, 261.6], 5.6, .8, 1.4, 900), 28.6, .15)                      # heart beat
put(tone(523.3, 1.8) * env(int(1.8 * SR), .3, 1.2) * .5 + tone(659.3, 1.8) * env(int(1.8 * SR), .5, 1.2) * .3, 30.8, .09)
put(pad(C + [392], 1.8, .05, .6, 3200), 32.4, .15)                                        # RALLY's back: joy
for k in range(8): put(tone(C[k % 4] * 4, .12, 'tri') * env(int(.12 * SR), .003, .1), 32.4 + k * .2, .06, (-.3 if k % 2 else .3))
put(pad([36.7, 38.9, 55], 4.6, .1, .6, 800), 34.0, .24)                                   # alarm: dread
put(tone(np.linspace(40, 30, 10), 2.5) * env(int(2.5 * SR), .05, 1.4), 36.0, .5)         # the eye: sub drop
put(pad([36.7, 55, 73.4, 77.8, 110], 7.0, .3, 1, 1600), 38.8, .2)                         # the twist
for k in range(14): put(hit(.1, 50, 160, 35) * 1.8, 40.6 + k * .45, .34)
put(hit(1.5, 40, 4000, 3) * 1.2 + tone(np.linspace(220, 110, 10), 1.5, 'saw') * dec(int(1.5 * SR), 3) * .3, 47.0, .5)   # freeze sting
put(pad([36.7, 55, 73.4, 77.8, 110], 16.0, .3, 3, 1400), 47.4, .2)                       # A/B question bed
for k in range(33): put(hit(.1, 50, 160, 35) * 1.6, 48.2 + k * .48, .28)

# ---------------- foley ----------------
def servo(d, f0=300, f1=600): n = int(d * SR); return filt(tone(np.linspace(f0, f1, 20), d, 'saw'), 200, 3000) * env(n, .05, .1) * .25
def roar(d): n = int(d * SR); return (filt(noise(n), 60, 900) * 1.4 + filt(noise(n), 900, 5000) * .4) * env(n, .03, .2)
def whoosh(d): n = int(d * SR); return filt(noise(n), 300, 4000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def crash(): n = int(1.8 * SR); return (filt(noise(n), 30, 200) * 3 * dec(n, 3) + filt(noise(n), 1500, 9000) * dec(n, 10) + sum(tone(f, 1.8) * dec(n, 4) * .2 for f in [430, 610, 980, 1530]))
def creak(d=.6): n = int(d * SR); return filt(tone(np.linspace(180, 140, 8) + 30 * rng.random(8), d, 'saw'), 300, 2500) * env(n, .05, .3) * .5
put(servo(1.2, 120, 90), 2.3, .4)                                                           # the eye narrows
put(creak(.8), .6, .25, .3); put(creak(.6), 2.4, .2, .3)                                    # Rally's chain
for k in range(21): put(tone(np.linspace(120, 900, 6), .3, 'saw') * env(int(.3 * SR), .01, .2) * .05, 5.0 + k * .05, .4, rng.uniform(-.7, .7))  # power-ups
for k in range(21): put(hit(.06, 300, 2500, 40), 6.0 + k * .03, .2, rng.uniform(-.7, .7))   # drop off the rack
sk = np.zeros(int(10 * SR))
for k in range(520):
    s = int(rng.uniform(0, 9.9) * SR); c = hit(.025, 2500, 8000, 120) * rng.uniform(.3, 1); sk[s:s + len(c)] += c
put(sk * env(len(sk), .3, .4), 6.3, .3, .2)                                                # Grabbers skittering
put(roar(.9) * 1.2, 11.0, .5); put(filt(noise(int(5.2 * SR)), 150, 2200) * .45 * env(int(5.2 * SR), .1, .4), 11.0, .4)   # TURBO launch + tyres
for k in range(10): put(hit(.15, 400, 3000, 18), 11.3 + k * .5, .2, rng.uniform(-.5, .5))  # tyre chirps
put(filt(noise(int(1.3 * SR)), 300, 3500) * env(int(1.3 * SR), .05, .3) * .6, 15.7, .5)     # Shifter's spin screech
for k in range(21): put(hit(.12, 200, 3000, 25) * 1.5 + tone(rng.uniform(500, 900), .12, 'square') * dec(int(.12 * SR), 30) * .1, 15.95 + (k // 2) * .1 + rng.uniform(0, .04), .35, rng.uniform(-.7, .7))   # bowling pins
for k in range(14): put(hit(.08, 300, 2500, 35), 16.7 + k * .08, .2, rng.uniform(-.7, .7))  # Grabbers clatter down
put(tone(2200, 3.2) * .05 + filt(noise(int(3.2 * SR)), 2000, 3000) * .05, 18.8, .5, .5)    # laser hum
for k in range(3): put(tone(1600, .08, 'square') * .15, 18.9 + k * .13, .5, .5)             # lock-on beeps
put(roar(1.4), 20.6, .6); put(whoosh(1.0), 20.8, .4)                                        # rocket jump
put(crash() * .8, 22.0, .6); put(creak(.9), 22.1, .35)                                       # the hook latch
put(whoosh(.9), 22.1, .35); put(hit(.4, 40, 300, 10) * 2.4 + hit(.4, 800, 4000, 20) * .6, 23.0, .6)   # Rally lands
put(hit(.3, 40, 300, 12) * 2, 23.1, .45)                                                    # X lands
put(roar(2.3) * .6, 23.3, .4)                                                               # X races round
put(tone(2200, 2.0) * .05 + filt(noise(int(2.0 * SR)), 2000, 3000) * .05, 24.3, .5, .5)
for k in range(3): put(tone(1600, .08, 'square') * .15, 24.35 + k * .13, .5, .5)
put(roar(.3) * .6, 25.6, .4); put(roar(.7) * 1.3, 25.9, .6)                                 # rev + ram
glass = filt(noise(int(1.6 * SR)), 2500, 11000) * dec(int(1.6 * SR), 4) * 1.4 + sum(tone(f, 1.6) * dec(int(1.6 * SR), 3 + i) * .15 for i, f in enumerate([2100, 2900, 3700, 4600, 5900]))
put(glass, 26.5, .7); put(hit(.5, 40, 250, 9) * 2, 26.5, .5)                                # SMASH
for k in range(16): put(hit(.03, 4000, 11000, 90), 26.8 + k * .05 + rng.uniform(0, .05), .25, rng.uniform(-.7, .7))  # shards tinkle
put(tone(np.linspace(300, 1200, 10), 1.8, 'sine') * env(int(1.8 * SR), .05, .3) * .25 + filt(noise(int(1.8 * SR)), 1000, 6000) * .05, 26.6, .5)   # orb whoosh up
put(tone(np.linspace(200, 800, 8), 1.2, 'tri') * env(int(1.2 * SR), .02, .8) * .3 + hit(1.2, 200, 8000, 3) * .4, 28.3, .5)   # colour floods back
put(roar(.4) * .5, 29.0, .3)                                                                # Rally's engine coughs alive
for k in range(10): put(tone(rng.uniform(2000, 3600), .06, 'sine') * dec(int(.06 * SR), 40) * .2, 32.5 + k * .17, .4, rng.uniform(-.5, .5))   # RALLY sparks
put(filt(noise(int(1.8 * SR)), 300, 4000) * np.linspace(0, 1, int(1.8 * SR)) ** 2 * .2, 34.2, .4)   # tracking whoosh
for k in range(6): put(tone(900, .18, 'square') * env(int(.18 * SR), .01, .1) * .08, 39.0 + k * .3, .6, -.3)   # ROCKET tube wakes
put(tone(np.linspace(60, 900, 10), .3, 'saw') * env(int(.3 * SR), .005, .1) * .4 + hit(.3, 1000, 8000, 10), 40.6, .6)   # beam fires
beam = filt(tone(np.linspace(110, 98, 10), 7.0, 'saw') + .5 * tone(np.linspace(220.5, 196, 10), 7.0, 'saw'), 80, 2500) * (.7 + .3 * np.sin(2 * np.pi * 7 * np.arange(int(7 * SR)) / SR))
put(beam * env(len(beam), .1, .5) * .25, 40.6, 1)                                           # the beam drinks the rocket
put(filt(noise(int(6.4 * SR)), 2500, 9000) * .2 * env(int(6.4 * SR), .2, .5), 40.8, .4)     # tyres scraping, sparks
put(roar(6.0) * .35 * np.linspace(1, .3, int(6 * SR)), 40.8, .4)                             # X's rocket fading
put(filt(noise(int(1.6 * SR)), 200, 4000) * np.linspace(0, 1, int(1.6 * SR)) ** 2 * .3, 45.8, .4)   # crane whoosh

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
