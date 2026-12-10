import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, lfilter
SR=44100; DUR=49.0; N=int(SR*DUR)
rng=np.random.default_rng(5)
def f(m): return 440*2**((m-69)/12)
def piano(m,d,vel=.3):
    t=np.arange(int(SR*(d+1.5)))/SR; fr=f(m); s=np.zeros_like(t)
    for k,a in [(1,1),(2,.42),(3,.2),(4,.11),(5,.06),(6,.03)]:
        fk=fr*k*np.sqrt(1+0.0004*k*k); s+=a*np.sin(2*np.pi*fk*t)*np.exp(-t*(0.9+k*0.55))
    att=np.minimum(1,t/0.004); rel=np.where(t<d,1,np.exp(-(t-d)*6)); ham=rng.standard_normal(len(t))*np.exp(-t*90)*.05
    return (s*att*rel+ham)*vel
def pad(ms,d,vel=.06):
    t=np.arange(int(SR*d))/SR; s=sum(np.sin(2*np.pi*f(m)*t)+0.5*np.sin(2*np.pi*f(m)*1.003*t) for m in ms)
    env=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.2); return s*env*vel
M=np.zeros(N)
def put(sig,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if i<N: M[i:j]+=sig[:j-i]*g
# 0–4.6 gancho: notas graves sueltas (La menor)
for t0,m in [(0.3,45),(0.3,57),(1.9,52),(2.6,60),(3.3,59)]: put(piano(m,1.8,.28),t0)
put(pad([45,52,57],4.6,.035),0)
# 4.6–21.35 chat y cuentas: ostinato tenso, 84 bpm, Am F C G
b=60/84; prog=[[57,60,64],[53,57,60],[48,55,60],[55,59,62]]; bajo=[45,41,48,43]
t0=4.6; k=0
while t0<21.3:
    ch=prog[k%4]; vel=.13 if t0<12.6 else .17
    for s_ in range(4):
        tt=t0+s_*b/2
        if tt>21.3: break
        put(piano(ch[s_%3]+12*(s_==3),b/2,vel),tt)
    put(piano(bajo[k%4],2*b,.22),t0)
    if t0>=12.6: put(pad([bajo[k%4]+12,ch[0],ch[2]],2*b,.03),t0)
    t0+=2*b; k+=1
M[int(21.35*SR):int(21.9*SR)]*=0  # corte seco
# 21.9–26 frase: un acorde suave (Fadd9) y dos notas
for m in [41,53,57,60,67]: put(piano(m,3.5,.14),21.9)
put(piano(69,1.5,.12),24.05); put(piano(72,1.5,.1),24.6)
# 26–44 la app: cálido, F C Dm Bb, 92 bpm
b2=60/92; prog2=[[53,57,60,65],[48,55,60,64],[50,57,62,65],[46,53,58,62]]; bajo2=[41,36,38,34]
t0=26.0; k=0
while t0<44.0:
    ch=prog2[k%4]; vel=.12+.05*(t0>36)
    for s_ in range(8):
        tt=t0+s_*b2/2
        if tt>44: break
        put(piano(ch[[0,2,1,3,2,1,3,2][s_]]+12,b2/2,vel*.8),tt)
    put(piano(bajo2[k%4],4*b2,.24),t0); put(pad([bajo2[k%4]+12,ch[1],ch[3]],4*b2,.035),t0)
    t0+=4*b2; k+=1
# 44–49 cierre: acorde final y motivo en los aleteos
for m in [41,53,60,65,69]: put(piano(m,4.5,.17),44.0)
for tt,m in [(45.1,77),(45.45,81),(45.8,84),(46.3,81)]: put(piano(m,.6,.09),tt)
# reverberación
ir_t=np.arange(int(SR*2.2))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.6); ir[0]=1; ir/=np.abs(ir).sum()/6
Mw=fftconvolve(M,ir)[:N]; M=M*.7+Mw*.5
fo=int(SR*2.2); M[-fo:]*=np.linspace(1,0,fo)
M/=np.max(np.abs(M))*1.15
wavfile.write('musica.wav',SR,(np.stack([M,M],1)*32767).astype(np.int16))
# ---- efectos
S=np.zeros(N)
def sput(sig,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if i<N: S[i:j]+=sig[:j-i]*g
def blip(f0,f1,d=.07,v=.35):
    t=np.arange(int(SR*d))/SR; fr=np.linspace(f0,f1,len(t)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*38)*np.minimum(1,t/.003)*v
def tick(v=.12):
    t=np.arange(int(SR*.03))/SR; return rng.standard_normal(len(t))*np.exp(-t*220)*v
def ding():
    t=np.arange(int(SR*1.2))/SR; return (np.sin(2*np.pi*1318.5*t)*np.exp(-t*4)+.7*np.sin(2*np.pi*1975.5*t)*np.exp(-t*5)*(t>.12))*.22
def whoosh(d=.45,v=.18):
    t=np.arange(int(SR*d))/SR; n=rng.standard_normal(len(t)); bb,aa=butter(2,[400/(SR/2),3500/(SR/2)],'band'); return lfilter(bb,aa,n)*np.sin(np.pi*t/d)**2*v
chat=[(4.95,'p'),(5.75,'a'),(6.75,'p'),(7.55,'a'),(8.15,'a'),(8.95,'p'),(10.0,'a'),(10.9,'p'),(19.75,'p'),(20.45,'a')]
for tt,w in chat: sput(blip(900,1400) if w=='p' else blip(700,520,.09),tt)
for i in range(7): sput(tick(),12.6+.25+i*.55); sput(tick(.1),12.6+.45+i*.55)
sput(ding(),27.2)
for tt in [29.44,31.74,37.84]: sput(tick(.18),tt)
for tt in [4.35,12.55,19.4,25.9,43.9]: sput(whoosh(),tt)
wavfile.write('efectos.wav',SR,(np.stack([S,S],1)*32767).astype(np.int16))
print('ok')
