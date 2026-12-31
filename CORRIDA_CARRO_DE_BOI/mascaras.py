# Recortes: p2 (tudo que fica na frente do horizonte) e p3 (dupla da premiação). uso: mascaras.py pasta_das_mascaras
import sys, numpy as np, cv2
M=sys.argv[1]
im=cv2.imread('fotos/p2.jpg'); m=cv2.imread(f'{M}/m_p2.png',0)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H=786
a=np.zeros(m.shape,np.uint8); a[H:]=255
a[735:H,500:640]=m[735:H,500:640]
f=((hsv[...,0]>160)|(hsv[...,0]<6))&(hsv[...,1]>110)
a[730:H,695:740]=np.where(f[730:H,695:740],255,0); a[766:H,725:731]=255
a[770:H]=np.maximum(a[770:H],0)
a=cv2.GaussianBlur(a,(0,0),0.8)
cv2.imwrite('fotos/p2_frente.png',np.dstack([im,a]))
im=cv2.imread('fotos/p3.jpg'); a=cv2.imread(f'{M}/m_p3.png',0).astype(float)
a=np.clip((a-90)/130,0,1)*255; a=a.astype(np.uint8)
cv2.fillPoly(a,[np.array(p) for p in ([[880,735],[1100,735],[1100,1200],[925,1200],[905,925],[893,860]],[[545,1010],[628,900],[632,1240],[590,1240],[560,1200]],[[548,350],[668,350],[668,470],[640,490],[600,430]])],0)
n,lb,st,_=cv2.connectedComponentsWithStats((a>20).astype(np.uint8)); a[lb!=1+st[1:,4].argmax()]=0
cv2.imwrite('fotos/p3_corte.png',np.dstack([im,cv2.GaussianBlur(a,(0,0),0.9)]))
