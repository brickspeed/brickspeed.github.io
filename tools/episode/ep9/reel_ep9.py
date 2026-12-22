# X: Born to Rocket EP9 "Nobody Left Behind", Reels cut (from ep8/reel_ep8.py; reel_ep.py's episode order):
# 1.25 s cold-open hook (the red beam hits X's booster: reel-humanizer + DIRECTING 3b) -> recap intro ("In this world..." over the cars with name + ability tags) -> title card "Episode 8" -> "Last time, you chose A: ..."
# (EP8 had 0 comments, so no top-comment card) -> the story (every shot <= 2 s; quick punch-in splits + whip blur in action beats,
# slow-mo ramp + flash + shake on hits) -> A/B question over freeze-frame punch-ins with A/B cards and "COMMENT A OR B".
# Burned captions per speaker (character takes placed as in vo_cfg.json; narrator from its word timings), light grade + bloom + vignette.
# Usage: python3 reel_ep9.py FRAMES_DIR SOUND.wav NARRATOR.wav WORDS.json OUT.mp4
import sys, os, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
FR, SND, NARR, WORDS, OUT = sys.argv[1:6]
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.path.dirname(os.path.abspath(OUT))
W, H, FPS, SR = 1080, 1920, 24, 48000
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL, ORG, BLU = (255, 210, 30), (255, 106, 20), (40, 170, 255)
def font(sz): return ImageFont.truetype(FONT, sz)
NSTORY = len([f for f in os.listdir(FR) if f.endswith('.jpg')]); STORY_END = 47.6
FREEZE = 47.0
W_ = json.load(open(WORDS)); cfg = json.load(open(os.path.join(HERE, 'vo_cfg.json')))

# ---------------- timeline ----------------
# narrator take: recap 0.0-6.45, "Last time..." 7.90-12.45, question 13.55-27.25
N_RECAP, N_LAST, N_Q = (0.0, 6.45), (7.9, 12.45), (13.55, 27.25)
TAG = lambda n, a, c: {'tag': (n, a, c)}
HOOK = [('src', 40.45, .55, 1.15, .5, .5, {}), ('src', 41.6, .7, 1.25, .5, .5, {'hookend': 1})]
INTRO = [('src', 0.2, 1.0, 1.0, .5, .5, {}), ('src', 9.3, 1.1, 1.05, .5, .5, TAG('X', 'ROCKET', ORG)),
         ('src', 11.15, 1.1, 1.0, .5, .5, TAG('BLAZE', 'TURBO', (255, 140, 20))), ('src', 14.3, 1.0, 1.05, .5, .5, TAG('SHIFTER', 'GEARS', (60, 200, 110))),
         ('src', 7.5, 1.0, 1.0, .5, .5, TAG('HUNTER', 'LOCK ON', (255, 60, 50))), ('src', 29.4, 1.05, 1.0, .5, .5, TAG('RALLY', 'RALLY', (70, 170, 255))),
         ('still', 33.0, 1.45, 1.1, .5, .5, {'title': 1, 'flash': 1})]
LAST = [('src', 1.0, 1.0, 1.15, .55, .3, {}), ('src', 4.9, .6, 1.0, .5, .5, {}), ('still', 22.7, 1.6, 1.15, .55, .35, {'chosen': 1, 'flash': 1}),
        ('still', 22.7, 2.0, 1.35, .55, .4, {'chosen': 1})]
EDL = [(0.0, 26.35, 1.0, ''), (26.35, 26.75, .4, 'slow'), (26.75, STORY_END, 1.0, '')]
ACTION = [(15.6, 16.8), (20.6, 22.6), (25.9, 27.0), (40.2, 41.4)]
HITS = [16.0, 22.0, 23.0, 26.5, 40.6]
QDUR = N_Q[1] - N_Q[0] + 1.0
ENDS = [(0.0, 1.6, 1.15, .5, .5), (1.6, 3.2, 1.35, .45, .5), (3.2, 4.8, 1.2, .55, .45), (4.8, 6.4, 1.4, .5, .55), (6.4, 8.2, 1.25, .5, .5), (8.2, 9.8, 1.1, .5, .47), (9.8, 11.4, 1.3, .5, .5), (11.4, 13.0, 1.2, .46, .52), (13.0, QDUR, 1.35, .52, .5)]
OUTF = []   # (kind, source/story time, extras, part, local time in shot)
def add_shots(lst, part):
    for kind, s, d, z, cx, cy, ex in lst:
        n = int(round(d * FPS))
        for i in range(n): OUTF.append((kind, s + (i / FPS if kind == 'src' else 0), dict(ex, z=z * (1 + .04 * i / n), cx=cx, cy=cy), part, i / FPS))
add_shots(HOOK, 'hook'); T_HOOK = len(OUTF) / FPS
add_shots(INTRO, 'intro'); T_LAST = len(OUTF) / FPS
add_shots(LAST, 'last'); T_STORY = len(OUTF) / FPS
for a, b, sp, tag in EDL:
    n = int(round((b - a) / sp * FPS))
    for i in range(n): OUTF.append(('story', a + i / FPS * sp, {'tag': tag}, 'story', 0))
T_END = len(OUTF) / FPS
for i in range(int(round(QDUR * FPS))): OUTF.append(('end', i / FPS, {}, 'end', 0))
TOTAL = len(OUTF) / FPS
def s2o(s):  # story time -> output time
    o = T_STORY
    for a, b, sp, tag in EDL:
        if s < a: break
        o += (min(s, b) - a) / sp
    return o

# ---------------- captions ----------------
SPKCOL = {'x': (255, 255, 255), 'h': (255, 84, 70), 'b': (255, 160, 60), 's': (120, 235, 150), 'c': (255, 196, 40), 'r': (110, 190, 255), 'n': None}
HOT = {'x', "x's", 'rocket', 'a', 'b', 'engine', 'ability', 'rally', 'champion', 'stolen', 'turbo', 'cars'}
def clean(s): return s.strip('.!?:,').lower()
caps = []
def chunked(ws, tmap, who):
    chunk = []
    def flush():
        if chunk: caps.append([tmap(chunk[0]['start']), tmap(chunk[-1]['end']), list(chunk), who]); chunk.clear()
    for w in ws:
        if chunk and sum(len(clean(x['text'])) + 1 for x in chunk) + len(clean(w['text'])) > 14: flush()
        chunk.append(w); txt = w['text']
        if len(chunk) >= 3 or txt[-1] in '.!?:' or txt.endswith('...'): flush()
    flush()
for ln in cfg['lines']:
    ws = [w for w in W_[ln['who']] if ln['a'] - .02 <= w['start'] < ln['b']]
    chunked(ws, lambda x, ln=ln: s2o(x - ln['a'] + ln['at']), ln['who'])
NOFF = {'recap': T_HOOK + .1, 'last': T_LAST + .1 - N_LAST[0], 'q': T_END + .2 - N_Q[0]}
for key, (a, b) in (('recap', N_RECAP), ('last', N_LAST), ('q', N_Q)):
    ws = [w for w in W_['n'] if a - .02 <= w['start'] < b]
    off = NOFF[key] - a if key == 'recap' else NOFF[key]
    chunked(ws, lambda x, off=off: x + off, 'n')
caps.sort(key=lambda c: c[0])
for i in range(len(caps)):
    nxt = caps[i + 1][0] if i + 1 < len(caps) else TOTAL; caps[i][1] = min(nxt, caps[i][1] + .45)
def text_img(parts, size, stroke=10):
    f = font(size); gap = int(size * .28); widths = [f.getbbox(p[0], stroke_width=stroke)[2] for p in parts]
    w = sum(widths) + gap * (len(parts) - 1) + 2 * stroke; h = int(size * 1.45) + 2 * stroke
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x = stroke
    for (txt, col), ww in zip(parts, widths): d.text((x, stroke), txt, font=f, fill=col + (255,), stroke_width=stroke, stroke_fill=(0, 0, 0, 255)); x += ww + gap
    return im
def fit(im, mw=W - 60): return im if im.width <= mw else im.resize((mw, int(im.height * mw / im.width)), Image.LANCZOS)
cap_imgs = []
for on, off, ch, who in caps:
    col = SPKCOL[who]; parts = [(w['text'].replace('...', '').upper(), col if col else (YEL if clean(w['text']) in HOT else (255, 255, 255))) for w in ch]
    cap_imgs.append(fit(text_img([p for p in parts if p[0]], 92)))
NAMES = {'x': 'X', 'b': 'BLAZE', 's': 'SHIFTER', 'h': 'HUNTER', 'c': 'THE COLLECTOR', 'r': 'RALLY'}
name_imgs = {k: text_img([(v, SPKCOL[k])], 44, 7) for k, v in NAMES.items()}
def pill_card(letter, text, col):
    w, h = 960, 170; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 38, fill=(12, 14, 24, 215), outline=col + (255,), width=7)
    d.ellipse((22, 22, 148, 148), fill=col + (255,)); f = font(92); bb = d.textbbox((0, 0), letter, font=f)
    d.text((85 - (bb[2] + bb[0]) / 2, 85 - (bb[3] + bb[1]) / 2), letter, font=f, fill=(255, 255, 255, 255))
    f2 = font(50 if len(text) > 18 else 58); bb = d.textbbox((0, 0), text, font=f2); d.text((178, h / 2 - (bb[3] + bb[1]) / 2), text, font=f2, fill=(255, 255, 255, 255))
    return im
def tag_img(name, ab, col):
    f1, f2 = font(110), font(54); im = Image.new('RGBA', (900, 260), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((450, 70), name, font=f1, fill=(255, 255, 255, 255), stroke_width=11, stroke_fill=(0, 0, 0, 255), anchor='mm')
    bb = d.textbbox((0, 0), ab, font=f2); tw = bb[2] - bb[0]; d.rounded_rectangle((450 - tw / 2 - 34, 158, 450 + tw / 2 + 34, 240), 40, fill=col + (255,), outline=(0, 0, 0, 255), width=5)
    d.text((450, 199), ab, font=f2, fill=(255, 255, 255, 255), anchor='mm'); return im
TAGS = {}
CARD_A, CARD_B = pill_card('A', 'BLAZE TOWS X OUT', ORG), pill_card('B', 'FREE THE OTHER CARS', BLU)
CHOSE = text_img([('YOU CHOSE', (255, 255, 255)), ('A', YEL)], 100, 12); CHOSE_C = pill_card('A', 'FREE RALLY', ORG)
COMMENT = text_img([('COMMENT', (255, 255, 255)), ('A', YEL), ('OR', (255, 255, 255)), ('B', YEL)], 104, 12)
QUEST = text_img([('WHAT NEXT?', YEL)], 120, 12)
TITLE1 = text_img([('X: BORN TO ROCKET', YEL)], 66, 9); TITLE2 = text_img([('EPISODE 9', (255, 255, 255))], 150, 14); TITLE3 = text_img([('NOBODY LEFT BEHIND', ORG)], 80, 10)
MEANWHILE = text_img([('THE CLUE...', YEL)], 70, 9); OUTSIDE = text_img([('THE LAIR', YEL)], 64, 9)
def paste(fr, im, cx, cy, scale=1.0, alpha=1.0):
    if scale != 1.0: im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    a = np.asarray(im); x0, y0 = int(cx - a.shape[1] / 2), int(cy - a.shape[0] / 2)
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + a.shape[1]), min(H, y0 + a.shape[0])
    if xb <= xa or yb <= ya: return
    sub = a[ya - y0:yb - y0, xa - x0:xb - x0].astype(np.float32); al = sub[..., 3:4] / 255 * alpha
    reg = fr[ya:yb, xa:xb].astype(np.float32); fr[ya:yb, xa:xb] = (reg * (1 - al) + sub[..., 2::-1] * al).astype(np.uint8)
def pop(k): k = min(1, max(0, k)); return 1 + .18 * np.sin(np.pi * k) * (1 - k) * 2 if k < 1 else 1.0
def framed(img, z, cx, cy):
    hw, hh = W / (2 * z), H / (2 * z); px = min(W - hw, max(hw, cx * W)); py = min(H - hh, max(hh, cy * H))
    return cv2.warpAffine(img, np.float32([[z, 0, W / 2 - z * px], [0, z, H / 2 - z * py]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
yy, xx = np.mgrid[0:H, 0:W]; VIG = (1 - .38 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4).clip(.45, 1)[..., None].astype(np.float32)
def grade(fr):
    return fr   # frames are finished by post.py (bloom, grade, vignette, grain)
    f = fr.astype(np.float32); sm_ = cv2.resize(f, (W // 8, H // 8)); hi = np.clip(sm_ - 175, 0, 255) * 1.6; hi = cv2.GaussianBlur(hi, (0, 0), 6)
    f = f + cv2.resize(hi, (W, H)) * .55; f = (f - 128) * 1.06 + 128; f[..., 2] *= 1.02; f[..., 0] *= 1.01
    return np.clip(f * VIG, 0, 255).astype(np.uint8)
def story_frame(s): return cv2.imread(os.path.join(FR, '%04d.jpg' % min(NSTORY - 1, max(0, int(round(s * FPS))))))
LASTF = grade(story_frame(FREEZE + .2))
def shake(fr, amt, seed):
    r = np.random.default_rng(seed); dx, dy = r.uniform(-amt, amt, 2); return cv2.warpAffine(fr, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
def whip(fr, k=41):
    ker = np.zeros((1, k), np.float32); ker[0, :] = 1 / k; return cv2.filter2D(fr, -1, ker)
ZT = [(1.0, .5, .5), (1.3, .5, .42), (1.12, .44, .56), (1.42, .56, .46), (1.2, .5, .52), (1.35, .47, .4)]
def in_action(s): return any(a <= s < b for a, b in ACTION)

VID = os.path.join(TMP, 'reel9_video.mp4')
enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', VID], stdin=subprocess.PIPE)
cut_times = []; prev_ci = None; act_start = None; prev_shot = None
for n, (kind, s, ex, part, lt) in enumerate(OUTF):
    tt = n / FPS
    if kind in ('src', 'still'):
        fr = framed(grade(story_frame(s)), ex['z'], ex['cx'], ex['cy'])
        if lt == 0 and n > 0: cut_times.append(tt)
        if ex.get('hookend') and lt > .58: fr = cv2.addWeighted(fr, .3, np.full_like(fr, 255), .7, 0)
        if ex.get('flash') and lt < .1: fr = cv2.addWeighted(fr, .35, np.full_like(fr, 255), .65, 0)
        if 'tag' in ex and ex['tag']:
            nm, ab, col = ex['tag']; TAGS.setdefault(nm, tag_img(nm, ab, col)); paste(fr, TAGS[nm], W / 2, 1180, pop(lt / .25))
        if ex.get('title'):
            fr = cv2.addWeighted(fr, .6, np.zeros_like(fr), .4, 0)
            paste(fr, TITLE1, W / 2, 700, pop(lt / .3)); paste(fr, TITLE2, W / 2, 860, pop((lt - .1) / .3)); paste(fr, TITLE3, W / 2, 1020, pop((lt - .25) / .3))
        if ex.get('chosen'):
            lt2 = tt - (T_LAST + 1.6); fr = cv2.addWeighted(fr, .7, np.zeros_like(fr), .3, 0)
            paste(fr, CHOSE, W / 2, 760, pop(lt2 / .3)); paste(fr, CHOSE_C, W / 2, 940, pop((lt2 - .15) / .3))
    elif kind == 'story':
        fr = grade(story_frame(s)); tag = ex['tag']
        if in_action(s):
            if act_start is None: act_start = tt
            ci = int((tt - act_start) / .5); z, cx, cy = ZT[ci % len(ZT)]
            if tag == 'slow': z, cx, cy = 1.25 + .25 * ((tt * 2) % 1), .5, .48
            fr = framed(fr, z, cx, cy)
            if prev_ci is not None and ci != prev_ci: cut_times.append(tt); fr = whip(fr)
            elif cut_times and 0 < tt - cut_times[-1] < 1.5 / FPS: fr = whip(fr, 21)
            prev_ci = ci
        else: act_start = None; prev_ci = None
        for h in HITS:
            d = s - h
            if 0 <= d < .45:
                if d < .09: fr = cv2.addWeighted(fr, .35, np.full_like(fr, 255), .65, 0)
                fr = shake(fr, 34 * (1 - d / .45), n)
        if 34.3 <= s < 35.9: paste(fr, MEANWHILE, W / 2, 300, pop((s - 34.3) / .25), min(1, (35.9 - s) / .2))
        if 0.0 <= s < 1.8: paste(fr, OUTSIDE, W / 2, 300, pop(s / .25), min(1, (1.8 - s) / .2))
    else:
        e = next(x for x in ENDS if s < x[1] or x is ENDS[-1]); k = (s - e[0]) / max(.01, e[1] - e[0]); fr = framed(LASTF, e[2] * (1 + .05 * k), e[3], e[4])
        fr = cv2.addWeighted(fr, .78, np.zeros_like(fr), .22, 0)
        q = s + N_Q[0] - .2
        if q > 16.8 and q < 18.4: paste(fr, QUEST, W / 2, 560, pop((q - 16.8) / .3))
        if q > 18.2: paste(fr, CARD_A, W / 2, 820, pop((q - 18.2) / .3))
        if q > 22.0: paste(fr, CARD_B, W / 2, 1020, pop((q - 22.0) / .3))
        if q > 25.45: paste(fr, COMMENT, W / 2, 1230, pop((q - 25.45) / .3) * (1 + .04 * np.sin(q * 8)))
    for i, (on, off, ch, who) in enumerate(caps):
        if on <= tt < off and not (part == 'end' and s + N_Q[0] - .2 > 18.1) and not (part == 'last' and tt > T_LAST + 1.6):
            y = 1500 if part != 'end' else 1560
            if part == 'intro' and 'tag' in ex and ex.get('tag'): y = 1500
            paste(fr, cap_imgs[i], W / 2, y, pop((tt - on) / .18))
            if who in name_imgs and (i == 0 or caps[i - 1][3] != who or on - caps[i - 1][1] > .8): paste(fr, name_imgs[who], W / 2, y - 105, 1, min(1, (tt - on) / .15))
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait()

# ---------------- sound ----------------
sr, au = wavfile.read(SND); au = au.astype(np.float32) / 32768
if au.ndim == 1: au = np.stack([au, au], 1)
rng = np.random.default_rng(3)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def seg_audio(a, b, sp=1.0):
    x = au[int(a * sr):min(len(au), int(b * sr))]
    if sp != 1.0: m = int(len(x) / sp); idx = np.linspace(0, len(x) - 1, m); x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    f = int(.012 * sr); x = x.copy(); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; return x
# intro + last-time bed: low drone + pulse, whooshes on cuts, a sting on the title
nI = int(T_STORY * SR); t_ = np.arange(nI) / SR; bed = np.zeros(nI)
for f_ in (55, 82.4, 110): bed += np.sin(2 * np.pi * f_ * t_) * .05
bed += bp(rng.standard_normal(nI), 60, 300) * .05
for k in np.arange(0, T_STORY, .5): i = int(k * SR); m = min(nI, i + int(.12 * SR)); bed[i:m] += bp(rng.standard_normal(m - i), 50, 160) * np.exp(-np.arange(m - i) / SR * 30) * .5
intro = np.stack([bed, bed], 1); hk = int(T_HOOK * SR); h_ = np.concatenate([seg_audio(40.45, 41.0), seg_audio(41.6, 42.3)])[:hk]; intro[:len(h_)] = h_ * 1.4; intro[:hk] *= 1; intro[len(h_):len(h_) + int(.3 * SR)] *= np.linspace(0, 1, int(.3 * SR))[:, None]
story = np.concatenate([seg_audio(a, b, sp) for a, b, sp, tag in EDL])
endp = seg_audio(STORY_END, min(len(au) / sr, STORY_END + QDUR))
out = np.concatenate([intro, story, endp]); out = out[:int(TOTAL * SR)]
if len(out) < int(TOTAL * SR): out = np.concatenate([out, np.zeros((int(TOTAL * SR) - len(out), 2))])
def whoosh(d=.22):
    n = int(d * sr); w = bp(rng.standard_normal(n), 700, 5000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2; return w * .09
for c in cut_times:
    w = whoosh(); i = int((c - .1) * sr); j = min(len(out), i + len(w))
    if i >= 0: out[i:j] += w[:j - i, None]
ts = int((T_LAST - 1.45) * SR); st = bp(rng.standard_normal(int(1.2 * SR)), 80, 5000) * np.exp(-np.arange(int(1.2 * SR)) / SR * 4) * .5; out[ts:ts + len(st)] += st[:, None]
# narration on top, with ducking
srn, nv = wavfile.read(NARR); nv = nv.astype(np.float32) / 32768
if nv.ndim > 1: nv = nv.mean(1)
na = np.zeros(len(out))
for (a, b), at in ((N_RECAP, T_HOOK + .1), (N_LAST, T_LAST + .1), (N_Q, T_END + .2)):
    x = nv[int(a * srn):int(b * srn)]; i = int(at * SR); j = min(len(na), i + len(x)); na[i:j] += x[:j - i]
e = np.convolve(np.abs(na), np.ones(int(.15 * SR)) / int(.15 * SR), 'same'); duck = 1 - .5 * np.clip(e / (e.max() * .25 + 1e-9), 0, 1)
out = out * duck[:, None] + na[:, None] * 1.0
out = out / max(1e-6, np.abs(out).max()) * .95
WAV = os.path.join(TMP, 'reel9.wav'); wavfile.write(WAV, SR, (out * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', VID, '-i', WAV, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', OUT], check=True)
print('reel', round(TOTAL, 2), 'intro', round(T_LAST, 2), 'story at', round(T_STORY, 2), 'end at', round(T_END, 2), 'splits', len(cut_times), 'captions', len(caps))
