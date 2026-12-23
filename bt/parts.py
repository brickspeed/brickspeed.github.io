# a scene is filmed in parts: OUT/name_from_to.mp4. Several jobs work on the same list, nobody does a thing twice
import os,glob,re,subprocess,time
T0=time.time();MAXT=float(os.environ.get('MAXT','835'))
def left(): return MAXT-(time.time()-T0)
def parts(out,n):
    L=[];e=0
    for p in sorted(glob.glob('%s/%s_*_*.mp4'%(out,n))):
        m=re.search(r'/%s_(\d+)_(\d+)\.mp4$'%n,p)
        if m and int(m.group(1))==e: L.append((e,int(m.group(2)),p));e=int(m.group(2))
    return L,e
def alive(pid):
    try: os.kill(pid,0);return True
    except OSError: return False
def claim(out,n):
    f='%s/%s.lock'%(out,n)
    for _ in range(2):
        try: fd=os.open(f,os.O_CREAT|os.O_EXCL|os.O_WRONLY);os.write(fd,str(os.getpid()).encode());os.close(fd);return True
        except FileExistsError:
            try: q=int(open(f).read() or 0)
            except Exception: q=0
            if q and alive(q): return False
            try: os.remove(f)
            except OSError: pass
    return False
def free(out,n):
    try: os.remove('%s/%s.lock'%(out,n))
    except OSError: pass
class Film:
    """writes pictures (jpeg bytes) from picture a on, the name gets the last one when it is closed"""
    def __init__(s,out,n,a): s.out,s.n,s.a,s.k=out,n,a,0;s.tmp='%s/%s.%d.tmp.mp4'%(out,n,a);s.p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',s.tmp],stdin=subprocess.PIPE)
    def add(s,raw): s.p.stdin.write(raw);s.k+=1
    def close(s,keep=True):
        s.p.stdin.close();s.p.wait()
        if keep and s.k and s.p.returncode==0: os.rename(s.tmp,'%s/%s_%04d_%04d.mp4'%(s.out,s.n,s.a,s.a+s.k))
        elif os.path.exists(s.tmp): os.remove(s.tmp)
