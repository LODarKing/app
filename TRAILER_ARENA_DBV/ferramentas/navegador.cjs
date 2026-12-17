// Navegador persistente para explorar o site: recebe trechos de JS por HTTP (localhost) e executa com `page` no escopo.
// Uso: node ferramentas/navegador.cjs [porta] [largura] [altura] [dpr]
const http = require('http');
const { chromium } = require('playwright');
const fs = require('fs');
const PORT = Number(process.argv[2] || 9333);
const W = Number(process.argv[3] || 412), H = Number(process.argv[4] || 915), DPR = Number(process.argv[5] || 2);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: W < 700, hasTouch: W < 700, locale: 'pt-BR', timezoneId: 'America/Fortaleza',
    userAgent: W < 700 ? 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36' : undefined });
  let page = await ctx.newPage();
  const log = [];
  page.on('console', m => log.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => log.push('pageerror: ' + e.message));
  http.createServer(async (req, res) => {
    let body = ''; req.on('data', c => body += c); req.on('end', async () => {
      try {
        const fn = new Function('page', 'ctx', 'fs', 'log', `return (async () => { ${body} })()`);
        const r = await fn(page, ctx, fs, log);
        res.end(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
      } catch (e) { res.end('ERRO: ' + e.stack); }
    });
  }).listen(PORT, '127.0.0.1', () => console.log('pronto', PORT));
})();
