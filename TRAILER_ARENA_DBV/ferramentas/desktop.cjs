// confere a versão desktop (1440×900) das rotas principais
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' })).newPage();
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  for (const r of ['/', '/arena', '/arena/expedicao', '/arena/jornada', '/especialidades/especialidade-de-acampamento-i', '/materiais/cursos', '/comunidade']) {
    const resp = await p.goto('https://desbravadores.amontada.chatgpt.site' + r, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1200);
    const nome = 'capturas/explorar/desk' + (r.replace(/[^a-z0-9]+/gi, '_') || '_home') + '.png';
    await p.screenshot({ path: nome });
    console.log(resp.status(), r, nome);
  }
  console.log('erros de página:', erros.length ? erros.join(' | ') : 'nenhum');
  await b.close();
})();
