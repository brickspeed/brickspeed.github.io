"""Cinematic finishing pass for rendered frames: bloom, colour grade (cool shadows / warm highlights),
gentle S-curve, vignette, film grain. Usage: post.py <in_dir> <out_dir> [first-last]"""
import cv2, numpy as np, sys, os, glob
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
fs = sorted(glob.glob(os.path.join(src, '*.jpg')))
if len(sys.argv) > 3:
    a, b = map(int, sys.argv[3].split('-')); fs = [f for f in fs if a <= int(os.path.basename(f)[:4]) <= b]
x = np.arange(256) / 255.
curve = np.clip(x + .10 * np.sin(2 * np.pi * x) * (x * (1 - x)) * 4 * .5 - .02 * (1 - x) ** 3, 0, 1)
# per-channel grade: shadows toward teal-blue, highlights toward warm
lutB = np.clip(curve + .045 * (1 - x) ** 2 - .03 * x ** 2, 0, 1)
lutG = np.clip(curve + .015 * (1 - x) ** 2, 0, 1)
lutR = np.clip(curve - .02 * (1 - x) ** 2 + .035 * x ** 2, 0, 1)
LUT = np.stack([lutB, lutG, lutR], 1).reshape(256, 1, 3)
LUT = (LUT * 255).astype(np.uint8)
vig = None; rng = np.random.default_rng(1)
for f in fs:
    im = cv2.imread(f); h, w = im.shape[:2]
    if vig is None:
        yy, xx = np.mgrid[0:h, 0:w]; d = np.sqrt(((xx - w / 2) / (w * .62)) ** 2 + ((yy - h * .48) / (h * .62)) ** 2)
        vig = np.clip(1 - .55 * np.clip(d - .55, 0, 1) ** 1.4, 0, 1).astype(np.float32)
        vig3 = cv2.merge([vig, vig, vig])
    # bloom: bright parts, blurred at quarter size
    sm = cv2.resize(im, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    lum = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
    m = cv2.threshold(lum, 185, 255, cv2.THRESH_TOZERO)[1]
    br = cv2.bitwise_and(sm, sm, mask=(m > 0).astype(np.uint8) * 255)
    bl = cv2.GaussianBlur(br, (0, 0), 7) ; bl2 = cv2.GaussianBlur(br, (0, 0), 20)
    bloom = cv2.resize(cv2.addWeighted(bl, .55, bl2, .55, 0), (w, h), interpolation=cv2.INTER_LINEAR)
    im = cv2.add(im, cv2.convertScaleAbs(bloom, alpha=.6))
    # saturation +12%
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); hsv[..., 1] = cv2.convertScaleAbs(hsv[..., 1], alpha=1.12); im = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
    im = cv2.LUT(im, LUT)
    im = (im.astype(np.float32) * vig3)
    g = rng.normal(0, 4.0, (h // 2, w // 2)).astype(np.float32); g = cv2.resize(g, (w, h))
    im = np.clip(im + g[..., None], 0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(dst, os.path.basename(f)), im, [cv2.IMWRITE_JPEG_QUALITY, 93])
print('post', len(fs))
