// CENA 1 — abertura: o lápis da logo salta detrás do livro; a régua vira prateleira e o material entra em composição.
// Saída: a câmera mergulha na página amarela do livro, que vira o fundo da cena 2.
const PRATELEIRA = 1346;
function chegaCaindo(t, t0, d = 0.42) { const k = prog(t, t0 - d, t0); return { y: -900 * (1 - k * k), q: tremor(t - t0, 4.5, 8) }; }
CENAS.c1 = (g, t) => {
  const mg = prog(t, EV.mergulho - 0.1, 6.5), z = 1 + 12 * Math.pow(mg, 2.6) - 0.05 * Math.sin(Math.PI * clamp(mg * 3)), px = 700, py = 1240;
  fundoAzul(g, t); const ab = 1 + 0.62 * (1 - ease.o5(prog(t, -0.12, 1.0))); g.save(); g.translate(540, 1010); g.scale(ab, ab); g.translate(-540, -1010); g.translate(px, py); g.scale(z, z); g.translate(-px, -py + Math.sin(t * 0.9) * 4);
  // disco amarelo da logo
  g.save(); g.beginPath(); g.rect(-2000, -3000, 6000, 3000 + PRATELEIRA + 8); g.clip();
  const kd = 0.72 + 0.28 * mola(t + 0.12, 1.7, 6); g.beginPath(); g.arc(540, 1000, 462 * kd + 16, 0, TAU); g.fillStyle = C.branco; g.fill(); g.beginPath(); g.arc(540, 1000, 462 * kd, 0, TAU); const r = g.createRadialGradient(540, 1000, 40, 540, 1000, 470); r.addColorStop(0, C.amarelo); r.addColorStop(1, C.ouro); g.fillStyle = r; g.fill(); g.restore();
  // folhas ao fundo (parallax)
  [[205, 800, -13, 0], [935, 742, 12, 0.125]].forEach(([x, y, a, d], i) => { const k = mola(t - EV.folhas1 - d, 1.5, 5); if (t > EV.folhas1 + d) folha2D(g, lerp(i ? 1300 : -220, x, k), lerp(y - 380, y, k) + Math.sin(t * 1.6 + i) * 7, 0.235, a + (1 - k) * 70 + Math.sin(t * 1.3 + i * 2) * 2.5, Math.sin(t * 2 + i)); });
  // cadernos caem na régua
  [[150, 218, 300, -7, 'estrelas', 0], [262, 200, 275, 5, 'foguete', 0.25]].forEach(([x, w, h, a, art, d]) => { const c = chegaCaindo(t, EV.cadernos1 + d); if (t > EV.cadernos1 + d - 0.42) caderno2D(g, x, PRATELEIRA + c.y, w, h, a + c.q * 9, art); });
  { const c = chegaCaindo(t, EV.copo); if (t > EV.copo - 0.42) com(g, () => { g.translate(935, PRATELEIRA + c.y); g.rotate(rad(c.q * 9)); copoLapis(g, 0, 0, 0.98, t, [0, 1, 2].map((i) => ease.o(prog(t, EV.copo + 0.05 + i * 0.1, EV.copo + 0.45 + i * 0.1)))); }); }
  // mascote: antecipação, salto e assentamento
  const s = mola(t - EV.mascote + 0.25, 1.35, 4.6), my = PRATELEIRA + (1 - s) * 560, ap = ease.back(prog(t, EV.qual - 0.35, EV.qual)) * (1 - ease.i(prog(t, EV.mergulho - 0.25, EV.mergulho))), bal = Math.sin(t * 2.1) * 1.2;
  mascote(g, 540, my, 0.5, { cabeca: bal + ap * 4 + tremor(t - 0.4, 2.2, 3) * 5, corpoY: Math.sin(t * 2.1) * 5 - (1 - s) * 30, olhar: [ap * 0.55 + Math.sin(t * 0.8) * 0.12 * (1 - ap), -0.35 * (1 - ap) - 0.85 * ap], pisca: piscada(t, 3), sorriso: clamp(s) * 0.6 + ap * 0.4, maoD: ap > 0.02 ? 'solta' : 'livro' });
  if (ap > 0.02) com(g, () => { g.translate(lerp(840, 800, ap), lerp(1130, 925, ap) + Math.sin(t * 7) * 7 * clamp(t - EV.qual)); g.scale(0.62, 0.62); maoSolta(g, 0, 0, -20 + (1 - ap) * 60, 'aponta'); });
  // régua-prateleira
  const kr = ease.back(prog(t, EV.regua - 0.35, EV.regua + 0.1), 1.1); regua(g, lerp(-1180, -30, kr), PRATELEIRA, 1140, 62, {});
  if (t < EV.regua) { g.fillStyle = C.azul; const y = PRATELEIRA + 6; if (kr <= 0.02) { com(g, () => { g.beginPath(); g.rect(0, y, W, 700); g.clip(); fundoAzul(g, t); }); } else com(g, () => { g.beginPath(); g.rect(Math.max(0, lerp(-1180, -30, kr) + 1140), y, W, 700); g.clip(); fundoAzul(g, t); }); }
  g.restore();
  // títulos (alinhados à esquerda)
  const troca = EV.qual - 0.125, tx = CFG.texto;
  salta(g, tx.c1a[0], 78, 400, 158, C.branco, EV.atencao - 0.32, t, { t1: troca }); salta(g, tx.c1a[1], 78, 556, 166, C.amarelo, EV.familias - 0.06, t, { t1: troca + 0.06 });
  const sai = EV.mergulho + 0.12; salta(g, tx.c1b[0], 78, 340, 104, C.branco, EV.qual, t, { t1: sai }); salta(g, tx.c1b[1], 78, 462, 122, C.amarelo, EV.certo, t, { t1: sai }); salta(g, tx.c1b[2], 78, 580, 104, C.branco, EV.para2027, t, { t1: sai });
};
