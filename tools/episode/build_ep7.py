# Assembles tools/episode/ep7.js: EP6 base (workshop, printer, cars, booster, outside builders) + EP7 talk envelopes
# + claw_v2.js (claw + Grabbers) + detail_pass.js + ep7_tail.js.   usage: python3 build_ep7.py [talk.js]
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
L = open(os.path.join(H, 'ep6.js')).read().split('\n')
i_tk = next(i for i, l in enumerate(L) if l.startswith('var TK='))
i_e6 = next(i for i, l in enumerate(L) if 'EPISODE 6' in l)
talk = open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(H, 'ep7_talk.js')).read().strip()
head = '\n'.join(L[:i_tk]).replace('Episode 6 "Wake Up, Blaze"', 'Episode 7 "The Trap"')
out = '\n'.join([head, talk, '\n'.join(L[i_tk + 1:i_e6]), open(os.path.join(H, 'claw_v2.js')).read(), open(os.path.join(H, 'detail_pass.js')).read(), open(os.path.join(H, 'ep7_tail.js')).read()])
open(os.path.join(H, 'ep7.js'), 'w').write(out); print('ep7.js', len(out))
