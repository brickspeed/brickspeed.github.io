# BrickSpeed weekly promo video

1. `cd <repo> && python3 -m http.server 8777 &`
2. `python3 tools/promo/capture.py /tmp/promo <SEED>`  (films 4 maps + a car shot from tester/ with the cinematic camera)
3. `python3 tools/promo/compose.py /tmp/promo <SEED> promo/week-<N>.mp4`  (vertical Reel, words, logo end card, self-made beat)
4. Commit `promo/week-<N>.mp4`, push. Public URL: https://brickspeed.github.io/promo/week-<N>.mp4
5. Add it to Buffer (Instagram reel) as a DRAFT for the owner to approve. Never publish without approval.
