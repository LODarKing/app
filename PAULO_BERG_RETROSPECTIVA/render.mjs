// (silencia o aviso de memoria do Remotion, que se repete a cada quadro)
const _w = console.log; console.log = (...a) => (/memory|Memory|--memory/.test(String(a[0])) ? 0 : _w(...a)); console.warn = console.log;
// node render.mjs            -> filme completo (H.264 yuv420p CRF 16, AAC estereo)
// node render.mjs --contato  -> folha de contato, 1 quadro por batida (out/contato_*.jpg)
// node render.mjs --quadros 12.5,40  -> quadros avulsos em out/q_*.jpg     node render.mjs --final -> fotograma limpo
import {bundle} from '@remotion/bundler';
import {renderFrames, renderMedia, renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1] ?? true; };
const browserExecutable = ['/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'].find((p) => fs.existsSync(p)) ?? null;
const tl = JSON.parse(fs.readFileSync('dados/timeline.json')), B = JSON.parse(fs.readFileSync('dados/beats.json'));
fs.mkdirSync('out', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const base = {serveUrl, browserExecutable, chromiumOptions: {gl: 'swiftshader'}, timeoutInMilliseconds: 120000};
const inputProps = {semTexto: !!arg('--final'), semSom: !!(arg('--final') || arg('--contato') || arg('--quadros'))};
const composition = await selectComposition({...base, id: 'Retrospectiva', inputProps});
if (arg('--contato') || arg('--quadros')) {
  const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions: base.chromiumOptions});
  const ts = arg('--quadros') ? String(arg('--quadros')).split(',').map(Number) : B.batidas.filter((t) => t < tl.duracao_s).map((t) => t + 0.45);
  const dir = arg('--quadros') ? 'out/q' : 'out/contato'; fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
  const fila = ts.map((t, i) => [t, i]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) { const [t, i] = fila.shift();
    await renderStill({...base, puppeteerInstance, composition, inputProps, frame: Math.min(Math.round(t * tl.fps), composition.durationInFrames - 1), output: `${dir}/${String(i).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, scale: arg('--quadros') ? 1 : 1 / 3}); } }));
  await puppeteerInstance.close({silent: true});
  if (!arg('--quadros')) for (let k = 0; k * 40 < ts.length; k++) execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(k * 40), '-i', 'out/contato/%03d.jpg', '-frames:v', '1', '-vf', `scale=200:-1,drawtext=text='%{eif\\:n+${k * 40}\\:d}':fontsize=20:fontcolor=yellow:x=4:y=4,tile=10x4`, '-q:v', '3', `out/contato_${k}.jpg`]);
} else if (arg('--final')) {
  await renderStill({...base, composition, inputProps, frame: composition.durationInFrames - 1, output: 'entrega/Paulo_Berg_Fotograma_Final_Sem_Assinatura.png', imageFormat: 'png'});
} else {
  const out = String(arg('--saida') ?? 'entrega/Paulo_Berg_Retrospectiva_2025_Final.mp4'); let u = -1;
  const faixa = arg('--faixa'); // quadros a-b
  await renderMedia({...base, composition, inputProps, codec: 'h264', crf: 16, pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 96, x264Preset: 'medium', audioCodec: 'aac', audioBitrate: '320k', concurrency: 4,
    frameRange: faixa ? String(faixa).split('-').map(Number) : null, outputLocation: out,
    onProgress: ({progress}) => { const p = Math.floor(progress * 20); if (p > u) { u = p; console.log(p * 5 + '%'); } }});
  console.log(out);
}
process.exit(0);
