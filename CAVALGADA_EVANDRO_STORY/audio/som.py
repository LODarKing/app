# Baião sintetizado (zabumba, triângulo, sanfona, baixo) + cascos e batidas de carimbo. -14 LUFS. Gera mix.wav e beats.json (medido).
import numpy as np, soundfile as sf, pyloudnorm as pl, json
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; B=60/128; s16=B/4; D=18.75; N=int(D*SR); rng=np.random.default_rng(7)
bus={k:np.zeros((N+SR,2)) for k in('perc','mus','sfx')}
def bp(x,lo,hi,o=2):
    if lo and hi: return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
    return sosfilt(butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos'),x)
def put(b,x,t,g=1,pan=0):
    i=int(round(t*SR)); x=x[:max(0,N+SR-i)]
    bus[b][i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; bus[b][i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
T=lambda d:np.arange(int(d*SR))/SR
def zab(f=62,d=.34):
    t=T(d); return np.tanh(1.8*np.sin(2*np.pi*(f*t+ 70*(1-np.exp(-t*38))/38))*np.exp(-t*9))+.25*bp(rng.standard_normal(len(t)),500,2500)*np.exp(-t*120)
def baca(): t=T(.09); return bp(rng.standard_normal(len(t)),1800,6500)*np.exp(-t*55)
def tri(op): 
    t=T(.32 if op else .06); return sum(np.sin(2*np.pi*f*t+f)*a for f,a in((5230,.5),(7910,.35),(10340,.3),(12800,.15)))*np.exp(-t*(9 if op else 70))
def casco(f=900):
    t=T(.08); return (np.sin(2*np.pi*f*t*(1+.25*np.exp(-t*90)))*np.exp(-t*75)+.5*np.sin(2*np.pi*f*2.63*t)*np.exp(-t*110)+.35*bp(rng.standard_normal(len(t)),700,3500)*np.exp(-t*130))
def carimbo():
    t=T(.5); return 1.2*np.sin(2*np.pi*(48*t+90*(1-np.exp(-t*30))/30))*np.exp(-t*8)+.7*bp(rng.standard_normal(len(t)),200,3000)*np.exp(-t*38)
def folego(d): # subida curta para o corte
    t=T(d); e=(t/d)**2.5; return bp(rng.standard_normal(len(t)),900,5000)*e
def sanf(m,d,g=1):
    t=T(d+.05); f=440*2**((m-69)/12); x=0
    for det,a in((0,1),(7,.7),(-7,.7)):
        ph=2*np.pi*f*2**(det/1200)*t
        for k in range(1,13): 
            if f*k<14000: x=x+a*np.sin(k*ph+k*det)*(1/k**.85)*(1.25 if k%2 else .8)
    x=bp(x,260,5200,1); e=np.minimum(1,t/.012)*np.minimum(1,np.maximum(0,(d+.05-t)/.05))*(.82+.18*np.exp(-t*10)); return x*e*g*.2
def baixo(m,d): t=T(d); f=440*2**((m-69)/12); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.minimum(1,t/.005)*np.exp(-t*3.2)*np.minimum(1,(d-t)/.02)
G,C,Dm=(43,[55,59,62,65]),(48,[55,60,64,67]),(50,[57,60,62,66])
prog=[G,G,C,G,C,G,Dm,C,G,G]
mel=[ # (semicolcheia, nota, duração) por compasso
 [(0,74,2),(2,74,1),(3,77,2),(5,74,1),(6,71,2),(8,74,2),(10,71,1),(11,69,2),(13,71,1),(14,67,2)],
 [(0,67,2),(2,71,1),(3,74,2),(5,77,1),(6,76,2),(8,74,3),(11,71,1),(12,74,2),(14,77,2)],
 [(0,79,3),(3,76,3),(6,72,2),(8,76,2),(10,74,1),(11,72,2),(13,74,1),(14,76,2)],
 [(0,77,3),(3,74,3),(6,71,2),(8,74,2),(10,71,1),(11,69,2),(13,71,1),(14,67,2)],
 [(0,79,2),(2,76,1),(3,79,2),(5,81,1),(6,79,2),(8,76,3),(11,72,1),(12,76,2),(14,72,2)],
 [(0,74,3),(3,71,3),(6,67,2),(8,71,2),(10,74,1),(11,77,2),(13,76,1),(14,74,2)],
 [(0,69,2),(2,72,1),(3,74,3),(6,78,2),(8,81,3),(11,78,1),(12,74,2),(14,76,2)],
 [(0,79,3),(3,76,3),(6,72,2),(8,76,1),(9,77,1),(10,79,1),(11,76,2),(13,74,1),(14,72,2)],
 [(0,74,2),(2,74,1),(3,77,2),(5,74,1),(6,71,2),(8,74,2),(10,71,1),(11,69,2),(13,71,1),(14,67,2)],
 [(0,67,2),(2,71,1),(3,74,2),(5,77,1),(6,79,2)]]
for b in range(10):
    t0=b*4*B; r,ch=prog[b]
    for h in range(2):
        if b==9 and h==1: break
        th=t0+h*2*B
        for s,v in((0,1),(3,.8),(6,.55)): put('perc',zab(),th+s*s16,.85*v)
        for s in(2,4,7): put('perc',baca(),th+s*s16,.5 if s==4 else .28,.15)
        for s,m in((0,r),(3,r),(6,r+7)): put('mus',baixo(m,s16*(2.6 if s<6 else 1.8)),th+s*s16,.42)
        for s in(2,3,6): [put('mus',sanf(m,s16*.8,.42),th+s*s16,1,.3) for m in ch[:3]]
        for s in range(8): put('perc',tri(s%4==2),th+s*s16,.13 if s%4==2 else .07,-.35)
    for s,m,d in mel[b]: put('mus',sanf(m,d*s16*.92),t0+s*s16,1.25,-.12)
# final seco: tchan-tchan
for s,g in((8,.9),(11,.8),(14,1.1)):
    t=9*4*B+s*s16; put('perc',zab(),t,g); [put('mus',sanf(m,s16*(1.2 if s<14 else 1.7),.75),t,1) for m in(55,59,62,67,71,74)]; put('mus',baixo(43,.3),t,.5); put('perc',tri(1),t,.15)
# acertos da imagem
hits=json.load(open('audio/acertos.json'))
for h in hits:
    t,k=h['t'],h['tipo']
    if k=='carimbo': put('sfx',carimbo(),t,.8); 
    elif k=='casco': put('sfx',casco(820 if h.get('n',0)%2 else 1060),t,.55,-.3 if h.get('n',0)%2 else .3)
    elif k=='folego': put('sfx',folego(h['d']),t,.35)
ir=rng.standard_normal((int(.5*SR),2))*np.exp(-np.arange(int(.5*SR))/SR*11)[:,None]; ir/=np.sqrt((ir**2).sum(0))
send=bus['mus']*.5+bus['sfx']*.5+bus['perc']*.12
wet=np.stack([fftconvolve(bp(send[:,c],300,6000),ir[:,c])[:N] for c in(0,1)],1)
env=np.ones(N)
for h in hits:
    if h['tipo']=='carimbo': i=int(h['t']*SR); n=min(int(.16*SR),N-i); env[i:i+n]=np.minimum(env[i:i+n],np.linspace(.55,1,n))
x=bus['perc'][:N]*.9+bus['mus'][:N]*.62*env[:,None]+bus['sfx'][:N]+wet*.3
x[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None]
m=pl.Meter(SR); y=x
for _ in range(4):
    y=y*10**((-14-m.integrated_loudness(y))/20); a=np.abs(y); y=np.where(a>.6,np.sign(y)*(.6+.25*np.tanh((a-.6)/.25)),y)
sf.write('audio/mix.wav',y,SR,subtype='PCM_24'); print('LUFS',round(m.integrated_loudness(y),2),'pico',round(20*np.log10(np.abs(y).max()),2))
# mede as batidas: ataque (fluxo espectral) mais forte a ±60 ms da grade
mono=y.mean(1); H=240; W=1024; F=np.abs(np.array([np.fft.rfft(mono[i:i+W]*np.hanning(W)) for i in range(0,N-W,H)])); fl=np.maximum(0,np.diff(np.log1p(F*3),axis=0)).sum(1); tt=(np.arange(len(fl))*H+H+W*.75)/SR
be=[]
for k in range(40):
    g=k*B; w=(tt>g-.06)&(tt<g+.06); be.append(round(float(tt[w][np.argmax(fl[w])]),3) if k else 0.0)
err=np.array(be)-np.arange(40)*B; print('desvio das batidas: máx',round(np.abs(err).max()*1000),'ms')
json.dump({'bpm':128,'beats':be,'grade':[round(k*B,5) for k in range(40)]},open('audio/beats.json','w'))
