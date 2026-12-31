# Trilha de forró sintetizada (120 BPM) + som real dos vídeos. uso: som.py pasta_com_wavs_48k
import sys, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, find_peaks
SR=48000; D=27.0; N=int(D*SR); B=.5; rng=np.random.default_rng(7)
def f(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
T=lambda d: np.arange(int(d*SR))/SR
zab,per,san,bai,fx,real=[np.zeros(N) for _ in range(6)]
def put(b,t,x,g=1):
    i=int(round(t*SR))
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
def zabumba(aberta=1):
    t=T(.38); return np.sin(2*np.pi*(58*t+ (55 if aberta else 90)*.03*(1-np.exp(-t/.03))))*np.exp(-t/(.13 if aberta else .05))+.25*f(rng.normal(size=len(t)),300,2500)*np.exp(-t/.006)
def bacalhau(): t=T(.07); return f(rng.normal(size=len(t)),1200,7000)*np.exp(-t/.013)
def tri(aberto): 
    t=T(.35 if aberto else .06); return sum(np.sin(2*np.pi*h*t+k) for k,h in enumerate((4180,6630,9270,11900)))/4*np.exp(-t/(.12 if aberto else .014))
hz=lambda m:440*2**((m-69)/12)
def sanfona(m,d):
    t=T(d+.05); x=0
    for c in(-9,0,8): p=hz(m)*2**(c/1200)*t+.002*np.sin(2*np.pi*5.5*t); x=x+(2*(p%1)-1)+.5*np.sign(np.sin(2*np.pi*p))
    x=f(x,180,min(5200,hz(m)*9)); e=np.minimum(1,t/.012)*np.clip((d+.05-t)/.04,0,1)*(.8+.2*np.exp(-t/.08)); return x*e/4
def baixo(m,d): t=T(d); return np.tanh(1.6*(np.sin(2*np.pi*hz(m)*t)+.35*np.sin(4*np.pi*hz(m)*t)))*np.minimum(1,t/.005)*np.exp(-t/.35)
FIM=25.0
# levada leve: zabumba só na cabeça e no "e" do tempo forte, triângulo baixinho; sem rufo, sem palmas, sem passagens
b=0.0
while b<FIM-1e-6:
    put(zab,b,zabumba(),1 if b%1==0 else .55)
    if b%1==0: put(zab,b+.375,zabumba(),.5)
    for k in range(4): put(per,b+k*.125,tri(k==2),(.05,.03,.10,.03)[k])
    b+=.5
AC=[(45,[57,61,64,67]),(50,[57,62,66,69]),(45,[57,61,64,67]),(52,[56,59,62,64])]
M=[[(0,76),(.75,79),(1,76),(1.5,73)],[(0,74),(.75,78),(1,74)],[(0,73),(.5,76),(1,79),(1.5,76)],[(0,74),(.75,71),(1,71)]]
for c in range(13):
    t0=2*c; r,ch=AC[c%4] if c<12 else AC[3]
    for q in range(4):
        t=t0+q*.5
        if t>=FIM: continue
        if q%2==0: put(bai,t,baixo(r,.45),.5)
        for m in ch: put(san,t+.25,sanfona(m,.10),.07)
    if 1<=c<12:
        for i,(d,m) in enumerate(M[c%4]):
            nx=M[c%4][i+1][0] if i+1<len(M[c%4]) else 2; put(san,t0+d,sanfona(m,min(nx-d,.7)*.92),.24)
for m in(57,61,64,69,73):
    x=sanfona(m,1.8); put(san,25,x*np.linspace(1,0,len(x)),.17)
put(zab,25,zabumba(),1); put(bai,25,baixo(45,1.4),.6); put(per,25,tri(1),.2); HIT=[]
# som real
def clip(k,ini,d,em,g):
    x=np.fromfile(f'{sys.argv[1]}/{k}.f32',np.float32)[int(ini*SR):int((ini+d)*SR)].astype(float); x=f(x,120)
    x/=np.sqrt(np.mean(x**2))+1e-9; r=int(.08*SR); e=np.ones(len(x)); e[:r]=np.linspace(0,1,r); e[-r:]=np.linspace(1,0,r); put(real,em,x*e*.1,g)
clip('c',.8,3.0,0,.9); clip('a',0,2.1,3,.45); clip('e',1,2.1,5,.4); clip('b',14.6,4.9,7,1.0); clip('b',50.4,3.1,12,1.0); clip('d',1.2,2.6,15,.45); clip('e',36,5,17.5,.35)
fala=np.zeros(N); fala[int(7.2*SR):int(11.7*SR)]=1; fala[int(12.05*SR):int(14.9*SR)]=1
fala=np.convolve(fala[::480],np.ones(12)/12,'same').repeat(480)[:N]; duck=1-.52*fala
mus=(f(zab,50)*.40+f(bai,60)*.20+per*1.7+san*2.6)*duck
mix=mus+fx+real*1.15; mix=np.tanh(mix*1.1)
esq=np.convolve(san,np.r_[np.zeros(520),.3],'full')[:N]*duck
st=np.stack([mix+esq*1.1,mix-esq*1.1],1); fim=int(.5*SR); st[-fim:]*=np.linspace(1,0,fim)[:,None]
st.astype(np.float32).tofile('out/mix.f32')
subprocess.run(f"ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i out/mix.f32 -af volume=-6dB,loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.8dB,alimiter=limit=0.84:level=false -ar {SR} -c:a pcm_s24le audio/mix.wav",shell=True,check=True)
# batidas MEDIDAS na zabumba (ataques), agrupadas na grade
h=240; e=np.array([np.sqrt(np.mean(zab[i:i+h]**2)) for i in range(0,N-h,h)]); d=np.maximum(0,np.diff(e,prepend=0)); pk,_=find_peaks(d,height=d.max()*.2,distance=12); at=pk*h/SR
bt=[]; er=[]
for k in range(54):
    g=k*B; n=at[np.argmin(abs(at-g))] if len(at) else g; ok=abs(n-g)<.03; bt.append(round(float(n if ok else g),3)); 
    if ok: er.append(abs(n-g)*1000)
X=st.mean(1); F=np.abs(np.fft.rfft(X))**2; q=np.fft.rfftfreq(len(X),1/SR); print('energia dB <150, 150-600, 600-3k, >3k:',[round(10*np.log10(F[(q>=a)&(q<b)].sum()/F.sum()),1) for a,b in((0,150),(150,600),(600,3000),(3000,24000))])
json.dump({'bpm':120,'batidas':bt},open('audio/beats.json','w')); print('batidas medidas',len(er),'desvio máx ms',max(er)); print('acertos fora da grade de 1/2 batida:',[x for x in HIT if (x*4)%1])
