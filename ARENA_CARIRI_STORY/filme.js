// Story "5ª Copa Arena Cariri": funcao pura do tempo, window.seek(t).
const W=1080,H=1920,B=60/128,FPS=30,AM='#FFD21A',CAL='#FBF6EA',AZ='#1C1F93';
const cv=document.getElementById('c'),g=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,u)=>a+(b-a)*u;
const out=u=>1-Math.pow(1-cl(u),4),io=u=>{u=cl(u);return u<.5?8*u**4:1-Math.pow(-2*u+2,4)/2};
const mola=u=>u<=0?0:1-Math.exp(-7*u)*Math.cos(9*u); // passa um pouco e assenta
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cache=new Map();
async function img(u){if(!cache.has(u)){if(cache.size>40){const k=[...cache.keys()].find(k=>k.includes('/q/'));if(k)cache.delete(k)}
  const i=new Image();i.src=u;await i.decode();cache.set(u,i)}return cache.get(u)}
const idx=(k,u)=>Math.round(cl(u*FPS,0,DADOS[k].n-1));
const quadro=(k,i)=>img(`assets/q/${k}/${String(i+1).padStart(3,'0')}.jpg`);
// falhas de cal: manchas e graos com semente
const gasto=mk(1200,900);{const r=mulberry32(11),q=gasto.getContext('2d');
 for(let i=0;i<5200;i++){q.globalAlpha=.25+.6*r();const s=1+5*r()**3;q.beginPath();q.ellipse(1200*r(),900*r(),s*2.4,s,0,0,7);q.fill()}}
function fonte(q,f,s){q.font=`${s}px ${f}`;q.textBaseline='alphabetic'}
function largura(txt,f,w){fonte(g,f,100);return 100*w/g.measureText(txt).width}
// texto deitado no chao: escala linear na tela = plano real
const plano=mk(1200,900),chao=mk(),lum=mk();
function noChao(desenha,o,cam,fundo){ // o:{cx,y0,y1,w0,w1}
  const p=plano.getContext('2d');p.setTransform(1,0,0,1,0,0);p.globalCompositeOperation='source-over';p.clearRect(0,0,1200,900);p.save();desenha(p);p.restore();
  p.globalAlpha=1;p.globalCompositeOperation='destination-out';p.drawImage(gasto,0,0);
  const q=chao.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);cam(q);
  const n=Math.ceil((o.y1-o.y0)/2);const z0=1/o.w0,z1=1/o.w1;
  for(let i=0;i<n;i++){const v=i/n,v2=(i+1)/n,f=v=>(z0-1/lp(o.w0,o.w1,v))/(z0-z1)*900,w=lp(o.w0,o.w1,v);
   q.drawImage(plano,0,f(v),1200,Math.max(.5,f(v2)-f(v)),o.cx-w/2+(o.incl||0)*(.5-v),lp(o.y0,o.y1,v),w,(o.y1-o.y0)/n+.7)}
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=.96;g.drawImage(chao,0,0);g.globalAlpha=1;
  // a textura da terra atravessa a tinta
  const l=lum.getContext('2d');l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.filter='grayscale(1) contrast(1.7) brightness(1.75)';fundo(l);l.filter='none';
  l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='destination-in';l.drawImage(chao,0,0);
  g.globalCompositeOperation='multiply';g.globalAlpha=.6;g.drawImage(lum,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1}
function cam(z,cx,cy){return q=>{q.translate(W/2,H/2);q.scale(z,z);q.translate(-cx,-cy)}} // centro em px do quadro
const soco=(u,a=.09)=>1+a*Math.exp(-u*9);
const pino=(k,i)=>{const[a,b,x,y]=DADOS[k].track[i];return q=>q.transform(a,b,-b,a,x,y)};
// letras batidas uma a uma
function batida(p,txt,s,y,cor,u,passo,cx=600){fonte(p,'T',s);p.fillStyle=cor;let x=cx-p.measureText(txt).width/2;
 [...txt].forEach((c,i)=>{const w=p.measureText(c).width,a=u-i*passo;if(a>=0){const e=1+.55*Math.exp(-a*26);p.save();p.translate(x+w/2,y-s*.35);p.scale(e,e);p.fillText(c,-w/2,s*.35);p.restore()}x+=w})}
async function s1(u){ // o chute cai na batida 2
  const src=u<2*B?u:2*B+(u-2*B)*.72,i=idx('s1',src),f=await quadro('s1',i);
  const imp=u>=2*B?Math.exp(-(u-2*B)*10):0,z=lp(1.22,1.1,io(u/(4*B)))+.07*imp,c=cam(z,560,lp(900,935,u/(4*B))+18*imp*Math.sin(u*70));
  g.save();c(g);g.drawImage(f,0,0,W,H);g.restore();
  noChao(p=>batida(p,'FINAL',largura('FINAL','T',1090),800,CAL,u+.12,B/4),{cx:505,y0:1010,y1:1510,w0:650,w1:890},q=>{c(q);const[a,b,x,y]=DADOS.s1.track[i],e=Math.pow(a,.45);q.transform(e,b,-b,e,x*.42+(1-e)*60,(y+a*1010)-e*1010)},l=>{c(l);l.drawImage(f,0,0,W,H)})}
async function s2(u){ // nasce atras das arvores
  const i=idx('s2',u),f=await quadro('s2',i),m=await img(`assets/q/s2/m${String(i+1).padStart(3,'0')}.png`);
  const c=cam(lp(1.12,1.2,u/(4*B))*soco(u),560,890);
  g.save();c(g);g.drawImage(f,0,0,W,H);g.restore();
  const s=largura('COPA','T',800),y2=800,y1=y2-s*.755;
  g.fillStyle=AZ;fonte(g,'T',s);
  [...'COPA'].forEach((ch,k)=>{const a=mola((u-B-k*B/4)*1.5),x=140+g.measureText('COPA'.slice(0,k)).width;if(u>B+k*B/4)g.fillText(ch,x,y2+(1-a)*560)});
  const s5=s*.98;fonte(g,'T',s5);const a=mola(u*1.5+.05);g.fillText('5ª',140,y1+(1-a)*900);
  const q=lum.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.save();c(q);q.drawImage(f,0,0,W,H);q.globalCompositeOperation='destination-in';q.drawImage(m,0,0,W,H);q.restore();g.drawImage(lum,0,0)}
async function s3(u){
  const i=idx('s3',u),f=await quadro('s3',i),c=cam(1.06*soco(u),540,930);
  g.save();c(g);g.drawImage(f,0,0,W,H);g.restore();
  const s=largura('CARIRI','T',1120);
  noChao(p=>{const r=(l,h,y,a)=>{p.save();p.beginPath();p.rect(0,y,1200*a,h);p.clip();fonte(p,'T',s);p.fillStyle=AM;p.fillText(l,600-p.measureText(l).width/2,y+h*.86);p.restore()};
    r('ARENA',430,10,io((u+.12)/(B*.9)));r('CARIRI',430,440,io((u-B*.85)/(B*.9)))},
   {cx:540,y0:1060,y1:1590,w0:760,w1:1040},q=>{c(q)},l=>{c(l);l.drawImage(f,0,0,W,H)})}
async function s4(u){ // tres lances, um por batida
  const P=[['p1',700,540,1.5,0],['p2',845,620,1.5,1],['p3',930,560,1.7,2]],inc=90,hb=H/3;
  g.fillStyle=AZ;g.fillRect(0,0,W,H);
  for(const[k,cy,cx,z,n]of P){const a=u-n*B;if(a<0)continue;const f=await quadro(k,idx(k,n==2?a:a)),e=out(a/.22),dx=(1-e)*(n%2?-1:1)*W*1.05,y=n*hb;
   g.save();g.translate(dx,0);g.beginPath();g.moveTo(0,y+(n?inc/2:-60));g.lineTo(W,y-(n?inc/2:60));g.lineTo(W,y+hb-(n<2?inc/2:-60));g.lineTo(0,y+hb+(n<2?inc/2:60));g.clip();
   g.translate(W/2,y+hb/2);const zz=z*soco(a,.14)*(1+.05*a);g.scale(zz,zz);g.drawImage(f,-cx,-cy,W,H);g.restore();
   if(n){g.save();g.translate(dx,0);g.strokeStyle=CAL;g.lineWidth=14;g.beginPath();g.moveTo(-10,y+inc/2);g.lineTo(W+10,y-inc/2);g.stroke();g.restore()}}}
async function s5(u){ // faixa real -> grupo
  const f=await img('assets/arena.jpg'),D=8*B,a=io((u-1.3*B)/(1.6*B)),z=lp(2.22+.12*u/B*.4,1.62,a),cx=lp(733,lp(690,960,io((u-1.5*B)/(6.6*B))),a);
  const c=q=>{q.scale(z,z);q.translate(W/2/z-cx,0)};
  g.save();c(g);g.drawImage(f,0,0);g.restore();
  if(u>2.9*B){const s=largura('NALDO','T',1000)*.98,v=u-3*B;
   noChao(p=>{fonte(p,'U',150);p.fillStyle=AZ;p.save();p.beginPath();p.rect(0,0,1200*io((v+.1)/(.7*B)),170);p.clip();p.fillText('ORGANIZAÇÃO',60,135);p.restore();
     batida(p,'NALDO',430,500,AZ,v-B*.5+.05,B/8);const s2=largura('DO CARIRI','T',1080);batida(p,'DO CARIRI',s2,850,AZ,v-1.5*B+.05,B/12)},
    {cx:540,y0:1205,y1:1680,w0:960,w1:1130},q=>{},l=>{c(l);l.drawImage(f,0,0)})}}
async function s6(u){
  const f=await img('assets/grupo.jpg'),m=await img('assets/grupo_m.png'),z=lp(1.0,1.045,u/(8*B))*soco(u,.06)*(u>7*B?1+.05*Math.exp(-(u-7*B)*9):1);
  const c=q=>{q.translate(W/2,1300);q.scale(z,z);q.translate(-W/2,-1380)};
  g.save();c(g);g.drawImage(f,0,0);g.restore();
  const s=largura('PAULO','T',900),sb=largura('BERG','T',860),yb=1015,yp=yb-sb*.755;g.fillStyle=CAL;
  const L=(txt,s,y,t0)=>{fonte(g,'T',s);[...txt].forEach((ch,k)=>{const d=t0+k*B/4;if(u<d)return;const x=90+g.measureText(txt.slice(0,k)).width;g.fillText(ch,x,y+(1-mola((u-d)*1.45))*900)})};
  L('PAULO',s,yp,.25*B);L('BERG',sb,yb,1.5*B);
  const q=lum.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.save();c(q);q.drawImage(f,0,0);q.globalCompositeOperation='destination-in';q.drawImage(m,0,0);q.restore();g.drawImage(lum,0,0);
  const v=u-4*B;if(v>-.05){const yt=yp-s*.72-48,e=io((v+.05)/(.9*B));g.save();g.beginPath();g.rect(90,yt-60,900*e,90);g.clip();fonte(g,'U',largura('Chefe de Gabinete de Amontada','U',870));g.fillStyle=AM;g.fillText('Chefe de Gabinete de Amontada',98,yt);g.restore()}}
function varre(d){ // faixa inclinada que cobre o corte (d = tempo relativo ao corte)
  const D=.2;if(Math.abs(d)>D)return;const x=lp(-W*1.9,W*1.35,(d+D)/(2*D));g.setTransform(1,0,0,1,0,0);
  for(const[c,o,w]of[[AZ,0,W*1.55],[AM,W*.22,W*1.1]]){g.fillStyle=c;g.beginPath();g.moveTo(x+o+260,0);g.lineTo(x+o+w+260,0);g.lineTo(x+o+w-260,H);g.lineTo(x+o-260,H);g.fill()}}
const CENAS=[[0,s1],[4,s2],[8,s3],[12,s4],[16,s5],[24,s6]];
window.seek=async t=>{const b=t/B+1e-6;let s=CENAS[0];for(const c of CENAS)if(b>=c[0])s=c;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingQuality='high';g.fillStyle='#000';g.fillRect(0,0,W,H);
 await s[1](Math.max(0,t-s[0]*B));g.setTransform(1,0,0,1,0,0);varre(t-16*B);varre(t-24*B)};
window.jpg=()=>cv.toDataURL('image/jpeg',.96);
window.ready=Promise.all([document.fonts.load('50px T'),document.fonts.load('50px U')]);
