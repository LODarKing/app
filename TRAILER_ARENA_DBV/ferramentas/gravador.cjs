// Gravador de tela do site (somente leitura): navegador limpo em modo celular, com captura de quadros
// pelo screencast do Chromium (CDP) e registro dos toques, para a edição desenhar a "mão" no lugar certo.
//
// Uso: node ferramentas/gravador.cjs [porta] [largura] [altura] [dpr]
// Comandos (JS enviado por HTTP, como em navegador.cjs), com estes ajudantes no escopo:
//   await gravar('nome')          começa a gravar o clipe capturas/clipes/nome/
//   await parar()                 encerra o clipe e grava quadros.json + toques.json
//   await toque(locator|seletor)  toca no centro do elemento e registra posição e instante
//   await marca('rótulo')         marca um instante (início de ação, revelação etc.)
//   await novoContexto()          descarta o contexto atual (cookies, armazenamento) e abre um limpo
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const PORT = Number(process.argv[2] || 9334);
const W = Number(process.argv[3] || 412), H = Number(process.argv[4] || 915), DPR = Number(process.argv[5] || 3);
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

(async () => {
  const browser = await chromium.launch({ args: ['--hide-scrollbars', '--disable-notifications', '--mute-audio', '--force-device-scale-factor=' + DPR] });
  let ctx, page, cdp, rec = null, kAtual = 1;
  // "Câmera lenta" de captura: o relógio da página (performance.now, Date, rAF, setTimeout/setInterval) e as
  // animações CSS/Web Animations andam k vezes mais devagar enquanto gravamos; o conversor devolve o tempo real.
  // Nada muda no site: é só o relógio deste navegador de gravação.
  const DILATACAO = `(() => {
    const pn = performance.now.bind(performance), RD = Date, dn = RD.now.bind(RD);
    let k = Number(sessionStorage.getItem('__dilk') || 1), b = pn(), vb = b, db = dn(), vdb = db;
    const vnow = () => vb + (pn() - b) / k, vdate = () => vdb + (dn() - db) / k;
    window.__setDil = (n) => { vb = vnow(); vdb = vdate(); b = pn(); db = dn(); k = n; sessionStorage.setItem('__dilk', String(n)); };
    performance.now = vnow;
    function VD(...a) { if (!new.target) return new RD(vdate()).toString(); return a.length ? new RD(...a) : new RD(vdate()); }
    VD.prototype = RD.prototype; VD.now = vdate; VD.parse = RD.parse; VD.UTC = RD.UTC; window.Date = VD;
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (cb) => raf(() => cb(vnow()));
    const st = window.setTimeout.bind(window), si = window.setInterval.bind(window);
    window.setTimeout = (cb, ms, ...a) => st(cb, (ms || 0) * k, ...a);
    window.setInterval = (cb, ms, ...a) => si(cb, (ms || 0) * k, ...a);
  })();`;
  async function lento(k) {
    await page.evaluate((n) => window.__setDil && window.__setDil(n), k);
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / k });
    kAtual = k;
    if (rec) rec.dil.push({ t: Date.now() / 1000, k });
    return 'câmera lenta ' + k + 'x';
  }
  const espera = (ms) => page.waitForTimeout(ms * kAtual);
  async function novoContexto() {
    if (ctx) await ctx.close();
    ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true,
      locale: 'pt-BR', timezoneId: 'America/Fortaleza', userAgent: UA, permissions: [] });
    await ctx.addInitScript(DILATACAO);
    page = await ctx.newPage();
    cdp = await ctx.newCDPSession(page);
    await cdp.send('Animation.enable');
    kAtual = 1;
    page.on('domcontentloaded', () => { if (kAtual !== 1) cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / kAtual }).catch(() => {}); });
    return 'contexto limpo';
  }
  await novoContexto();

  async function gravar(nome) {
    if (rec) throw new Error('já gravando ' + rec.nome);
    const dir = path.join('capturas/clipes', nome, 'quadros');
    fs.rmSync(path.join('capturas/clipes', nome), { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    rec = { nome, dir, quadros: [], toques: [], marcas: [], dil: [{ t: Date.now() / 1000, k: kAtual }], t0: Date.now() / 1000, n: 0 };
    const r = rec;
    r.handler = async (ev) => {
      const { data, metadata, sessionId } = ev;
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
      const f = `${String(r.n++).padStart(6, '0')}.jpg`;
      fs.writeFileSync(path.join(r.dir, f), Buffer.from(data, 'base64'));
      r.quadros.push({ f, t: metadata.timestamp, sy: metadata.scrollOffsetY, w: metadata.deviceWidth, h: metadata.deviceHeight });
    };
    cdp.on('Page.screencastFrame', r.handler);
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 94, everyNthFrame: 1, maxWidth: W * DPR, maxHeight: H * DPR });
    return 'gravando ' + nome;
  }
  async function parar() {
    if (!rec) return 'nada gravando';
    await new Promise((res) => setTimeout(res, 300));
    await cdp.send('Page.stopScreencast');
    cdp.off('Page.screencastFrame', rec.handler);
    const r = rec; rec = null;
    const base = path.join('capturas/clipes', r.nome);
    fs.writeFileSync(path.join(base, 'quadros.json'), JSON.stringify({ viewport: { w: W, h: H, dpr: DPR }, quadros: r.quadros }, null, 0));
    fs.writeFileSync(path.join(base, 'toques.json'), JSON.stringify({ toques: r.toques, marcas: r.marcas, dilatacao: r.dil }, null, 1));
    const dur = r.quadros.length ? r.quadros[r.quadros.length - 1].t - r.quadros[0].t : 0;
    return `${r.nome}: ${r.quadros.length} quadros em ${dur.toFixed(1)} s (${(r.quadros.length / Math.max(dur, 0.001)).toFixed(1)} q/s)`;
  }
  async function toque(alvo, opcoes = {}) {
    const loc = typeof alvo === 'string' ? page.locator(alvo).first() : alvo;
    await loc.scrollIntoViewIfNeeded();
    await page.waitForTimeout((opcoes.antes ?? 350) * kAtual);
    const b = await loc.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    if (rec) rec.toques.push({ t: Date.now() / 1000, x, y, rotulo: opcoes.rotulo || '' });
    await page.touchscreen.tap(x, y);
    return { x, y };
  }
  async function marca(rotulo) { if (rec) rec.marcas.push({ t: Date.now() / 1000, rotulo }); return rotulo; }

  http.createServer(async (req, res) => {
    let body = ''; req.on('data', (c) => (body += c)); req.on('end', async () => {
      try {
        const fn = new Function('page', 'ctx', 'fs', 'gravar', 'parar', 'toque', 'marca', 'novoContexto', 'cdp', 'lento', 'espera', `return (async () => { ${body} })()`);
        const r = await fn(page, ctx, fs, gravar, parar, toque, marca, novoContexto, cdp, lento, espera);
        res.end(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
      } catch (e) { res.end('ERRO: ' + e.stack); }
    });
  }).listen(PORT, '127.0.0.1', () => console.log('gravador pronto', PORT, W, H, DPR));
})();
