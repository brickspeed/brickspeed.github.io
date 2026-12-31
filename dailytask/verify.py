# second, separate check of the maze and pipe answers
import json
for L in json.load(open('maze.json'))[0]['puz']:
    n,m=L['n'],L['m'];W={tuple(map(int,w.split('_'))) for w in L['W']};seen={L['c0']};q=[L['c0']]
    while q:
        v=q.pop()
        for a,b in W:
            w=b if a==v else a if b==v else None
            if w is not None and w not in seen:seen.add(w);q.append(w)
    print('maze open exits',[i+1 for i,c in enumerate(L['ex']) if (m-1)*n+c in seen],'shown',L['ans'],'path',L['plen'])
for L in json.load(open('pipe.json'))[0]['puz']:
    N=L['n']*L['m'];seen={L['c0']};ch=1
    while ch:
        ch=0
        for i,(a,b) in enumerate(L['E']):
            if i in L['pl']:continue
            if (a in seen)!=(b in seen):seen|={a,b};ch=1
    print('pipe wet',[v-N+1 for v in seen if v>=N],'shown',L['ans'],'path',L['plen'],'plugs',L['plugs'])
print('fuse',json.load(open('fuse.json'))[0]['ans'])
