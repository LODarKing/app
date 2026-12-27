// node render.mjs --sheet out/folha.png | --stills out/x.png T... | --final   (H.264 yuv420p CRF 16; window.seek(t))
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const TL = JSON.parse(fs.readFileSync('timeline.js', 'utf8').replace(/^const TL = /, '').replace(/;\s*$/, '')), FPS = TL.fps, a = process.argv.slice(2), NP = 3;
const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const abre = async () => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => { console.error('ERRO:', e.message); process.exitCode = 1; }); await p.goto('file://' + path.resolve('index.html') + '?render'); await p.evaluate(() => window.ready); return p; };
const pega = async (p, t) => Buffer.from((await p.evaluate(async (t) => { await window.seek(t); return window.png(); }, t)).split(',')[1], 'base64');
fs.mkdirSync('out', { recursive: true });
if (a[0] === '--sheet' || a[0] === '--stills') {
  const ts = a[0] === '--sheet' ? JSON.parse(fs.readFileSync('audio/beats.json')).beats.map((b) => b + .1) : a.slice(2).map(Number), ps = await Promise.all(Array.from({ length: Math.min(NP, ts.length) }, abre)), cols = Math.min(8, ts.length);
  await Promise.all(ps.map(async (p, k) => { for (let i = k; i < ts.length; i += ps.length) fs.writeFileSync(`out/_${String(i).padStart(3, '0')}.png`, await pega(p, ts[i])); }));
  const w = a[0] === '--sheet' ? 240 : Math.min(540, Math.floor(1900 / cols));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', 'out/_%03d.png', '-vf', `scale=${w}:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=4`, '-frames:v', '1', a[1]]);
  fs.readdirSync('out').filter((f) => /^_\d+\.png$/.test(f)).forEach((f) => fs.rmSync('out/' + f));
} else if (a[0] === '--final') {
  const N = Math.round(TL.dur * FPS), per = Math.ceil(N / NP), t0 = Date.now();
  await Promise.all(Array.from({ length: NP }, async (_, k) => { const p = await abre(), ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', `out/seg${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), fim = new Promise((r, j) => ff.on('close', (c) => c ? j(new Error('ffmpeg ' + c)) : r()));
    for (let f = k * per; f < Math.min(N, k * per + per); f++) if (!ff.stdin.write(await pega(p, f / FPS))) await new Promise((r) => ff.stdin.once('drain', r)); ff.stdin.end(); await fim; }));
  fs.writeFileSync('out/lista.txt', Array.from({ length: NP }, (_, k) => `file 'seg${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'out/lista.txt', '-i', 'audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', String(TL.dur), '-movflags', '+faststart', 'CAVALGADA_DO_EVANDRO_OBRIGADO.mp4']);
  console.log(N, 'quadros em', Math.round((Date.now() - t0) / 1000), 's');
}
await br.close();
