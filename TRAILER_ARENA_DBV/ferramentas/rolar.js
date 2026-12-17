// Rolagem suave controlada (ease-in-out), registrada como marca "rolar:{y0,y1,ms}".
// Uso dentro do corpo enviado ao gravador:  const rolar = eval(fs.readFileSync('ferramentas/rolar.js','utf8'));  await rolar(page, espera, marca, destinoY, msVirtual)
(async function () {})
, async function rolar(page, espera, marca, destino, ms = 900) {
  const y0 = await page.evaluate(() => scrollY);
  const n = Math.max(8, Math.round(ms / 22));
  await marca('rolar:' + JSON.stringify({ y0, y1: destino, ms }));
  for (let i = 1; i <= n; i++) {
    const u = i / n, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(y0 + (destino - y0) * e));
    await espera(ms / n);
  }
  return page.evaluate(() => scrollY);
}
