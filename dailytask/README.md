# Daily video task (BrickSpeed)
Films challenge videos inside the browser game and posts them. Folder `dailytask/` on branch `reel-media`.

## What works (Instagram views, measured 28 Dec 2026)
- Challenges / puzzles with 3 levels (easy, hard, impossible) and "comment a number": 1100 to 1560 views.
  Will it land? 1563, which car gets the balls 1558, tilt your phone 1516, which car moves first 1492, where is the car (boxes) 1403, count the cars 1243, finger on the ball 1125.
- Trailers, ads, stories, "beat santa", rematch story: 120 to 150 views. Do not make those.
- Three challenges on one day, hours apart, all did well (25 Dec). Five in one evening: the last ones got almost nothing on TikTok.

## Rules
- One video = one idea, 13 to 20 s, 1080x1920, 30 fps. Hook text on screen in the first frame. Levels 1, 2, then 3 / 99 (impossible). The last level has no answer: ask for ONE number or yes/no in the comments.
- Every puzzle must be solvable and the shown answers must be correct. Work the answer out in code.
- Bright, sharp, real game look. Everything readable on a phone; keep text out of the top 200 px, the bottom 380 px and the right 150 px in the lower half.
- Own music only (snd.py). No known characters, brands or songs. No player names, no claims that are not true (views, players, records).
- Captions: lowercase, like a boy typed it on his phone, 1 to 2 emojis, one simple question, 5 to 6 hashtags.
- Do not repeat an idea from the last 7 days in LOG.md, and change the look each time (other world, cars, camera).

## Making one
1. Clone main somewhere (`SITE`), copy this folder to a work folder.
2. Write a scene in `sc2.js`: `__sc.NAME(frame)` sets everything for that frame and returns events (`e:'win'|'pop'|'bad'|'in'|'ot'|'thud'|'wh'|'boom'...`, `len`). `garage` and `whack` are examples, `sc.js` holds five more (shell, pen, dri, fin, word).
3. Write the overlay function with the same name in `comp.py`, and the tempo line for it in `snd.py`.
4. `SITE=/path bash run.sh NAME 600` (about 5 minutes for 575 frames; run it with a long timeout). For a quick look: `node film2.cjs NAME URL 864 1536 600 30,200,400` and `comp.py NAME 30,200,400`.
5. Look at a contact sheet and at 3 full frames. Fix, then post.

## Files on this branch
`r9/` holds older Instagram winners. `LOG.md` = what is posted where, and the ideas that are used.
