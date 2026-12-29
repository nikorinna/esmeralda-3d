# Original score: male choir (wordless), low strings, drum, sea and wind. 30.1 s
# Default: music.wav (musical version, matches the delivered video). Argument 'mar': mar.wav (sea and wind only).
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;D=30.1;N=int(SR*D);t=np.arange(N)/SR;rg=np.random.default_rng(4)
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,fs=SR,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def saw(f):
    ph=2*np.pi*np.cumsum(f)/SR;o=np.zeros(len(f));k=1
    while k<=40 and k*f.max()<9000:o+=np.sin(k*ph)/k;k+=1
    return o
FORM={'a':[(650,90,1),(1080,110,.5),(2500,170,.22),(2900,200,.18)],'o':[(430,70,1),(820,90,.42),(2500,170,.13),(2850,200,.1)],'u':[(330,60,1),(700,80,.22),(2400,170,.05)]}
def voice(m,s,d,vw,seed):
    r=np.random.default_rng(seed);n=int(d*SR)+int(.35*SR);x=np.arange(n)/SR
    f=hz(m)*2**((r.normal(0,7)+ -45*np.exp(-x/.07)+14*np.sin(2*np.pi*(4.9+r.random()*.8)*x+r.random()*6)*np.clip((x-.25)/.4,0,1)+4*np.interp(x,np.linspace(0,x[-1],8),r.normal(0,1,8)))/1200)
    g=saw(f)+.05*r.normal(0,1,n);sc=1+r.normal(0,.035);y=sum(a*bp(g,c*sc-b/2,c*sc+b/2,1) for c,b,a in FORM[vw])
    e=np.clip(x/(.10+r.random()*.05),0,1)*np.clip((d+.3-x)/.32,0,1);return y*e**1.3
L=np.zeros(N+SR*2);Rr=np.zeros(N+SR*2)
def put(y,s,g,p):
    i=int(s*SR);y=y[:len(L)-i];L[i:i+len(y)]+=y*g*np.sqrt(1-p);Rr[i:i+len(y)]+=y*g*np.sqrt(p)
b=60/84 # beat; 3/4 rowing sway, D minor -> D major close
mel=[(0,1,57,'o'),(1,1,62,'a'),(2,.5,64,'a'),(2.5,.5,65,'o'),(3,2,69,'a'),(5,1,67,'o'),(6,1,65,'a'),(7,1,64,'o'),(8,1,60,'o'),(9,3,62,'a'),
     (12,1,65,'o'),(13,1,67,'a'),(14,.5,69,'a'),(14.5,.5,70,'o'),(15,2,72,'a'),(17,1,69,'o'),(18,3.4,69,'a')]
har=[(0,3,[38,50,57]),(3,3,[46-12+0,50,58]),(6,3,[36,52,55]),(9,3,[38,50,57]),(12,3,[41,53,57]),(15,3,[43-12+12,50,58]),(18,3.4,[38,54,62])]
S0=.55;k=0
IN=15 # entry times: strings, drum and low choir
intro=[(0,3,[38,50,57]),(3,3,[36,52,55]),(6,3,[38,50,57]),(9,3,[46-12,50,58]),(12,3,[36,52,55])]
mel=[(s+IN,d,m,v) for s,d,m,v in mel]+[(3,3,62,"u"),(6,1,60,"u"),(7,2,57,"u"),(9,2,58,"u"),(11,1,60,"u"),(12,3,64,"u")]
har=intro+[(s+IN,d,c) for s,d,c in har]
for s,d,m,v in mel:
    for q in range(9):
        k+=1;put(voice(m-(12 if q>5 else 0),0,d*b,v,k),S0+s*b+rg.normal(0,.018),.16,rg.uniform(.2,.8))
for s,d,ch in har:
    for m in ch:
        for q in range(3):
            k+=1;put(voice(m if m>44 else m+12,0,d*b,'u' if s<18 else 'o',k),S0+s*b+rg.normal(0,.025),.085,rg.uniform(.15,.85))
    n=int((d*b+.8)*SR);x=np.arange(n)/SR
    for m in ch:
        for q in range(3):
            y=lp(saw(hz(m)*2**(rg.normal(0,6)/1200)*(1+.002*np.sin(2*np.pi*5.2*x+q))),900)*np.clip(x/.35,0,1)*np.clip((x[-1]-x)/.8,0,1);put(y,S0+s*b,.045,rg.uniform(.25,.75))
for i in range(37): # drum
    if i%3==1:continue
    n=int(1.1*SR);x=np.arange(n)/SR;y=np.sin(2*np.pi*(52*x+14*(1-np.exp(-x*22))/22*2))*np.exp(-x*5)+.25*lp(rg.normal(0,1,n),420)*np.exp(-x*22);put(y,S0+i*b,.55 if i%3==0 else .20,.5)
# hall
n=int(2.4*SR);x=np.arange(n)/SR;ir=lambda s:lp(np.random.default_rng(s).normal(0,1,n),4200)*np.exp(-x*2.9)*np.clip(x/.012,0,1)
wl=fftconvolve(L,ir(1))[:len(L)];wr=fftconvolve(Rr,ir(2))[:len(L)];w=.16/np.sqrt(np.mean(wl**2))*np.sqrt(np.mean(L**2))*4
L=L+wl*w;Rr=Rr+wr*w;mx=max(abs(L).max(),abs(Rr).max());L/=mx;Rr/=mx
# sea, wind, creaking rig
def sea(s):
    r=np.random.default_rng(s);z=r.normal(0,1,N);sw=.5+.5*np.sin(2*np.pi*t/5.3+s);sw2=.5+.5*np.sin(2*np.pi*t/3.7+2*s)
    y=lp(z,500)*(.7+.9*sw)*1.5+bp(z,500,4200)*(.18+.75*sw**3+.4*sw2**4)
    y*=1+.7*np.exp(-((t-14.2)/1.6)**2);return y+bp(r.normal(0,1,N),260,620)*(.5+.4*np.sin(2*np.pi*t/7+s))
a,c=sea(1),sea(2);q=.115/np.sqrt(np.mean(a**2));import sys
MU=0 if 'mar' in sys.argv else .80 # python3 music.py mar: sea and wind only
o=np.stack([L[:N]*MU+a*q*.62,Rr[:N]*MU+c*q*.62],1)
for s in[1.8,5.4,9.8,14.6,18.9,23.2]:
    n=int(.7*SR);x=np.arange(n)/SR;p=np.cumsum(38+30*x+6*np.sin(9*x))/SR;y=bp((np.diff(np.floor(p),prepend=0)>0)*1.,280,1300)*np.sin(np.pi*x/.7);i=int(s*SR);o[i:i+n]+=(y/abs(y).max()*.035)[:,None]
o*=(np.clip(t/.5,0,1)*np.clip((D-t)/1.6,0,1))[:,None];o=np.tanh(o*1.15);o*=(.86 if MU else .5)/abs(o).max();wavfile.write('music.wav' if MU else 'mar.wav',SR,(o*32767).astype(np.int16));print('rms',np.sqrt(np.mean(o**2)))
