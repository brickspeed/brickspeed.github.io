# X: Born to Rocket · Episode 1 (cutscene)

`ep1.js` is the 26 s episode (workshop, printer, power surge, X wakes up, rocket fizzles, Blaze + Shifter laugh, freeze frame).
It is injected into the tester page after load and reuses the game's three.js and car models (`window.BSMakeCar`).
`EP.render(t)` is deterministic, so frames can be filmed in any order. No text or sound in the picture.

1. `cd <repo> && python3 -m http.server 8777 &`
2. Preview: `python3 tools/episode/film.py tools/episode/ep1.js /tmp/ep 24 1 all` (540x960)
3. Final:   `python3 tools/episode/film.py tools/episode/ep1.js /tmp/ep 24 2 all` (1080x1920)
4. `ffmpeg -framerate 24 -i /tmp/ep/%04d.jpg -c:v libx264 -crf 18 -pix_fmt yuv420p ep1.mp4`

film.py serves three.js locally and blocks other hosts. To use the real Higgsfield GLB cars, the GLB host
(d8j0ntlcm91z4.cloudfront.net / d2ol7oe51mr4n9.cloudfront.net) and the GLTFLoader (cdn.jsdelivr.net) must be
reachable, and film.py's route filter must let them through. Without them the game's brick cars are used.
