# Assembles tools/episode/ep9.js: the EP8 build (EP6 base + claw_v2 + detail_pass + EP7 sets) with EP9's talk envelopes,
# EP8's prop builders and init (everything in ep8_tail.js before its shot list) and ep9_tail.js.
# usage: python3 build_ep9.py [talk.js]
import sys, os
H = os.path.dirname(os.path.abspath(__file__))
L = open(os.path.join(H, 'ep6.js')).read().split('\n')
i_tk = next(i for i, l in enumerate(L) if l.startswith('var TK='))
i_e6 = next(i for i, l in enumerate(L) if 'EPISODE 6' in l)
talk = open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(H, 'ep9_talk.js')).read().strip()
head = '\n'.join(L[:i_tk]).replace('Episode 6 "Wake Up, Blaze"', 'Episode 9 "Nobody Left Behind"')
T7 = open(os.path.join(H, 'ep7_tail.js')).read().split('\n')
i_init = next(i for i, l in enumerate(T7) if l.startswith('/* ---------------- init'))
i_cf = next(i for i, l in enumerate(T7) if l.startswith('function cf('))
i_sh = next(i for i, l in enumerate(T7) if l.startswith('var SH7='))
i_env = next(i for i, l in enumerate(T7) if l.startswith('function envWorkshop'))
i_rend = next(i for i, l in enumerate(T7) if l.startswith('/* ---------------- render'))
ep7_sets = '\n'.join(T7[:i_init] + T7[i_cf:i_sh] + T7[i_env:i_rend])
T8 = open(os.path.join(H, 'ep8_tail.js')).read()
ep8_props = T8[:T8.index('/* ---------------- shots')]
# keep Rally's own materials so EP9 can give him his colour back
ep8_props = ep8_props.replace("if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){var m=o.material.clone();",
                              "if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){o.userData.orig=o.material;var m=o.material.clone();", 1)
assert 'userData.orig' in ep8_props
envO = T8[T8.index('function envOutside'):T8.index('/* ---------------- render')]
out = '\n'.join([head, talk, '\n'.join(L[i_tk + 1:i_e6]), open(os.path.join(H, 'claw_v2.js')).read(), open(os.path.join(H, 'detail_pass.js')).read(),
                 ep7_sets, ep8_props, envO, open(os.path.join(H, 'ep9_tail.js')).read()])
open(os.path.join(H, 'ep9.js'), 'w').write(out); print('ep9.js', len(out))
