// CENA 3 — a demonstração: duas folhas A4 idênticas descem sobre os dois cadernos. No menor, ela sobra, rasga e amassa.
// Saída: o caderno padrão fica no lugar e o amarelo abre em círculo atrás dele (cena 4).
const SM = 1.95, SMY = 0.21, FA = [0.5, 0], FB = [SM + 0.02 + FOLHA.w / 2, 0.68 - FOLHA.h / 2];
const cena3 = preguica(() => {
  const tx = tex(2400, 3600, (g) => { g.fillStyle = C.azulEsc; g.fillRect(0, 0, 2400, 3600); g.strokeStyle = '#34529C'; g.lineWidth = 7; for (let y = 60; y < 3600; y += 110) { g.beginPath(); g.moveTo(0, y); g.lineTo(2400, y); g.stroke(); } const u = 300, X = (x) => 1200 + (x - 1) * u, Y = (y) => 1800 - y * u; rr(g, X(-1.32), Y(1.06) + 14, 4.44 * u, 2.12 * u, 46); g.fillStyle = C.tinta; g.fill(); traco(g, 12); rr(g, X(-1.32), Y(1.06), 4.44 * u, 2.12 * u, 46); g.fillStyle = C.ouro; g.fill(); traco(g, 12); g.save(); g.clip(); g.strokeStyle = '#FFDC55'; g.lineWidth = 5; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(X(-1.4) + i * 60, 0); g.lineTo(X(-1.4) + i * 60, 3600); g.stroke(); g.beginPath(); g.moveTo(0, i * 60); g.lineTo(2400, i * 60); g.stroke(); } g.restore(); });
  const s = criaCena({ mesa: { w: 8, h: 12, tx, x: 1 }, alvo: [1.1, 0], luz: [-0.7, 1.2, 6] }), a = criaCaderno({}), b = criaCaderno({ esc: MENOR }), fa = criaFolha(), fb = criaFolha(); b.g.position.set(SM, SMY, 0); s.s.add(a.g, b.g, fa.g, fb.g); return { s, a, b, fa, fb };
});
CENAS.c3 = (g, t) => {
  const { s, a, b, fa, fb } = cena3(), tx = CFG.texto, zf = MIOLO + 0.002;
  s.s.userData.mesa.visible = b.g.visible = fa.g.visible = fb.g.visible = true;
  // folhas: uma grande → duas → descem balançando
  const dup = ease.back(prog(t, EV.dupla - 0.1, EV.dupla + 0.45), 1.2), cai = (f, t1, alvo, lado) => {
    const k = prog(t, EV.desce, t1), q = ease.io(k), osc = Math.sin(k * Math.PI * 2.2) * (1 - k); f.g.position.set(lerp(1.16 + lado * 0.56 * dup, alvo[0], q) + osc * 0.16 * lado, lerp(0.02 + (lado > 0 ? 0 : 0) , alvo[1], q), lerp(lerp(4.5, 3.1, dup) - (lado > 0 ? 0.02 : 0), zf, k < 1 ? ease.s(k) : 1)); const fl = 1 - k;
    f.g.rotation.set(rad(osc * 16 + fl * 6 * Math.sin(t * 1.6)), rad(osc * 20 * lado + fl * 7 * Math.sin(t * 1.9 + lado)), rad(lado * fl * dup * 3)); return { curva: fl * (0.5 + 0.5 * Math.sin(t * 2.4 + lado)) + (k > 0 && k < 1 ? 0.35 * Math.sin(Math.PI * k) : 0), fase: t * 3 };
  };
  const pa = cai(fa, EV.pousaA, FA, -1), pb = cai(fb, EV.pousaB, FB, 1), pousou = t >= EV.pousaB;
  fa.set(t < EV.pousaA ? pa : {});
  const lim = { x: SM + 0.7 - FB[0], y: SMY - 0.49 - FB[1] }, fecho = prog(t, EV.fecha, EV.bate), am = kf(t, [[EV.bate - 0.05, 0], [EV.bate + 0.1, 0.14], [EV.amassa, 0.2], [EV.amassa + 0.22, 0.75, ease.o], [EV.amassa + 0.375, 0.68], [EV.amassa + 0.6, 1, ease.o]]);
  fb.set(pousou ? { lim, cai: ease.o(prog(t, EV.pousaB, EV.pousaB + 0.25)), amassa: am, rasga: kf(t, [[EV.rasga, 0], [EV.rasga + 0.2, 0.4], [EV.rasga + 0.3, 0.44], [EV.rasga + 0.62, 1, ease.o]]) } : pb);
  fa.g.visible = t < EV.abreQuadro + 0.1 || t < 0; a.set(1 - ease.io(prog(t, EV.abreQuadro - 0.45, EV.abreQuadro + 0.1))); b.set(1 - (ease.i(fecho) - Math.abs(tremor(t - EV.bate, 3.5, 9)) * 0.05));
  // câmera
  const CAM = [[12.75, 1.16, 0.12, 622], [13.45, 1.16, 0, 318, ease.o], [EV.desce, 1.16, 0, 306], [EV.pousaB, 1.25, 0, 286], [EV.pousaB + 0.12, 1.24, 0, 287], [EV.ok3 + 0.45, 0.42, 0, 462], [EV.nao3 - 0.2, 0.46, 0, 476], [EV.vaiMenor + 0.15, 2.2, 0, 470], [EV.sobra - 0.1, 2.26, 0, 484], [EV.setas + 0.2, 2.36, -0.02, 520], [EV.fecha, 2.35, -0.01, 512], [EV.bate, 2.34, 0, 500], [EV.rasga + 0.35, 2.45, -0.09, 540], [EV.amassa, 2.45, -0.09, 538], [EV.abreQuadro - 0.1, 2.44, -0.09, 545], [EV.abreQuadro + 0.4, 1.52, 0.0, 306], [EV.mergulho4 - 0.05, 1.51, 0.0, 311], [23.875, 0.5, 0, 440]], K = (i) => kf(t, CAM.map((c) => c[4] ? [c[0], c[i], c[4]] : [c[0], c[i]]));
  const incl = kf(t, [[12.75, 0], [13.6, 5], [EV.desce, 8], [EV.pousaB, 14], [EV.mergulho4, 14], [23.875, 0]]), sac = tremor(t - EV.bate, 7, 11) * 0.012;
  s.olha(K(1), K(2) + sac, K(3), { tx: incl, sy: kf(t, [[EV.pousaB, 985], [EV.ok3 + 0.4, 1000], [EV.setas, 1000], [EV.setas + 0.4, 1010], [EV.mergulho4, 1010], [23.875, 945]]) }); g.fillStyle = C.azulEsc; g.fillRect(0, 0, W, H); s.desenha(g);
  // destaque da parte que sobra
  if (t > EV.sobra && t < EV.fecha + 0.12) {
    const bx = SM + 0.7, by = SMY - 0.49, x1 = FB[0] + FOLHA.w / 2, y1 = FB[1] - FOLHA.h / 2, x0 = SM + 0.02, y0 = 0.68, P = (x, y) => s.proj(x, y, 0.045), L = [P(bx, y0), P(x1, y0), P(x1, y1), P(x0, y1), P(x0, by), P(bx, by)], k = ease.o(prog(t, EV.sobra, EV.sobra + 0.35)), out = 1 - prog(t, EV.fecha - 0.05, EV.fecha + 0.12);
    com(g, () => { g.globalAlpha = out; poli(g, L); g.save(); g.clip(); g.fillStyle = 'rgba(255,201,40,.62)'; g.fillRect(0, 0, W * k, H); g.beginPath(); for (let i = -30; i < 60; i++) { g.moveTo(i * 44 + (t * 40) % 44, 0); g.lineTo(i * 44 + (t * 40) % 44 - 1920, 1920); } g.save(); g.beginPath(); g.rect(0, 0, W * k, H); g.clip(); g.beginPath(); for (let i = -4; i < 80; i++) { g.moveTo(i * 44 + (t * 40) % 44, 0); g.lineTo(i * 44 + (t * 40) % 44 - 1920, 1920); } traco(g, 9, 'rgba(57,89,166,.55)'); g.restore(); g.restore();
      tracoProg(g, [P(bx, y0 + 0.05), P(bx, by), P(x0 - 0.05, by)], ease.io(prog(t, EV.sobra - 0.02, EV.sobra + 0.45)), 11, C.tinta, [24, 18]);
      const seta = (x, y, dx, dy, d) => { const q = mola(t - EV.setas - d, 2.2, 7); if (t < EV.setas + d) return; const [X, Y] = P(x, y), v = Math.sin((t - EV.setas) * 9) * 9; com(g, () => { g.translate(X + dx * v, Y + dy * v); g.rotate(Math.atan2(dy, dx)); g.scale(q, q); poli(g, [[-96, -19], [-14, -19], [-14, -48], [50, 0], [-14, 48], [-14, 19], [-96, 19]]); g.fillStyle = C.branco; g.fill(); traco(g, 10); }); };
      seta(bx + 0.13, 0.27, 1, 0, 0); seta(SM + 0.36, by - 0.19, 0, 1, 0.125); });
  }
  // etiquetas presas aos cadernos
  const px = kf(t, [[EV.abreQuadro, 50], [EV.abreQuadro + 0.35, 38]]), E1 = s.proj(0.5, 0.86, 0), E2 = s.proj(SM + 0.42, 0.86, 0), so = EV.mergulho4 + 0.1;
  if (t < so) { if (E1[0] > -320) etiqueta(g, tx.c3ok, E1[0], Math.max(E1[1], 560), px, EV.ok3, t, { ok: true }); if (E2[0] < 1500) etiqueta(g, tx.c3nao, Math.min(E2[0], t > EV.abreQuadro ? 835 : 2000), Math.max(E2[1], 560), px, EV.nao3, t, { ok: false, giro: 2 }); }
  // títulos
  salta(g, tx.c3a[0], 78, 372, 104, C.branco, EV.titulo3, t, { t1: 17.25 }); salta(g, tx.c3a[1], 78, 504, 138, C.amarelo, 14.75, t, { t1: 17.3 });
  const f = EV.mergulho4 + 0.2; salta(g, tx.c3b[0], 78, 336, 96, C.amarelo, EV.setas, t, { t1: f }); salta(g, tx.c3b[1], 78, 438, 76, C.branco, EV.rasga, t, { t1: f }); salta(g, tx.c3b[2], 626, 438, 76, C.branco, EV.rasga + 0.25, t, { t1: f });
  if (t > EV.pousaB && t < EV.mergulho4) texto(g, tx.c3nota, 540, 1652, 34, '#B9C7EA', { al: 'center' });
  // passagem: amarelo abre em círculo; o caderno padrão continua na frente
  const kw = ease.io(prog(t, EV.mergulho4 - 0.02, 23.85)); if (kw > 0) { const [X, Y] = s.proj(0.5, 0, 0), R = 1700 * kw; g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); fundoC4(g, t); g.restore(); g.beginPath(); g.arc(X, Y, R, 0, TAU); traco(g, 18, C.branco); s.s.userData.mesa.visible = b.g.visible = fb.g.visible = fa.g.visible = false; s.desenha(g); }
};
