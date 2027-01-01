#!/bin/bash
# run.sh NAME MAXFRAMES : film, sound and cut one video. Game = ./site (clone of main, served on 8123)
cd "$(dirname "$0")"; export G=$(npm root -g) THREE=$PWD/lib/
[ -d lib/three/package ] || { mkdir -p lib/three && (cd lib && npm pack three@0.128.0 --silent >/dev/null && tar xzf three-0.128.0.tgz -C three && cp ../fakepeer.js .); }
export CH=${CH:-$(which google-chrome chromium chromium-browser 2>/dev/null | head -1)}
curl -s -o /dev/null --max-time 2 http://127.0.0.1:8123/fun/v.txt || { setsid nohup python3 -m http.server 8123 --bind 127.0.0.1 --directory "${SITE:?set SITE to the clone of main}" >/dev/null 2>&1 & sleep 2; }
node film2.cjs $1 http://127.0.0.1:8123/fun/ 864 1536 $2 && python3 snd.py $1 && python3 comp.py $1
