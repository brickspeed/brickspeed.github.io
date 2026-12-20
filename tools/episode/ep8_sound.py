# X: Born to Rocket · Episode 8 "The Hideout" — synthesized sound track synced to ep8.js (48.2 s story + 12 s A/B tail, 48 kHz stereo).
# Ambience beds per place (workshop night / lair drone / garden crickets / echoey duct), a music cue with an arc (danger -> action ->
# gag -> sneaky menace -> chase -> warm heart beat -> awe -> dread -> cliffhanger sting), foley on the ep8.js beats.
# Usage: python3 ep8_sound.py OUT.wav [dialogue.wav]
import sys, numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR, DUR = 48000, 60.2
N = int(SR * DUR); T = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(8)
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
out_bed = filt(noise(int(6 * SR)), 200, 1200) * .12 + filt(noise(int(6 * SR)), 3000, 8000) * .05
def crickets(d, dens=3):
    n = int(d * SR); x = np.zeros(n)
    for k in range(int(d * dens)):
        s = int(rng.uniform(0, max(.01, d - .3)) * SR); c = tone(4300 + rng.uniform(-200, 200), .18) * (np.sin(2 * np.pi * 30 * np.arange(int(.18 * SR)) / SR) > 0) * env(int(.18 * SR), .01, .05)
        x[s:s + len(c)] += c * .05
    return x
for a, b in [(0, 17.5)]: place_bed(ws_bed, a, b, .5); put(crickets(b - a), a, 1.0, .3)
for a, b in [(17.5, 21.8), (33.6, 60.2)]: place_bed(lair_bed, a, b, .5)
for a, b in [(21.8, 33.6)]: place_bed(out_bed, a, b, .6); put(crickets(b - a, 9), a, 1.6, -.2); put(crickets(b - a, 7), a, 1.4, .4)

# ---------------- music ----------------
Dm = [73.4, 110, 146.8, 174.6]; Bb = [58.3, 116.5, 146.8, 174.6]; F = [87.3, 130.8, 174.6, 220]; C = [65.4, 130.8, 164.8, 196]; Am = [55, 110, 130.8, 164.8]
put(pad([36.7, 55, 73.4, 77.8], 4.4, .1, .3, 900), 0, .2)                                # surrounded: dread
for k in range(16): put(hit(.1, 50, 160, 35) * 1.6, .2 + k * .5, .28)                     # heartbeat drums
for k in range(12): put(tone(110 * (1 + k * .05), .14, 'saw') * env(int(.14 * SR), .003, .08), 5.8 + k * .25, .1)   # rising ostinato to the ram
put(pad([55, 82.4, 110, 164.8], 2.0, .05, .4, 2600), 7.6, .18)
for k in range(6): put(hit(.12, 60, 180, 30) * 2, 7.6 + k * .22, .35)
put(pad(F + [349.2], 2.6, .02, 1.2, 3000), 9.4, .18)                                    # victory swell (lights out)
for f, s in [(523.3, 9.5), (659.3, 9.7), (784, 9.9)]: put(tone(f, .5, 'tri') * env(int(.5 * SR), .005, .4), s, .07)
for i, ch in enumerate([C, F]):                                                            # comedy plucks under the gag
    for k in range(6): put(tone(ch[k % 4] * 2, .18, 'tri') * env(int(.18 * SR), .005, .12), 12.0 + i * 2.8 + k * .45, .07, (-.3 if k % 2 else .3))
put(pad([36.7, 55, 73.4], 4.3, .2, .4, 500), 17.5, .22)                                  # the Collector: low and sneaky
for k in range(8): put(tone([146.8, 155.6][k % 2], .3, 'tri') * env(int(.3 * SR), .01, .25), 17.7 + k * .5, .06)
for i, ch in enumerate([Dm, Bb, C]):                                                       # the run: adventure pulse
    put(pad(ch, 1.6, .05, .3, 2200), 21.8 + i * 1.55, .14)
    for k in range(8): put(tone(ch[k % 4] * 2, .14, 'saw') * env(int(.14 * SR), .003, .1), 21.8 + i * 1.55 + k * .19, .05, (-.4 if k % 2 else .4))
for k in range(9): put(hit(.1, 60, 200, 30) * 1.8, 22.0 + k * .5, .3)
put(pad([87.3, 130.8, 174.6, 261.6], 5.8, .8, 1.4, 900), 26.4, .15)                      # heart beat
put(tone(523.3, 1.6) * env(int(1.6 * SR), .3, 1.0) * .5 + tone(659.3, 1.6) * env(int(1.6 * SR), .5, 1.0) * .3, 30.6, .09)
put(pad([55, 82.4, 110, 130.8], 1.8, .2, .4, 1400), 32.0, .15)                           # the grate: mystery
put(pad(Am + [220], 8.6, .4, 1.0, 1100), 33.6, .16)                                       # the lair: awe
put(tone(np.linspace(880, 900, 10), 2.0) * env(int(2 * SR), .1, 1.2) * .06, 35.2, 1, .2)   # Rally! sting shimmer
put(pad([36.7, 38.9, 55], 2.6, .5, .4, 700), 42.0, .22)                                  # X-0: dread creeps
put(tone(np.linspace(40, 30, 10), 2.5) * env(int(2.5 * SR), .05, 1.4), 44.8, .55)        # "Welcome home": sub drop
put(pad([36.7, 55, 73.4, 77.8, 110], 13.5, .3, 3, 1400), 46.6, .2)                       # A/B question bed
for k in range(26): put(hit(.1, 50, 160, 35) * 1.6, 47.8 + k * .48, .3)
put(hit(1.5, 40, 4000, 3) * 1.2 + tone(np.linspace(220, 110, 10), 1.5, 'saw') * dec(int(1.5 * SR), 3) * .3, 47.6, .5)  # freeze sting

# ---------------- foley ----------------
sk = np.zeros(int(9 * SR))
for k in range(420):
    s = int(rng.uniform(0, 8.9) * SR); c = hit(.025, 2500, 8000, 120) * rng.uniform(.3, 1); sk[s:s + len(c)] += c
put(sk * env(len(sk), .3, .4), 0.0, .3, .2)                                                # Grabbers skittering
def servo(d, f0=300, f1=600): n = int(d * SR); return filt(tone(np.linspace(f0, f1, 20), d, 'saw'), 200, 3000) * env(n, .05, .1) * .25
put(tone(2200, 3.9) * .05 + filt(noise(int(3.9 * SR)), 2000, 3000) * .05, 4.7, .5, .5)   # laser hum
for k in range(3): put(tone(1600, .08, 'square') * .15, 4.8 + k * .13, .5, .5)            # lock-on beeps
for k in range(9): put(tone(2400, .05, 'square') * .12, 5.8 + k * .25, .5)                 # chip beeps
def roar(d): n = int(d * SR); return (filt(noise(n), 60, 900) * 1.4 + filt(noise(n), 900, 5000) * .4) * env(n, .03, .2)
put(roar(1.35), 7.55, .55)
def crash(): n = int(1.8 * SR); return (filt(noise(n), 30, 200) * 3 * dec(n, 3) + filt(noise(n), 1500, 9000) * dec(n, 10) + sum(tone(f, 1.8) * dec(n, 4) * .2 for f in [430, 610, 980, 1530]))
put(crash(), 8.9, .7)
for k in range(10): put(hit(.03, 3000, 9000, 90), 8.92 + k * .07, .25, rng.uniform(-.6, .6))
for k in range(22): put(tone(np.linspace(900, 120, 6), .35, 'saw') * env(int(.35 * SR), .01, .2) * .06, 8.95 + k * .015 + rng.uniform(0, .1), .4, rng.uniform(-.7, .7))  # power-downs
for k in range(14): put(hit(.06, 300, 2500, 40), 9.2 + k * .04, .2, rng.uniform(-.7, .7))  # Grabbers clatter down
put(filt(tone(np.linspace(300, 900, 8), .25, 'tri'), 200, 4000) * env(int(.25 * SR), .005, .2), 9.5, .25)   # boing: chip lands
for s in np.arange(9.7, 17.5, .25): put(tone(2400, .05, 'square') * .1, s, .4, .1)          # chip beeping on X
put(servo(.9, 120, 90), 20.5, .4)                                                            # the eye narrows
for s in np.arange(19.0, 20.4, .3): put(tone(1800, .07, 'square') * .15, s, .3)              # monitor blips
def whoosh(d): n = int(d * SR); return filt(noise(n), 300, 4000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
put(whoosh(.9), 22.6, .5); put(hit(.3, 40, 300, 12) * 2, 23.5, .5)                         # leap + landing
for a in [(23.5, 2.9), (26.4, 4.5)]: put(filt(noise(int(a[1] * SR)), 150, 1500) * .35 * env(int(a[1] * SR), .1, .5), a[0], .45 if a[0] < 26 else .2, -.2)   # tyres in grass
for s in np.arange(23.6, 32.4, .5): put(tone(2400, .05, 'square') * .08, s - (s - 23.6) * .25 * ((s - 23.6) / 8.8), .35)   # beeping faster
put(tone(np.linspace(300, 500, 4), 1.6, 'tri') * env(int(1.6 * SR), .3, .6) * .06, 32.0, .5)   # grate hum
put(hit(.4, 200, 3000, 10) * 1.4 + tone(310, .4) * dec(int(.4 * SR), 8) * .3, 32.35, .5)     # grate clank open
for k in range(4): put(hit(.25, 80, 1500, 9), 33.0 + k * .12, .4)                           # drops into the duct
put(filt(noise(int(1.4 * SR)), 100, 900) * env(int(1.4 * SR), .1, .5) * .3, 33.7, .45)       # rolling out (echo)
def creak(d=.6): n = int(d * SR); return filt(tone(np.linspace(180, 140, 8) + 30 * rng.random(8), d, 'saw'), 300, 2500) * env(n, .05, .3) * .5
put(creak(.8), 36.6, .3, .3); put(creak(.6), 37.5, .25, .2)                                  # chain creaks
put(tone(880, 1.6) * .15 * env(int(1.6 * SR), .2, .6) + tone(1320, 1.6) * .06, 37.9, .3)      # glass hum
for s in np.arange(41.0, 44.6, .5): put(tone(2400, .05, 'square') * .06, s, .3)
for k in range(6): put(tone(900, .18, 'square') * env(int(.18 * SR), .01, .1) * .08, 43.7 + k * .3, .6, -.3)   # ROCKET tube alarm
put(servo(1.0, 120, 90) * 1.2, 44.5, .5); put(hit(.8, 30, 120, 4) * 2.5, 44.6, .5)           # the eye opens
put(hit(.6, 60, 3000, 8) * 2.2 + sum(tone(f, .6) * dec(int(.6 * SR), 7) * .25 for f in [220, 330, 470]), 45.2, .6)   # GATE SLAM
put(filt(noise(int(1.8 * SR)), 200, 4000) * np.linspace(0, 1, int(1.8 * SR)) ** 2 * .35, 44.6, .5)   # dolly whoosh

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
