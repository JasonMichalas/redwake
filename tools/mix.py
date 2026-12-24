"""Edit existing recordings only. Timings are emitted by the game in seconds."""
import sys,json,subprocess as sp

import numpy as np
from pathlib import Path
F=48000
def read(f):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(Path('assets')/f),'-ar',str(F),'-ac','2','-f','f32le','-']),dtype='<f4').reshape(-1,2).copy()
def emit(x,f):
 sp.run(['ffmpeg','-v','error','-y','-ar',str(F),'-ac','2','-f','f32le','-i','-',*(['-b:a','144k'] if str(f).endswith('.mp3') else []),f],input=x.astype('<f4').tobytes(),check=True)
wheels=read('wheels.mp3')
raw=wheels[round(F*1.72):round(F*5.91)].copy()
n=round(.24*F)
a=np.linspace(0,1,n)[:,None]
raw[-n:]=raw[-n:]*(1-a)+raw[:n]*a
wheelLoop=raw[n:]
track=read('track.mp3')
jet=read('jet.mp3');fx=read('fx.mp3');crash=read('reset.mp3')
rush=False
out=np.zeros((F*(30 if rush else 60),2))
out[:min(len(out),len(track))]=track[:len(out)]*.74
data=json.load(open('log.json'))
swallowed=read('swallow.mp3')
sec=np.arange(len(out))/F
damp=np.interp(sec,[0,14.41,15.17,21.58,22.56,60],[0,0,1,1,0,0])
out*=1.-damp[:,None]*.56
assert data['done'] and data['fails']==0 and data['tricks']==13
if rush:
 data['events']=[[t*.5,k,x] for t,k,x in data['events']]
lay=np.tile(wheelLoop,(1+len(out)//len(wheelLoop),1))[:len(out)]
mask=.24*np.interp(sec,[0,14.8,15.28,23.62,23.92,60],[1,1,.025,.025,1,1])[:,None]
for t,k,x in data['events']:
 i=int(t*F)
 if k==1:
  mask[i:i+int((.35 if rush else .72)*F)]*=.031
 if k==5:
  mask[i-int(.52*F):i+int((.66 if rush else 1.304)*F)]*=0
  l,r=i-round(.33*F),i+round((.68 if rush else 1.43)*F)
  out[l:r]*=1-.56*np.minimum(1,np.minimum(np.linspace(0,6,r-l),np.linspace(4,0,r-l)))[:,None]
mask[int(56.25*F):]*=np.exp(-1.3*np.arange(len(mask)-int(56.25*F))/F)[:,None]
ramp=941
v=np.cumsum(np.pad(mask[:,0],(ramp//2,ramp-ramp//2),mode='edge'))
out+=lay*((v[ramp:]-v[:-ramp])/ramp)[:,None]
for t,k,x in data['events']:
 i=round(t*F)
 source,start,dur,gain={6:(swallowed,0,10.,.79),0:(wheels,.27,.54,.56),1:(fx,5.50,.65,.6),4:(jet,0,3.8,.74),5:(crash,0,1.52,.62)}[k]
 if k in [0,1] and 15<t<23.5:gain*=.41
 s=round(start*F);clip=source[s:s+min(len(out)-i,round(dur*F))].copy()
 m=min(len(clip)//2,810)
 if m:
  clip[:m]*=np.linspace(0,1,m)[:,None]
  clip[-m:]*=np.linspace(1,0,m)[:,None]
 out[i:i+len(clip)]+=clip*gain*np.array([1-x*.048,1+x*.048])
out*=.929/max(.4,np.abs(out).max())
emit(out,'rush.wav' if rush else 'mix.wav')
print('Mixed',len(out)/F,'s, RMS dBFS',20*np.log10(np.mean(out**2)**.5))
