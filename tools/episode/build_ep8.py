# Assembles tools/episode/ep8.js: EP6 base (workshop, printer, cars, booster, outside garden) + EP8 talk envelopes
# + claw_v2.js (claw + Grabbers) + detail_pass.js + the EP7 set builders (lair, trap, helpers from ep7_tail.js) + ep8_tail.js.
# usage: python3 build_ep8.py [talk.js]
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
L = open(os.path.join(H, 'ep6.js')).read().split('\n')
i_tk = next(i for i, l in enumerate(L) if l.startswith('var TK='))
i_e6 = next(i for i, l in enumerate(L) if 'EPISODE 6' in l)
talk = open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(H, 'ep8_talk.js')).read().strip()
head = '\n'.join(L[:i_tk]).replace('Episode 6 "Wake Up, Blaze"', 'Episode 8 "The Hideout"')
T7 = open(os.path.join(H, 'ep7_tail.js')).read().split('\n')
i_init = next(i for i, l in enumerate(T7) if l.startswith('/* ---------------- init'))
i_cf = next(i for i, l in enumerate(T7) if l.startswith('function cf('))
i_sh = next(i for i, l in enumerate(T7) if l.startswith('var SH7='))
i_env = next(i for i, l in enumerate(T7) if l.startswith('function envWorkshop'))
i_rend = next(i for i, l in enumerate(T7) if l.startswith('/* ---------------- render'))
ep7_sets = '\n'.join(T7[:i_init] + T7[i_cf:i_sh] + T7[i_env:i_rend])
out = '\n'.join([head, talk, '\n'.join(L[i_tk + 1:i_e6]), open(os.path.join(H, 'claw_v2.js')).read(), open(os.path.join(H, 'detail_pass.js')).read(),
                 ep7_sets, open(os.path.join(H, 'ep8_tail.js')).read()])
open(os.path.join(H, 'ep8.js'), 'w').write(out); print('ep8.js', len(out))
