# Edits captured clips into a vertical 1080x1920 Reel with words, flashes, a logo end card and a self-made beat.
# Usage: compose.py CLIPDIR SEED OUT.mp4
import sys, os, math, random, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
D, SEED, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; R = random.Random(SEED)
HERE = os.path.dirname(os.path.abspath(__file__)); W, H, FPS = 1080, 1920, 30
FONT = os.path.join(HERE, 'Poppins-BoldItalic.ttf'); LOGO = os.path.join(HERE, '..', '..', 'icon-512.png')
BPM = 130; B = 60 / BPM; SEG = 4 * B  # one bar per shot
NAMES = {'ring': 'BRICK RING', 'sunset': 'SUNSET SPEEDWAY', 'canyon': 'BRICK CANYON', 'frost': 'FROST CANYON', 'neon': 'NEON CITY'}
maps = open(D + '/maps.txt').read().split()
HOOKS = [['CAN YOU', 'BEAT THIS?'], ['A RACING GAME', 'MADE OF BRICKS'], ['NO DOWNLOAD.', 'JUST RACE.'], ['YOUR FRIENDS', 'VS YOU'], ['BUILD IT.', 'RACE IT.']]
WORDS = ['DRIFT.', 'BOOST.', 'JUMP.', 'RACE.', 'BATTLE.', 'FLY.', 'WIN.', 'BUILD.', 'SPEED.']
hook = R.choice(HOOKS); words = R.sample(WORDS, 4)
YEL, BLU, WHT, INK = (255, 210, 60), (42, 168, 255), (255, 255, 255), (22, 16, 58)
def font(s): return ImageFont.truetype(FONT, int(s))
def cl(v): return max(0.0, min(1.0, v))
def back(x): return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2
def text(im, lines, cy, size, t, col):
  p = cl(t / 0.22); sc = (1.7 - 0.7 * back(p)) if p < 1 else 1.0; op = cl(p * 4)
  if op <= 0: return
  big = font(size); mw = max(big.getbbox(s, stroke_width=12)[2] - big.getbbox(s, stroke_width=12)[0] for s in lines)
  if mw > W - 90: size = size * (W - 90) / mw
  f = font(size * sc); lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
  lh = size * sc * 1.02; y0 = cy - lh * len(lines) / 2; sw = max(4, int(12 * sc))
  for i, s in enumerate(lines):
    bb = d.textbbox((0, 0), s, font=f, stroke_width=sw); x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = y0 + i * lh - bb[1]
    d.text((x + 8, y + 10), s, font=f, fill=(0, 0, 0, int(120 * op)), stroke_width=sw, stroke_fill=(0, 0, 0, int(120 * op)))
    d.text((x, y), s, font=f, fill=col + (int(255 * op),), stroke_width=sw, stroke_fill=INK + (int(255 * op),))
  lay = lay.rotate(4, resample=Image.BICUBIC, center=(W / 2, cy)); im.paste(lay, (0, 0), lay)
def flash(im, a): return im if a <= 0 else Image.blend(im, Image.new('RGB', im.size, WHT), min(1, a))
def frame(dirn, i):
  fs = sorted(os.listdir(dirn)); return Image.open(os.path.join(dirn, fs[min(i, len(fs) - 1)])).convert('RGB').resize((W, H))
logo = Image.open(LOGO).convert('RGBA')
frames = []
nseg = int(round(SEG * FPS))
# 1) hook over first map, darkened
for f in range(nseg):
  im = ImageEnhance.Brightness(frame(D + '/m0', f).filter(ImageFilter.GaussianBlur(6))).enhance(0.45)
  text(im, hook, 900, 150, f / FPS, YEL); frames.append(flash(im, 0) if f > 5 else Image.blend(Image.new('RGB', im.size), im, f / 6))
# 2) four map shots, one word each
for i in range(4):
  for f in range(nseg):
    im = frame(D + '/m%d' % i, f)
    text(im, [words[i]], 330, 190, f / FPS, [YEL, BLU, WHT, YEL][i])
    text(im, [NAMES.get(maps[i], '')], 1700, 64, max(0, f / FPS - 0.15), WHT)
    frames.append(flash(im, (0.9 if i == 0 else 0.55) * (1 - f / 4)))
# 3) car into camera, slowed, white-out
nc = int(round(SEG * FPS))
for f in range(nc):
  x = f * 27 / (nc - 1); a = int(x); t = x - a
  im = Image.blend(frame(D + '/car', a), frame(D + '/car', min(27, a + 1)), t)
  frames.append(flash(im, cl((f - (nc - 8)) / 8)))
# 4) logo end card
ne = int(round(1.5 * SEG * FPS))
bg = Image.new('RGB', (W, H), (2, 4, 12)); g = Image.new('L', (W, H), 0); ImageDraw.Draw(g).ellipse((-300, 100, W + 300, 1500), fill=255)
bg.paste(Image.new('RGB', (W, H), (14, 58, 122)), (0, 0), g.filter(ImageFilter.GaussianBlur(220)))
for f in range(ne):
  t = f / FPS; im = bg.copy(); p = cl(t / 0.3); sc = (2.6 - 1.6 * back(p)) if p < 1 else 1 + 0.03 * math.sin((t - 0.3) * 2.2)
  sz = int(760 * sc); lg = logo.resize((sz, sz), Image.LANCZOS)
  glow = lg.split()[3].filter(ImageFilter.GaussianBlur(40)); gl = Image.new('RGBA', (sz, sz), BLU + (0,)); gl.putalpha(glow.point(lambda v: int(v * 0.8)))
  im.paste(gl, ((W - sz) // 2, 740 - sz // 2), gl); im.paste(lg, ((W - sz) // 2, 740 - sz // 2), lg)
  text(im, ['BRICKSPEED'], 1290, 140, max(0, t - 0.45), WHT)
  text(im, ['PLAY NOW'], 1480, 96, max(0, t - 0.9), YEL)
  text(im, ['brickspeed.github.io'], 1640, 56, max(0, t - 1.2), WHT)
  frames.append(flash(im, 1 - t / 0.45))
# --- self-made 130 BPM beat (no copyrighted music) ---
SR = 44100; dur = len(frames) / FPS; n = int(dur * SR); tt = np.arange(n) / SR; mix = np.zeros(n)
def put(sig, at):
  i = int(at * SR); j = min(n, i + len(sig))
  if i < n: mix[i:j] += sig[:j - i]
k = np.arange(int(0.35 * SR)) / SR; kick = np.sin(2 * np.pi * (50 + 120 * np.exp(-k * 30)) * k) * np.exp(-k * 9)
s = np.arange(int(0.2 * SR)) / SR; rs = np.random.RandomState(SEED); clap = rs.randn(len(s)) * np.exp(-s * 22) * 0.5
h = np.arange(int(0.05 * SR)) / SR; hat = rs.randn(len(h)) * np.exp(-h * 90) * 0.18
roots = [55.0, 43.65, 65.41, 49.0]  # A F C G
drop = SEG
beats = int(dur / B) + 1
for bi in range(beats):
  t0 = bi * B
  if t0 >= dur - 0.05: break
  if t0 >= drop:
    put(kick, t0)
    if bi % 2 == 1: put(clap, t0)
    put(hat, t0 + B / 2)
    bar = int((t0 - drop) // SEG) % 4; q = np.arange(int(B * SR)) / SR; fr = roots[bar]
    saw = (2 * ((q * fr * 2) % 1) - 1) * 0.22 * np.exp(-q * 3); put(saw, t0)
  else:
    put(hat * 0.7, t0); put(hat * 0.5, t0 + B / 2)
r = np.arange(int(drop * SR)) / SR; riser = rs.randn(len(r)) * (r / drop) ** 2 * 0.12; put(riser, 0)
put(kick * 1.4, drop); put(clap * 1.3, drop)
endt = (len(frames) - ne) / FPS; put(kick * 1.6, endt); boom = np.sin(2 * np.pi * 40 * k) * np.exp(-k * 2) ; put(np.tile(boom, 3)[:int(1.2 * SR)] * 0.9, endt)
fade = np.ones(n); fl = int(1.2 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.85; pcm = (mix * 32767).astype(np.int16)
wav = OUT + '.wav'
with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
tmp = OUT + '.tmp.mp4'
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', wav,
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
for im in frames: p.stdin.write(im.tobytes())
p.stdin.close(); assert p.wait() == 0; os.rename(tmp, OUT); os.remove(wav)
open(OUT + '.txt', 'w').write('\n'.join([' '.join(hook), ' '.join(words), ' '.join(maps)]))
print('ok', OUT, len(frames) / FPS)
