# puts Brick Talk together.  comp9.py still out.jpg f1,f2,.. [cols] [w] | comp9.py seg name.. | comp9.py part k/n | comp9.py join out.mp4
import sys, os, math, functools, subprocess, glob
import numpy as np, cv2
BT = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, BT); import tl
from parts import parts
sys.path.insert(1, BT + '../reel'); from spr import *
cv2.setNumThreads(1)
W, H = 1080, 1920
SRC = os.environ.get('SRC', BT + '../v/'); OUT = os.environ.get('OUT', BT + 'o/'); CF = os.environ.get('CF', BT + 'cards/')
WH, YE, RE, GR, IC = '#ffffff', '#ffd23c', '#ff4a5a', '#6dff9a', '#9fe6ff'
AT = {s: a for s, a, b in tl.SC}

# ---------- picture
x = np.arange(256) / 255.
g_ = x ** 1.10; cv_ = np.clip(g_ - .034 * np.sin(2 * np.pi * g_), 0, 1)
LUTC = (np.clip(np.stack([cv_ + .020 * (1 - x) ** 2 - .012 * x ** 2, cv_ + .004 * (1 - x) ** 2, cv_ - .008 * (1 - x) ** 2 + .020 * x ** 2], 1), 0, 1) * 255).astype(np.uint8).reshape(256, 1, 3)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d_ = np.sqrt(((xx - W / 2) / (W * .66)) ** 2 + ((yy - H * .5) / (H * .62)) ** 2)
VIG3 = cv2.merge([(np.clip(1 - .40 * np.clip(d_ - .62, 0, 1) ** 1.5, 0, 1) * 255).astype(np.uint8)] * 3)
_r = np.random.default_rng(3); GRAIN = [cv2.merge([cv2.resize(np.clip(128 + _r.normal(0, 24, (H // 2, W // 2)), 0, 255).astype(np.uint8), (W, H))] * 3) for _ in range(5)]


def grade(im, bloom=.30, sat=1.18):
    sm = cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA); lum = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
    m = cv2.threshold(lum, 232, 255, cv2.THRESH_BINARY)[1]; br = cv2.bitwise_and(sm, sm, mask=m); bl = cv2.addWeighted(cv2.GaussianBlur(br, (0, 0), 6), .5, cv2.GaussianBlur(br, (0, 0), 18), .5, 0)
    im = cv2.add(im, cv2.convertScaleAbs(cv2.resize(bl, (W, H)), alpha=bloom * .5)); im = cv2.LUT(im, LUTC); l_ = cv2.cvtColor(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR); im = cv2.addWeighted(im, sat, l_, 1 - sat, 0); return cv2.multiply(im, VIG3, scale=1 / 255.)


def cover(im, z=1., dx=0., dy=0., rot=0.):
    h, w = im.shape[:2]; k = max(W / w, H / h) * z; r = math.radians(rot); co, si = math.cos(r) * k, math.sin(r) * k
    M = np.array([[co, -si, W / 2 + dx - (w / 2 * co - h / 2 * si)], [si, co, H / 2 + dy - (w / 2 * si + h / 2 * co)]], np.float32)
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


_cap = {}
def shot(s, i):
    """picture i of a scene"""
    q = _cap.get(s)
    if q is None:
        f = SRC + s + '.mp4'; P = [(0, tl.N[s], f)] if os.path.exists(f) else parts(SRC.rstrip('/'), s)[0]
        if not P: a = np.zeros((H, W, 3), np.uint8); a[:] = (90, 60, 50); cv2.putText(a, s, (300, 1000), 0, 4, (255, 255, 255), 6); return a
        q = _cap[s] = [[cv2.VideoCapture(p[2]) for p in P], P[-1][1], -1, None, P]
    i = max(0, min(q[1] - 1, i))
    if i == q[2]: return q[3].copy()
    n = next(k for k, p in enumerate(q[4]) if i < p[1]); c = q[0][n]; j = i - q[4][n][0]
    if i != q[2] + 1 or j == 0: c.set(cv2.CAP_PROP_POS_FRAMES, j)
    ok, a = c.read(); assert ok, (s, i); q[2] = i; q[3] = cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC) if a.shape[1] != W else a; return q[3].copy()


def zblur(im, amt, cx=W / 2, cy=H / 2, n=4):
    s = cv2.resize(im, (W // 2, H // 2), interpolation=cv2.INTER_AREA); o = s; cx /= 2; cy /= 2
    for k in range(1, n + 1):
        z = 1 + amt * k / n; o = cv2.addWeighted(o, k / (k + 1), cv2.warpAffine(s, np.array([[z, 0, cx - cx * z], [0, z, cy - cy * z]], np.float32), (W // 2, H // 2), borderMode=cv2.BORDER_REFLECT_101), 1 / (k + 1), 0)
    return cv2.resize(o, (W, H), interpolation=cv2.INTER_LINEAR)


def flash(im, a, col=(255, 255, 255)): return im if a <= 0 else cv2.addWeighted(im, 1 - a, np.full_like(im, col), a, 0)
def eo(t): t = min(1, max(0, t)); return 1 - (1 - t) ** 3
def eio(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)


@functools.lru_cache(6)
def _png(i):
    p = CF + '%04d.png' % i
    if not os.path.exists(p): p = CF + '%04d.webp' % i
    if not os.path.exists(p): return None
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED); al = cv2.merge([a[..., 3]] * 3); return np.dstack([cv2.multiply(a[..., :3], al, scale=1 / 255.), a[..., 3]])


def cards(im, i):
    a = _png(i)
    if a is None: return im
    return cv2.add(cv2.multiply(im, cv2.merge([255 - a[..., 3]] * 3), scale=1 / 255.), a[..., :3])


_strip = None
def passroad(i, n):
    """the 30 levels of the pass race by"""
    global _strip
    if _strip is None:
        a = cv2.imread(BT + 'pass.jpg'); _strip = a
    s = _strip; h, w = s.shape[:2]; k = 1390 / h; t = eio(i / (n - 7)); x0, x1 = 760, w - 280; cx = x0 + (x1 - x0) * t; v = (x1 - x0) / (n - 7) * (6 * (i / (n - 7)) * (1 - i / (n - 7)) if 0 < i < n - 7 else 0) * k
    z = k * (1.0 + .10 * eio((i - n + 12) / 11)); r = math.radians(-5 + 3 * t); co, si = math.cos(r) * z, math.sin(r) * z; M = np.array([[co, -si, W / 2 - (cx * co - h / 2 * si)], [si, co, H * .555 - (cx * si + h / 2 * co)]], np.float32)
    im = cv2.warpAffine(s, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    if v > 20: b = int(min(150, v * .42)) | 1; im = cv2.blur(im, (b, 1))
    return im


# ---------- words: what they say, as they say it. first, last picture, text, colour, size
def caps():
    L = []
    def c(a, b, t, col=WH, sz=150, y=1500, sh=0): L.append((a, b, t, col, sz, y, sh))
    c(2, 44, 'WHO STOLE', WH, 150, 300); c(14, 80, 'CHRISTMAS?', YE, 170, 460)
    c(116, 143, 'CHRISTMAS...', WH, 150); c(144, 180, 'IS MINE!', YE, 230, 1500, 1)
    c(229, 254, 'NEW MODE!', WH, 170); c(259, 288, 'PRESENT HEIST!', YE, 170, 1500, 1)
    c(337, 360, 'GRAB PRESENTS', WH, 160, 420); c(361, 384, 'RAM PEOPLE', YE, 176, 420); c(385, 401, 'STEAL', WH, 190, 420); c(402, 432, 'EVERYTHING!', RE, 190, 420, 1)
    c(436, 448, 'BUT', WH, 150); c(448, 464, 'NOBODY', YE, 210, 1500, 1); c(464, 480, 'STEALS FROM—', WH, 150)
    c(505, 519, 'HEY!', RE, 260, 1500, 1); c(520, 552, 'THOSE ARE MINE!', WH, 160, 1500, 1)
    c(555, 568, 'THIS IS', WH, 150, 380)
    c(602, 624, 'HE FREEZES', WH, 170, 1500); c(625, 648, 'THE ROAD!', IC, 215, 1500)
    c(686, 703, 'HE WORKS', WH, 170, 250); c(704, 743, 'FOR ME.', YE, 230, 260)
    c(744, 780, 'WOAAAAH!', RE, 220, 1530, 2)
    c(787, 815, 'ME HARBOUR.', WH, 170, 1500); c(818, 851, 'ME CANNONS!', YE, 180, 1530, 1)
    c(854, 874, 'AND NOBODY', WH, 170, 250); c(875, 906, 'JUMPS OVER ME SH—', YE, 160, 250)
    c(974, 987, 'OH,', WH, 180, 250); c(988, 1020, 'COME ON.', WH, 200, 250)
    c(1095, 1106, 'WAIT...', WH, 150, 1530); c(1107, 1128, 'IS THAT ME HAT?!', YE, 160, 1530, 1)
    c(1129, 1164, '30 REWARDS!', YE, 200, 285, 0)
    c(1188, 1202, 'WHY IS HE', WH, 160, 1530); c(1203, 1236, 'GOLD?!', YE, 250, 1530, 2)
    c(1243, 1264, 'OKAY.', WH, 150, 1530); c(1265, 1287, "THAT'S IT.", WH, 150, 1530); c(1288, 1309, 'GO AWAY.', WH, 150, 1530)
    c(1327, 1340, 'WHAT...', WH, 140, 1540); c(1341, 1368, 'IS THAT NOISE?', WH, 140, 1540)
    c(1376, 1410, 'HO HO HO!', RE, 210, 1430, 1); c(1412, 1452, "I'M FREE!", YE, 240, 1430, 1)
    c(1453, 1500, 'NOOOOO!', RE, 260, 1530, 2)
    return L


CAPS = caps()


def words(im, f):
    for a, b, t, c, sz, y, sh in CAPS:
        if a <= f < b:
            k = f - a; s = pop(k); w = word(t, c, sz, 935); q = (math.sin(f * 9.1) * 7, math.cos(f * 7.3) * 6) if sh == 1 and k < 12 else (math.sin(f * 9.1) * 9, math.cos(f * 7.3) * 8) if sh == 2 else (0, 0)
            rot = (-2.2, 1.6, -.6)[(a // 3) % 3]; put(im, w, W / 2 + q[0], y + q[1], s * (1 + .0025 * min(k, 22)), rot)


PL = {'c1': ('FROSTBITE', 'NEW DRIVER', '../car/frost.webp', '#59c8ff', '#0a59c4', 15), 'e1': ('CAPTAIN CLAUS', 'NEW SKIN', '../car/s32.webp', '#ff3b52', '#a0001e', 3), 'e2': ('ICE BLAZE', 'NEW SKIN', '../car/s34.webp', '#59c8ff', '#0a59c4', 3),
      'e3': ('SNOWMAN PIRATE', 'NEW SKIN', '../car/s33.webp', '#8f7bff', '#3a1a9a', 3), 'f2': ('GOLD FROSTBITE', 'LEVEL 30', '../car/s35.webp', '#ffc83a', '#b86a00', 2)}


def tag(im, t, i, y, col=YE, x=W / 2, sz=70):
    if i >= 0: put(im, word(t, col, sz, 900), x, y, pop(i), -2)


def draw(f):
    s, a, b = next(q for q in tl.SC if q[1] <= f < q[2]); i = f - a; n = b - a; t = i / max(1, n - 1); pz = 1 + .06 * (1 - eo(i / 5))
    if s == 'bc': im = cards(cv2.convertScaleAbs(cover(grade(shot('b1', 99)), 1.05), alpha=.7) if i < 40 else grade(shot('b2', 0)), i)
    elif s == 'f1': im = grade(passroad(i, n), .1, 1.05)
    else:
        im = shot(s, i); im = cover(im, pz) if pz > 1.003 else im; im = grade(im)
    # ---- each scene's own things
    if s == 'a3' and i in (60, 61, 62, 63): im = zblur(im, .10 - .025 * (i - 60), W / 2, 900)
    if s == 'a4':
        k = i - 2
        if 0 <= k < 4: im = flash(im, .5 - .13 * k)
        if i >= 12: put(im, word('SEASON 1', WH, 120, 700), W / 2, 1330, pop(i - 12), -2)
        if i >= 18: put(im, word('FROZEN HEIST', IC, 190, 925), W / 2, 1490 + 4 * math.sin(f * .3), pop(i - 18) * (1 + .002 * (i - 18)), 1.4)
    if s == 'bc': tag(im, 'NEW: PLAYER CARDS', i - 3, 170, YE, sz=104) if i < 36 else None
    if s == 'b2' and i < 14: im = cards(im, 48 + i)
    if s == 'b7':
        k = i - 3
        if k == 0: im = zblur(im, .18)
        if 0 <= k < 3: im = flash(im, .6 - .2 * k)
        if k >= 0: put(im, boom('BAM!'), 610, 1290, (.5, .9, 1.1, 1.)[min(3, k)] * .92, -9 + k * .5)
    if s == 'c1' and 7 <= i < 10: im = flash(im, .5 - .15 * (i - 7), (255, 245, 225))
    if s == 'd1': tag(im, 'NEW DROP', i - 3, 235, WH, sz=112); tag(im, 'FROZEN HARBOUR', i - 6, 365, IC, sz=150)
    if s == 'd4':
        k = i - 6
        if k == 0: im = zblur(im, .14, W / 2, 800)
        if 0 <= k < 3: im = flash(im, .5 - .16 * k)
        if 0 <= k < 20: put(im, boom('BONK!'), 760, 420, (.5, .9, 1.1, 1.)[min(3, k)] * .74 * (1 - eio((k - 16) / 4)), 9 - k * .5)
    if s == 'd5' and i >= 9: put(im, word('BULLSEYE!', YE, 210, 980), W / 2, 420, pop(i - 9) * (1 + .003 * i), -3)
    if s in PL:
        p = PL[s]; k = i - p[5]
        if k >= 0: put(im, plate(*p[:3], a=p[3], b=p[4]), W / 2 + (1 - eo((k + 1) / 5)) * 1000 * (-1 if s in ('e2', 'f2') else 1), 1470, 1.08, -2 if s in ('e2', 'c1') else 2)
    if s in ('e1', 'e2', 'e3') and i < 2: im = flash(im, .4 - .2 * i)
    if s == 'f2' and i < 4: im = flash(im, .7 - .18 * i, (150, 225, 255))
    if s == 'g4':
        if i < 5: im = flash(im, .9 - .19 * i)
        tag(im, 'SANTA IS FREE', i - 44, 235, YE, sz=150); tag(im, 'UNTIL DECEMBER 26', i - 49, 370, WH, sz=112)
    if s == 'h1':
        put(im, word('SEASON 1', WH, 104, 700), W / 2, 190, pop(i - 12), -2); put(im, word('FROZEN HEIST', IC, 184, 950), W / 2, 325, pop(i - 15), 1.3); put(im, word('STARTS DECEMBER 24', YE, 128, 980), W / 2, 1330, pop(i - 24), -1)
        put(im, word('PLAY FREE IN YOUR BROWSER', WH, 96, 960), W / 2, 1443, pop(i - 36), -1); put(im, word('LINK IN BIO', YE, 150, 900), W / 2, 1562, pop(i - 42), 1.2)
    words(im, f)
    return cv2.addWeighted(im, 1, GRAIN[f % 5], .022, -2.8)


def enc(out, a, b):
    tmp = out[:-4] + '.part.mp4'; p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', '30', '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'faster', '-crf', '18', '-maxrate', '16M', '-bufsize', '24M', '-profile:v', 'high', '-g', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', '15360', tmp], stdin=subprocess.PIPE)
    for f in range(a, b): p.stdin.write(draw(f).tobytes())
    p.stdin.close(); assert p.wait() == 0; os.replace(tmp, out)


if __name__ == '__main__':
    m = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    if m == 'still':
        fs = [int(q) for q in sys.argv[3].split(',')]; c = int(sys.argv[4]) if len(sys.argv) > 4 else 6; w = int(sys.argv[5]) if len(sys.argv) > 5 else 300; h = w * 16 // 9; o = np.zeros(((len(fs) + c - 1) // c * (h + 4), c * (w + 4), 3), np.uint8)
        for k, f in enumerate(fs): q = cv2.resize(draw(f), (w, h), interpolation=cv2.INTER_AREA); cv2.putText(q, str(f), (6, 20), 0, .55, (0, 255, 255), 2); Y, X = k // c * (h + 4), k % c * (w + 4); o[Y:Y + h, X:X + w] = q
        cv2.imwrite(sys.argv[2], o, [1, 80]); print(o.shape)
    if m == 'one': cv2.imwrite(sys.argv[2], draw(int(sys.argv[3])), [1, 95])
    if m == 'seg':
        for s, a, b in tl.SC:
            if s in sys.argv[2].split(','): enc(OUT + '%s.mp4' % s, a, b); print(s, flush=True)
    if m == 'part':
        k, n = map(int, sys.argv[2].split('/')); tot = 0
        for s, a, b in tl.SC:
            if min(n - 1, int(tot * n / tl.END)) == k: enc(OUT + '%s.mp4' % s, a, b); print(s, flush=True)
            tot += b - a
    if m == 'join':
        open(OUT + 'l.txt', 'w').write(''.join("file '%s'\n" % (OUT + '%s.mp4' % s) for s, a, b in tl.SC)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', OUT + 'l.txt', '-c', 'copy', '-movflags', '+faststart', sys.argv[2]], check=True); print(sys.argv[2], os.path.getsize(sys.argv[2]))
