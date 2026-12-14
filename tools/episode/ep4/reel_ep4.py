# X: Born to Rocket EP3 path B, Reels cut: recap intro, fast cuts (every shot <= 2 s), burned captions, A/B ending.
# Picture comes from the filmed 1080x1920 frames, sound from the synced EP1 WAV (cut along with the picture),
# narration from the ElevenLabs take (vo.wav) placed by its word timings.
# Usage: python3 reel.py FRAMES_DIR EP1_SOUND.wav VO.wav|none WORDS.json OUT.mp4
import sys, os, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

VO, WORDS, OUT = sys.argv[1:4]
TOP = json.load(open(sys.argv[4])) if len(sys.argv) > 4 and sys.argv[4] != 'none' else None  # {user,text,likes,reply,fr,frames:[..]}
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FRS = {'ep1': '/tmp/epF', 'ep2': '/tmp/ep2F', 'ep3': '/tmp/ep3F', 'ep3b': '/tmp/ep3bF', 'ep4': '/tmp/ep4P'}
SNDS = {'ep1': '/home/claude/out/X Born to Rocket EP1 sound.wav', 'ep2': '/home/claude/out/X Born to Rocket EP2 sound.wav', 'ep3': '/home/claude/out/X Born to Rocket EP3A sound.wav', 'ep3b': '/home/claude/out/X Born to Rocket EP3B sound.wav', 'ep4': '/home/claude/out/X Born to Rocket EP4 sound.wav'}
W, H, FPS, SR = 1080, 1920, 24, 48000
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL, ORG = (255, 210, 30), (255, 106, 20)
def font(sz): return ImageFont.truetype(FONT, sz)

# ---------------- edit decision list ----------------
# ('src', start_s, dur, zoom, cx, cy, extras)  or  ('still', frame, dur, zoom, cx, cy, extras)
X0 = (0.47, 0.45)
# shots: (kind, frames, start_s|frame, dur, zoom, cx, cy, extras)   frames: 'ep1' | 'ep2'
INTRO = [
  ('src', 'ep3b', 0.3, 1.10, 1.05, 0.5, 0.5, {}),
  ('src', 'ep3b', 1.6, 1.05, 1.15, 0.5, 0.5, {'tag': ('X', 'ROCKET', (255, 90, 31))}),
  ('src', 'ep3b', 6.2, 0.90, 1.0, 0.5, 0.5, {'tag': ('BLAZE', 'TURBO', (255, 110, 20))}),
  ('src', 'ep3b', 8.0, 0.90, 1.0, 0.5, 0.5, {'tag': ('SHIFTER', 'GEARS', (255, 176, 32))}),
  ('src', 'ep4', 13.2, 0.80, 1.0, 0.5, 0.5, {'flash': 1}),
  ('src', 'ep4', 17.2, 0.80, 1.0, 0.5, 0.5, {}),
  ('src', 'ep4', 21.3, 0.80, 1.0, 0.5, 0.5, {}),
  ('still', 'ep4', 456, 1.05, 1.15, 0.5, 0.45, {'title': 1, 'flash': 1}),
]
PREV = [('src', 'ep3b', 18.8, 1.5, 1.0, 0.5, 0.5, {'prev': 1}), ('src', 'ep3b', 20.4, 1.4, 1.0, 0.5, 0.5, {'prev': 1}),
        ('src', 'ep3b', 21.9, 1.3, 1.0, 0.5, 0.5, {'prev': 1}), ('src', 'ep3b', 23.3, 1.4, 1.0, 0.5, 0.5, {'prev': 1})]
_B = [0, 1.6, 3.2, 4.8, 6.3, 7.6, 9.0, 10.6, 12.2, 12.9, 14.0, 15.4, 17.0, 18.4, 19.6, 21.0, 22.6, 24.2, 25.4, 27.2, 28.6, 29.4, 31.2, 32.3, 33.4, 35.0, 36.9, 38.6, 40.4, 42.2, 43.8, 44.6, 46.0]
MAIN = [('src', 'ep4', _B[i], round(_B[i + 1] - _B[i], 3), 1.0, 0.5, 0.5, ({'label': 1} if _B[i] == 0 else {'flash': 1} if _B[i] in (12.9, 14.0, 35.0, 44.6) else {})) for i in range(len(_B) - 1)]
# one combined voice track: narrator intro | narrator "last time" | the cars' dialogue | narrator question
VOL = [(0.0, 3.40, ('intro', 0, 0.1)), (4.0, 7.35, ('intro', 3, 0.3)),
       (7.4, 12.7, ('prev', 0, 0.3)),
       (13.0, 14.65, ('main', 0, 0.3)),
       (16.05, 18.95, ('main', 2, 0.15)),
       (22.05, 24.35, ('main', 6, 0.35)),
       (27.4, 29.65, ('main', 10, 0.7)),
       (34.9, 38.05, ('main', 15, 1.2)),
       (38.2, 39.9, ('main', 18, 0.1)),
       (40.2, 41.8, ('main', 19, 0.3)),
       (42.1, 44.0, ('main', 21, 0.0)),
       (44.2, 46.4, ('main', 22, 0.3)),
       (46.5, 49.35, ('main', 24, 0.4)),
       (49.6, 54.7, ('main', 26, 0.0)),
       (55.0, 56.16, ('main', 29, 0.1)),
       (58.7, 67.72, ('end', 0, 0.0))]
SPK = [None, None, None] + ["x", "x", "x", "x", "x", "x", "h", "x", "h", "h", "h", "x"] + [None]   # who speaks each VOL line: x / h / narrator
VO6 = 67.72 - 58.7
END_START_SHIFT = -0.5
ENDS = [(0.0, 1.2, 1.35, 0.5, 0.5, 'q'), (1.2, 2.9, 1.45, 0.42, 0.5, 'A'), (2.9, 4.0, 1.25, 0.55, 0.45, 'A'),
        (4.0, 5.6, 1.45, 0.42, 0.55, 'B'), (5.6, 7.2, 1.25, 0.55, 0.5, 'B'),
        (7.2, 8.4, 1.05, 0.5, 0.5, 'AB'), (8.4, VO6 + 0.9, 1.25, 0.5, 0.47, 'AB')]
FREEZE_FRAME = ('ep4', 1070)

# ---------------- build timeline ----------------
shots, t = [], 0.0
def add(lst, part):
    global t
    for s in lst: shots.append(dict(kind=s[0], fr=s[1], src=s[2], dur=s[3], z=s[4], cx=s[5], cy=s[6], ex=s[7], t0=t, part=part)); t += s[3]
intro0 = len(shots); add(INTRO, 'intro'); title_i = len(shots) - 1
TOP_REPLY_T = None; TOP_CARD_T = 0.0; top0 = len(shots)
if TOP:  # the top comment + our voiced reply take the place of the "last time / you chose" segment
    rep = [v for v in VOL if v[2][0] == 'top']; lead = [v for v in VOL if v[2][0] == 'toplead']
    if rep: TOP_REPLY_T = rep[0][2][2]
    TOP_CARD_T = (lead[0][2][2] + lead[0][1] - lead[0][0] - 0.05) if lead else 0.0   # card pops as "...you chose:" ends
    top_len = max([3.7, TOP_CARD_T + 2.5] + [v[2][2] + v[1] - v[0] + 0.6 for v in rep + lead])
    nsh = int(np.ceil(top_len / 1.85)); fl = TOP['frames']
    add([('still', TOP['fr'], fl[i % len(fl)], top_len / nsh, 1.12 + 0.12 * (i % 2), 0.5, 0.48, {'top': 1}) for i in range(nsh)], 'top')
    PREV = []
prev0 = len(shots); add(PREV, 'prev'); main0 = len(shots); add(MAIN, 'main')
end_t0 = t + END_START_SHIFT
shots[-1]['dur'] += END_START_SHIFT; t = end_t0
end0 = len(shots)
for a, b, z, cx, cy, card in ENDS:
    shots.append(dict(kind='still', fr=FREEZE_FRAME[0], src=FREEZE_FRAME[1], dur=b - a, z=z, cx=cx, cy=cy, ex={'card': card}, t0=t, part='end')); t += b - a
TOTAL = t
assert all(s['dur'] <= 2.0 + 1e-6 for s in shots), [(i, s['dur']) for i, s in enumerate(shots) if s['dur'] > 2]
def where(w):
    part, i, off = w
    if part in ('top', 'toplead'): return shots[top0]['t0'] + off
    if part == 'intro': return shots[intro0 + i]['t0'] + off
    if part == 'main': return shots[main0 + i]['t0'] + off
    if part == 'prev': return shots[prev0 + i]['t0'] + off
    return end_t0 + off
vo_place = [(a, b, where(w)) for a, b, w in VOL]
if os.environ.get('PLACE_ONLY'): print(json.dumps({'total': TOTAL, 'vo': vo_place})); sys.exit(0)

# ---------------- captions from the word timings ----------------
words = [w for w in json.load(open(WORDS)) if not w['text'].startswith('[') and not w['text'].endswith(']')]
def clean(s): return s.strip('.!?:,').lower()
caps = []  # (t_on, t_off, [words])
for vi, ((a, b, o), (_, _, wh)) in enumerate(zip(vo_place, VOL)):
    if wh[0] == 'top': continue
    spk = SPK[vi]  # the reply bubble already shows this line
    ws = [w for w in words if a - 0.01 <= w['start'] < b]
    chunk = []
    for j, w in enumerate(ws):
        if chunk and sum(len(clean(x['text'])) + 1 for x in chunk) + len(clean(w['text'])) > 14:  # keep each caption inside the frame
            caps.append([o + chunk[0]['start'] - a, o + chunk[-1]['end'] - a, chunk, wh[0], spk]); chunk = []
        chunk.append(w)
        txt = w['text']; nx = ws[j + 1]['text'] if j + 1 < len(ws) else '.'
        weak = clean(txt) in ('to', 'a', 'and', 'the', 'is', 'his', 'in', 'its', 'or') or txt.endswith(':')
        last_word_next = nx[-1] in '.!?' and len(chunk) < 4
        if (len(chunk) >= 3 and not weak and not last_word_next) or len(chunk) == 5 or txt[-1] in '.!?' or txt.endswith('...'):
            caps.append([o + chunk[0]['start'] - a, o + chunk[-1]['end'] - a, chunk, wh[0], spk]); chunk = []
    if chunk: caps.append([o + chunk[0]['start'] - a, o + chunk[-1]['end'] - a, chunk, wh[0], spk])
for i in range(len(caps)):  # hold each caption until the next one (max 0.6 s extra)
    nxt = caps[i + 1][0] if i + 1 < len(caps) else TOTAL
    caps[i][1] = min(nxt, caps[i][1] + (0.1 if caps[i][3] == 'toplead' else 0.6))  # the lead-in caption clears before the card
HOT = {'x', 'rocket', 'champion', 'ability', 'almost', 'a', 'b', 'race', 'secret'}

def text_img(parts, size, stroke=10):  # parts: [(text, color)] on one line
    f = font(size); gap = int(size * 0.28)
    widths = [f.getbbox(p[0], stroke_width=stroke)[2] for p in parts]
    w = sum(widths) + gap * (len(parts) - 1) + 2 * stroke; h = int(size * 1.45) + 2 * stroke
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = stroke
    for (txt, col), ww in zip(parts, widths):
        d.text((x, stroke), txt, font=f, fill=col + (255,), stroke_width=stroke, stroke_fill=(0, 0, 0, 255)); x += ww + gap
    return im
cap_imgs = []
SPKCOL = {'x': (255, 255, 255), 'h': (255, 84, 70)}
for on, off, ch, _k, spk in caps:
    parts = [(w['text'].replace('...', '').upper(), SPKCOL[spk] if spk else (YEL if clean(w['text']) in HOT else (255, 255, 255))) for w in ch]
    parts = [p for p in parts if p[0]]
    im = text_img(parts, 96)
    if im.width > W - 60: im = im.resize((W - 60, int(im.height * (W - 60) / im.width)), Image.LANCZOS)
    cap_imgs.append(im)

def pill_card(letter, text, col, dim=False):
    w, h = 940, 170; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 38, fill=(12, 14, 24, 215), outline=col + (255,), width=7)
    d.ellipse((22, 22, 148, 148), fill=col + (255,)); f = font(92)
    bb = d.textbbox((0, 0), letter, font=f); d.text((85 - (bb[2] + bb[0]) / 2, 85 - (bb[3] + bb[1]) / 2), letter, font=f, fill=(255, 255, 255, 255))
    f2 = font(60); bb = d.textbbox((0, 0), text, font=f2); d.text((180, h / 2 - (bb[3] + bb[1]) / 2), text, font=f2, fill=(255, 255, 255, 255))
    if dim: im.putalpha(im.getchannel('A').point(lambda a: int(a * 0.45)))
    return im
CARD_A, CARD_B = pill_card('A', 'TEAM UP WITH HUNTER', ORG), pill_card('B', 'WARN BLAZE & SHIFTER', (40, 170, 255))
import topcomment
TOPCARD = topcomment.card(TOP['user'], TOP['text'], TOP['likes']) if TOP else None
TOPREPLY = topcomment.reply_card(TOP['reply']) if TOP and TOP.get('reply') and TOP_REPLY_T is not None else None
CARD_CH = pill_card('B', 'HIDE THE ROCKET', (40, 170, 255))
CHOSE = text_img([('YOU CHOSE', YEL)], 110, 12)
PREVTAG = text_img([('LAST TIME', (255, 255, 255))], 64, 9)
CARD_Ad, CARD_Bd = pill_card('A', 'TEAM UP WITH HUNTER', ORG, True), pill_card('B', 'WARN BLAZE & SHIFTER', (40, 170, 255), True)
COMMENT = text_img([('COMMENT', (255, 255, 255)), ('A', YEL), ('OR', (255, 255, 255)), ('B', YEL)], 104, 12)
QUEST = text_img([('WHAT NEXT?', YEL)], 120, 12)
TITLE1 = text_img([('X:', ORG), ('BORN TO ROCKET', (255, 255, 255))], 96, 11)
if TITLE1.width > W - 80: TITLE1 = TITLE1.resize((W - 80, int(TITLE1.height * (W - 80) / TITLE1.width)), Image.LANCZOS)
TITLE2 = text_img([('EPISODE 4', YEL)], 70, 9)
LABEL1 = text_img([("THE HUNTER'S TRAIL", (255, 255, 255))], 100, 12)
LABEL2 = text_img([('EPISODE 4', YEL)], 62, 9)
def tag_img(name, ab, col):
    a = text_img([(name, (255, 255, 255))], 150, 12)
    f = font(64); bb = f.getbbox(ab); pw, ph = bb[2] + 80, 110
    p = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    d.rounded_rectangle((0, 0, pw - 1, ph - 1), 55, fill=col + (255,), outline=(0, 0, 0, 255), width=6)
    d.text((40, ph / 2 - (bb[3] + bb[1]) / 2), ab, font=f, fill=(255, 255, 255, 255))
    out = Image.new('RGBA', (max(a.width, pw), a.height + ph), (0, 0, 0, 0)); out.alpha_composite(a, ((out.width - a.width) // 2, 0)); out.alpha_composite(p, ((out.width - pw) // 2, a.height - 10))
    return out
TAGS = {}

def paste(fr, im, cx, cy, scale=1.0, alpha=1.0):
    if scale != 1.0: im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    a = np.asarray(im); x0, y0 = int(cx - a.shape[1] / 2), int(cy - a.shape[0] / 2)
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + a.shape[1]), min(H, y0 + a.shape[0])
    if xb <= xa or yb <= ya: return
    sub = a[ya - y0:yb - y0, xa - x0:xb - x0].astype(np.float32); al = sub[..., 3:4] / 255 * alpha
    reg = fr[ya:yb, xa:xb].astype(np.float32); fr[ya:yb, xa:xb] = (reg * (1 - al) + sub[..., 2::-1] * al).astype(np.uint8)
def pop(k):  # 0..1 -> overshoot scale
    k = min(1, max(0, k)); return 1 + 0.18 * np.sin(np.pi * k) * (1 - k) * 2 if k < 1 else 1.0

cache = {}
NFR = {k: len([f for f in os.listdir(v) if f.endswith('.jpg')]) for k, v in FRS.items() if os.path.isdir(v)}
def src_frame(fr, i):
    i = int(min(NFR[fr] - 1, max(0, i)))
    if (fr, i) not in cache:
        if len(cache) > 40: cache.pop(next(iter(cache)))
        cache[(fr, i)] = cv2.imread(os.path.join(FRS[fr], '%04d.jpg' % i))
    return cache[(fr, i)]
def framed(img, z, cx, cy):
    hw, hh = W / (2 * z), H / (2 * z); px = min(W - hw, max(hw, cx * W)); py = min(H - hh, max(hh, cy * H))
    M = np.float32([[z, 0, W / 2 - z * px], [0, z, H / 2 - z * py]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

# ---------------- render picture ----------------
NF = 0 if os.environ.get('SKIP_VIDEO') else int(round(TOTAL * FPS))
enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '/tmp/reel_video.mp4'], stdin=subprocess.PIPE)
si = 0
for n in range(NF):
    tt = n / FPS
    while si + 1 < len(shots) and tt >= shots[si + 1]['t0'] - 1e-9: si += 1
    s = shots[si]; k = (tt - s['t0']) / s['dur']; lt = tt - s['t0']
    if s['kind'] == 'src': img = src_frame(s['fr'], round((s['src'] + lt) * FPS))
    else: img = src_frame(s['fr'], s['src'])
    z = s['z'] * (1 + 0.06 * k)  # slow push-in
    fr = framed(img, z, s['cx'], s['cy'])
    ex = s['ex']
    if ex.get('title'):
        fr = cv2.addWeighted(cv2.GaussianBlur(fr, (0, 0), 14), 0.55, np.zeros_like(fr), 0.45, 0)
        paste(fr, TITLE1, W / 2, 820, pop(lt / 0.25)); paste(fr, TITLE2, W / 2, 960, pop((lt - .1) / 0.25), min(1, lt / 0.15))
    if 'tag' in ex:
        key = ex['tag'][0]
        if key not in TAGS: TAGS[key] = tag_img(*ex['tag'])
        paste(fr, TAGS[key], W / 2, 430, pop(lt / 0.22))
    if ex.get('top'):
        fr = cv2.addWeighted(cv2.GaussianBlur(fr, (0, 0), 16), 0.5, np.zeros_like(fr), 0.5, 0)
        tt0 = tt - shots[top0]['t0']; cy = 640 if TOPREPLY is not None else 880; kc = tt0 - TOP_CARD_T
        if kc >= 0: paste(fr, TOPCARD, W / 2, cy, pop(kc / 0.3) if kc < 0.3 else 1.0)
        if TOPREPLY is not None and tt0 >= TOP_REPLY_T - 0.15:
            k = tt0 - TOP_REPLY_T + 0.15; paste(fr, TOPREPLY, W / 2 + 40, cy + TOPCARD.height / 2 + TOPREPLY.height / 2 + 6, pop(k / 0.3) if k < 0.3 else 1.0)
    if ex.get('label'):
        paste(fr, LABEL1, W / 2, 560, pop(lt / 0.3)); paste(fr, LABEL2, W / 2, 680, pop((lt - .15) / 0.3), min(1, max(0, lt / .2)))
    if ex.get('prev'):  # flashback look: cooler, darker, "LAST TIME" tag
        fr = cv2.addWeighted(fr, 0.72, np.full_like(fr, (90, 40, 20)), 0.28, 0)
        paste(fr, PREVTAG, W / 2, 300)
    if ex.get('chosen'):
        fr = cv2.addWeighted(fr, 0.6, np.zeros_like(fr), 0.4, 0)
        paste(fr, CHOSE, W / 2, 400, pop(lt / 0.25)); paste(fr, CARD_CH, W / 2, 580, pop((lt - .25) / 0.25), min(1, max(0, (lt - .2) / .1)))
    if 'card' in ex:
        c = ex['card']; et = tt - end_t0
        fr = cv2.addWeighted(fr, 0.78, np.zeros_like(fr), 0.22, 0)
        if c == 'q': paste(fr, QUEST, W / 2, 470, pop(lt / 0.25))
        if c == 'A': paste(fr, CARD_A, W / 2, 470, pop((et - 1.9) / 0.25))
        if c == 'B': paste(fr, CARD_Ad, W / 2, 360); paste(fr, CARD_B, W / 2, 560, pop((et - 5.5) / 0.25))
        if c == 'AB':
            paste(fr, CARD_A, W / 2, 360); paste(fr, CARD_B, W / 2, 560)
            paste(fr, COMMENT, W / 2, 800, (pop(lt / 0.25) if tt - end_t0 < 10.4 else 1.0) * (1 + 0.04 * np.sin(lt * 9)))
    if ex.get('flash') and lt < 0.16:
        fr = cv2.addWeighted(fr, lt / 0.16, np.full_like(fr, 255), 1 - lt / 0.16, 0)
    if n % 1 == 0:
        for (on, off, _, _k, _s), im in zip(caps, cap_imgs):
            if on <= tt < off: paste(fr, im, W / 2, 1310, pop((tt - on) / 0.12) if tt - on < 0.12 else 1.0); break
    if s['part'] == 'end' and lt < 2 / FPS and si != end0:  # tiny white blink on end-card cuts
        fr = cv2.addWeighted(fr, 0.75, np.full_like(fr, 255), 0.25, 0)
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait()
if os.environ.get('SKIP_VIDEO'): os.replace('/tmp/reel_video_keep.mp4', '/tmp/reel_video.mp4') if os.path.exists('/tmp/reel_video_keep.mp4') else None

# ---------------- sound ----------------
N = int(TOTAL * SR) + SR
EPS = {k: wavfile.read(v)[1].astype(np.float32) / 32768 for k, v in SNDS.items()}
sfx = np.zeros((N, 2), np.float32); rng = np.random.default_rng(5)
def fade(seg, ms=6):
    n = min(len(seg) // 2, int(ms * SR / 1000)); r = np.linspace(0, 1, n)[:, None]
    seg = seg.copy(); seg[:n] *= r; seg[-n:] *= r[::-1]; return seg
def addst(buf, sig, t0, g=1.0, pan=0.0):
    a = int(t0 * SR); sig = sig if sig.ndim == 2 else np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], 1)
    b = min(len(buf), a + len(sig)); buf[a:b] += sig[:b - a] * g
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
def hit(d=0.9, g=1.0):
    n = int(d * SR); e = np.exp(-np.arange(n) / SR * 5)
    return (lp(rng.standard_normal(n), 150) * 3 + np.sin(2 * np.pi * np.cumsum(np.geomspace(90, 40, n)) / SR) * 0.8) * e * g
def whoosh(d=0.35):
    n = int(d * SR); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return bp(rng.standard_normal(n), 500, 5000) * e * 0.5
for s in shots:  # picture-synced sound for the story shots
    if s['part'] in ('main', 'prev'):
        a = int(s['src'] * SR) if s['kind'] == 'src' else int(23.0 * SR); b = a + int(s['dur'] * SR)
        addst(sfx, fade(EPS[s['fr']][a:b]), s['t0'], 0.8 if s['part'] == 'prev' else 1.0)
    elif s['part'] == 'intro':
        addst(sfx, whoosh(), max(0, s['t0'] - 0.18), 0.5); addst(sfx, hit(0.7), s['t0'], 0.35)
addst(sfx, hit(1.6, 1.0), shots[title_i]['t0'], 0.9)  # title impact
if TOP:
    T0 = shots[top0]['t0']; addst(sfx, whoosh(0.4), max(0, T0 + TOP_CARD_T - 0.2), 0.5); ding = np.sin(2 * np.pi * 1318 * np.arange(int(.6 * SR)) / SR) * np.exp(-np.arange(int(.6 * SR)) / SR * 7)
    addst(sfx, ding, T0 + TOP_CARD_T + 0.12, 0.12)
    if TOP_REPLY_T is not None: addst(sfx, whoosh(0.3), T0 + max(0, TOP_REPLY_T - 0.25), 0.35)
    addst(sfx, np.sin(2 * np.pi * 1760 * np.arange(int(.6 * SR)) / SR) * np.exp(-np.arange(int(.6 * SR)) / SR * 7), T0 + TOP_CARD_T + 0.24, 0.1)
n = int(shots[title_i]['t0'] * SR); rise = bp(rng.standard_normal(n), 300, 6000) * np.linspace(0, 1, n) ** 3
addst(sfx, rise, 0, 0.25)
# intro music bed: pulsing low synth on 120 bpm
n = int(shots[main0]['t0'] * SR); tb = np.arange(n) / SR
bass = np.sign(np.sin(2 * np.pi * 55 * tb)) * np.exp(-((tb * 2) % 1) * 6) * 0.25 + np.sin(2 * np.pi * 110 * tb) * np.exp(-((tb * 4) % 1) * 9) * 0.15
addst(sfx, lp(bass, 600) * np.minimum(1, tb / 0.3), 0, 0.6)
# end: the freeze sting tail, then a light beat under the question
n = int((TOTAL - end_t0 - 1.0) * SR); tb = np.arange(n) / SR; beat = np.zeros(n)
kick = np.sin(2 * np.pi * np.cumsum(np.geomspace(120, 45, int(.25 * SR))) / SR) * np.exp(-np.arange(int(.25 * SR)) / SR * 14)
for k in np.arange(0, n / SR, 0.5): i = int(k * SR); beat[i:i + len(kick)] += kick[:n - i]
for k in np.arange(0.25, n / SR, 0.5): i = int(k * SR); m = min(n - i, int(.06 * SR)); beat[i:i + m] += bp(rng.standard_normal(m), 6000, 12000) * np.exp(-np.arange(m) / SR * 60) * .5
addst(sfx, beat * np.minimum(1, tb / 0.5) * np.minimum(1, (n / SR - tb) / 0.5), end_t0 + 1.0, 0.35)
for s in shots[end0 + 1:]: addst(sfx, whoosh(0.25), s['t0'] - 0.12, 0.35)

vo = np.zeros((N, 2), np.float32); duck = np.ones(N, np.float32)
if VO != 'none' and os.path.exists(VO):
    vr, v = wavfile.read(VO); v = v.astype(np.float32) / 32768
    if v.ndim == 2: v = v.mean(1)
    if vr != SR: raise SystemExit('vo.wav must be 48 kHz')
    v = v / (np.abs(v).max() + 1e-9) * 0.9
    for a, b, o in vo_place:
        seg = fade(np.stack([v[int(a * SR):int(b * SR)]] * 2, 1), 10); addst(vo, seg, o)
        i0, i1 = int((o - 0.1) * SR), int((o + b - a + 0.15) * SR); duck[max(0, i0):i1] = 0.42
    duck = np.convolve(duck, np.ones(int(.08 * SR)) / int(.08 * SR), 'same').astype(np.float32)
if os.environ.get('STEMS'):
    duck = np.ones(N, np.float32)
    for a, b, o in vo_place:
        i0, i1 = int((o - 0.1) * SR), int((o + b - a + 0.15) * SR); duck[max(0, i0):i1] = 0.42
    duck = np.convolve(duck, np.ones(int(.08 * SR)) / int(.08 * SR), 'same').astype(np.float32)
    st = (sfx * duck[:, None] * 0.8)[:int(TOTAL * SR)]
    wavfile.write('/tmp/reel_sfx_ducked.wav', SR, (np.clip(st, -1, 1) * 32767).astype(np.int16)); print('stem peak', float(np.abs(st).max())); sys.exit(0)
mix = sfx * duck[:, None] * 0.8 + vo
mix = mix[:int(TOTAL * SR)]
mix *= np.clip((TOTAL - np.arange(len(mix)) / SR) / 0.4, 0, 1)[:, None]
pk = np.abs(mix).max(); mix = np.tanh(mix / pk * 1.3) / np.tanh(1.3) * 0.9
wavfile.write('/tmp/reel_raw.wav', SR, (mix * 32767).astype(np.int16))
out = subprocess.run(['ffmpeg', '-hide_banner', '-i', '/tmp/reel_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
d = json.loads(out[out.rindex('{'):out.rindex('}') + 1])
af = 'loudnorm=I=-14:TP=-1.5:LRA=20:linear=true:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s,aresample=48000' % (d['input_i'], d['input_tp'], d['input_lra'], d['input_thresh'], d['target_offset'])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/reel_video.mp4', '-i', '/tmp/reel_raw.wav', '-af', af, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], check=True)
print('total %.2fs  shots %d  longest %.2fs  captions %d  vo %s' % (TOTAL, len(shots), max(s['dur'] for s in shots), len(caps), 'yes' if VO != 'none' and os.path.exists(VO) else 'NO'))
