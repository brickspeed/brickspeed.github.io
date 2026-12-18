# X: Born to Rocket EP7 "The Trap", Reels cut. Linear story (every storyboard shot <= 2 s) + freeze-frame punch-ins under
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
        if len(chunk) >= 3 or txt[-1] in '.!?' or txt.endswith('...') or txt.endswith(':'): flush()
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
for n in range(int(round(TOTAL * FPS))):
    tt = n / FPS
    if n < NSTORY: fr = cv2.imread(os.path.join(FR, '%04d.jpg' % n))
    else:
        e = next(x for x in ENDS if tt < x[1] or x is ENDS[-1]); k = (tt - e[0]) / max(.01, e[1] - e[0]); fr = framed(LAST, e[2] * (1 + .05 * k), e[3], e[4])
        fr = cv2.addWeighted(fr, .78, np.zeros_like(fr), .22, 0)
    if tt < 2.4: paste(fr, STICKER, W / 2, 300, pop(tt / .3), min(1, (2.4 - tt) / .3)); paste(fr, LABEL2, W / 2, 380, 1, min(1, tt / .3, (2.4 - tt) / .3))
    if 6.7 < tt < 8.5: lt = tt - 6.7; paste(fr, TITLE, W / 2, 520, pop(lt / .3), min(1, (8.5 - tt) / .25))
    for a, b in [(26.85, 28.0)]:
        if a < tt < b: paste(fr, LAIRTAG, W / 2, 300, pop((tt - a) / .25), min(1, (b - tt) / .2))
    if tt > Q_T and tt < CARD_A_T + .3: paste(fr, QUEST, W / 2, 560, pop((tt - Q_T) / .3))
    if tt > CARD_A_T: paste(fr, CARD_A, W / 2, 820, pop((tt - CARD_A_T) / .3))
    if tt > CARD_B_T: paste(fr, CARD_B, W / 2, 1020, pop((tt - CARD_B_T) / .3))
    if tt > COMMENT_T: paste(fr, COMMENT, W / 2, 1230, pop((tt - COMMENT_T) / .3) * (1 + .04 * np.sin(tt * 8)))
    for i, (on, off, ch, who) in enumerate(caps):
        if on <= tt < off:
            y = 1500 if tt < STORY_END else 1560
            paste(fr, cap_imgs[i], W / 2, y, pop((tt - on) / .18))
            if who in name_imgs and (i == 0 or caps[i - 1][3] != who or on - caps[i - 1][1] > .8): paste(fr, name_imgs[who], W / 2, y - 105, 1, min(1, (tt - on) / .15))
    enc.stdin.write(fr.tobytes())
enc.stdin.close(); enc.wait()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/reel7_video.mp4', '-i', SND, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', OUT], check=True)
print('reel', round(TOTAL, 2), 'captions', len(caps))
