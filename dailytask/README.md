# Daily video task (BrickSpeed)
Films challenge videos inside the browser game and posts them. Folder `dailytask/` on branch `reel-media`.

## What works (Instagram views, measured 28 Dec 2026)
- Challenges / puzzles with 3 levels (easy, hard, impossible) and "comment a number": 1100 to 1560 views.
  Will it land? 1563, which car gets the balls 1558, tilt your phone 1516, which car moves first 1492, where is the car (boxes) 1403, count the cars 1243, finger on the ball 1125.
- Trailers, ads, stories, "beat santa", rematch story: 120 to 150 views. Do not make those.
- Three challenges on one day, hours apart, all did well (25 Dec). Five in one evening: the last ones got almost nothing on TikTok.

## Why videos win or stop (numbers of 52 posts, 28 Dec 2026)
- Instagram shows a Reel to about 120 people first. If they stay, it goes on to 1000 to 1300 people. Then it stops, because almost nobody shares, comments or saves (0 to 2 shares each). Shares are the thing to win now.
- skip = `reels_skip_rate`, watch = `ig_reels_avg_watch_time` in ms. All but one of the challenge winners had a skip rate of 54 or less, the best ones 35 to 42, and 8 to 11 s of watch time. Below 5 s of watch time few go far.
- Fast screenshot / pause tricks: skip about 70, 136 to 148 views. Do not make those.
- So: the question and moving action in the very first frame, no intro. Level 1 solved after 3 s so people feel smart. Level 3 without the answer.
- Give a real reason to send it: a duel for two ("you take left, your friend takes right"), "who is faster, you or your friend", a score to compare. The answer of the last level comes as a follow-up video the next day ("the answer to yesterday"), so people come back.
- Read `views, reach, shares, comments, saved, ig_reels_avg_watch_time, reels_skip_rate` every day, write them to LOG.md and copy what the best ones do.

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

Since 29 Dec: `world({sky,ground,stud})` in sc2.js hides the stadium and makes an own brick world, `car('police',7)` gives any driver's car (nose to +z with rotation.y = PI), `spin(car,t)` turns the wheels. `fit`, `road`, `race` use them. film2.cjs loads 15 cars now. Filming takes 3 to 5 minutes per video, two at once is slower. Look at the numbers in NAME.json (`ans`) to check the answers.
In a prediction puzzle check that no label still follows a hidden car: it gives the answer away.

## Files on this branch
`r9/` holds older Instagram winners. `LOG.md` = what is posted where, and the ideas that are used.
