// node render.mjs                 → entregas/trailer_arena_dbv_prelancamento.mp4 (H.264 yuv420p CRF 16 + AAC)
// node render.mjs --lancamento    → entregas/trailer_arena_dbv_lancamento.mp4 (só URL e convite no cartão final)
// node render.mjs --folha         → um quadro por batida medida em ../revisao/folha/ (para a folha de contato)
// node render.mjs --quadros 1.2,3 → quadros soltos em ../revisao/quadros/
// node render.mjs --capa          → entregas/capa_conheca_arena_dbv.png
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '..');
const NAVEGADOR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const args = process.argv.slice(2);
const tem = (f) => args.includes(f);
const valor = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const tl = JSON.parse(fs.readFileSync(path.join(AQUI, 'src/dados/timeline.json'), 'utf8'));

const serveUrl = await bundle({ entryPoint: path.join(AQUI, 'src/index.ts'), publicDir: path.join(AQUI, 'public') });
const browser = await openBrowser('chrome', { browserExecutable: NAVEGADOR, chromiumOptions: { gl: 'swangle' } });
const comum = { serveUrl, puppeteerInstance: browser, browserExecutable: NAVEGADOR };

async function quadros(lista, pasta, comp = 'Trailer') {
  fs.mkdirSync(pasta, { recursive: true });
  const composition = await selectComposition({ ...comum, id: comp, inputProps: {} });
  let i = 0;
  const trabalhador = async () => {
    while (i < lista.length) {
      const [nome, f] = lista[i++];
      await renderStill({ ...comum, composition, frame: f, output: path.join(pasta, nome), imageFormat: 'jpeg', jpegQuality: 88, scale: 0.5 });
    }
  };
  await Promise.all([trabalhador(), trabalhador(), trabalhador()]);
}

if (tem('--folha')) {
  const pasta = path.join(RAIZ, 'revisao', 'folha');
  fs.rmSync(pasta, { recursive: true, force: true });
  const lista = tl.batidas
    .map((b, k) => [b, k])
    .filter(([b]) => b < tl.duracao - 0.05)
    .map(([b, k]) => [`b${String(k).padStart(3, '0')}_${b.toFixed(2)}.jpg`, Math.min(tl.quadros - 1, Math.round(b * tl.fps) + 2)]);
  await quadros(lista, pasta);
  console.log(`folha: ${lista.length} quadros em ${pasta}`);
} else if (tem('--quadros')) {
  const ts = valor('--quadros').split(',').map(Number);
  const pasta = path.join(RAIZ, 'revisao', 'quadros');
  await quadros(ts.map((t) => [`t${t.toFixed(2)}.jpg`, Math.min(tl.quadros - 1, Math.round(t * tl.fps))]), pasta, valor('--comp') || 'Trailer');
  console.log('quadros em', pasta);
} else if (tem('--capa')) {
  const composition = await selectComposition({ ...comum, id: 'Capa', inputProps: {} });
  fs.mkdirSync(path.join(RAIZ, 'entregas'), { recursive: true });
  const out = path.join(RAIZ, 'entregas', 'capa_conheca_arena_dbv.png');
  await renderStill({ ...comum, composition, output: out, imageFormat: 'png' });
  console.log('capa:', out);
} else {
  const previa = tem('--previa');
  const lanc = tem('--lancamento');
  const id = lanc ? 'TrailerLancamento' : 'Trailer';
  const composition = await selectComposition({ ...comum, id, inputProps: {} });
  fs.mkdirSync(path.join(RAIZ, 'entregas'), { recursive: true });
  const out = previa ? path.join(RAIZ, 'revisao', 'previa_meia_resolucao.mp4')
    : path.join(RAIZ, 'entregas', lanc ? 'trailer_arena_dbv_lancamento.mp4' : 'trailer_arena_dbv_prelancamento.mp4');
  const inicio = Date.now();
  let ultimo = -1;
  await renderMedia({
    ...comum, composition, codec: 'h264', crf: previa ? 24 : 16, pixelFormat: 'yuv420p', colorSpace: 'bt709', audioCodec: 'aac', audioBitrate: '192k',
    scale: previa ? 0.5 : 1,
    imageFormat: 'jpeg', jpegQuality: 95, concurrency: 3, outputLocation: out,
    frameRange: valor('--ate') ? [0, Math.round(Number(valor('--ate')) * tl.fps)] : undefined,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 20);
      if (p !== ultimo) { ultimo = p; console.log(`${(progress * 100).toFixed(0)}% · ${((Date.now() - inicio) / 1000).toFixed(0)} s`); }
    },
  });
  console.log('vídeo:', out);
}
await browser.close({ silent: true });
