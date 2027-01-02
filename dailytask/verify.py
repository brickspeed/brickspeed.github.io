# second, separate check of the maze and pipe answers
import json,os,math
for L in json.load(open('maze.json'))[0]['puz'] if os.path.exists('maze.json') else []:
    n,m=L['n'],L['m'];W={tuple(map(int,w.split('_'))) for w in L['W']};seen={L['c0']};q=[L['c0']]
    while q:
        v=q.pop()
        for a,b in W:
            w=b if a==v else a if b==v else None
            if w is not None and w not in seen:seen.add(w);q.append(w)
    print('maze open exits',[i+1 for i,c in enumerate(L['ex']) if (m-1)*n+c in seen],'shown',L['ans'],'path',L['plen'])
for nm in('pipe','pipeb','pipea','pipec','dry'):
  if not os.path.exists(nm+'.json'):continue
  for L in json.load(open(nm+'.json'))[0]['puz']:
    N=L['n']*L['m'];seen={L['c0']};ch=1
    while ch:
        ch=0
        for i,(a,b) in enumerate(L['E']):
            if i in L['pl']:continue
            if (a in seen)!=(b in seen):seen|={a,b};ch=1
    print(nm,'wet',[v-N+1 for v in seen if v>=N],'shown',L['ans'],'path',L['plen'],'plugs',L['plugs'])
if os.path.exists('fuse.json'):print('fuse',json.load(open('fuse.json'))[0]['ans'])

# power: the cable that starts at the battery slot, from the end points only
if os.path.exists('power.json'):
    for L in json.load(open('power.json'))[0]['puz']:
        n=L['n'];xs=sorted({p[1][0] for p in L['F']},reverse=True);bx=sorted({p[0][0] for p in L['F']},reverse=True)
        print('power car',[bx.index(p[0][0])+1 for p in L['F'] if xs.index(p[1][0])==L['b']],'shown',L['ans'],'crossings',L['cross'])
# gears: find out who touches who from the positions only, then walk from the motor to the car
if os.path.exists('gear.json'):
    for L in json.load(open('gear.json'))[0]['puz']:
        g=L['g'];s={0:L['dir']};q=[0]
        while q:
            a=q.pop()
            for b in range(len(g)):
                if b==a:continue
                D=math.hypot(g[a][0]-g[b][0],g[a][1]-g[b][1]);k=-1 if abs(D-g[a][2]-g[b][2])<.01 else 0
                if g[b][4] and g[b][3]==a:k=g[b][4]
                if g[a][4] and g[a][3]==b:k=g[a][4]
                if k:
                    assert s.get(b,s[a]*k)==s[a]*k,'jam'
                    if b not in s:s[b]=s[a]*k;q.append(b)
        print('gear car spins','A' if s[L['n']-1]>0 else 'B','shown',L['ans'],'gears',len(g),'moving',len(s))
