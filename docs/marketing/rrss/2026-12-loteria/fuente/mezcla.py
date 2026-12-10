import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter
SR=48000
sr,a=wavfile.read('mezcla-sin-musica.wav');sm_old=a[:,0].astype(np.float64)
_,sx_old=wavfile.read('efectos_old.wav');sx_old=sx_old.astype(np.float64)
N=int(37.9*SR)
# pista de voz vieja (con Hacienda y el retraso de 0,2 s): lo que queda al quitar los efectos
vt=np.zeros(N);n0=min(len(sm_old),N);vt[:n0]=sm_old[:n0]-0.4433*sx_old[:n0]
vt[int(22.68*SR):]=0   # a partir de aquí entra la voz nueva
# voz nueva (cola): Gerard, acelerada 1,08 como las otras
import subprocess
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','voz/cola.wav','-filter:a','atempo=1.08','-ar','48000','-ac','1','voz/cola108.wav'],check=True)
_,c=wavfile.read('voz/cola108.wav');c=c.astype(np.float64)/32768
c*=1.4268
i0=int(22.68*SR);vt[i0:i0+len(c)]+=c[:N-i0]
_,sx=wavfile.read('efectos.wav');sx=sx.astype(np.float64);_,mu=wavfile.read('musica.wav');mu=mu.astype(np.float64)
sx=np.pad(sx,(0,max(0,N-len(sx))))[:N];mu=np.pad(mu,(0,max(0,N-len(mu))))[:N]
# ducking de la música según la voz (suave)
w=int(.05*SR);env=np.sqrt(np.convolve(vt**2,np.ones(w)/w,'same'))
act=np.clip(env/0.08,0,1)
suav=np.zeros_like(act);y=0.
for i,x in enumerate(act):
    k=.002 if x>y else .00035   # ataque rápido, suelta lenta
    y+=(x-y)*k*3;suav[i]=y
duck=0.315-(0.315-0.12)*suav
sin_musica=vt+0.4433*sx
mezcla=sin_musica+duck*mu
def guarda(x,nombre):
    x=x*(0.95/max(1e-9,np.max(np.abs(x)))) if np.max(np.abs(x))>0.95 else x
    wavfile.write(nombre,SR,np.stack([x,x],1).astype(np.float32))
guarda(sin_musica,'mezcla-sin-musica2.wav');guarda(mezcla,'mezcla2.wav')
print('ok',np.max(np.abs(mezcla)),np.max(np.abs(sin_musica)))
