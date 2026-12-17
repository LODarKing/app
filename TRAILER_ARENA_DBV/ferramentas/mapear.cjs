// Mapeia o site público: links, títulos e textos visíveis de cada rota (somente leitura).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const BASE = 'https://desbravadores.amontada.chatgpt.site';
(async () => {
  const out = process.argv[2] || 'capturas/mapa';
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'pt-BR' });
  const page = await ctx.newPage();
  const routes = (process.argv[3] || '/').split(',');
  for (const r of routes) {
    const resp = await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => ({ status: () => 'ERR ' + e.message }));
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => ({
      title: document.title,
      h: [...document.querySelectorAll('h1,h2,h3')].map(e => e.tagName + ': ' + e.innerText.trim()).slice(0, 60),
      links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href') + ' | ' + a.innerText.trim().replace(/\s+/g, ' ').slice(0, 60)))],
      buttons: [...document.querySelectorAll('button')].map(b => b.innerText.trim().replace(/\s+/g, ' ').slice(0, 50)).filter(Boolean).slice(0, 80),
      h_total: document.body.scrollHeight,
    }));
    const name = r.replace(/[^a-z0-9]+/gi, '_') || 'home';
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    console.log('=== ' + r + ' status=' + (resp && resp.status ? resp.status() : '?') + ' url=' + page.url());
    console.log(JSON.stringify(info, null, 1));
  }
  await browser.close();
})();
