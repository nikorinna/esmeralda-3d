# Original sound: water, crickets and a soft note per layer
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000;D=15.4;N=int(SR*D);t=np.arange(N)/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def ch(s):
    r=np.random.default_rng(s);z=r.normal(0,1,N);w=bp(z,300,900)*.8+bp(z,900,3800)*(.5+.25*np.sin(2*np.pi*.7*t+s))
    b=np.zeros(N)
    for _ in range(170):
        i=r.integers(0,N-6000);n=r.integers(1500,5000);x=np.arange(n)/SR;f=r.uniform(380,1100);b[i:i+n]+=np.sin(2*np.pi*(f*x+f*3*x*x))*np.exp(-x*60)*r.uniform(.2,1)
    g=np.zeros(N)
    for k,f in enumerate((4150,4430)):
        e=(np.sin(2*np.pi*(17+k)*t)>0)*(np.sin(2*np.pi*(.62+.13*k)*t+k*2+s)>.1);e=np.convolve(e,np.ones(200)/200,'same');g+=np.sin(2*np.pi*f*t)*e
    return w*.05+b*.045+g*.008
o=np.stack([ch(1),ch(2)],1);o[:,0]*=np.minimum(1,t/2.6*.6+.4)
for s,ns in[(0.1,[50]),(2.6,[57]),(5.2,[62]),(7.8,[66,74]),(10.4,[50,57,62,66,69,74])]:
    for q,m in enumerate(ns):
        i=int((s+q*.05)*SR);x=np.arange(N-i)/SR;f=440*2**((m-69)/12);y=(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)*np.exp(-x*2)+.12*np.sin(6*np.pi*f*x)*np.exp(-x*4))*np.exp(-x*.75)*np.minimum(1,x/.03);p=.5+.25*np.sin(m);o[i:]+=(y*.075)[:,None]*[1-p,p]
o*=(np.minimum(1,t/.4)*np.clip((D-t)/1.4,0,1))[:,None];o=np.tanh(o*2.2);o*=.8/abs(o).max();wavfile.write('river.wav',SR,(o*32767).astype(np.int16));print(20*np.log10(np.sqrt(np.mean(o**2))))
