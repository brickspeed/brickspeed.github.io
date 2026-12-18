"""Builds an episode's dialogue track and talk envelopes, with a 'humanizer' pass so the voices sound
recorded in a place instead of generated: per-scene room reverb, a breath before lines that start from
silence, tiny timing nudges, low room tone, a muffled 'inside the box' filter, Hunter's robot tint.
usage: humanize_vo.py <config.json>"""
import json, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; cfg = json.load(open(sys.argv[1])); D = cfg['dir']; DUR = cfg['dur']; rng = np.random.default_rng(cfg.get('seed', 7))
def ld(f): sr, x = wavfile.read(f'{D}/{f}.wav'); return x.astype(float) / 32768
SRC = {k: ld(k) for k in cfg['voices']}
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def robot(s):
    d = int(.0042 * SR); c = s.copy(); c[d:] += .55 * s[:-d]; t = np.arange(len(s)) / SR
    o = bp(.8 * c + .28 * s * np.sin(2 * np.pi * 38 * t), 90, 6500); return o / (np.max(np.abs(o)) + 1e-9) * np.max(np.abs(s))
def room_ir(rt, size):
    n = int(rt * SR); t = np.arange(n) / SR; ir = rng.standard_normal(n) * np.exp(-t * 6.9 / rt)
    ir = bp(ir, 300, 6000) * size; ir[0] = 1.0; return ir
ROOMS = {'workshop': room_ir(.45, .05), 'box': room_ir(.12, .22), 'outside': room_ir(.9, .03), 'lair': room_ir(.6, .08), 'dry': np.array([1.0])}
def breath(d=.28):
    n = int(d * SR); b = bp(rng.standard_normal(n), 600, 3500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return b * .02
trk = np.zeros(int(DUR * SR) + SR); env = {w: np.zeros(int(DUR * 24) + 24) for w in cfg['voices'] if w != 'n'}
last_end = -9
for ln in sorted(cfg['lines'], key=lambda l: l['at']):
    w, a, b, at = ln['who'], ln['a'], ln['b'], ln['at']
    seg = SRC[w][int(a * SR):int(b * SR)].copy(); f = int(.012 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    raw = seg.copy()
    if w == 'h': seg = robot(seg)
    if ln.get('room') == 'speaker': seg = bp(np.tanh(bp(seg, 280, 4200) * 3.0) / 3.0 * 1.6, 250, 4500); seg = seg + .3 * robot(seg)
    if ln.get('room') == 'box': seg = sosfilt(butter(2, 2600, 'low', fs=SR, output='sos'), seg) * 1.15
    seg = fftconvolve(seg, ROOMS[{'speaker': 'workshop'}.get(ln.get('room', 'workshop'), ln.get('room', 'workshop'))])[:len(seg) + int(.3 * SR)]
    at += rng.uniform(-.03, .03) if not ln.get('exact') else 0
    i = int(at * SR)
    if at - last_end > .6 and ln.get('breath', True): bb = breath(); j = max(0, i - len(bb) - int(.04 * SR)); trk[j:j + len(bb)] += bb
    trk[i:i + len(seg)] += seg * ln.get('g', 1.0); last_end = at + (b - a)
    for k in (range(int(len(raw) / SR * 24)) if w in env else []):
        fr = int(at * 24) + k
        if fr < len(env[w]): env[w][fr] = max(env[w][fr], np.sqrt((raw[int(k * SR / 24):int((k + 1) * SR / 24)] ** 2).mean()))
trk = trk[:int(DUR * SR)]
tone = bp(rng.standard_normal(len(trk)), 60, 900) * .0025; trk += tone            # room tone so silence isn't digital zero
out = {}
for w in env:
    e = env[w][:int(cfg.get('talk_dur', DUR) * 24)]; nz = e[e > 0]; e = e / (np.percentile(nz, 95) if len(nz) else 1); e = np.clip(e, 0, 1.2); s = np.zeros_like(e); v = 0
    for i, val in enumerate(e): v = v + (val - v) * (.7 if val > v else .35); s[i] = v
    out[w] = np.round(s, 2).tolist()
open(cfg['talk_js'], 'w').write('var TK=%s;\n' % json.dumps(out))
if cfg.get('narr'):
    N = SRC['n'][int(cfg['narr'][0] * SR):int(cfg['narr'][1] * SR)]
    d = trk / np.max(np.abs(trk)) * np.max(np.abs(N)); vo = np.concatenate([d, N])
else: vo = trk; wavfile.write(f'{D}/vo.wav', SR, (vo / np.max(np.abs(vo)) * .95 * 32767).astype(np.int16))
print('vo', round(len(vo) / SR, 2))
