// Story: XVI Corrida de Carro de Boi. Função pura do tempo: window.seek(t). Batida: 0,5 s (120 BPM); compassos em 1, 3, 5...
const W = 1080, H = 1920, DUR = 28.5, FPS = 30;
const LAR = '#FF7A00', CIA = '#00D8B4', ESC = '#06312D', BR = '#FFF8EC';
const cv = document.getElementById('c'), g = cv.getContext('2d'), I = {}, cache = new Map();
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, x) => a + (b - a) * x;
const out = (t, d = 0.35) => 1 - Math.pow(1 - cl(t / d), 4), io = (x) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const mola = (t, d = 0.5) => { const x = cl(t / d); return x >= 1 ? 1 : 1 - Math.pow(1 - x, 2.4) * Math.cos(x * 7); };
const carga = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('falta ' + u)); i.src = u; });
const NQ = { largada: 99, selfie: 64, faixa1: 81, faixa2: 81, faixa3: 81, chegada: 102, praia: 78 };
async function quadro(n, t) {
  const f = cl(Math.floor(t * FPS + 1e-4) + 1, 1, NQ[n]), u = `clips/${n}/${String(f).padStart(3, '0')}.jpg`;
  if (!cache.has(u)) { if (cache.size > 40) cache.delete(cache.keys().next().value); cache.set(u, await carga(u)); }
  return cache.get(u);
}
// imagem cobrindo a tela; (cx, cy) = ponto da imagem (0..1) no centro visual, z = zoom, r = giro
function cobre(im, z = 1, cx = 0.5, cy = 0.5, r = 0, px = W / 2, py = H / 2) {
  const s = Math.max(W / im.width, H / im.height) * z; g.save(); g.translate(px, py); g.rotate(r);
  g.drawImage(im, -cx * im.width * s, -cy * im.height * s, im.width * s, im.height * s); g.restore();
}
const fonte = (s, f = 'Titulo') => { g.font = `${s}px ${f}`; };
function cabe(txt, larg, f = 'Titulo') { fonte(100, f); return 100 * larg / g.measureText(txt).width; }
// placa: chapa inclinada de cor sólida que abre da esquerda; as letras sobem de dentro dela
function placa(txt, x, y, s, t, o = {}) {
  if (t < 0) return; const { cor = LAR, tinta = ESC, r = -0.05, saida = 99 } = o;
  s = Math.min(s, cabe(txt, W - 56 - x, o.f) * 0.9); fonte(s, o.f); const w = g.measureText(txt).width + s * 0.6, h = s * 1.22, p = out(t, 0.3), q = saida < 99 ? io((t - saida) / 0.25) : 0;
  g.save(); g.translate(x, y); g.rotate(r + (1 - mola(t, 0.6)) * 0.05); g.beginPath(); g.rect(w * q, 0, w * (p - q), h); g.clip();
  g.fillStyle = cor; g.fillRect(0, 0, w, h); g.fillStyle = tinta; g.textBaseline = 'alphabetic';
  let cx = s * 0.3; [...txt].forEach((c, i) => { const k = mola(t - 0.06 - i * 0.018, 0.45); g.fillText(c, cx, h * 0.8 + (1 - k) * h); cx += g.measureText(c).width; });
  g.restore();
}
// roda de carro de boi: aro, raios e cubo
function roda(x, y, R, a, c1, c2) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.strokeStyle = c1; g.lineWidth = R * 0.15; g.beginPath(); g.arc(0, 0, R * 0.92, 0, 7); g.stroke();
  g.strokeStyle = c2; g.lineWidth = R * 0.02; g.beginPath(); g.arc(0, 0, R * 0.92, 0, 7); g.stroke();
  for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * Math.PI / 5); g.fillStyle = c1; g.beginPath(); g.moveTo(-R * 0.05, R * 0.15); g.lineTo(R * 0.05, R * 0.15); g.lineTo(R * 0.035, R * 0.87); g.lineTo(-R * 0.035, R * 0.87); g.fill();
    g.fillStyle = c2; g.beginPath(); g.arc(0, R * 0.92, R * 0.028, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = c1; g.beginPath(); g.arc(0, 0, R * 0.22, 0, 7); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(0, 0, R * 0.09, 0, 7); g.fill(); g.restore();
}
// ---------- cenas (recebem o tempo local u) ----------
const C = [
  { t0: 0, async f(u) { // largada
    const im = await quadro('largada', u), solta = u >= 1, k = u - 1, z = 1.32 + 0.1 * out(u, 3) + (solta ? 0.16 * Math.exp(-k * 5) : 0), tr = solta ? Math.exp(-k * 6) * 16 : 0;
    cobre(im, z, lerp(0.47, 0.42, io(u / 3)), 0.575, 0, W / 2 + tr * Math.sin(u * 90), 760 + tr * Math.cos(u * 77));
    const y = 1090 + (solta ? -70 * mola(k, 0.5) : 0);
    g.fillStyle = CIA; g.beginPath(); g.moveTo(0, y + 60); g.lineTo(W, y - 30); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    if (solta) { const p = out(k, 0.28); g.fillStyle = LAR; g.beginPath(); g.moveTo(W - p * (W + 260), H); g.lineTo(W - p * (W + 260) + 240, y - 40); g.lineTo(W, y - 30); g.lineTo(W, H); g.fill(); if (p >= 1) { g.beginPath(); g.moveTo(0, y + 60); g.lineTo(W, y - 30); g.lineTo(W, H); g.lineTo(0, H); g.fill(); } }
    g.save(); g.translate(60, y + 330); g.rotate(-0.083); g.fillStyle = ESC;
    if (!solta) { const s = cabe('SEGURA...', 930); fonte(s); let x = 0; [...'SEGURA...'].forEach((c, i) => { const v = i < 6 ? 1 : (u >= 0.25 + (i - 6) * 0.25 ? 1 : 0); if (v) g.fillText(c, x + Math.sin(u * 70 + i * 2) * 5 * u, Math.cos(u * 83 + i) * 5 * u); x += g.measureText(c).width; }); }
    else { const s = cabe('LARGOU!', 960), e = mola(k, 0.45); fonte(s); g.transform(1, 0, -0.35 * (1 - e), 1, 900 * (1 - out(k, 0.22)), 0); g.fillText('LARGOU!', 0, 25); }
    g.restore();
    if (solta) { const rx = 1120 - k * 480; for (let i = 0; i < 5; i++) { const L = 220 + 90 * i % 170, x = rx + 230 + ((k * 700 + i * 90) % 260); g.fillStyle = ESC; g.fillRect(x, 1530 + i * 48, L, 10); } roda(rx, 1620, 190, -k * 480 / 190, ESC, LAR); }
  } },
  { t0: 3, async f(u) { // título nasce atrás do horizonte
    const z = 1.0 + 0.05 * (u / 4), hor = 943; const est = (im) => cobre(im, z, 0.47, hor / H, 0, W / 2, hor);
    est(I.p2); { const k = cl((u - 0.1) / 0.5) * 0.42, d = g.createLinearGradient(0, 200, 0, hor); d.addColorStop(0, `rgba(4,52,58,${k})`); d.addColorStop(0.75, `rgba(4,52,58,${k})`); d.addColorStop(1, 'rgba(4,52,58,0)'); g.fillStyle = d; g.fillRect(0, 0, W, hor); } const L = [['XVI CORRIDA', 960, 470, BR, 0.25], ['DE CARRO', 960, 690, LAR, 0.75], ['DE BOI', 900, 925, LAR, 1.25]];
    g.save(); g.beginPath(); g.rect(0, 0, W, hor + 4); g.clip();
    for (const [s, w, y, c, d] of L) { if (u < d) continue; const fs = Math.min(cabe(s, w), 255); fonte(fs); let x = 60; [...s].forEach((ch, i) => { const k = mola(u - d - i * 0.025, 0.6); g.fillStyle = c; g.fillText(ch, x, lerp(hor + 280, y, k)); x += g.measureText(ch).width; }); }
    g.restore(); est(I.p2_frente);
    placa('ICARAÍ DE AMONTADA', 50, 1390, 112, u - 2, { cor: CIA, f: 'Interface' }); placa('2026', 660, 1505, 150, u - 2.5, { cor: LAR });
  } },
  { t0: 7, async f(u) { cobre(await quadro('selfie', u), 1.04 + 0.04 * u, 0.55, 0.55, 0, W * 0.55, H * 0.55); placa('DIRETO', 60, 262, 150, u - 0.1, { cor: CIA }); placa('DA PRAIA', 60, 440, 150, u - 0.5, { cor: LAR }); } },
  { t0: 9, async f(u) { // três faixas da corrida
    g.fillStyle = ESC; g.fillRect(0, 0, W, H); const F = [['faixa1', -0.4, 0.6, -1], ['faixa2', 0.5, 0.585, 1], ['faixa3', 1, 0.6, -1]], h = H / 3, k = 34;
    for (let i = 0; i < 3; i++) { const [n, d, cy, s] = F[i]; if (u < d) { if (i) { g.fillStyle = i === 1 ? CIA : LAR; g.beginPath(); g.moveTo(0, h * i + k); g.lineTo(W, h * i - k); g.lineTo(W, H); g.lineTo(0, H); g.fill(); } continue; }
      const im = await quadro(n, u - Math.max(0, d)), y0 = h * i, dx = s * W * (1 - out(u - d, 0.35)); g.save(); g.beginPath(); g.moveTo(0, i ? y0 + k + 9 : 0); g.lineTo(W, i ? y0 - k + 9 : 0); g.lineTo(W, i < 2 ? y0 + h - k - 9 : H); g.lineTo(0, i < 2 ? y0 + h + k - 9 : H); g.clip(); cobre(im, 1.12, 0.5, cy, 0, W / 2 + dx, y0 + h / 2); g.restore(); }
    placa('LÁ VÃO ELES!', 40, 1120, 138, u - 1.25, { cor: LAR });
  } },
  { t0: 11, async f(u) { cobre(await quadro('chegada', u), 1.65 - 0.2 * io(u / 3), lerp(0.4, 0.5, io(u / 3)), 0.64, 0, W / 2, 1060);
    placa('LÁ VEM', 60, 330, 190, u - 0.5, { cor: CIA }); placa('O LÍDER!', 60, 560, 190, u - 1, { cor: LAR }); } },
  { t0: 14, async f(u) { cobre(await quadro('praia', u), 1.2, 0.43, 0.54); 
    placa('PRAIA', 50, 400, 235, u - 0.25, { cor: LAR }); placa('LOTADA', 50, 655, 235, u - 0.75, { cor: CIA }); } },
  { t0: 16, async f(u) { // duas fotos do mesmo instante, trocadas na batida
    const b = Math.floor(u / 0.5), im = b % 2 ? I.p1b : I.p1, e = Math.exp(-(u - b * 0.5) * 9), ox = b % 2 ? 0.505 : 0.497;
    cobre(im, 1.12 + 0.03 * u + 0.035 * e, ox, 0.47, (b % 2 ? 1 : -1) * 0.012 * e, W / 2, 930);
    placa('SÓ GENTE', 60, 1240, 175, u - 0.5, { cor: CIA }); placa('BOA', 60, 1450, 175, u - 1, { cor: LAR }); } },
  { t0: 19, async f(u) { // premiação: recorte sobre a roda
    const v = u - 2, zm = v > 0 ? out(v, 0.4) : 0; g.fillStyle = CIA; g.fillRect(0, 0, W, H);
    roda(W / 2, 1010 - 60 * zm, 690 * (0.6 + 0.4 * mola(u, 0.7)) * (1 + zm * 0.5), u * 0.7, LAR, CIA);
    const s1 = cabe('PREMIAÇÃO', 1000); fonte(s1); g.fillStyle = ESC; let x = 40; if (zm < 1) [...'PREMIAÇÃO'].forEach((c, i) => { const k = mola(u - 0.5 - i * 0.03, 0.5); if (u > 0.5) g.fillText(c, x, lerp(H * 0.45, 420, k) - 500 * zm); x += g.measureText(c).width; });
    const z = lerp(0.98, 1.5, zm) + 0.03 * u, e = 1 - mola(u - 0.02, 0.6), im = I.p3_corte, sc = 1.2 * z, px = lerp(596, 560, zm), py = lerp(850, 600, zm), X = W / 2, Y = lerp(1275, 880, zm) + e * 1300;
    g.drawImage(im, X - px * sc, Y - py * sc, im.width * sc, im.height * sc);
    placa('5º LUGAR', 50, 1330, 210, v - 0.25, { cor: LAR }); } },
  { t0: 23, async f(u) { // turma
    g.fillStyle = LAR; g.fillRect(0, 0, W, H); const z = 1.02 + 0.05 * u; g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 1130); g.lineTo(0, 1220); g.clip(); cobre(I.p4, 0.80 * z, 0.525, 0.55, 0, W / 2, 740); g.restore();
    g.save(); g.translate(60, 1440); g.rotate(-0.083); g.fillStyle = ESC; fonte(cabe('A TURMA', 930)); const a = mola(u - 0.1, 0.5); g.beginPath(); g.rect(-60, -260, W * 1.2, 700); g.clip(); g.fillText('A TURMA', lerp(-900, 0, a), 0); g.restore(); placa('TODA', 60, 1475, 210, u - 0.5, { cor: CIA, r: -0.083 }); } },
  { t0: 25, async f(u) { // cartão final; faixa livre (y 1130 a 1450) para a assinatura, colocada na edição
    g.fillStyle = LAR; g.fillRect(0, 0, W, H); roda(W / 2, 660, 430 * (0.7 + 0.3 * mola(u, 0.8)), -4 * out(u, 1.6) - u * 0.25, CIA, LAR);
    placa('XVI CORRIDA DE CARRO DE BOI', 60, 1470, 92, u - 0.5, { cor: ESC, tinta: BR, f: 'Interface', r: 0 }); placa('ICARAÍ DE AMONTADA 2026', 60, 1582, 92, u - 1, { cor: CIA, f: 'Interface', r: 0 }); } },
];
const RODAS = [3, 9, 19, 25]; // passagens com a roda gigante atravessando a tela
async function cena(i, t) { g.save(); await C[i].f(Math.max(0, t - C[i].t0)); g.restore(); }
window.seek = async (t) => {
  t = cl(t, 0, DUR - 1e-3); let i = 0; while (i + 1 < C.length && t >= C[i + 1].t0) i++;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const r = RODAS.find((x) => t >= x - 0.3 && t < x + 0.2);
  if (r === undefined) return cena(i, t);
  const p = io(0.08 + 0.92 * (t - r + 0.3) / 0.5), R = 1060, x = lerp(W + R, -R, p), b = C.findIndex((c) => c.t0 === r);
  await cena(b - 1, t); g.save(); g.beginPath(); g.rect(x, 0, W * 3, H); g.clip(); await cena(b, t); g.restore();
  const par = b % 2; g.save(); roda(x, H / 2, R, (x - W) / R, par ? LAR : CIA, ESC); g.restore();
};
window.png = () => cv.toDataURL('image/png'); window.info = () => ({ dur: DUR, cenas: C.map((c, i) => ({ id: String(i), t0: c.t0, dur: (C[i + 1]?.t0 ?? DUR) - c.t0 })) });
window.ready = (async () => { await Promise.all([document.fonts.load('90px Titulo', 'ÇÃº'), document.fonts.load('90px Interface', 'Í')]); for (const n of ['p1', 'p1b', 'p2', 'p4']) I[n] = await carga(`fotos/${n}.jpg`); for (const n of ['p2_frente', 'p3_corte']) I[n] = await carga(`fotos/${n}.png`); })();
