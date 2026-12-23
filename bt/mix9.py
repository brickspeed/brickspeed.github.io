# the whole sound of Brick Talk. Runs in the remote sandbox where the voices, the music and the bought sounds are: mix9.py [folder]
import sys, os, json, subprocess, numpy as np, gc
from scipy.signal import butter, sosfilt, fftconvolve
import imageio_ffmpeg
M = (sys.argv[1] if len(sys.argv) > 1 else '/tmp/bt').rstrip('/') + '/'; sys.path.insert(0, M); import tl
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 48000; END = tl.END; DUR = END / 30.; N = int(SR * DUR); A = {s: a for s, a, b in tl.SC}; F32 = np.float32
HIT = dict(b3=12.6, b4=11); HIT.update(json.loads(os.environ.get('HIT', '{}')))
def t_(f): return f / 30.
def db(g): return 10 ** (g / 20.)


def dec(args, ch=1): return np.frombuffer(subprocess.run([FF, '-v', 'error'] + args + ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, F32).reshape(-1, ch).copy()
def filt(x, lo=None, hi=None, o=2): s = butter(o, [lo, hi], 'band', fs=SR, output='sos') if lo and hi else butter(o, lo or hi, 'high' if lo else 'low', fs=SR, output='sos'); return sosfilt(s, x, axis=0).astype(F32)


# ------------------------------------------------------------------ my own sounds
rng = np.random.default_rng(12); L = np.zeros(N, F32); R = np.zeros(N, F32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(F32)
def env(n, a, r):
    e = np.ones(n, F32); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e
def dcy(d, k): return np.exp(-np.arange(int(d * SR)) / SR * k).astype(F32)
def tone(f, d, sh='sine'):
    n = int(d * SR); f = np.full(n, float(f)) if np.ndim(f) == 0 else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(f)), f); p = np.cumsum(f) / SR
    return {'sine': np.sin(2 * np.pi * p), 'saw': 2 * (p % 1) - 1, 'square': np.sign(np.sin(2 * np.pi * p)), 'tri': 2 * np.abs(2 * (p % 1) - 1) - 1}[sh].astype(F32)
def sat(x, g=1.5): return np.tanh(x * g) / np.tanh(g)


def put(s, f, g=1., pan=0., pan2=None):
    """sound s at picture f"""
    a = int(t_(f) * SR); st = s.ndim == 2
    if a < 0: s = s[-a:]; a = 0
    b = min(N, a + len(s))
    if b <= a: return
    s = s[:b - a] * g; p = np.linspace(pan, pan if pan2 is None else pan2, len(s)); th = (p + 1) * np.pi / 4
    L[a:b] += (s[:, 0] if st else s) * (np.cos(th) * 1.3).astype(F32); R[a:b] += (s[:, 1] if st else s) * (np.sin(th) * 1.3).astype(F32)


def whoosh(d=.4, lo=300, hi=5000, k=2): n = int(d * SR); e = np.sin(np.pi * np.linspace(0, 1, n) ** .8) ** k; return (filt(noise(d), lo, hi) * e * .6).astype(F32)
def click(f=2600): return filt(noise(.03), 1800, 9000) * dcy(.03, 220) * 1.4 + tone(f, .03) * dcy(.03, 190) * .5
def tapS(): return np.concatenate([click(1900), np.zeros(int(.012 * SR), F32), click(1300) * .5])
def popS(f=420): d = .11; return tone([f, f * 2.3], d) * dcy(d, 28) * .9
def ping(f=1318): d = .7; return (tone(f, d) + .5 * tone(f * 2.01, d) * dcy(d, 4) + .3 * tone(f * 3.02, d) * dcy(d, 9)) * dcy(d, 6.5) * .5
def boom(d=1.1, f0=120, f1=34, k=4.5): return sat(tone([f0, f1 * 1.3, f1, f1], d) * dcy(d, k) * 1.5 + filt(noise(d), 40, 500) * dcy(d, 9) * 1.6, 1.6)
def crash(d=1.2): return sat(filt(noise(d), 60, 900) * dcy(d, 8) * 2.4 + filt(noise(d), 1500, 11000) * dcy(d, 11) * .9 + sum(tone(f, d) * dcy(d, 9) * .16 for f in (311, 466, 747, 1210, 1890)), 1.6)
def glass(d=1.1): return sat(filt(noise(d), 2500, 12000) * dcy(d, 7) * .7 + sum(tone(f, d) * dcy(d, 6 + 2 * k) * .13 for k, f in enumerate((1870, 2480, 3310, 4400, 5230))), 1.4)
def brickS(n, f0, sp, g=.3):
    for _ in range(n):
        f = rng.uniform(1500, 4200); q = tone(f, .05) * dcy(.05, 90) * .6 + filt(noise(.05), 1800, 9000) * dcy(.05, 120); put(q, f0 + abs(rng.normal(0, sp)) * 30, g * rng.uniform(.35, 1), rng.uniform(-.8, .8))
def engine(d, f0, f1, dirt=.5):
    n = int(d * SR); f = np.linspace(f0, f1, 40) * (1 + .015 * rng.standard_normal(40)); x = tone(f, d, 'saw') * .6 + tone(f * .5, d, 'square') * .5 + tone(f * 1.51, d, 'saw') * .25
    return sat(filt(x * (1 + .25 * np.sin(2 * np.pi * 27 * np.arange(n) / SR)), 40, 1500) + filt(noise(d), 80, 1200) * .25 * dirt, 1.8).astype(F32)
def screech(d=.6): n = int(d * SR); return filt(tone([1500, 1320, 1150], d, 'saw') * (1 + .5 * filt(noise(d), None, 60) * 8) + noise(d) * .6, 900, 5200) * env(n, .03, .25) * .5
def riser(d): n = int(d * SR); t = np.linspace(0, 1, n); return (filt(noise(d), 500, 9000) * t ** 2.4 * .8 + tone([180, 260, 420, 900], d, 'saw') * t ** 2 * .16).astype(F32)
def shimmer(d=1.4):
    x = np.zeros(int(d * SR), F32)
    for k in range(26): q = ping(rng.choice([1318, 1568, 1976, 2349, 2637, 3136, 3951])) * rng.uniform(.15, .5); s = int(rng.uniform(0, d - .72) ** 1.2 * SR); x[s:s + len(q)] += q
    return x * .7
def slam(p=1.): d = .5; return sat(tone([170 * p, 52 * p, 44 * p], d) * dcy(d, 9) * 1.5 + filt(noise(d), 200, 6000) * dcy(d, 26) * 1.5 + sum(tone(f * p, d) * dcy(d, 13) * .14 for f in (523, 830, 1247)), 1.7)
def birds(d=1.): n = int(d * SR); t = np.arange(n) / SR; return (tone(1900 + 420 * np.sin(2 * np.pi * 5.2 * t[::max(1, n // 400)]), d) * (.6 + .4 * np.sin(2 * np.pi * 5.2 * t)) * env(n, .05, .3) * .35).astype(F32)
def wind(d): n = int(d * SR); t = np.arange(n) / SR; return (filt(noise(d), 250, 1500) * (.7 + .3 * np.sin(2 * np.pi * .9 * t)) * .7 + filt(noise(d), 2000, 6000) * .18).astype(F32)
def boing(f=210, d=.42): n = int(d * SR); t = np.arange(n) / SR; return (tone(f * (1 + .5 * np.exp(-t[::200] * 7) * np.sin(2 * np.pi * 11 * t[::200])), d, 'tri') * dcy(d, 7)).astype(F32)
def cricket(): x = np.zeros(int(.5 * SR), F32); q = tone(4300, .035) * np.hanning(int(.035 * SR)); [x.__setitem__(slice(int(k * .055 * SR), int(k * .055 * SR) + len(q)), q) for k in range(4)]; return x.astype(F32)
def swell(x, a, r): return x * env(len(x), a, r)


_fx = {}
def fx(name, f, g=1., pan=0., rate=1., d=None, skip=0., pan2=None, fade=.05):
    """one of the bought sounds"""
    if name not in _fx: q = dec(['-i', M + 'fx/%s.mp3' % name], 2); _fx[name] = q / max(1e-6, np.abs(q).max())
    q = _fx[name][int(skip * SR):]
    if rate != 1: n = int(len(q) / rate); p = np.linspace(0, len(q) - 1, n); i = p.astype(int); w = (p - i)[:, None]; q = q[i] * (1 - w) + q[np.minimum(i + 1, len(q) - 1)] * w
    if d: q = q[:int(d * SR)] * env(min(len(q), int(d * SR)), 0, fade)[:, None]
    put(q.astype(F32), f, g, pan, pan2)


# ---- 1 the theft: 0 - 6 s, no music yet
t = np.arange(int(6.1 * SR)) / SR; dr = sum(tone(f, 6.1, 'saw') * g for f, g in ((36.7, .5), (55, .4), (73.4, .28), (87.3, .16), (110.2, .12))) * (.75 + .25 * np.sin(2 * np.pi * 5 * t)); dr = filt(dr, 40, 420) * np.interp(t, [0, .5, 3, 5.4, 6.0, 6.1], [.2, .5, .7, 1., .9, 0]); put(dr.astype(F32), 0, .34); del dr, t
put(boom(1.2, 140, 36, 4), 0, .85); put(swell(wind(3.2), .02, .8), 0, .38); fx('suck', 3, .95); brickS(16, 0, .28, .16)
for k in range(9): put(popS(260 + 45 * k), 4 + k * 4.3, .22, rng.uniform(-.6, .6))
put(whoosh(.55, 200, 6000), 42, .7, .5, -.5); put(whoosh(.5, 500, 8000), 52, .4, -.5, .5); fx('freeze', 58, 1.); put(boom(1., 120, 40, 4), 59, .75); fx('freeze', 68, .55, .3, 1.15); put(slam(1.3), 81, .35)
put(boom(1., 105, 36, 4.5), 84, .8); put(boom(.8, 95, 38, 6), 116, .5); put(boom(1.4, 120, 32, 3), 145, .95); put(slam(.7), 145, .3); put(riser(.95), 182 - 28.5, .55)
# ---- 2 the title
fx('sign', 181.3, 1.15); put(boom(1.4, 150, 36, 3.4), 182, 1.); put(crash(.8), 182, .28); brickS(26, 183, .28, .2); put(whoosh(.2, 400, 6000), 178, .5); put(slam(1.2), 192, .5); put(popS(360), 192, .4); put(slam(1.), 198, .6); put(shimmer(1.3), 199, .28)
# ---- 3 the new mode
put(whoosh(.35), 224, .45, -.6, .4); put(popS(330), 229, .4); put(boom(.8, 170, 48, 6), 259, .7); fx('ram2', 258.5, .25, 0, 1.3); put(shimmer(1.1), 260, .3); brickS(18, 260, .22, .18)
put(whoosh(.35, 400, 8000), 284, .55, .5, -.5)
for k in range(6): put(slam((1., 1.1, 1.18, 1.3, .8, 1.42)[k]), 288 + 4.8 + k * 2.85, (.5, .48, .5, .48, .75, .5)[k], (-.35, .35)[k % 2]); put(tapS(), 289 + 4.8 + k * 2.85, .3, (-.35, .35)[k % 2])
for k in range(16): put(click(2000 + 90 * k), 301 + k * 1.25, .3)
put(ping(1568), 317.7, .3); put(ping(2093), 319.2, .3)
for k in range(6): put(popS(300 + 60 * k), 321.6 + k * 1.5, .5, (-.35, .35)[k % 2]); brickS(7, 321.6 + k * 1.5, .12, .22)
put(boom(.6, 200, 60, 9), 322, .55)
put(engine(.9, 105, 150, .3) * env(int(.9 * SR), .06, .1), 334, .15)
for k, f in enumerate((3.2, 7.6, 12, 16.4, 20.8)): put(ping((784, 988, 1175, 1319, 1568)[k]), 336 + f, .55, (-.2, .2)[k % 2]); put(popS(380 + 70 * k), 336 + f, .5)
h = 360 + HIT['b3']; put(engine(HIT['b3'] / 30. + .15, 110, 215, .3) * env(int((HIT['b3'] / 30. + .15) * SR), .04, .03), 357, .24, -.8, .1); fx('ram2', h - .5, 1.05, .1); put(boom(.7, 180, 50, 7), h, .8); brickS(14, h, .18, .2)
for k in range(5): put(popS(520 - 50 * k), h + 2 + k * 1.7, .34, rng.uniform(-.5, .5))
h = 384 + HIT['b4']; put(engine(HIT['b4'] / 30. + .1, 120, 190, .3) * env(int((HIT['b4'] / 30. + .1) * SR), .04, .03), 384, .22, .5, 0); fx('ram2', h - .5, 1., -.1, .9); put(boom(.8, 170, 46, 6), h, .85); brickS(16, h, .2, .2)
for k in range(6): put(popS(560 - 50 * k), h + 2 + k * 1.6, .34, rng.uniform(-.5, .5))
put(engine(.95, 130, 175, .3) * env(int(.95 * SR), .04, .12), 407, .2)
for k in range(3): put((tone(620, .16, 'square') + tone(780, .16, 'square')) * env(int(.16 * SR), .01, .04) * .12, 412 + k * 6.5, .4, (.6, -.5, .7)[k])
# ---- 4 but nobody steals from -
fx('zoom', 463, .62, -.6, .92, pan2=0.); put(engine(.75, 95, 230, .4) * env(int(.75 * SR), .3, .02) * np.linspace(.2, 1, int(.75 * SR)), 461, .28, -.5, .1)
fx('bam', 482.6, 1.2); put(boom(1.5, 190, 34, 3), 483, 1.15); put(crash(1.1), 483, .55); brickS(40, 484, .3, .24)
for k in range(5): put(popS(500 - 40 * k), 486 + k * 2.4, .3, rng.uniform(-.6, .6))
put(tone([1500, 700, 420], .6, 'tri') * env(int(.6 * SR), .02, .2) * .3, 487, .4, 0, .6); fx('bonk2', 503.5, .55); put(boing(190, .6), 505, .4); put(boing(230, .5), 512, .22)
put(engine(1.5, 175, 95, .3) * env(int(1.5 * SR), .02, .5) * np.linspace(1, .2, int(1.5 * SR)), 504, .28, -.1, -.8)
# ---- 5 Frostbite
put(engine(.3, 80, 160, .6), 552, .34); fx('wall', 558.6, 1.1); put(boom(1.2, 160, 38, 4), 559, .95); put(glass(1.), 559, .3); brickS(18, 560, .3, .18); put(screech(.55), 568, .3, -.3, .2)
put(whoosh(.5, 600, 9000), 597, .7, -.5, .4); fx('freeze', 601, .9); fx('freeze', 618, .5, .2, 1.2); put(shimmer(1.2), 604, .3); put(engine(2.75, 135, 160, .4) * env(int(2.75 * SR), .05, .1), 600, .17)
fx('spin1', 649, .62, -.3); fx('spin2', 662, .5, .4, 1.1); put(screech(.5), 652, .2, .5, -.2); put((tone(520, .3, 'square') + tone(655, .3, 'square')) * env(int(.3 * SR), .01, .05) * .12, 666, .4, .5)
put(engine(.6, 170, 80, .4) * env(int(.6 * SR), .02, .2), 684, .28, -.8, -.2); put(screech(.42), 690, .28, -.5, -.2); put(tapS(), 702, .4)
fx('spin2', 747, .8); put(tone([420, 900, 500, 1200, 700], 1., 'tri') * env(int(1. * SR), .02, .2) * .2, 748, .35, 0, .4); put(engine(.6, 90, 200, .3) * env(int(.6 * SR), .02, .15), 744, .25, -.2, .8); fx('ram2', 777, .9, .3); put(boom(.9, 170, 44, 5), 778, .9, .2); brickS(16, 779, .2, .2)
# ---- 6 the harbour drop
put(whoosh(.6, 200, 5000), 774, .5, -.4, .4); put(swell(wind(4.3), .2, .5), 780, .34); put(boom(1., 110, 36, 4), 780, .55)
for k, (f, p, r) in enumerate(((816.5, -.4, 1.), (826, .5, 1.12), (836, -.2, .92), (845, .4, 1.05))): fx('cannon', f, (.95, .7, .8, .55)[k], p, r); put(boom(.7, 150, 42, 6), f + .4, (.7, .4, .5, .35)[k], p)
put(tone([2500, 1900, 1300, 760], .8) * np.linspace(.1, 1, int(.8 * SR)) * env(int(.8 * SR), .1, .01) * .3, 888, .5, .2, 0)
fx('bonk1', 911.4, 1.2); put(boom(1.1, 200, 48, 5), 912, 1.); put(slam(.8), 912, .5); put(birds(1.15), 919, .4, -.4, .4); put(boing(160, .5), 914, .4)
put(whoosh(.3, 500, 8000), 945, .5); put(boom(1., 150, 40, 4.5), 956.5, .85); put(crash(.5), 957, .2)
for k, q in enumerate((1047, 1319, 1568, 2093, 2637)): put(ping(q), 957 + k * 1.1, .5, (-.3, .3)[k % 2])
fx('crowd', 957, .55); put(birds(1.2), 975, .16, .4, -.4); fx('bonk2', 1010.6, .6, .1, 1.2); put(popS(300), 1011, .5); put(tapS(), 1015, .3)
# ---- 7 the skins, a beat each
for k, a in enumerate((A['e1'], A['e2'], A['e3'])):
    p = (-.7, .7, -.7)[k]; put(whoosh(.38, 300, 7000), a - 4, .65, p, -p); put(screech(.36), a + 5, .22, p, 0); put(slam((.9, 1.05, .8)[k]), a + 3, .55); put(ping((1319, 1568, 1976)[k]), a + 4, .4); put(ping((1976, 2349, 2637)[k]), a + 6, .3); put(engine(.45, 190, 80, .3) * env(int(.45 * SR), .02, .15), a, .22, p, 0)
fx('bells', A['e1'] - 4, .5, 0, 1.25, .8, 1.35); fx('freeze', A['e2'] + 1, .5, 0, 1.2); put(boing(240, .3), A['e3'] + 12, .3)
put(whoosh(.35), 1089, .45, .5, -.3); put(tone([240, 330, 250, 300], .3, 'tri') * dcy(.3, 9), 1101, .5); put(popS(260), 1101, .4)
# ---- 8 thirty rewards, gold
n = 36; w = n - 7; put(whoosh(.35, 400, 9000), 1124, .6, .7, -.7); put(riser(.95), 1128, .34)
s_ = lambda u: u * u * (3 - 2 * u); last = -1
for q in range(0, w * 8):
    k = int(s_(q / 8. / w) * 29.99)
    if k != last: last = k; put(click(1700 + 75 * k), 1128 + q / 8., .5, -.4 + k * .027); put(popS(320 + 24 * k), 1128 + q / 8., .26, -.4 + k * .027)
put(slam(1.), 1158, .5); put(ping(2093), 1158, .45); fx('shine', 1163.5, 1.); put(boom(1., 150, 42, 4.5), 1164, .7); put(shimmer(1.2), 1165, .45)
for k, f in enumerate((1219.5, 1227, 1234)): put(slam(.62), f, (.5, .5, .4)[k])
# ---- 9 okay, go away. Silence, then bells
put(boom(1.5, 140, 34, 3), 1236, .6); put(swell(wind(4.4), .6, .4), 1238, .16)
for f in (1250, 1281, 1296, 1316): put(cricket(), f, .09, .6 if f % 2 else -.5)
fx('bells', 1304, .30, .5, .97, pan2=.1); fx('bells', 1315, .6, -.4, 1.12, skip=.35, pan2=0.); t = np.arange(int(.9 * SR)) / SR; put((filt(noise(.9), 60, 700) * np.linspace(0, 1, len(t)) ** 2 * 1.2).astype(F32), 1341, .3); put(riser(.75), 1368 - 22, .38)
# ---- 10 Santa
fx('bam', 1367.6, 1.15); put(boom(1.5, 190, 36, 3), 1368, 1.05); put(glass(1.3), 1368, .6); put(crash(.8), 1368, .4); brickS(40, 1369, .35, .24); put(shimmer(1.5), 1370, .5); put(whoosh(.7, 300, 6000), 1372, .5, -.6, .6)
fx('bells', 1376, .4, -.2, 1.1, 1.3, 1.25); fx('bells', 1408, .36, .3, 1.1, 1.3, 1.25); fx('crowd', 1410, .7, 0, .95)
for k in range(10): put(popS(rng.uniform(300, 620)), 1378 + k * 7, .2, rng.uniform(-.7, .7))
put(whoosh(.3), 1449, .4)
for k in range(13): f = 1453 + k * 2.7; put(slam(rng.uniform(1.1, 1.7)), f, .3 + .02 * k, rng.uniform(-.5, .5)); put(tapS(), f + .3, .3, rng.uniform(-.5, .5))
put(whoosh(.5, 200, 7000), 1482, .7); put(boom(1.2, 150, 38, 4), 1488, .8); fx('crowd', 1488, .75); fx('crowd', 1505, .3, .2, 1.08); fx('crowd', 1540, .4, -.2, .93)
for k, f in enumerate((1500, 1503, 1512, 1524, 1530)): put(slam((1., .85, 1.1, 1.2, 1.3)[k]), f, (.42, .42, .3, .3, .3)[k]); put(popS(340 + 50 * k), f, .5)
put(shimmer(1.4), 1498, .22); fx('bells', 1500, .3, .4, 1.1, 1.3, 1.25, pan2=-.4); fx('bells', 1536, .28, -.4, 1.1, 1.3, 1.25, pan2=.4); put(boom(1.2, 140, 38, 4), 1560, .7); put(ping(2093), 1560, .35); put(ping(2637), 1561.5, .3)
# a small room for everything, then a soft ceiling
ir = rng.standard_normal((int(.45 * SR), 2)) * np.exp(-np.arange(int(.45 * SR)) / SR * 9)[:, None]; ir = np.stack([filt(ir[:, k], 300, 5000) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L += fftconvolve(L, ir[:, 0])[:N].astype(F32) * .13; R += fftconvolve(R, ir[:, 1])[:N].astype(F32) * .13; sfx = np.stack([L, R], 1); del L, R; sfx = np.tanh(sfx * .8) / np.tanh(.8 * 1.6); _fx.clear(); gc.collect(); print('sounds ready, peak %.2f' % np.abs(sfx).max(), flush=True)

# ------------------------------------------------------------------ voices
BOS = 'highpass=f=55,equalizer=f=150:t=q:w=1:g=4.5,equalizer=f=2700:t=q:w=1:g=3,acompressor=threshold=0.07:ratio=4:attack=3:release=80:makeup=2.2'
SAN = 'highpass=f=70,equalizer=f=170:t=q:w=1:g=3.5,equalizer=f=3000:t=q:w=1:g=3,equalizer=f=8500:t=q:w=1:g=2,acompressor=threshold=0.06:ratio=3.5:attack=4:release=90:makeup=2.2'
TK = {'c1': 'a1.mp3', 's1': 'b1.mp3'}; K = tl.K; LG = {'L16a': -2., 'L16b': -1, 'L17': 1., 'L10': .5, 'S1': .5, 'S2': .5, 'S3': 1.}
voice = np.zeros((N, 2), F32); lines = []
def rms(x): k = int(.02 * SR); q = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1) + 1e-12); return np.sqrt((q[q > q.max() * .12] ** 2).mean())
for v in tl.VO:
    nm, tk, a, b, f0 = v[:5]; boss = tk == 'c1'; sr0 = 44100
    af = ('asetrate=%d*0.90,aresample=48000,atempo=%.4f,%s' % (sr0, K / .90, BOS)) if boss else 'atempo=%.4f,%s' % (K, SAN)
    x = dec(['-ss', '%.3f' % a, '-t', '%.3f' % (b - a + .03), '-i', M + TK[tk], '-af', af])[:, 0]
    n = len(x); f = np.ones(n, F32); i, o = int(.006 * SR), int(.03 * SR); f[:i] = np.linspace(0, 1, i); f[-o:] = np.linspace(1, 0, o); x = x * f; x = x / rms(x) * db(-17.5 + LG.get(nm, 0)); x = np.tanh(x * 1.15) / 1.15; s = int(t_(f0) * SR)
    g = 1. if boss else .55                       # he is big: a second, deeper voice left and right and a short room
    lo = filt(x, 60, 700) * .35 * g; y = np.zeros((n + int(.35 * SR), 2), F32); y[:n, 0] = x + np.roll(lo, int(.011 * SR)); y[:n, 1] = x + np.roll(lo, int(.017 * SR)); w = filt(x, 250, 3500)
    for dl, q in ((.043, .2), (.071, .15), (.113, .1), (.17, .06)): k = int(dl * SR); y[k:k + n, 0] += w * q * g; y[k + 300:k + 300 + n, 1] += w * q * g
    e = min(N, s + len(y)); voice[s:e] += y[:e - s]; lines.append((nm, s, min(N, s + n)))

# ------------------------------------------------------------------ music on the beat (0.4 s)
music = np.zeros((N, 2), F32)
def piece(src, f0, f1, s0=0., g=1., flt=None, fi=.004, fo=.01):
    a, b = int(t_(f0) * SR), min(N, int(t_(f1) * SR)); s = int(s0 * SR); x = src[s:s + b - a].copy(); x = x if flt is None else flt(x); n = len(x); i, o = max(1, int(fi * SR)), max(1, int(fo * SR)); x[:i] *= np.linspace(0, 1, i)[:, None]; x[-o:] *= np.linspace(1, 0, o)[:, None]; music[a:a + n] += (x * g).astype(F32)
MU = dec(['-i', M + 'm1.mp3'], 2); MU /= np.sqrt((MU[:int(30 * SR)] ** 2).mean()) / .2; low = lambda hi: (lambda x: filt(x, None, hi, 3)); Q = lambda f: t_(f - 180)
piece(MU, 180, 478, 0); piece(MU, 492, 888, Q(492)); piece(MU, 888, 912, Q(888), .55, low(240), .01, .01); piece(MU, 912, 1092, Q(912)); piece(MU, 1092, 1128, Q(1092), .75, low(420), .02, .02); piece(MU, 1128, 1262, Q(1128), 1, None, .004, .5)
MU = dec(['-i', M + os.environ.get('FIN', 'f2.mp3')], 2); MU /= np.sqrt((MU[:int(6 * SR)] ** 2).mean()) / .2; piece(MU, 1368, 1572, 0, 1.02, None, .003, .25); del MU; gc.collect()

# ------------------------------------------------------------------ everything makes room for the voices
e = np.abs(voice).max(1); k = int(.01 * SR); q = e[:N // k * k].reshape(-1, k).max(1); act = (q > .02).astype(float); g = np.zeros(len(q)); v = 0.
for i, z in enumerate(act): v = v + (z - v) * (.55 if z > v else .07); g[i] = v
g = np.interp(np.arange(N), np.arange(len(q)) * k, g)[:, None].astype(F32); MG, MD, SG, SD = db(-3.0), 8.5, db(-3.0), 4.5
mb = music * MG * 10 ** (-MD * g / 20); mid = filt(music, 900, 4200) * MG * 10 ** (-MD * g / 20); mb = mb - mid * .35 * g; del mid, music; sb = sfx * SG * 10 ** (-SD * g / 20); del sfx; vb = voice * db(5.); del voice; gc.collect()
def lv(x, s, e): return 20 * np.log10(np.sqrt((x[s:e] ** 2).mean()) + 1e-9)
for nm, s, e in lines: print(nm, '%.0f-%.0f' % (s / SR * 30, e / SR * 30), 'voice %.1f music %.1f sounds %.1f gap %.1f' % (lv(vb, s, e), lv(mb, s, e), lv(sb, s, e), lv(vb, s, e) - lv(mb + sb, s, e)))
mix = mb + sb + vb; del mb, sb, vb; gc.collect(); mix = np.tanh(mix * .55) / .55; mix[-int(.1 * SR):] *= np.linspace(1, 0, int(.1 * SR))[:, None]
p = subprocess.Popen([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', M + 'raw.wav'], stdin=subprocess.PIPE); p.communicate(mix.astype(F32).tobytes())
j = subprocess.run([FF, '-hide_banner', '-i', M + 'raw.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(j[j.rindex('{'):j.rindex('}') + 1]); print({k: j[k] for k in ('input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset')})
subprocess.run([FF, '-y', '-v', 'error', '-i', M + 'raw.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9:linear=true:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s,alimiter=limit=0.87:attack=2:release=40:level=false,aresample=48000' % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']), '-ar', '48000', '-c:a', 'pcm_s16le', M + 'mix.wav'], check=True)
r = subprocess.run([FF, '-hide_banner', '-i', M + 'mix.wav', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; print([l.strip() for l in r.splitlines() if 'I:' in l or 'Peak:' in l or 'LRA:' in l])
