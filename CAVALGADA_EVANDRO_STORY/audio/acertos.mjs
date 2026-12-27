// acertos na grade de 128 BPM (b = batida)
import fs from 'node:fs'; const B=60/128,h=[],c=(b,n)=>h.push({t:b*B,tipo:'casco',n}),k=b=>h.push({t:b*B,tipo:'carimbo'});
for(let i=0;i<9;i++)c(i*.25,i);
[4,5,8,10,12,12.5,14,16,17,18,20,22,24,26,28,29,30,32,32.5,34,38.5,39.5].forEach(k);
[7,15,19,23,27,31].forEach(b=>{for(let i=0;i<4;i++)c(b+i*.25,i);h.push({t:b*B,d:B,tipo:'folego'})});
[35,36,37].forEach((b,i)=>{c(b,0);c(b+.25,1);c(b+.75,0)});
fs.writeFileSync('audio/acertos.json',JSON.stringify(h.sort((a,b)=>a.t-b.t)));
