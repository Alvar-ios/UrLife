import numpy as np, sys
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100; BPM=96; beat=60/BPM; bar=4*beat
dur=float(sys.argv[1]) if len(sys.argv)>1 else 34
semi=int(sys.argv[2]) if len(sys.argv)>2 else 0
out=sys.argv[3] if len(sys.argv)>3 else 'musica.wav'
N=int(SR*dur); L=np.zeros(N); R=np.zeros(N)
def f(m): return 440*2**((m-69+semi)/12)
def add(sig,t,pan=0.5,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig))
    if i>=N: return
    L[i:j]+=sig[:j-i]*g*(1-pan); R[i:j]+=sig[:j-i]*g*pan
def epiano(m,d,vel=0.25):
    t=np.arange(int(SR*d))/SR; fr=f(m)
    s=np.sin(2*np.pi*fr*t)+0.35*np.sin(2*np.pi*2*fr*t)*np.exp(-t*3)+0.12*np.sin(2*np.pi*3*fr*t)*np.exp(-t*6)
    s*=1+0.15*np.sin(2*np.pi*4.5*t)  # trémolo suave
    env=np.minimum(1,t/0.01)*np.exp(-t*1.1); env*=np.minimum(1,(d-t)/0.15).clip(0,1)
    return s*env*vel
def bass(m,d):
    t=np.arange(int(SR*d))/SR; fr=f(m-24)
    s=np.sin(2*np.pi*fr*t)+0.2*np.sin(2*np.pi*2*fr*t)
    env=np.minimum(1,t/0.02)*np.exp(-t*0.8)*np.minimum(1,(d-t)/0.08).clip(0,1); return s*env*0.32
def kick():
    t=np.arange(int(SR*0.35))/SR; fr=50+90*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*9)*0.55
def hat(v=0.05):
    t=np.arange(int(SR*0.06))/SR; n=np.random.randn(len(t)); b,a=butter(2,7000/(SR/2),'high'); return lfilter(b,a,n)*np.exp(-t*60)*v
def snap():
    t=np.arange(int(SR*0.18))/SR; n=np.random.randn(len(t)); b,a=butter(2,[1200/(SR/2),5000/(SR/2)],'band'); return lfilter(b,a,n)*np.exp(-t*25)*0.22
def bell(m):
    t=np.arange(int(SR*1.2))/SR; fr=f(m+12); return (np.sin(2*np.pi*fr*t)+0.3*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t*4))*np.exp(-t*2.5)*0.07
# Fmaj7 Am7 Dm7 G7sus -> alegre
prog=[(53,[57,60,64,65]),(57,[60,64,67,69]),(50,[57,60,62,65]),(55,[59,62,65,67])]
mel=[72,76,74,72, 76,79,77,76, 74,72,69,72, 71,74,72,74]
np.random.seed(3)
nb=int(dur/bar)+1
for b in range(nb):
    t0=b*bar; root,ch=prog[b%4]
    for k,(off,d) in enumerate([(0,1.5),(1.5,1),(2.5,1.5)]):
        for i,m in enumerate(ch): add(epiano(m,d*beat+0.3,0.11),t0+off*beat+i*0.012,0.35+0.1*i)
    add(bass(root,2*beat),t0); add(bass(root+7 if b%2 else root,2*beat),t0+2*beat)
    if b>=1:
        for q in range(4):
            if q in (0,2): add(kick(),t0+q*beat,0.5)
            if q in (1,3): add(snap(),t0+q*beat,0.55)
            for e in range(2): add(hat(0.05 if e else 0.03),t0+(q+e*0.5)*beat+0.01,0.65)
    if b>=2:
        for q in range(4): add(bell(mel[(b%4)*4+q]),t0+q*beat+(0.5*beat if q%2 else 0),0.4)
mix=np.stack([L,R],1)
# fundido de entrada y salida
fi=int(SR*0.6); fo=int(SR*2.5); mix[:fi]*=np.linspace(0,1,fi)[:,None]; mix[-fo:]*=np.linspace(1,0,fo)[:,None]
b_,a_=butter(1,9000/(SR/2)); mix=lfilter(b_,a_,mix,axis=0)
mix=mix/np.max(np.abs(mix))*0.8
wavfile.write(out,SR,(mix*32767).astype(np.int16)); print(out, dur)
