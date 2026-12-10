import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, lfilter
SR=44100; DUR=39.5; N=int(SR*DUR); B=0.5
rng=np.random.default_rng(11)
def f(m): return 440*2**((m-69)/12)
M=np.zeros(N); S=np.zeros(N)
def put(buf,sig,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if 0<=i<N: buf[i:j]+=sig[:j-i]*g
def env(n,a=.003,d=8.0): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t*d)
def kick(v=.9):
    t=np.arange(int(SR*.4))/SR; fr=45+110*np.exp(-t*28); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*7)*v
def snare(v=.35):
    t=np.arange(int(SR*.22))/SR; n=rng.standard_normal(len(t)); bb,aa=butter(2,[1500/(SR/2),7000/(SR/2)],'band'); return (lfilter(bb,aa,n)*np.exp(-t*18)+np.sin(2*np.pi*190*t)*np.exp(-t*30)*.5)*v
def clap(v=.3):
    t=np.arange(int(SR*.2))/SR; n=rng.standard_normal(len(t)); bb,aa=butter(2,[900/(SR/2),3500/(SR/2)],'band'); e=np.exp(-t*25)*(1+.6*(np.sin(2*np.pi*t*90)>0)); return lfilter(bb,aa,n)*e*v
def hat(v=.07,d=60):
    t=np.arange(int(SR*.08))/SR; n=rng.standard_normal(len(t)); bb,aa=butter(2,8000/(SR/2),'high'); return lfilter(bb,aa,n)*np.exp(-t*d)*v
def bass(m,d,v=.38):
    t=np.arange(int(SR*d))/SR; s=np.sin(2*np.pi*f(m)*t)+.35*np.sin(2*np.pi*2*f(m)*t)+.12*np.sign(np.sin(2*np.pi*f(m)*t)); return s*np.minimum(1,t/.005)*np.exp(-t*2.2)*np.minimum(1,(d-t)/.02).clip(0)*v
def pluck(m,d=.3,v=.13):
    t=np.arange(int(SR*d))/SR; s=sum(a*np.sin(2*np.pi*f(m)*k*t) for k,a in [(1,1),(2,.5),(3,.25),(4,.12)]); return s*env(len(t),.002,9)*v
def piano(m,d,v=.25):
    t=np.arange(int(SR*(d+1.2)))/SR; s=np.zeros_like(t)
    for k,a in [(1,1),(2,.42),(3,.2),(4,.11),(5,.06)]: s+=a*np.sin(2*np.pi*f(m)*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(.9+k*.55))
    return s*np.minimum(1,t/.004)*np.where(t<d,1,np.exp(-(t-d)*6))*v
def pad(ms,d,v=.05):
    t=np.arange(int(SR*d))/SR; s=sum(np.sin(2*np.pi*f(m)*t)+.5*np.sin(2*np.pi*f(m)*1.004*t) for m in ms); return s*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.3).clip(0)*v
def riser(d,v=.25):
    t=np.arange(int(SR*d))/SR; n=rng.standard_normal(len(t)); out=np.zeros_like(n); 
    for k in range(0,len(t),2205):
        fc=min(9000,300+8000*(k/len(t))**2); bb,aa=butter(2,fc/(SR/2)); out[k:k+2205]=lfilter(bb,aa,n[k:k+2205])
    tone=np.sin(2*np.pi*np.cumsum(220+660*(t/d)**2)/SR)*.25
    return (out+tone)*(t/d)**2*v
def impact(v=1.0):
    t=np.arange(int(SR*1.6))/SR; fr=38+70*np.exp(-t*9); sub=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*2.8)
    n=rng.standard_normal(len(t)); bb,aa=butter(2,2500/(SR/2)); ns=lfilter(bb,aa,n)*np.exp(-t*9)*.6
    return (sub+ns)*v*.8
def roll(t0,t1,v=.25):
    t=t0; k=0
    while t<t1:
        p=(t-t0)/(t1-t0); put(M,snare(v*(.3+.7*p)),t); t+=max(.0625,.25*(1-p)); k+=1
# ---------- 0–3.6 gancho
put(M,impact(.8),.12); put(M,impact(1.2),1.69); put(M,pad([45,52,57,60],3.6,.05),0)
for t in np.arange(.12,3.5,B): put(M,kick(.45),t)
put(M,piano(57,1,.25),.12); put(M,piano(64,1.5,.28),1.69); put(M,piano(45,2,.3),1.69)
# ---------- 3.6–14.2 discusión (La menor, tensa)
acordes=[[57,60,64],[55,59,62],[53,57,60],[52,56,59]]; bajos=[45,43,41,40]
for i,t in enumerate(np.arange(3.6,13.75-1e-6,B)):
    c=acordes[(i//4)%4]; bj=bajos[(i//4)%4]
    put(M,kick(.8 if t>=8.45 else .65),t)
    if i%2==1: put(M,snare(.32 if t>=8.45 else .26),t)
    for h in range(4 if t>=8.45 else 2): put(M,hat(.06 if h%2 else .045),t+h*B/(4 if t>=8.45 else 2))
    for k in range(2): put(M,pluck(c[(i*2+k)%3]+12,.25,.11),t+k*B/2)
    put(M,bass(bj,B*.9,.34),t)
    if t>=8.45: put(M,bass(bj,B*.45,.2),t+B/2)
put(M,riser(2.4,.3),6.05); roll(7.45,8.45,.3); put(M,impact(1.0),8.5)
put(M,pad([45,52,57,64],4.5,.04),8.45); put(M,riser(1.3,.22),11.7)
put(M,impact(.7),12.95); put(M,impact(.9),13.4)
M[int(13.75*SR):]=0  # corte seco de toda la música del choque
# glitch en el choque
# golpe de tensión con eco: barrido al revés que entra, golpe, cola de eco larga y un pitido que se apaga
H=np.zeros(N)
rv=rng.standard_normal(int(SR*.55)); bb,aa=butter(2,[600/(SR/2),9000/(SR/2)],'band'); rv=lfilter(bb,aa,rv)*np.linspace(0,1,len(rv))**3*.35; put(H,rv,13.2)
put(H,impact(1.6),13.75)
tt=np.arange(int(SR*1.4))/SR; put(H,(np.sin(2*np.pi*3520*tt)*.03+np.sin(2*np.pi*110*tt)*.12)*np.exp(-tt*1.6),13.75)
ir2_t=np.arange(int(SR*3.2))/SR; ir2=rng.standard_normal(len(ir2_t))*np.exp(-ir2_t*1.5)
wet=fftconvolve(H,ir2)[:N]; wet*=0.9*np.max(np.abs(H))/np.max(np.abs(wet))
H=H+wet
H[:int(13.2*SR)]=0
fade=np.ones(N); i0,i1=int(14.2*SR),int(14.9*SR); fade[i0:i1]=np.linspace(1,0,i1-i0); fade[i1:]=0; H*=fade
# ---------- 14.75–18.45 piano y subida
def cajita(m,v=.12):
    t=np.arange(int(SR*1.6))/SR; fr=f(m); return (np.sin(2*np.pi*fr*t)+.45*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*fr*5.4*t)*np.exp(-t*12))*np.exp(-t*2.4)*np.minimum(1,t/.002)*v
arp=[77,81,84,81, 77,81,84,88, 74,77,81,77, 74,77,81,86]
for k,t in enumerate(np.arange(14.9,18.3,.22)): put(M,cajita(arp[k%16],.11+.03*(k%4==0)),t)
put(M,pad([53,57,60,65],2.1,.05),14.85); put(M,pad([50,57,62,65],1.9,.05),16.9)
for m in [41,53]: put(M,piano(m,2.0,.16),14.97)
for m in [38,50]: put(M,piano(m,1.8,.16),16.97)
put(M,riser(1.55,.35),16.9); roll(17.45,18.42,.32)
# ---------- 18.45–32.9 groove (Fa mayor)
prog=[[53,57,60],[48,52,55],[50,53,57],[46,50,53]]; bjs=[41,36,38,34]
put(M,impact(1.3),18.45)
mel=[77,76,72,74, 72,69,72,74, 77,79,77,74, 74,72,70,72]
for i,t in enumerate(np.arange(18.45,35.0-1e-6,B)):
    c=prog[(i//8)%4]; bj=bjs[(i//8)%4]
    put(M,kick(.8),t)
    if i%2==1: put(M,clap(.3),t); 
    put(M,hat(.05),t); put(M,hat(.075,30),t+B/2)
    put(M,bass(bj,B*.45,.33),t); put(M,bass(bj+12 if i%4==3 else bj,B*.45,.22),t+B/2)
    for k in range(2): put(M,pluck(c[(i*2+k)%3]+12,.28,.1),t+k*B/2)
    if i%2==0 and t>20.4: put(M,pluck(mel[(i//2)%16],.6,.07),t)
    if i%8==0: put(M,pad([bj+12]+c,4*B*2,.035),t)
put(M,riser(1.0,.25),24.4); put(M,impact(1.1),25.44); put(M,impact(.55),26.77); put(M,impact(.55),32.2)
# brillo de monedas
for k in range(26): put(S,pluck(84+rng.integers(0,12),.25,.05),25.44+rng.random()*.9)
# ---------- 32.9–37.4 cierre
put(M,impact(1.0),35.0)
for m in [41,53,60,65,69]: put(M,piano(m,4.0,.17),35.0)
for t,m in [(36.1,77),(36.45,81),(36.8,84),(37.3,81)]: put(M,pluck(m,.5,.08),t)
# reverberación ligera y final
ir_t=np.arange(int(SR*1.4))/SR; ir=rng.standard_normal(len(ir_t))*np.exp(-ir_t*4); ir[0]=1; ir/=np.abs(ir).sum()/5
M=M*.8+fftconvolve(M,ir)[:N]*.35
M[int(13.75*SR):int(14.85*SR)]=0
M=M+H
fo=int(SR*1.6); M[-fo:]*=np.linspace(1,0,fo)
M/=np.max(np.abs(M))*1.12
wavfile.write('musica3.wav',SR,(np.stack([M,M],1)*32767).astype(np.int16))
# ---------- efectos
def blip(f0,f1,d=.06,v=.32):
    t=np.arange(int(SR*d))/SR; fr=np.linspace(f0,f1,len(t)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*40)*np.minimum(1,t/.002)*v
def tick(v=.12):
    t=np.arange(int(SR*.03))/SR; return rng.standard_normal(len(t))*np.exp(-t*220)*v
def ding():
    t=np.arange(int(SR*1.0))/SR; return (np.sin(2*np.pi*1318.5*t)*np.exp(-t*4)+.7*np.sin(2*np.pi*1975.5*t)*np.exp(-t*5)*(t>.1))*.24
def whoosh(d=.35,v=.22):
    t=np.arange(int(SR*d))/SR; n=rng.standard_normal(len(t)); bb,aa=butter(2,[500/(SR/2),5000/(SR/2)],'band'); return lfilter(bb,aa,n)*np.sin(np.pi*t/d)**2*v
chat=[(3.75,'p'),(4.25,'a'),(4.95,'p'),(5.45,'a'),(5.95,'a'),(6.45,'p'),(7.2,'a'),(7.7,'p'),(12.95,'p'),(13.4,'a')]
for t,w in chat: put(S,blip(900,1500) if w=='p' else blip(720,520,.08),t)
for i in range(6): put(S,tick(),8.4+.15+i*.3); put(S,tick(.1),8.4+.3+i*.3)
for t in np.arange(8.6,12.9,.125): put(S,tick(.035),t)
put(S,ding(),18.75)
for t in [20.64,22.49,29.74]: put(S,tick(.2),t)
for t in [3.45,8.3,18.3,34.85]: put(S,whoosh(),t)
wavfile.write('efectos3.wav',SR,(np.stack([S,S],1)*32767).astype(np.int16))
print('ok')
