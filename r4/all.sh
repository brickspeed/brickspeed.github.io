#!/bin/bash
# all.sh NAME MAX : film and cut one Reel
cd ~/r4; export HOME=/home/user G=$(npm root -g)
node film.cjs $1 https://brickspeed.github.io/fun/ 864 1536 $2 && python3 comp.py $1
