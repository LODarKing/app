// Story simples: XVI Corrida de Carro de Boi. Função pura do tempo: window.seek(t). Cortes secos na batida (0,5 s).
const W = 1080, H = 1920, DUR = 27, FPS = 30;
const LAR = '#FF7A00', CIA = '#00D8B4', ESC = '#06312D', BR = '#FFFFFF';
const cv = document.getElementById('c'), g = cv.getContext('2d'), I = {}, cache = new Map();
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = (t, d) => 1 - Math.pow(1 - cl(t / d), 3);
const carga = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('falta ' + u)); i.src = u; });
const NQ = { largada: 99, selfie: 64, faixa1: 81, faixa3: 81, chegada: 102, praia: 78 };
async function quadro(n, t) {
  const f = cl(Math.floor(t * FPS + 1e-4) + 1, 1, NQ[n]), u = `clips/${n}/${String(f).padStart(3, '0')}.jpg`;
  if (!cache.has(u)) { if (cache.size > 20) cache.delete(cache.keys().next().value); cache.set(u, await carga(u)); }
  return cache.get(u);
}
// (cx, cy) da imagem fica no centro da tela, com zoom z sobre o enquadramento cheio
function cobre(im, z = 1, cx = 0.5, cy = 0.5) { const s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s; g.drawImage(im, cl(W / 2 - cx * w, W - w, 0), cl(H / 2 - cy * h, H - h, 0), w, h); }
// identificação discreta: filete fino laranja/ciano e duas linhas pequenas em branco
function evento(x, y, t) {
  const L = 150 * out(t, 0.6); g.fillStyle = LAR; g.fillRect(x, y, L * 0.5, 5); g.fillStyle = CIA; g.fillRect(x + L * 0.5, y, L * 0.5, 5);
  g.fillStyle = BR; g.font = '62px Interface'; g.fillText('XVI Corrida de Carro de Boi', x, y + 76); g.font = '42px Interface'; g.fillText('Icaraí de Amontada, 2026', x, y + 130);
}
const C = [
  { t0: 0, async f(u) { cobre(await quadro('largada', u), 1.46, 0.45, 0.35); evento(80, 330, u + 0.2); } },
  { t0: 3, async f(u) { cobre(await quadro('selfie', u)); } },
  { t0: 5, async f(u) { cobre(I.p2, 1 + 0.02 * u, 0.47, 0.52); } },
  { t0: 7, async f(u) { cobre(await quadro('faixa1', u), 1.12, 0.5, 0.52); } },
  { t0: 9.5, async f(u) { cobre(await quadro('faixa3', u), 1.12, 0.5, 0.6); } },
  { t0: 12, async f(u) { cobre(await quadro('chegada', u), 1.3, 0.42, 0.58); } },
  { t0: 15, async f(u) { cobre(await quadro('praia', u), 1.15, 0.43, 0.52); } },
  { t0: 17.5, async f(u) { cobre(I.p1, 1.1 + 0.02 * u, 0.5, 0.46); } },
  { t0: 20, async f(u) { cobre(I.p3, 1.0 + 0.02 * u, 0.48, 0.45); } },
  { t0: 22.5, async f(u) { // turma; grama livre (y 1100 a 1380) para a assinatura
    const s = 0.93 * (1 + 0.006 * u); g.drawImage(I.p4, W / 2 - 622 * s, -20, 1200 * s, 1600 * s);
    g.fillStyle = ESC; g.fillRect(0, 1440, W, 480); evento(80, 1492, u); } },
];
window.seek = async (t) => { t = cl(t, 0, DUR - 1e-3); let i = 0; while (i + 1 < C.length && t >= C[i + 1].t0 - 1e-6) i++; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); await C[i].f(Math.max(0, t - C[i].t0)); };
window.png = () => cv.toDataURL('image/png'); window.info = () => ({ dur: DUR, cenas: C.map((c, i) => ({ id: String(i), t0: c.t0, dur: (C[i + 1]?.t0 ?? DUR) - c.t0 })) });
window.ready = (async () => { await document.fonts.load('90px Interface', 'Í'); for (const n of ['p1', 'p2', 'p3', 'p4']) I[n] = await carga(`fotos/${n}.jpg`); })();
