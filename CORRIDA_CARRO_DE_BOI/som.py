# Trilha de forró sintetizada (120 BPM) + som real dos vídeos. uso: som.py pasta_com_wavs_48k
import sys, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, find_peaks
SR=48000; D=28.5; N=int(D*SR); B=.5; rng=np.random.default_rng(7)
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
FIM=26.0
# baião: zabumba 1 . . (e)2 ; triângulo em semicolcheias com o agudo aberto no contratempo
b=1.0
while b<FIM-1e-6:
    quebra = any(abs(b-x)<1e-6 for x in(18.0,18.5))
    if not quebra:
        put(zab,b,zabumba(),1); put(zab,b+.375,zabumba(),.8)
        put(per,b+.25,bacalhau(),.5); put(per,b+.375+.0,bacalhau(),.2)
    for k in range(4): put(per,b+k*.125,tri(k==2),(.10,.06,.17,.06)[k])
    b+=.5
# harmonia por compasso (2 s) a partir de 1 s: lá maior com sétima menor, cor nordestina
AC=[(45,[57,61,64,67]),(50,[57,62,66,69]),(45,[57,61,64,67]),(52,[56,59,62,64])]
M=[[(0,76),(.375,76),(.5,79),(.75,78),(1,76),(1.25,73),(1.5,76)],[(0,74),(.375,74),(.5,78),(.75,81),(1,78),(1.5,74),(1.75,73)],
   [(0,73),(.25,76),(.5,79),(.75,81),(1,79),(1.25,76),(1.5,73)],[(0,71),(.375,74),(.5,76),(.75,74),(1,71),(1.25,68),(1.5,71),(1.75,74)]]
for c in range(13):
    t0=1+2*c; r,ch=AC[c%4]
    if t0>=25: r,ch=AC[0]
    if t0>=FIM: break
    for q in range(4):
        t=t0+q*.5
        if t>=FIM or(18<=t<19): continue
        put(bai,t,baixo(r-0,.34),.5); put(bai,t+.375,baixo(r+(7 if q%2 else 0),.12),.4)
        for m in ch: put(san,t+.25,sanfona(m,.09),.10)
    if t0<25:
        for i,(d,m) in enumerate(M[c%4]):
            if t0+d>=18 and t0+d<19: continue
            nx=M[c%4][i+1][0] if i+1<len(M[c%4]) else 2; put(san,t0+d,sanfona(m,min(nx-d,.42)*.85),.30); 
            if c>=8: put(san,t0+d,sanfona(m-12+ (0),min(nx-d,.42)*.85),.14)
# acorde final
for m in(57,61,64,69,73,76): put(san,26,sanfona(m,2.3)*np.linspace(1,.0,int(2.35*SR))[:len(sanfona(m,2.3))],.17)
put(zab,26,zabumba(),1.3); put(bai,26,baixo(45,1.4),.6); put(per,26,tri(1),.35)
# abertura: rufo de zabumba crescendo até a largada
for k in range(8): put(zab,k*.125,zabumba(0),.25+.09*k)
def rolo(d=.55):   # roda passando: madeira rangendo + areia
    t=T(d); e=np.sin(np.pi*t/d)**1.5; n=f(rng.normal(size=len(t)),200,2600); return e*(n*(.6+.4*np.sign(np.sin(2*np.pi*26*t)))*.5+.25*np.sin(2*np.pi*(190+60*np.sin(2*np.pi*9*t))*t))
for t in(3,9,19,25): put(fx,t-.32,rolo(),.42)
def tapa(): t=T(.16); return f(rng.normal(size=len(t)),500,5000)*np.exp(-t/.022)+.8*np.sin(2*np.pi*150*t)*np.exp(-t/.03)
HIT=[1,3.5,4,4.5,5,5.5,7,7.5,9.5,10,10.25,11.5,12,14,14.25,14.75,16.5,17,17.5,18,18.5,19.5,21,21.25,23,23.5,25.5,26]
HIT=[round(h*4)/4 for h in HIT]
for h in HIT: put(fx,h,tapa(),.34)
t=T(.7); put(fx,1,f(rng.normal(size=len(t)),900,9000)*np.exp(-t/.16),.4)
# som real
def clip(k,ini,d,em,g):
    x=np.fromfile(f'{sys.argv[1]}/{k}.f32',np.float32)[int(ini*SR):int((ini+d)*SR)].astype(float); x=f(x,120)
    x/=np.sqrt(np.mean(x**2))+1e-9; r=int(.08*SR); e=np.ones(len(x)); e[:r]=np.linspace(0,1,r); e[-r:]=np.linspace(1,0,r); put(real,em,x*e*.1,g)
clip('c',.8,3.0,0,.75); clip('a',0,2.1,7,.35); clip('b',14.6,2.2,8.9,1.15); clip('b',50.4,3.1,11,1.15); clip('d',1.2,2.1,14,.35); clip('e',20,5,3,.3); clip('e',36,3.2,16,.4)
fala=np.zeros(N); fala[int(9*SR):int(10.9*SR)]=1; fala[int(11.05*SR):int(13.9*SR)]=1
fala=np.convolve(fala[::480],np.ones(12)/12,'same').repeat(480)[:N]; duck=1-.52*fala
mus=(f(zab,50)*.40+f(bai,60)*.20+per*1.7+san*2.6)*duck
mix=mus+fx+real*1.15; mix=np.tanh(mix*1.1)
esq=np.convolve(san,np.r_[np.zeros(520),.3],'full')[:N]*duck
st=np.stack([mix+esq*1.1,mix-esq*1.1],1); fim=int(.5*SR); st[-fim:]*=np.linspace(1,0,fim)[:,None]
st.astype(np.float32).tofile('out/mix.f32')
subprocess.run(f"ffmpeg -v error -y -f f32le -ar {SR} -ac 2 -i out/mix.f32 -af volume=-6dB,loudnorm=I=-14:TP=-1.5:LRA=11:linear=false -ar {SR} -c:a pcm_s24le audio/mix.wav",shell=True,check=True)
# batidas MEDIDAS na zabumba (ataques), agrupadas na grade
h=240; e=np.array([np.sqrt(np.mean(zab[i:i+h]**2)) for i in range(0,N-h,h)]); d=np.maximum(0,np.diff(e,prepend=0)); pk,_=find_peaks(d,height=d.max()*.2,distance=12); at=pk*h/SR
bt=[]; er=[]
for k in range(57):
    g=k*B; n=at[np.argmin(abs(at-g))] if len(at) else g; ok=abs(n-g)<.03; bt.append(round(float(n if ok else g),3)); 
    if ok: er.append(abs(n-g)*1000)
X=st.mean(1); F=np.abs(np.fft.rfft(X))**2; q=np.fft.rfftfreq(len(X),1/SR); print('energia dB <150, 150-600, 600-3k, >3k:',[round(10*np.log10(F[(q>=a)&(q<b)].sum()/F.sum()),1) for a,b in((0,150),(150,600),(600,3000),(3000,24000))])
json.dump({'bpm':120,'batidas':bt},open('audio/beats.json','w')); print('batidas medidas',len(er),'desvio máx ms',max(er)); print('acertos fora da grade de 1/2 batida:',[x for x in HIT if (x*4)%1])
