# Recortes refinados (GrabCut guiado + fluxo óptico) e fundos em xilogravura (linhas moduladas pela luz).
# uso: python3 preparar.py PASTA_UPLOADS PASTA_TRABALHO fotos | video Q0 Q1
import cv2, numpy as np, sys, glob
U,S,what=sys.argv[1:4]; cv2.setNumThreads(1)
im=lambda k: cv2.imread(glob.glob(f'{U}/{k}*.jpg')[0])
def grab(img,poly_mask,band,it=4):
    k=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))
    sure=cv2.erode(poly_mask,k(band),borderType=cv2.BORDER_REPLICATE); outer=cv2.dilate(poly_mask,k(band))
    g=np.full(poly_mask.shape,cv2.GC_BGD,np.uint8); g[outer>0]=cv2.GC_PR_BGD; g[poly_mask>0]=cv2.GC_PR_FGD; g[sure>0]=cv2.GC_FGD
    cv2.grabCut(img,g,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    m=((g==1)|(g==3)).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,k(2)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,k(3))
    n,l,st,_=cv2.connectedComponentsWithStats(m)
    if n>1: m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
    return m
def poly(shape,pts,s=1): m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[(np.array(pts)*s).astype(np.int32)],255); return m
def save(path,img,m,e=1):
    m=cv2.erode(m,np.ones((3,3)),iterations=e,borderType=cv2.BORDER_REPLICATE); a=cv2.GaussianBlur(m,(0,0),1.1)
    cv2.imwrite(path,papel(img,a,9))
def papel(img,a,r):
    # cola de papel: contorno creme liso em volta do recorte
    o=cv2.dilate(cv2.copyMakeBorder(a,r,r,r,r,cv2.BORDER_REPLICATE),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))[r:-r,r:-r]
    o=cv2.GaussianBlur(o,(0,0),r*.45,borderType=cv2.BORDER_REPLICATE).astype(np.float32); o=np.clip((o-115)*10,0,255); o=cv2.GaussianBlur(o,(0,0),.8)
    o=np.maximum(o,a); k=a[...,None].astype(np.float32)/255
    c=img*k+np.array([218,238,255],np.float32)*(1-k)
    return np.dstack([c.round().astype(np.uint8),o.astype(np.uint8)])
def xilo(img,path,step=9):
    # linhas de goiva: espessura = sombra; saída = máscara alfa (tinta)
    g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY); g=cv2.createCLAHE(3,(6,6)).apply(g); g=cv2.bilateralFilter(g,9,40,9).astype(np.float32)/255
    h,w=g.shape; K=2; g=cv2.resize(g,(w*K,h*K),interpolation=cv2.INTER_CUBIC); y,x=np.mgrid[0:h*K,0:w*K].astype(np.float32)
    ph=(y+7*np.sin(x/90)+x*.18)/(step*K); tri=np.abs((ph%1)*2-1)
    ink=np.clip(((1.02-g*1.18)-tri)*step*K/2.2+.5,0,1)
    ink=cv2.resize(ink,(w,h),interpolation=cv2.INTER_AREA)
    cv2.imwrite(path,np.dstack([np.zeros((h,w,3),np.uint8),(ink*255).astype(np.uint8)]))
if what=='prosa':
    a=cv2.imread(glob.glob(f'{U}/5cb3e25b*.jpg')[0])
    P=[(240,530),(243,470),(275,428),(350,410),(420,428),(449,480),(450,545),(467,578),(440,588),(432,625),(410,655),(470,690),(480,680),(450,625),(520,625),(608,622),(640,580),(720,555),(800,578),(838,632),(899,638),(899,1600),(0,1600),(0,1020),(70,985),(150,900),(125,840),(128,700),(165,655),(245,640),(255,605),(217,575),(217,535)]
    m=grab(a,poly(a.shape,P),9); save('assets/prosa.png',cv2.flip(a,1),cv2.flip(m,1)); xilo(cv2.flip(a,1),'assets/xilo5.png',8)  # desespelhada
elif what=='fotos':
    a=im('00cb'); P1=[(0,628),(100,603),(150,560),(240,527),(330,532),(385,568),(500,572),(600,574),(636,592),(630,645),(600,720),(560,790),(690,650),(690,560),(676,480),(690,400),(740,342),(830,326),(920,360),(960,440),(972,515),(965,618),(1060,680),(1100,800),(1145,960),(1200,1020),(1200,1600),(0,1600)]
    save('assets/amigo.png',a,grab(a,poly(a.shape,P1),16))
    c=im('230f'); P3=[(85,825),(200,790),(290,760),(290,700),(330,625),(420,585),(520,590),(600,625),(640,680),(740,670),(838,615),(825,700),(780,830),(738,905),(745,960),(725,1070),(770,1110),(880,1180),(915,1260),(910,1350),(950,1440),(975,1600),(0,1600),(0,1470),(80,1350),(200,1240),(340,1110),(335,1045),(240,1010),(140,900)]
    save('assets/chapeu.png',c,grab(c,poly(c.shape,P3),16))
    b=im('5179'); m=cv2.imread(f'{S}/p2.png',-1)[:,:,3]; m=np.clip((m.astype(np.float32)-90)*255/120,0,255).astype(np.uint8)
    cv2.imwrite('assets/turma.png',papel(b,m,10))
    xilo(a,'assets/xilo1.png'); xilo(c,'assets/xilo3.png')
    for n,i in (('foto1',a),('foto3',c)): cv2.imwrite(f'assets/{n}.jpg',i,[1,92])
else:
    # rotoscopia: mesmos 27 vértices em cada quadro-chave (coordenadas do vídeo 576x1024), interpolados e ajustados à borda
    KF={1:[88,458,205,440,212,395,240,345,300,326,360,333,402,392,470,388,530,355,500,440,453,525,450,600,490,608,530,645,552,690,553,765,576,800,576,1024,576,1024,0,1024,0,900,80,770,150,690,225,640,225,595,210,560,150,535],
    12:[20,527,150,520,152,460,195,385,265,367,320,385,352,455,420,445,476,392,440,480,402,520,407,630,440,632,490,655,522,720,520,790,540,850,546,1024,546,1024,0,1024,0,850,80,765,165,700,180,650,165,625,150,605,110,600],
    23:[0,560,28,560,30,430,70,380,135,370,195,385,255,470,310,462,358,385,335,470,300,520,308,630,345,628,400,645,440,710,440,785,455,850,458,1024,458,1024,0,1024,0,760,20,745,60,720,75,675,50,640,40,615,0,620],
    35:[-30,615,-10,600,0,470,50,430,110,412,165,420,222,520,280,505,336,432,310,500,265,545,275,660,310,663,360,680,395,740,398,815,412,850,414,1024,414,1024,0,1024,0,755,15,740,40,712,45,700,20,680,8,640,-20,640],
    47:[-3,585,80,555,80,490,110,425,190,400,250,415,300,487,350,475,403,420,380,480,332,535,343,655,380,660,430,690,455,760,458,835,482,900,484,1024,484,1024,0,1024,0,800,40,750,110,695,120,665,108,655,92,638,60,630],
    58:[38,478,155,465,158,400,195,335,270,318,330,325,390,430,450,415,512,365,490,410,410,470,420,620,455,625,510,660,540,730,568,870,576,900,576,1024,576,1024,0,1024,0,830,50,750,150,670,190,630,185,600,165,575,120,568]}
    CH={17:[5,570,100,555,90,480,135,410,215,383,270,393,318,488,375,465,430,405,385,505,350,520], # só o chapéu; corpo interpolado
    29:[0,580,5,575,5,450,45,405,125,380,175,395,240,490,295,475,345,403,305,500,270,515],
    52:[5,540,120,517,118,450,155,395,235,370,290,385,335,465,395,445,443,392,400,480,365,490]}
    k6=sorted(KF); A6=np.array([KF[k] for k in k6],float)
    for q,h in CH.items(): KF[q]=h+[float(np.interp(q,k6,A6[:,c])) for c in range(len(h),54)]
    ks=sorted(KF); K=np.array([KF[k] for k in ks],np.float32)
    k0,k1=(int(v) for v in sys.argv[4:6])
    def liso(p):  # copa do chapéu (vértices 1..6) em curva Catmull-Rom
        o=[p[0]]
        for j in range(1,6):
            a,b,c,d=p[max(j-1,1)],p[j],p[j+1],p[min(j+2,6)]
            for u in np.arange(0,1,.2): o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
        return np.array(o+list(p[6:]))
    M={}
    for i in range(max(1,k0-2),min(k1+2,61)):
        f=cv2.imread(f'{S}/vf/{i:03d}.png'); p=np.array([np.interp(min(i,58),ks,K[:,c]) for c in range(K.shape[1])]).reshape(-1,2)
        P=poly(f.shape,liso(p)); m=grab(f,P,7,3); M[i]=(m,p[1:14].mean(0))
    for i in range(k0,k1):
        f=cv2.imread(f'{S}/vf/{i:03d}.png'); up=cv2.resize(f,(1080,1920),interpolation=cv2.INTER_LANCZOS4)
        up=cv2.addWeighted(up,1.45,cv2.GaussianBlur(up,(0,0),2.2),-.45,0); cv2.imwrite(f'assets/video/{i:03d}.jpg',up,[1,90])
        if i>58: continue
        viz=[]  # mediana temporal compensada pelo movimento
        for j in range(i-2,i+3):
            if j in M: d=M[i][1]-M[j][1]; viz.append(cv2.warpAffine(M[j][0],np.float32([[1,0,d[0]],[0,1,d[1]]]),(576,1024),borderMode=cv2.BORDER_REPLICATE))
        m=(np.mean(viz,0)>127).astype(np.uint8)*255; m=(cv2.GaussianBlur(m,(0,0),3)>127).astype(np.uint8)*255
        a=cv2.GaussianBlur(cv2.resize(m,(1080,1920),interpolation=cv2.INTER_CUBIC),(0,0),2.4); a=np.clip((a.astype(np.float32)-110)*1.9,0,255).astype(np.uint8)
        cv2.imwrite(f'assets/video/m{i:03d}.webp',papel(up,a,9),[cv2.IMWRITE_WEBP_QUALITY,88])
