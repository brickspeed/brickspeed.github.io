# the new first 5 seconds: BRICK TALK! new characters, maps, modes, skins and moooore.  intro9.py still out.jpg f,f,.. [cols] [w] | intro9.py film out.mp4
import sys, os
import comp9 as C
from comp9 import *
EN = tl.INTRO
CUT = [0, 24, 48, 66, 84, 108, 118, 146, EN]          # what is on the screen changes here
YB, RB = ('#ffe04a', '#ff9d00'), ('#ff6a5a', '#d3122c')


def clip(f):
    """picture under the words"""
    if f < 24: return grade(shot('i0', f)), f
    if f < 36: return grade(cover(shot('c1', 6 + (f - 24)), 1.02 + .006 * (f - 24))), f - 24
    if f < 48: return grade(cover(shot('c1', 27 + int((f - 36) * 1.5)), 1.10 + .008 * (f - 36), -20)), f - 36
    if f < 58: return grade(cover(shot('d1', 5 + int((f - 48) * 2.2)), 1.0 + .006 * (f - 48))), f - 48
    if f < 66: return grade(cover(shot('a2', 11 + int((f - 58) * 2.4)), 1.02 + .008 * (f - 58))), f - 58
    if f < 75: return grade(cover(shot('b3', 11 + (f - 66)), 1.06, 30)), f - 66
    if f < 84: return grade(cover(shot('b4', 9 + int((f - 75) * 1.4)), 1.04)), f - 75
    if f < 108: k = (f - 84) // 8; i = (f - 84) % 8; return grade(cover(shot(('e1', 'e2', 'e3')[k], 9 + int(i * 1.6)), 1.03 + .010 * i)), i
    if f < 113: return cards(cv2.convertScaleAbs(grade(shot('b1', 99)), alpha=.7), 24 + (f - 108)), f - 108
    if f < 118: return grade(passroad(9 + (f - 113) * 2, 36), .1, 1.05), f - 113
    if f < 146: return grade(shot('i1', f - 118)), f - 118
    return np.zeros((H, W, 3), np.uint8), f - 146


def title(im, f):
    """BRICK TALK on toy bricks, letter by letter"""
    for n, (t, y, f0, col, w) in enumerate((('BRICK', 300, 2, YB, 172), ('TALK', 520, 11, RB, 190))):
        for q, ch in enumerate(t):
            k = f - f0 - q * .8
            if k < 0: continue
            b = brick(ch, col[0], col[1], w, int(w * 1.09)); x = W / 2 + (q - (len(t) - 1) / 2) * (w + 16); s = (.5, 1.5, 1.16, .96, 1.02)[int(k)] if k < 5 else 1.; dy = -170 * max(0, 1 - k / 2.) + 5 * math.sin(f * .5 + q)
            put(im, b, x, y + dy, s, (-4, 3, -2, 4, -3)[q] + (14 * (1 - k / 3) if k < 3 else 0))


def more(k):
    n = min(8, 1 + int(k / 2.6)); return 'M' + 'O' * n + 'RE!'


def draw0(f):
    im, i = clip(f)
    if f in (24, 48, 66, 84, 108): im = zblur(im, .16)
    elif f in (25, 49, 67, 85, 109): im = zblur(im, .08)
    if f in (36, 58, 75, 92, 100, 113): im = zblur(im, .09)
    if f < 24:
        if 3 <= f < 6: im = flash(im, .45 - .15 * (f - 3))
        title(im, f)
        if f >= 22: im = zblur(im, .07 * (f - 21))
    for a, b, t, col, sz in ((24, 48, 'CHARACTERS!', IC, 200), (48, 66, 'MAPS!', '#7dff9c', 300), (66, 84, 'MODES!', YE, 280), (84, 108, 'SKINS!', '#ff8ad8', 290)):
        if a <= f < b:
            k = f - a; put(im, word('NEW', WH, 190, 600), W / 2 + math.sin(f * 9.1) * 4 * (k < 6), 250, pop(k) * (1 + .004 * k), -4); put(im, word(t, col, sz, 955), W / 2, 445, pop(k - 2) * (1 + .003 * k), 2.2)
    if 108 <= f < 118: k = f - 108; put(im, word('AND', WH, 300, 800), W / 2, 380, pop(k) * (1 + .02 * k), -4)
    if 119 <= f < 146:
        k = f - 119; g = 1 + .012 * k; put(im, word(more(k), YE if k % 4 < 2 else '#ff9a2e', 330, 1010), W / 2 + math.sin(f * 9.1) * (4 + .5 * k), 330 + math.cos(f * 7.3) * (4 + .4 * k), pop(k) * g, 2.5 * math.sin(f * 1.7))
    if 138 <= f < 146:                                                    # his mouth closes around the camera
        r = 1 - eio((f - 137) / 8.); m = np.zeros((H, W), np.uint8); cv2.ellipse(m, (W // 2, int(H * .56)), (max(1, int(1500 * r)), max(1, int(1750 * r))), 0, 0, 360, 255, -1, cv2.LINE_AA); im = cv2.multiply(im, cv2.merge([m] * 3), scale=1 / 255.)
    if f >= 146:
        k = f - 146; put(im, boom('CHOMP!'), W / 2, H * .5, (.6, 1.12, 1.0, .98, .96, .94)[min(5, k)] * .9, -7)
    return cv2.addWeighted(im, 1, GRAIN[f % 5], .022, -2.8)


C.draw = draw0
if __name__ == '__main__':
    if sys.argv[1] == 'still':
        fs = [int(q) for q in sys.argv[3].split(',')]; c = int(sys.argv[4]) if len(sys.argv) > 4 else 8; w = int(sys.argv[5]) if len(sys.argv) > 5 else 240; h = w * 16 // 9; o = np.zeros(((len(fs) + c - 1) // c * (h + 4), c * (w + 4), 3), np.uint8)
        for k, f in enumerate(fs): q = cv2.resize(draw0(f), (w, h), interpolation=cv2.INTER_AREA); cv2.putText(q, str(f), (6, 20), 0, .5, (0, 255, 255), 2); Y, X = k // c * (h + 4), k % c * (w + 4); o[Y:Y + h, X:X + w] = q
        cv2.imwrite(sys.argv[2], o, [1, 80]); print(o.shape)
    else: enc(sys.argv[2], 0, EN); print(sys.argv[2], os.path.getsize(sys.argv[2]))
