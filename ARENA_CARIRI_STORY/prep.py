# Extrai os trechos (30 q/s), trata cor/nitidez, rastreia o chao e gera mascaras de ceu.
import cv2,numpy as np,subprocess,json,os,shutil
os.makedirs('assets/q',exist_ok=True)
B=60/128
# id:(arquivo, inicio na fonte, duracao no filme, velocidade antes/depois, ponto da virada)
C={'s1':('src/jogo_b.mp4',6.06,4*B),'s2':('src/jogo_b.mp4',10.95,4*B),'s3':('src/jogo_b.mp4',16.75,4*B),
 'p1':('src/jogo_b.mp4',2.9,4*B),'p2':('src/jogo_b.mp4',24.4,3*B),'p3':('src/jogo_a.mov',2.0,2*B),
 'p4':('src/jogo_b.mp4',26.2,4*B),'p5':('src/jogo_b.mp4',1.3,4*B)}
info={}
for k,(f,t0,d) in C.items():
    d=d+0.1
    shutil.rmtree(f'assets/q/{k}',ignore_errors=True); os.makedirs(f'assets/q/{k}')
    vf='fps=30,hqdn3d=1.5:1.5:3:3,scale=1080:1920:flags=lanczos,unsharp=5:5:0.9,eq=contrast=1.12:saturation=1.22:gamma=0.97'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t0),'-t',str(d),'-i',f,'-vf',vf,'-q:v','2',f'assets/q/{k}/%03d.jpg'],check=True)
    n=len(os.listdir(f'assets/q/{k}')); info[k]={'n':n}
def track(k):
    n=info[k]['n']; M=np.eye(3); out=[[1,0,0,0]]; prev=None
    for i in range(1,n+1):
        g=cv2.cvtColor(cv2.resize(cv2.imread(f'assets/q/{k}/{i:03d}.jpg'),(540,960)),cv2.COLOR_BGR2GRAY)
        if prev is not None:
            m=np.zeros_like(g); m[520:930]=255
            p=cv2.goodFeaturesToTrack(prev,400,0.01,8,mask=m)
            q,st,_=cv2.calcOpticalFlowPyrLK(prev,g,p,None,winSize=(31,31),maxLevel=4)
            s=st.ravel()==1; A,_=cv2.estimateAffinePartial2D(p[s],q[s],ransacReprojThreshold=2)
            M=np.vstack([A,[0,0,1]])@M
            out.append([float(M[0,0]),float(M[1,0]),float(M[0,2]*2),float(M[1,2]*2)])
        prev=g
    info[k]['track']=out
for k in('s1','s3'): track(k)
def sky(img,dark):
    h=cv2.cvtColor(img,cv2.COLOR_BGR2HSV); g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY)
    ok=(h[...,2]>150)&(h[...,1]<95) if not dark else (h[...,0]>98)&(h[...,0]<122)&(h[...,1]>95)&(h[...,2]>62)
    n,l=cv2.connectedComponents(ok.astype('uint8'),connectivity=4)
    m=(l==l[3,img.shape[1]//2]).astype('uint8')*255
    if not dark: m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
    return cv2.GaussianBlur(m,(3,3),0)
def savefg(m,p): # alfa = primeiro plano
    o=np.zeros(m.shape+(4,),'uint8'); o[...,3]=255-m; cv2.imwrite(p,o)
for i in range(1,info['s2']['n']+1): savefg(sky(cv2.imread(f'assets/q/s2/{i:03d}.jpg'),False),f'assets/q/s2/m{i:03d}.png')
# foto do grupo a noite: corta a interface do aplicativo e estende o ceu
a=[cv2.imread('src/foto_x.jpg'),cv2.imread('src/foto_y.jpg')]
wide=[x for x in a if x.shape[1]>x.shape[0]][0]; tall=[x for x in a if x.shape[1]<x.shape[0]][0]
print(wide.shape,tall.shape)
r=tall.shape[1]/956; t=tall[int(8*r):int(1185*r)]
t=cv2.resize(t,(1080,int(round(t.shape[0]*1080/t.shape[1]))),interpolation=cv2.INTER_LANCZOS4)
H=2000; top=H-t.shape[0]; cv=np.zeros((H,1080,3),'float32'); cv[top:]=t
row=cv2.GaussianBlur(t[:40].astype('float32').mean(0,keepdims=True),(401,1),0)
row0=t[:40].astype('float32').mean((0,1))
for y in range(top): 
    u=(top-y)/top; cv[y]=(row[0]*(1-u*u)+row0*u*u)*(1-0.30*u)
rng=np.random.default_rng(5)
cv[:top]+=rng.normal(0,1.2,(top,1080,1)); f=90
for j in range(f): # costura
    u=j/f; cv[top+j]=cv[top+j]*u+row[0]*(1-u)
cv=np.clip(cv,0,255).astype('uint8'); ms=sky(cv,True); savefg(ms,'assets/grupo_m.png')
cl_=(255*(cv/255.)**0.74); k_=(ms[...,None]/255.); cv=(cv*k_+cl_*(1-k_)).astype('uint8') # clareia as pessoas, nao o ceu
cv2.imwrite('assets/grupo.jpg',cv,[1,94])
w=cv2.convertScaleAbs(wide,alpha=1.05,beta=-4); cv2.imwrite('assets/arena.jpg',w,[1,94])
info['arena']=[w.shape[1],w.shape[0]]
open('dados.js','w').write('const DADOS='+json.dumps(info))
print({k:(v['n'],v.get('track',[0])[-1]) for k,v in info.items() if k!='arena'})
