// só o essencial: um passo de casco em cada corte e um impacto na abertura, na virada e no obrigado
import fs from 'node:fs'; const B=60/128,h=[];
[0,18,24].forEach(b=>h.push({t:b*B,tipo:'carimbo'}));
[4,6,8,10,12,14,16,22,25,26].forEach(b=>h.push({t:b*B,tipo:'casco',n:0},{t:(b+.25)*B,tipo:'casco',n:1}));
[17,23].forEach(b=>h.push({t:b*B,d:B,tipo:'folego'}));
fs.writeFileSync('audio/acertos.json',JSON.stringify(h.sort((a,b)=>a.t-b.t)));
