# the sound of the new start, then the old sound behind it. Runs in the remote sandbox: mixi.py -> full.wav
import sys, os
LG = .5                                                                   # how loud he lands under his first word
M9 = '/tmp/bt/'; sys.path.insert(0, M9); import tl
tl.END = tl.INTRO; src = open(M9 + 'mix9.py').read(); sys.argv = ['mix9.py', '/tmp/bt']; exec(src[:src.index('# ---- 1 the theft')])
# ---- he lands: BRICK TALK
put(whoosh(.18, 500, 8000), -2, .8); fx('sign', 1.2, .75 * LG); put(boom(1.2, 150, 34, 7), 2.4, .8); put(crash(.7), 2.4, .2 * LG); brickS(30, 3, .3, .13 * LG)
for q in range(5): put(slam(1.5 + .08 * q), 2 + q * .8, .12 * LG, -.4 + .2 * q)
put(slam(.8), 12.8, .35 * LG); put(boom(.7, 165, 48, 8), 13, .5 * LG)
for q in range(4): put(slam(1.35 + .08 * q), 13 + q * .8, .12 * LG, -.35 + .23 * q)
# ---- new characters
put(whoosh(.32), 20, .55, -.7, .5); fx('wall', 24.5, 1.05); put(glass(.9), 25, .35); put(boom(1., 165, 40, 5), 25, .75); brickS(18, 26, .25, .16); put(whoosh(.25), 34, .4, .5, -.4); put(engine(.5, 90, 190, .4) * env(int(.5 * SR), .03, .15), 34, .26, -.5, .3); put(ping(1568), 37, .35)
# ---- new maps
put(whoosh(.35, 300, 7000), 44, .65, .7, -.6); put(boom(.8, 130, 42, 6), 48, .6); put(swell(wind(.6), .05, .2), 48, .4); put(whoosh(.25, 500, 9000), 56, .4, -.4, .4); put(glass(.6), 58.5, .55); put(slam(1.4), 60, .3)
# ---- new modes
put(whoosh(.35), 62, .6, -.7, .6); fx('ram2', 67.4, 1., .1); put(boom(.7, 185, 50, 7), 68, .75); brickS(14, 68, .15, .2); fx('ram2', 76, .85, -.1, .9)
put(boom(.7, 175, 48, 7), 76.4, .65); [put(popS(560 - 45 * k), 69 + k * 1.6, .3, (-.4, .4)[k % 2]) for k in range(8)]
# ---- new skins
put(whoosh(.35, 400, 8000), 80, .6, .7, -.6); fx('shine', 83.5, .55)
for k, a in enumerate((84, 92, 100)): put(slam((.95, 1.1, .85)[k]), a + .5, .5); put(ping((1319, 1568, 1976)[k]), a + 1, .5, (-.3, .3, 0)[k]); put(ping((1976, 2349, 2637)[k]), a + 2.5, .35); put(whoosh(.18, 600, 9000), a - 2, .35, (-.6, .6, -.6)[k], 0)
# ---- and moooore, chomp
put(whoosh(.3), 105, .5); [put(slam(1.2 + .1 * k), 108 + k * 1.2, .34, (-.35, .35)[k % 2]) for k in range(4)]; [put(click(1700 + 110 * k), 113 + k * .42, .5, -.4 + .07 * k) for k in range(12)]
put(riser(1.05), 144 - 31.5, .5); put((filt(noise(.9), 50, 500) * np.linspace(0, 1, int(.9 * SR)) ** 2).astype(F32), 117, .55)
fx('bam', 143.6, 1.1); put(boom(1.2, 180, 34, 4), 144, 1.1); put(crash(.6), 144, .4); put(slam(1.7), 144, .5); brickS(16, 144, .06, .3); put(tapS(), 147, .4); put(tapS(), 149.4, .3)
ir = rng.standard_normal((int(.45 * SR), 2)) * np.exp(-np.arange(int(.45 * SR)) / SR * 9)[:, None]; ir = np.stack([filt(ir[:, k], 300, 5000) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
L += fftconvolve(L, ir[:, 0])[:N].astype(F32) * .13; R += fftconvolve(R, ir[:, 1])[:N].astype(F32) * .13; sfx = np.stack([L, R], 1); sfx = np.tanh(sfx * .8) / np.tanh(.8 * 1.6)
# ---- the voice
BOS = src[src.index("BOS = '") + 7:]; BOS = BOS[:BOS.index("'")]; K = 1.2; voice = np.zeros((N, 2), F32); lines = []
def rms(x): k = int(.02 * SR); q = np.sqrt((x[:len(x) // k * k].reshape(-1, k) ** 2).mean(1) + 1e-12); return np.sqrt((q[q > q.max() * .12] ** 2).mean())
raw = np.frombuffer(subprocess.run([FF, '-v', 'error', '-i', M + 'n3.mp3', '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def cut(se, c=.010):
    """joins the pieces of a line: the long tails inside a word go, the last consonant stays"""
    o = np.zeros(0, F32); k = int(c * 44100); up = np.linspace(0, 1, k, dtype=F32)
    for a, b in se:
        x = raw[int(a * 44100):int(b * 44100)].copy(); x[:k] *= up; x[-k:] *= up[::-1]
        if len(o): o[-k:] += x[:k]; x = x[k:]
        o = np.concatenate([o, x])
    return o
for nm, se, K, f0, g9 in (('N0', ((.155, .915), (1.065, 1.215)), 1.2, 2.2, 1.5), ('N1', ((1.755, 2.575), (2.735, 2.90)), 1.25, 24.8, 0), ('N2', ((3.205, 3.825), (3.865, 4.03)), 1.25, 48, 0), ('N3', ((4.375, 4.95), (5.235, 5.42)), 1.25, 66.3, 0), ('N4', ((5.735, 6.06), (6.11, 6.56), (6.70, 6.88)), 1.22, 84.6, 0), ('N5', ((7.20, 8.64),), 1.2, 108.5, .5)):
    x = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-af', 'asetrate=44100*0.90,aresample=48000,atempo=%.4f,%s,equalizer=f=5200:t=q:w=.8:g=3' % (K / .90, BOS), '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], input=cut(se).tobytes(), capture_output=True).stdout
    x = np.frombuffer(x, np.float32).copy(); n = len(x); f = np.ones(n, F32); i, o = int(.004 * SR), int(.02 * SR); f[:i] = np.linspace(0, 1, i); f[-o:] = np.linspace(1, 0, o); x = x * f; x = x / rms(x) * db(-17.5 + g9); x = np.tanh(x * 1.15) / 1.15; s = int(t_(f0) * SR)
    lo = filt(x, 60, 700) * .35; y = np.zeros((n + int(.35 * SR), 2), F32); y[:n, 0] = x + np.roll(lo, int(.011 * SR)); y[:n, 1] = x + np.roll(lo, int(.017 * SR)); w = filt(x, 250, 3500)
    for dl, q in ((.043, .2), (.071, .15), (.113, .1), (.17, .06)): k = int(dl * SR); y[k:k + n, 0] += w * q; y[k + 300:k + 300 + n, 1] += w * q
    e = min(N, s + len(y)); voice[s:e] += y[:e - s]; lines.append((nm, s, min(N, s + n)))
# ---- the last 12 beats of the villain music, so the last hit is the bite
MU = dec(['-i', M + 'm1.mp3'], 2); z = np.abs(MU).max(1); h9 = int(.01 * SR); e9 = np.sqrt((MU[:len(MU) // h9 * h9].reshape(-1, h9 * 2) ** 2).mean(1)); d9 = np.array([e9[i:i + 4].mean() - e9[max(0, i - 5):i].mean() if i > 5 else 0 for i in range(len(e9))]); a9 = int(34.9 * 100); hit = (a9 + int(d9[a9:a9 + 70].argmax())) / 100.; print('last hit of the music at %.2f s' % hit)
MU /= np.sqrt((MU[:int(30 * SR)] ** 2).mean()) / .2; s9 = int((hit - 144 / 30.) * SR); music = np.zeros((N, 2), F32); q = MU[s9:s9 + N]; music[:len(q)] = q; i = int(.004 * SR); music[:i] *= np.linspace(0, 1, i)[:, None]; o = int(.12 * SR); music[-o:] *= np.linspace(1, 0, o)[:, None]
e = np.abs(voice).max(1); k = int(.01 * SR); q = e[:N // k * k].reshape(-1, k).max(1); act = (q > .02).astype(float); g = np.zeros(len(q)); v = 0.
for i, z in enumerate(act): v = v + (z - v) * (.55 if z > v else .07); g[i] = v
g = np.interp(np.arange(N), np.arange(len(q)) * k, g)[:, None].astype(F32); MG, MD, SG, SD = db(-2.0), 6.5, db(-3.5), 6.5
mb = music * MG * 10 ** (-MD * g / 20); mb = mb - filt(music, 900, 4200) * MG * 10 ** (-MD * g / 20) * .35 * g; sb = sfx * SG * 10 ** (-SD * g / 20); vb = voice * db(5.)
def lv(x, s, e): return 20 * np.log10(np.sqrt((x[s:e] ** 2).mean()) + 1e-9)
for nm, s, e in lines: print(nm, '%.0f-%.0f' % (s / SR * 30, e / SR * 30), 'voice %.1f music %.1f sounds %.1f gap %.1f' % (lv(vb, s, e), lv(mb, s, e), lv(sb, s, e), lv(vb, s, e) - lv(mb + sb, s, e)))
mix = mb + sb + vb; mix = np.tanh(mix * .55) / .55; n = int(.02 * SR); mix[-n:] *= np.linspace(1, .3, n)[:, None]
def run(a): return subprocess.run([FF, '-hide_banner'] + a, capture_output=True, text=True).stderr
p = subprocess.Popen([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', M + 'ri.wav'], stdin=subprocess.PIPE); p.communicate(mix.astype(F32).tobytes())
j = run(['-i', M + 'ri.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json', '-f', 'null', '-']); j = json.loads(j[j.rindex('{'):j.rindex('}') + 1]); G = -14 - float(j['input_i']); print('loud', j['input_i'], j['input_tp'], 'gain %.1f' % G)
subprocess.run([FF, '-y', '-v', 'error', '-i', M + 'ri.wav', '-af', 'volume=%.2fdB,alimiter=limit=0.87:attack=2:release=40:level=false,aresample=48000' % G, '-ar', '48000', '-c:a', 'pcm_s16le', M + 'intro.wav'], check=True)
subprocess.run([FF, '-y', '-v', 'error', '-i', M + 'intro.wav', '-i', M + 'old.wav', '-filter_complex', '[0:a]apad,atrim=end_sample=%d[a];[a][1:a]concat=n=2:v=0:a=1[o]' % (tl.INTRO * 1600), '-map', '[o]', '-c:a', 'pcm_s16le', M + 'full.wav'], check=True)
print([l.strip() for l in run(['-i', M + 'full.wav', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']).splitlines() if 'I:' in l or 'Peak:' in l or 'Duration' in l])
