// Material escolar em vetor (azul e amarelo da logo, contorno escuro como o da logo).
const CON = 8;
function preenche(g, cor, lw = CON) { g.fillStyle = cor; g.fill(); if (lw) traco(g, lw); }
function regua(g, x, y, w, h, { giro = 0, cor = C.ouro, tique = C.tinta } = {}) {
  com(g, () => { g.translate(x, y); g.rotate(rad(giro)); rr(g, 0, 9, w, h, 10); g.fillStyle = C.tinta; g.fill(); rr(g, 0, 0, w, h, 10); preenche(g, cor); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(6, h - 16, w - 12, 8);
    g.beginPath(); for (let i = 1, a = 22; a * i < w - 10; i++) { g.moveTo(a * i, 5); g.lineTo(a * i, 5 + (i % 5 ? h * 0.24 : h * 0.44)); } traco(g, 4, tique); });
}
function lapis(g, x, y, L, w, giro, cor = C.ouro, cor2 = C.azul) {   // (x,y) = ponta
  com(g, () => { g.translate(x, y); g.rotate(rad(giro)); const p = w * 1.25; poli(g, [[0, 0], [p, -w / 2], [p, w / 2]]); preenche(g, '#F5D6B6'); poli(g, [[0, 0], [p * 0.4, -w * 0.2], [p * 0.4, w * 0.2]]); preenche(g, C.tinta, 3); g.beginPath(); g.rect(p, -w / 2, L - p, w); preenche(g, cor); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(p + 5, -w * 0.32, L - p - 10, w * 0.17); g.fillStyle = 'rgba(14,21,48,.16)'; g.fillRect(p + 5, w * 0.17, L - p - 10, w * 0.24); g.beginPath(); g.rect(L, -w / 2, w * 0.45, w); preenche(g, C.branco); rr(g, L + w * 0.45, -w / 2, w * 0.7, w, [0, w * 0.3, w * 0.3, 0]); preenche(g, cor2); });
}
// caderno fechado 2D, base em (x,y), com a mesma arte de capa do caderno 3D
function caderno2D(g, x, y, w, h, giro, arte = 'padrao') { com(g, () => { g.translate(x, y); g.rotate(rad(giro)); g.translate(-w / 2, -h); rr(g, 7, 7, w, h, 8); preenche(g, C.branco); g.beginPath(); g.moveTo(w + 3, 18); g.lineTo(w + 3, h); g.lineTo(14, h + 3); traco(g, 2, C.azulClaro); com(g, () => { g.scale(w / 800, h / 1100); arteCapa(g, arte, 1); }); }); }
function folha2D(g, x, y, e, giro, dob = 0) { com(g, () => { g.translate(x, y); g.rotate(rad(giro)); g.transform(1, dob * 0.12, 0, 1, 0, 0); g.scale(e, e); g.translate(-420, -594); arteAtividade(g); }); }
function copoLapis(g, x, y, e, t, k = [1, 1, 1]) {
  com(g, () => { g.translate(x, y); g.scale(e, e);[[-38, -16, C.azulClaro, C.ouro], [6, 2, C.ouro, C.branco], [44, 15, C.branco, C.azul]].forEach(([dx, r, c, c2], i) => { const q = k[i]; if (q <= 0) return; com(g, () => { g.translate(dx * 0.5, -60 - (1 - q) * 700); g.rotate(rad(r + (1 - q) * 60 + Math.sin(t * 2 + i) * 1.2)); lapis(g, 0, -250, 260, 38, 90, c, c2); }); });
    poli(g, [[-78, -170], [78, -170], [64, 0], [-64, 0]]); preenche(g, C.azulEsc, 9); poli(g, [[-75, -128], [75, -128], [71, -88], [-71, -88]]); preenche(g, C.amarelo, 6); });
}
// mochila: (x,y) = centro da base. abre 1 = aba aberta. fase 'fundo' (atrás dos objetos) e 'frente'
function mochila(g, x, y, e, fase, { aba = 1, incha = 0 } = {}) {
  com(g, () => {
    g.translate(x, y); g.scale(e, e);
    if (fase === 'fundo') {
      g.beginPath(); g.moveTo(-60, -520); g.bezierCurveTo(-60, -610, 60, -610, 60, -520); traco(g, 40); g.beginPath(); g.moveTo(-60, -520); g.bezierCurveTo(-60, -610, 60, -610, 60, -520); traco(g, 22, C.azulEsc);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 170, -400); g.bezierCurveTo(s * 292, -330, s * 280, -90, s * 190, -40); traco(g, 56); g.beginPath(); g.moveTo(s * 170, -400); g.bezierCurveTo(s * 292, -330, s * 280, -90, s * 190, -40); traco(g, 38, C.ouro); }
      if (aba > 0.02) { const h = 190 * aba; g.beginPath(); g.moveTo(-205, -420); g.bezierCurveTo(-205, -420 - h * 1.25, 205, -420 - h * 1.25, 205, -420); g.closePath(); preenche(g, C.azulEsc, 11); }
      g.beginPath(); g.ellipse(0, -420, 205, 46, 0, 0, TAU); preenche(g, C.azulFundo, 11); return;
    }
    const b = incha * 12; g.beginPath(); g.moveTo(-205, -420); g.bezierCurveTo(-180, -375, 180, -375, 205, -420); g.bezierCurveTo(232 + b, -260, 226 + b, -120, 212, -40); g.quadraticCurveTo(205, 0, 160, 0); g.lineTo(-160, 0); g.quadraticCurveTo(-205, 0, -212, -40); g.bezierCurveTo(-226 - b, -120, -232 - b, -260, -205, -420); g.closePath(); preenche(g, '#4468C0', 11);
    com(g, () => { g.clip(); g.fillStyle = 'rgba(14,21,48,.16)'; g.fillRect(110, -460, 200, 480); });
    rr(g, -140, -215, 280, 180, 34); preenche(g, C.amarelo, 10); g.beginPath(); g.moveTo(-138, -160); g.lineTo(138, -160); traco(g, 8); rr(g, 40, -172, 26, 48, 10); preenche(g, C.branco, 6);
    g.beginPath(); g.moveTo(-178, -300); g.quadraticCurveTo(0, -262, 178, -300); traco(g, 5, C.ouro);
    if (aba < 0) { const h = 150 * -aba; g.beginPath(); g.moveTo(-207, -424); g.bezierCurveTo(-190, -478, 190, -478, 207, -424); g.bezierCurveTo(214, -424 + h * 1.15, -214, -424 + h * 1.15, -207, -424); g.closePath(); preenche(g, C.azulEsc, 11); if (aba < -0.7) { rr(g, -26, -355 - 14, 52, 60, 10); preenche(g, C.amarelo, 8); } }
  });
}
// ---------------------------------------------------------------- artes (também usadas como textura 3D)
function estrela(g, x, y, r, giro = 0) { const p = []; for (let i = 0; i < 10; i++) { const a = rad(giro - 90 + i * 36), q = i % 2 ? r * 0.48 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poli(g, p); }
function rotulo(g, cy = 330, cor = C.branco) { rr(g, 215, cy - 135, 470, 270, 26); preenche(g, cor, 14); rr(g, 237, cy - 113, 426, 226, 14); traco(g, 5, C.azul); texto(g, 'CADERNO', 450, cy - 22, 76, C.azul, { tit: true, al: 'center' }); g.beginPath(); g.moveTo(275, cy + 36); g.lineTo(625, cy + 36); g.moveTo(275, cy + 80); g.lineTo(625, cy + 80); traco(g, 5, C.azulClaro); }
function arteCapa(g, tipo, k = 1) {   // 800 × 1100; k = desenho progressivo
  g.save(); g.beginPath(); g.rect(0, 0, 800, 1100); g.clip(); const R = (i) => rnd(77, i);
  if (tipo === 'padrao') { g.fillStyle = C.azul; g.fillRect(0, 0, 800, 1100); g.beginPath(); g.moveTo(0, 800); g.bezierCurveTo(250, 640, 520, 900, 800, 700); g.lineTo(800, 1100); g.lineTo(0, 1100); g.closePath(); g.fillStyle = C.amarelo; g.fill(); traco(g, 13); g.beginPath(); g.moveTo(0, 910); g.bezierCurveTo(250, 750, 520, 1010, 800, 810); g.lineTo(800, 1100); g.lineTo(0, 1100); g.closePath(); g.fillStyle = C.azulEsc; g.fill(); traco(g, 13); rotulo(g, 340); }
  if (tipo === 'estrelas') { g.fillStyle = C.azulFundo; g.fillRect(0, 0, 800, 1100); const E = [[250, 150, 74], [600, 130, 52], [420, 640, 120], [700, 560, 62], [220, 560, 58], [640, 830, 84], [260, 860, 78], [470, 960, 48], [430, 110, 30], [150, 720, 30], [740, 700, 28], [740, 980, 40], [150, 1010, 40]]; E.forEach(([x, y, r], i) => { estrela(g, x, y, r, i * 23); preenche(g, i % 3 === 1 ? C.branco : C.amarelo, r > 45 ? 11 : 7); }); rotulo(g, 350); }
  if (tipo === 'escola') { g.fillStyle = C.amarelo; g.fillRect(0, 0, 800, 1100); const q = (i) => ease.s(clamp(k * 6 - i)), cor = C.azul, lw = 15;
    const arco = (cx, cy, a, b, a0 = 0, a1 = 360) => Array.from({ length: 41 }, (_, i) => { const z = rad(lerp(a0, a1, i / 40)); return [cx + Math.cos(z) * a, cy + Math.sin(z) * b]; });
    tracoProg(g, [[160, 1010], [160, 760], [330, 620], [500, 760], [500, 1010], [160, 1010]], q(0), lw, cor); tracoProg(g, [[285, 1010], [285, 860], [375, 860], [375, 1010]], q(1), lw, cor); tracoProg(g, [[330, 620], [330, 530], [410, 555], [330, 585]], q(1), lw, cor);
    tracoProg(g, arco(650, 640, 62, 62), q(2), lw, cor); for (let i = 0; i < 8; i++) { const z = rad(i * 45); tracoProg(g, [[650 + Math.cos(z) * 84, 640 + Math.sin(z) * 84], [650 + Math.cos(z) * 116, 640 + Math.sin(z) * 116]], q(3), lw, cor); }
    tracoProg(g, [[560, 1010], [640, 850], [720, 1010], [560, 1010]], q(4), lw, cor); tracoProg(g, [[640, 1010], [640, 1050]], q(5), lw, cor); tracoProg(g, [[130, 1050], [770, 1050]], q(5), lw, cor); tracoProg(g, arco(200, 590, 40, 26, 180, 360).concat(arco(265, 590, 30, 20, 180, 360)), q(3), lw, cor); rotulo(g, 330); }
  if (tipo === 'geo') { g.fillStyle = C.branco; g.fillRect(0, 0, 800, 1100); for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const x = 100 + c * 176, y = r * 184, n = (r * 3 + c * 5) % 6; g.fillStyle = [C.azul, C.amarelo, C.azulEsc, C.ouro, C.azulClaro, C.amarelo][n]; g.fillRect(x, y, 176, 184); g.fillStyle = [C.amarelo, C.azul, C.branco, C.azulEsc, C.branco, C.azulEsc][n]; g.beginPath(); if (n % 3 === 0) g.arc(x + 88, y + 92, 62, 0, TAU); else if (n % 3 === 1) { g.moveTo(x, y + 184); g.lineTo(x + 176, y + 184); g.lineTo(x + 176, y); g.closePath(); } else { g.moveTo(x, y); g.arc(x, y, 160, 0, Math.PI / 2); g.closePath(); } g.fill(); } rotulo(g, 368); }
  if (tipo === 'foguete') { g.fillStyle = C.azul; g.fillRect(0, 0, 800, 1100); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(120 + R(i) * 660, R(i + 50) * 1080, 5 + R(i + 90) * 9, 0, TAU); g.fillStyle = i % 2 ? C.amarelo : C.branco; g.fill(); }
    com(g, () => { g.translate(450, 800); g.rotate(rad(24)); poli(g, [[-38, 150], [0, 270], [38, 150]]); preenche(g, C.amarelo, 11); poli(g, [[-70, 60], [-140, 170], [-60, 140]]); preenche(g, C.ouro, 11); poli(g, [[70, 60], [140, 170], [60, 140]]); preenche(g, C.ouro, 11); g.beginPath(); g.moveTo(0, -240); g.bezierCurveTo(110, -120, 100, 60, 62, 150); g.lineTo(-62, 150); g.bezierCurveTo(-100, 60, -110, -120, 0, -240); g.closePath(); preenche(g, C.branco, 12); g.beginPath(); g.moveTo(0, -240); g.bezierCurveTo(52, -184, 74, -130, 84, -80); g.quadraticCurveTo(0, -50, -84, -80); g.bezierCurveTo(-74, -130, -52, -184, 0, -240); g.closePath(); preenche(g, C.amarelo, 12); g.beginPath(); g.arc(0, 10, 40, 0, TAU); preenche(g, C.azulClaro, 11); });
    com(g, () => { g.translate(665, 1000); g.beginPath(); g.arc(0, 0, 66, 0, TAU); preenche(g, C.ouro, 11); g.beginPath(); g.ellipse(0, 0, 112, 26, rad(-16), 0, TAU); traco(g, 13); }); g.beginPath(); g.arc(210, 620, 50, 0, TAU); preenche(g, C.amarelo, 11); rotulo(g, 330); }
  // lombada em fita (característica da brochura) e contorno
  g.fillStyle = tipo === 'padrao' || tipo === 'foguete' || tipo === 'estrelas' ? C.amarelo : C.azulEsc; g.fillRect(0, 0, 92, 1100); g.beginPath(); g.moveTo(92, 0); g.lineTo(92, 1100); traco(g, 10); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(16, 0, 16, 1100);
  g.restore(); g.beginPath(); g.rect(7, 7, 786, 1086); traco(g, 14);
}
// folha A4 de atividade (840 × 1188, proporção A4); conteúdo ilustrativo
function arteAtividade(g) {
  g.fillStyle = C.branco; g.fillRect(0, 0, 840, 1188);
  texto(g, 'Atividade', 60, 128, 92, C.azul, { tit: true }); texto(g, 'A4', 780, 124, 72, C.azul, { al: 'right' }); g.beginPath(); g.moveTo(60, 172); g.lineTo(780, 172); traco(g, 9, C.ouro);
  texto(g, 'Nome:', 60, 246, 44, C.tinta); g.beginPath(); g.moveTo(205, 248); g.lineTo(780, 248); traco(g, 4, C.azulClaro);
  texto(g, 'Pinte as formas', 60, 340, 50, C.tinta); g.beginPath(); g.arc(150, 470, 78, 0, TAU); preenche(g, C.amarelo, 9); poli(g, [[330, 548], [415, 392], [500, 548]]); preenche(g, C.azul, 9); g.beginPath(); g.rect(590, 394, 170, 152); preenche(g, C.branco, 9);
  texto(g, 'Complete o caminho', 60, 656, 50, C.tinta); g.setLineDash([20, 20]); g.beginPath(); g.moveTo(80, 760); for (let i = 1; i <= 60; i++) g.lineTo(80 + i * 10.6, 760 + Math.sin(i / 60 * TAU * 2.5) * 48); traco(g, 9, C.azul); g.setLineDash([]); estrela(g, 755, 762, 46, 10); preenche(g, C.amarelo, 8);
  texto(g, 'Desenhe sua família', 60, 896, 50, C.tinta); rr(g, 60, 926, 720, 200, 18); traco(g, 7, C.azulClaro); poli(g, [[120, 1100], [120, 1020], [180, 966], [240, 1020], [240, 1100]]); traco(g, 8, C.azul); g.beginPath(); g.arc(680, 1000, 36, 0, TAU); preenche(g, C.amarelo, 7);
  g.beginPath(); g.rect(5, 5, 830, 1178); traco(g, 10);
}
