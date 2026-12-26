// node render.mjs --folha          um quadro por batida (out/folha.jpg)
// node render.mjs --quadros t1 t2  quadros grandes lado a lado (out/quadros.jpg)
// node render.mjs                  render completo H.264 yuv420p CRF 16 + trilha a -14 LUFS
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import{execFileSync,spawn}from'node:child_process';
const{chromium}=createRequire(import.meta.url)('playwright');
const FPS=30,N=450,NP=4,a=process.argv.slice(2);fs.mkdirSync('out',{recursive:true});
const br=await chromium.launch({args:['--allow-file-access-from-files']});
const pag=async()=>{const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});await p.goto('file://'+path.resolve('index.html'));await p.evaluate(()=>window.ready);return p};
const q=async(p,t)=>Buffer.from((await p.evaluate(async t=>{await window.seek(t);return window.jpg()},t)).split(',')[1],'base64');
const ff=(...x)=>execFileSync('ffmpeg',['-v','error','-y',...x],{stdio:'inherit'});
const grade=async(ts,w,c,o)=>{fs.rmSync('out/f',{recursive:true,force:true});fs.mkdirSync('out/f');const p=await pag();let i=0;for(const t of ts)fs.writeFileSync(`out/f/${String(i++).padStart(3,'0')}.jpg`,await q(p,t));ff('-i','out/f/%03d.jpg','-vf',`scale=${w}:-1,tile=${c}x${Math.ceil(ts.length/c)}:padding=4`,'-frames:v','1',o)};
if(a[0]=='--folha')await grade(JSON.parse(fs.readFileSync('audio/beats.json')).grade.map(b=>b+.3),240,11,'out/folha.jpg');
else if(a[0]=='--quadros')await grade(a.slice(1).map(Number),500,Math.min(5,a.length-1),'out/quadros.jpg');
else{const per=Math.ceil(N/NP);
 await Promise.all([...Array(NP).keys()].map(async k=>{const p=await pag(),e=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`out/s${k}.mp4`],{stdio:['pipe','inherit','inherit']});
  const fim=new Promise(r=>e.on('close',r));for(let f=k*per;f<Math.min(N,(k+1)*per);f++)if(!e.stdin.write(await q(p,f/FPS)))await new Promise(r=>e.stdin.once('drain',r));e.stdin.end();await fim}));
 fs.writeFileSync('out/l.txt',[...Array(NP).keys()].map(k=>`file 's${k}.mp4'`).join('\n'));
 ff('-f','concat','-safe','0','-i','out/l.txt','-i','audio/t2.wav','-af','volume=-3.0dB','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t','15','-movflags','+faststart','STORY_FINAL_COPA_ARENA_CARIRI.mp4')}
await br.close();
