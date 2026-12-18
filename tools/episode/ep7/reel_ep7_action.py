# X: Born to Rocket EP7 "The Trap", ACTION re-cut (owner 18 Dec: big action = quick camera splits, quick talk, like a fast
# cartoon action scene): cold-open hook, dead air trimmed, rapid punch-in splits + whip blur in action beats, slow-mo speed ramps on the
# trap snap and the impact, flash frames + shake on hits. Picture and sound follow the same edit list.
# Based on the linear cut: Linear story (every storyboard shot <= 2 s) + freeze-frame punch-ins under
# the A/B question, burned captions per speaker (from the per-voice ElevenLabs word timings, placed as in vo_cfg.json),
# opening sticker/label, title label, A/B cards, "COMMENT A OR B". No top-comment card (EP6 had 0 comments).
# Usage: python3 reel_ep7.py FRAMES_DIR SOUND.wav WORDS.json OUT.mp4
import sys, os, json, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
FR, SND, WORDS, OUT = sys.argv[1:5]
W, H, FPS = 1080, 1920, 24
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
YEL, ORG, BLU = (255, 210, 30), (255, 106, 20), (40, 170, 255)
def font(sz): return ImageFont.truetype(FONT, sz)
NSTORY = len([f for f in os.listdir(FR) if f.endswith('.jpg')]); STORY_END = NSTORY / FPS
NARR_OFF = 49.4 - 5.2
TOTAL = NARR_OFF + 19.15 + 0.9
# freeze-frame punch-ins under the question (each <= 2 s)
ENDS = [(STORY_END, 54.6, 1.15, .5, .48, ''), (54.6, 56.4, 1.35, .45, .5, 'A'), (56.4, 57.8, 1.2, .55, .45, 'A'), (57.8, 59.6, 1.4, .5, .55, 'B'),
        (59.6, 61.5, 1.25, .5, .5, 'AB'), (61.5, 63.0, 1.15, .5, .47, 'AB'), (63.0, TOTAL, 1.3, .5, .5, 'AB')]
CARD_A_T, CARD_B_T, Q_T, COMMENT_T = NARR_OFF + 8.8, NARR_OFF + 13.6, NARR_OFF + 6.64, NARR_OFF + 17.5

# ---------------- captions ----------------
W_ = json.load(open(WORDS)); cfg = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vo_cfg.json')))
SPKCOL = {'x': (255, 255, 255), 'h': (255, 84, 70), 'b': (255, 160, 60), 's': (120, 235, 150), 'c': (255, 196, 40), 'n': None}
HOT = {'x', 'rocket', 'trap', 'a', 'b', 'grabbers', 'collector', 'engine', 'ability', 'now', 'caught', 'you'}
def clean(s): return s.strip('.!?:,').lower()
caps = []
for ln in cfg['lines']:
    ws = [w for w in W_[ln['who']] if ln['a'] - .02 <= w['start'] < ln['b'] and not w['text'].startswith('[') and not w['text'].endswith(']')]
    off = ln['at'] - ln['a']; chunk = []
    def flush():
        if chunk: caps.append([chunk[0]['start'] + off, chunk[-1]['end'] + off, list(chunk), ln['who']]); chunk.clear()
    for j, w in enumerate(ws):
        if chunk and sum(len(clean(x['text'])) + 1 for x in chunk) + len(clean(w['text'])) > 14: flush()
        chunk.append(w); txt = w['text']
        if len(chunk) >= 3 or txt[-1] in '.!?' or txt.endswith('...'): flush()
    flush()
caps.sort(key=lambda c: c[0])
for i in range(len(caps)):
    nxt = caps[i + 1][0] if i + 1 < len(caps) else TOTAL; caps[i][1] = min(nxt, caps[i][1] + .5)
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
    cap_imgs.append(fit(text_img([p for p in parts if p[0]], 96)))
NAMES = {'x': 'X', 'b': 'BLAZE', 's': 'SHIFTER', 'h': 'HUNTER', 'c': 'THE COLLECTOR'}
name_imgs = {k: text_img([(v, SPKCOL[k])], 44, 7) for k, v in NAMES.items()}
def pill_card(letter, text, col):
    w, h = 960, 170; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 38, fill=(12, 14, 24, 215), outline=col + (255,), width=7)
    d.ellipse((22, 22, 148, 148), fill=col + (255,)); f = font(92); bb = d.textbbox((0, 0), letter, font=f)
    d.text((85 - (bb[2] + bb[0]) / 2, 85 - (bb[3] + bb[1]) / 2), letter, font=f, fill=(255, 255, 255, 255))
    f2 = font(50 if len(text) > 18 else 58); bb = d.textbbox((0, 0), text, font=f2); d.text((178, h / 2 - (bb[3] + bb[1]) / 2), text, font=f2, fill=(255, 255, 255, 255))
    return im
CARD_A, CARD_B = pill_card('A', 'FOLLOW THE TRACKER', ORG), pill_card('B', 'HACK THE CLAW', BLU)
COMMENT = text_img([('COMMENT', (255, 255, 255)), ('A', YEL), ('OR', (255, 255, 255)), ('B', YEL)], 104, 12)
QUEST = text_img([('WHAT NEXT?', YEL)], 120, 12)
STICKER = text_img([('YOU DECIDE THE ENDING!', YEL)], 58, 9)
LABEL2 = text_img([('X: BORN TO ROCKET  EP 7', YEL)], 54, 8)
TITLE = text_img([('THE TRAP', (255, 255, 255))], 120, 13)
LAIRTAG = text_img([('MEANWHILE...', YEL)], 70, 9)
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

LAST = cv2.imread(os.path.join(FR, '%04d.jpg' % (NSTORY - 1)))
enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '/tmp/reel7_video.mp4'], stdin=subprocess.PIPE)
# ---------------- edit decision list (source seconds, speed) ----------------
EDL = [(46.75, 48.0, 1.0, 'hook'), (0.0, 30.2, 1.0, ''), (31.0, 33.0, 1.0, ''), (33.0, 33.5, 0.4, 'slow'), (33.5, 35.75, 1.0, ''),
       (35.75, 36.05, 0.35, 'slow'), (36.05, 38.32, 1.0, ''), (38.56, 40.75, 1.0, ''), (41.25, TOTAL, 1.0, '')]
ACTION = [(29.4, 38.32), (42.6, 52.4)]
HITS = [33.0, 35.83, 47.66]
OUTF = []                                   # per output frame: (source time, segment tag, output time)
for a, b, sp, tag in EDL:
    n = int(round((b - a) / sp * FPS))
    for i in range(n): OUTF.append((a + i / FPS * sp, tag))
HOOK_END = (48.0 - 46.75)
ZT = [(1.0, .5, .5), (1.32, .5, .42), (1.12, .44, .56), (1.45, .56, .46), (1.2, .5, .52), (1.38, .47, .4)]
def in_action(s): return any(a <= s < b for a, b in ACTION)
EARLIER = text_img([('1 HOUR EARLIER...', YEL)], 74, 9)
cut_times = []; prev_ci = None; act_start = None
def shake(fr, amt, seed):
    r = np.random.default_rng(seed); dx, dy = r.uniform(-amt, amt, 2); return cv2.warpAffine(fr, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
def whip(fr, k=41):
    ker = np.zeros((1, k), np.float32); ker[0, :] = 1 / k; return cv2.filter2D(fr, -1, ker)
for n, (s, tag) in enumerate(OUTF):
    tt = n / FPS
    if s < STORY_END: fr = cv2.imread(os.path.join(FR, '%04d.jpg' % min(NSTORY - 1, int(round(s * FPS)))))
    else:
        e = next(x for x in ENDS if s < x[1] or x is ENDS[-1]); k = (s - e[0]) / max(.01, e[1] - e[0]); fr = framed(LAST, e[2] * (1 + .05 * k), e[3], e[4])
        fr = cv2.addWeighted(fr, .78, np.zeros_like(fr), .22, 0)
    # quick camera splits inside action beats: a new punch-in every 0.5 s of screen time
    if s < STORY_END and (in_action(s) or tag == 'hook'):
        if act_start is None: act_start = tt
        ci = int((tt - act_start) / .5); z, cx, cy = ZT[ci % len(ZT)]
        if tag == 'slow': z, cx, cy = 1.25 + .25 * ((tt * 2) % 1), .5, .48
        fr = framed(fr, z, cx, cy)
        if ci != prev_ci and prev_ci is not None: cut_times.append(tt)
        if prev_ci is not None and ci != prev_ci: fr = whip(fr)
        elif cut_times and 0 < tt - cut_times[-1] < 1.5 / FPS: fr = whip(fr, 21)
        prev_ci = ci
    else: act_start = None; prev_ci = None
    # hits: flash + shake
    for h in HITS:
        d = s - h
        if 0 <= d < .45:
            if d < .09: fr = cv2.addWeighted(fr, .35, np.full_like(fr, 255), .65, 0)
            fr = shake(fr, 34 * (1 - d / .45), n)
    if tag == 'hook':
        if tt > HOOK_END - .12: fr = cv2.addWeighted(fr, .3, np.full_like(fr, 255), .7, 0)
    if HOOK_END <= tt < HOOK_END + 1.3: paste(fr, EARLIER, W / 2, 300, pop((tt - HOOK_END) / .25), min(1, (HOOK_END + 1.3 - tt) / .25))
    if HOOK_END + 1.3 <= tt < HOOK_END + 3.6: lt = tt - HOOK_END - 1.3; paste(fr, STICKER, W / 2, 300, pop(lt / .3), min(1, (2.3 - lt) / .3)); paste(fr, LABEL2, W / 2, 380, 1, min(1, lt / .3, (2.3 - lt) / .3))
    if 6.7 < s < 8.5 and tag != 'hook': paste(fr, TITLE, W / 2, 520, pop((s - 6.7) / .3), min(1, (8.5 - s) / .25))
    if 26.85 < s < 28.0: paste(fr, LAIRTAG, W / 2, 300, pop((s - 26.85) / .25), min(1, (28.0 - s) / .2))
    if s > Q_T and s < CARD_A_T + .3: paste(fr, QUEST, W / 2, 560, pop((s - Q_T) / .3))
    if s > CARD_A_T: paste(fr, CARD_A, W / 2, 820, pop((s - CARD_A_T) / .3))
    if s > CARD_B_T: paste(fr, CARD_B, W / 2, 1020, pop((s - CARD_B_T) / .3))
    if s > COMMENT_T: paste(fr, COMMENT, W / 2, 1230, pop((s - COMMENT_T) / .3) * (1 + .04 * np.sin(s * 8)))
    for i, (on, off, ch, who) in enumerate(caps):
        if on <= s < off and s < COMMENT_T:
            y = 1500 if s < STORY_END else 1560
            paste(fr, cap_imgs[i], W / 2, y, pop((s - on) / .18))
            if who in name_imgs and (i == 0 or caps[i - 1][3] != who or on - caps[i - 1][1] > .8): paste(fr, name_imgs[who], W / 2, y - 105, 1, min(1, (s - on) / .15))
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait()
# ---------------- sound: same edit list; slow-mo = pitched-down resample; whoosh on every split ----------------
from scipy.io import wavfile
sr, au = wavfile.read(SND); au = au.astype(np.float32) / 32768
if au.ndim == 1: au = np.stack([au, au], 1)
parts = []
for a, b, sp, tag in EDL:
    x = au[int(a * sr):min(len(au), int(b * sr))]
    if sp != 1.0:
        m = int(len(x) / sp); idx = np.linspace(0, len(x) - 1, m); x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    f = int(.012 * sr); x = x.copy(); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; parts.append(x)
out = np.concatenate(parts); out = out[:int(len(OUTF) / FPS * sr)]
rng = np.random.default_rng(3)
def whoosh(d=.22):
    n = int(d * sr); w = rng.standard_normal(n); from scipy.signal import butter, sosfilt
    w = sosfilt(butter(2, [700, 5000], 'band', fs=sr, output='sos'), w) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2; return w * .09
for c in cut_times:
    w = whoosh(); i = int((c - .1) * sr); j = min(len(out), i + len(w))
    if i >= 0: out[i:j] += w[:j - i, None]
out = out / max(1e-6, np.abs(out).max()) * .95
wavfile.write('/tmp/reel7_action.wav', sr, (out * 32767).astype(np.int16))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/reel7_video.mp4', '-i', '/tmp/reel7_action.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', OUT], check=True)
print('action reel', round(len(OUTF) / FPS, 2), 'splits', len(cut_times), 'captions', len(caps))
