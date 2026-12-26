# Batucada sintetizada, 128 BPM, 32 batidas (15 s). Tudo com semente fixa.
import numpy as np,json
from scipy.signal import butter,sosfilt,find_peaks
import soundfile as sf
R=48000;B=60/128;N=int(15*R);rng=np.random.default_rng(7)
L=np.zeros(N+R*2);Rr=L.copy();log=[]
def put(x,t,g=1,p=0):
    i=int(max(t,0)*R);n=min(len(x),len(L)-i);L[i:i+n]+=x[:n]*g*(1-max(p,0));Rr[i:i+n]+=x[:n]*g*(1+min(p,0))
def T(d):return np.arange(int(d*R))/R
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x)
def surdo(f=62,d=.5):
    t=T(d);return np.tanh(1.8*np.sin(2*np.pi*(f*t+f*.9*.03*(1-np.exp(-t/.03))))*np.exp(-t/.16))+.25*bp(rng.normal(size=len(t)),200,900)*np.exp(-t/.012)
def caixa(d=.12):t=T(d);return bp(rng.normal(size=len(t)),1500,9000)*np.exp(-t/.032)+.35*np.sin(2*np.pi*210*t)*np.exp(-t/.03)
def rep(f=330):t=T(.2);return (np.sin(2*np.pi*(f*t+4*(1-np.exp(-t/.02))))+.3*bp(rng.normal(size=len(t)),900,5000)*np.exp(-t/.01))*np.exp(-t/.055)
def ago(f):t=T(.3);return sum(a*np.sin(2*np.pi*f*r*t) for r,a in((1,1),(1.51,.5),(2.68,.35)))*np.exp(-t/.07)
def gan():t=T(.06);return bp(rng.normal(size=len(t)),6000,15000)*np.sin(np.pi*t/.06)**2
def apito(d):t=T(d);return np.sin(2*np.pi*np.cumsum(2850+130*np.sign(np.sin(2*np.pi*34*t)))/R)*(.75+.25*np.sin(2*np.pi*34*t))*np.minimum(1,np.minimum(t/.01,(d-t)/.03))
def metal(ns,d):
    t=T(d);x=0
    for n in ns:
        f=440*2**((n-69)/12)
        for c in(-.004,0,.005): x=x+sum(np.sin(2*np.pi*f*(1+c)*k*t)/k*np.exp(-t*k*.9) for k in range(1,9))
    return np.tanh(x/len(ns)*.7)*np.minimum(1,t/.012)*np.exp(-t/(d*.45))*np.minimum(1,(d-t)/.02)
def torcida(d,atk):
    t=T(d);x=bp(rng.normal(size=len(t)),350,2200)+.6*bp(rng.normal(size=len(t)),700,1300)
    return x*np.minimum(1,t/atk)**1.5*np.minimum(1,(d-t)/(d*.6))*(1+.25*np.sin(2*np.pi*5.3*t))
def chute():t=T(.3);return np.tanh(3*np.sin(2*np.pi*(95*t+3*(1-np.exp(-t/.015))))*np.exp(-t/.05))+.7*bp(rng.normal(size=len(t)),900,4500)*np.exp(-t/.01)
def vento(d):t=T(d);x=rng.normal(size=len(t));return bp(x,600,5000)*(t/d)**3
for b in range(32):
    t=b*B; fim=b>=31
    if fim: break
    drop=b in(15,23)
    if not drop: put(surdo(55 if b%2 else 72),t,.95 if b%2 else .62)
    if b%4==3 and not drop: put(surdo(80,.3),t+.75*B,.45)
    for s in range(4):
        if drop and s<2: continue
        u=t+s*B/4
        put(caixa(),u,(.34,.13,.17,.3)[s],.15); put(gan(),u,(.3,.16,.22,.16)[s],-.4)
    for s in((0,3) if b%2==0 else (2,)): put(ago((880,1174)[(b+s)%2]),t+s*B/4,.17,.35)
    if b%8==7:
        for s in range(4): put(rep(300+45*s),t+s*B/4,.5,-.2)
    elif b%2: put(rep(),t+B/2,.28,-.25)
ac=[[57,60,64],[55,59,62],[53,57,60],[55,59,62]]
for c in range(8):
    A=ac[c%4]; t=c*4*B
    if c==7: put(metal([57,60,64,69],1.7),t,.42); break
    for s,d in((0,.4),(1.5,.22),(2.5,.3)): put(metal([n+(12 if c>3 and s else 0) for n in A],d),t+s*B,.33)
    for s in(0,.75,1.5,2.5,3.25):
        x=T(.24);f=440*2**((A[0]-24-69)/12)*1;put(np.tanh(2.2*np.sin(2*np.pi*f*x))*np.exp(-x/.13),t+s*B,.33)
put(apito(.34),0,.2); put(chute(),2*B,1.1); put(torcida(2.6,.25),2*B,.5)
for b in(4,8,16,24): put(vento(.28),b*B-.28,.4)
for b in(12,13,14): put(chute(),b*B,.5)
put(torcida(5,.5),24*B,.42); put(apito(.12),23*B,.17);put(apito(.12),23.5*B,.17)
put(surdo(48,1.6),31*B,1.0);put(caixa(.4),31*B,.4)
x=np.stack([L[:N],Rr[:N]],1); x*=np.minimum(1,(N-np.arange(N))/(R*.35))[:,None]
x=np.tanh(x*.8);sf.write('audio/trilha.wav',x/np.abs(x).max()*.9,R)
# mede a grade no audio pronto: ataque mais forte perto de cada batida
m=np.abs(x.mean(1));h=240;e=m[:len(m)//h*h].reshape(-1,h).mean(1);o=np.maximum(0,np.diff(np.convolve(e,np.ones(2)/2,'same'),prepend=0))
bt=[];
for b in range(32):
    c=int(b*B*R/h);a=max(0,c-8);bt.append(round(float((a+np.argmax(o[a:c+9]))*h/R),4))
dev=[abs(v-i*B)*1000 for i,v in enumerate(bt)]
json.dump({'bpm':128,'beats':bt,'grade':[round(i*B,5) for i in range(32)]},open('audio/beats.json','w'));print('desvio ms mediana/max',np.median(dev),max(dev))
