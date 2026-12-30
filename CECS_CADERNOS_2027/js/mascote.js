// Mascote: o lápis da logo oficial, redesenhado em camadas vetoriais nas mesmas coordenadas (px da logo − (1250, 580)).
// Regras: nunca estica nem deforma; só gira, desloca, pisca, olha e sorri. O corpo fica sempre atrás do livro (como na logo).
const NEGRO = '#040303';
const grad = (g, x0, y0, x1, y1, ps) => { const r = g.createLinearGradient(x0, y0, x1, y1); ps.forEach(([k, c]) => r.addColorStop(k, c)); return r; };
function corpoLapis(g, { olhar = [0, 0], pisca = 0, sorriso = 0, base = 800 } = {}) {
  // corpo
  g.beginPath(); g.rect(61, 425, 418, base - 425); g.fillStyle = grad(g, 61, 0, 479, 0, [[0, '#F4A06C'], [0.2, '#F5D6B6'], [0.45, '#F2F1F2'], [0.62, '#F3E6DA'], [0.8, '#F5D3AE'], [1, '#F3A06C']]); g.fill();
  poli(g, [[61, base], [61, 425], [479, 425], [479, base]], false); traco(g, 12, NEGRO);
  // ponta: silhueta preta e três faixas de cor
  g.beginPath(); g.moveTo(270, 32); g.lineTo(484, 392); g.quadraticCurveTo(494, 416, 482, 428); g.quadraticCurveTo(440, 460, 376, 418); g.quadraticCurveTo(278, 500, 168, 416); g.quadraticCurveTo(104, 462, 60, 428); g.quadraticCurveTo(48, 414, 58, 394); g.closePath(); g.fillStyle = NEGRO; g.fill(); traco(g, 8, NEGRO);
  g.beginPath(); g.moveTo(186, 193); g.lineTo(221, 193); g.lineTo(168, 382); g.bezierCurveTo(152, 446, 72, 450, 64, 408); g.closePath(); g.fillStyle = grad(g, 80, 400, 210, 220, [[0, '#EC5BA0'], [1, '#EE8DBC']]); g.fill();
  g.beginPath(); g.moveTo(232, 192); g.lineTo(308, 192); g.lineTo(362, 392); g.bezierCurveTo(370, 466, 168, 468, 177, 392); g.closePath(); g.fillStyle = grad(g, 176, 0, 364, 0, [[0, '#5F9C77'], [0.3, '#74B28C'], [0.48, '#86C59E'], [0.66, '#70AF87'], [1, '#639F7A']]); g.fill();
  g.beginPath(); g.moveTo(320, 192); g.lineTo(357, 192); g.lineTo(476, 402); g.bezierCurveTo(480, 450, 390, 446, 378, 388); g.closePath(); g.fillStyle = grad(g, 360, 410, 440, 300, [[0, '#EA5A67'], [0.45, '#CF4E5D'], [1, '#A93D50']]); g.fill();
  poli(g, [[270, 50], [348, 180], [265, 178], [251, 86]]); g.fillStyle = '#3A3533'; g.fill();
  // olhos
  for (const [cx, cy] of [[164, 557], [371, 556]]) com(g, () => {
    g.beginPath(); g.ellipse(cx, cy, 53, 73, 0, 0, TAU); g.fillStyle = C.branco; g.fill(); g.save(); g.clip();
    const dx = olhar[0] * 17, dy = olhar[1] * 34; g.beginPath(); g.ellipse(cx + dx, cy + 27 + dy, 40, 50, 0, 0, TAU); g.fillStyle = NEGRO; g.fill();
    if (pisca > 0) { g.fillStyle = grad(g, 61, 0, 479, 0, [[0, '#F4A06C'], [0.2, '#F5D6B6'], [0.45, '#F2F1F2'], [0.62, '#F3E6DA'], [0.8, '#F5D3AE'], [1, '#F3A06C']]); const y = cy - 76 + pisca * 118; g.beginPath(); g.moveTo(cx - 70, cy - 90); g.lineTo(cx + 70, cy - 90); g.lineTo(cx + 70, y); g.quadraticCurveTo(cx, y + 24, cx - 70, y); g.closePath(); g.fill(); traco(g, 8, NEGRO); }
    g.restore(); g.beginPath(); g.ellipse(cx, cy, 53, 73, 0, 0, TAU); traco(g, 8, NEGRO);
  });
  // nariz e boca
  g.beginPath(); g.ellipse(270, 635, 32, 27, 0, 0, TAU); g.fillStyle = '#E73237'; g.fill(); traco(g, 8, NEGRO);
  const s = sorriso * 26; g.beginPath(); g.moveTo(190, 698); g.quadraticCurveTo(270, 742, 350, 696); g.quadraticCurveTo(328, 756 + s, 270, 757 + s); g.quadraticCurveTo(212, 756 + s, 190, 698); g.closePath(); g.fillStyle = '#E73237'; g.fill(); traco(g, 8, NEGRO);
  g.beginPath(); g.moveTo(175, 697); g.quadraticCurveTo(186, 697, 189, 690); g.moveTo(350, 689); g.quadraticCurveTo(353, 695, 362, 694); traco(g, 5, NEGRO);
}
// livro aberto da logo (em coordenadas do recorte do livro: desloca −370, +750)
let LETRAS = null;
function letrasCECS() {   // as letras C E C S são os próprios pixels da logo oficial (só o preto)
  if (LETRAS) return LETRAS; const c = document.createElement('canvas'); c.width = 380; c.height = 540; const g = c.getContext('2d'); g.drawImage(document.getElementById('logo'), 880 + 710, 1330 + 80, 380, 540, 0, 0, 380, 540);
  const im = g.getImageData(0, 0, 380, 540), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.max(d[i], d[i + 1]); d[i + 3] = clamp((190 - v) / 150) * 255; d[i] = d[i + 1] = d[i + 2] = 4; } g.putImageData(im, 0, 0); g.clearRect(330, 0, 50, 380); return (LETRAS = c);
}
function formaLivro(g, qual, k = 1) {
  g.save();
  if (qual === 'ret') { g.beginPath(); g.rect(260, 125, 264, 107); g.fillStyle = grad(g, 0, 125, 0, 232, [[0, '#1B97D9'], [0.55, '#2E68B4'], [1, '#403C90']]); }
  if (qual === 'circ') { g.beginPath(); g.arc(284, 301, 81, 0, TAU); g.fillStyle = grad(g, 0, 220, 0, 382, [[0, '#F58A31'], [0.55, '#E4552F'], [1, '#6E2D31']]); }
  if (qual === 'tri') { poli(g, [[364, 330], [450, 495], [270, 493]]); g.fillStyle = grad(g, 0, 330, 0, 495, [[0, '#E9A6C6'], [1, '#EC6AA7']]); }
  if (qual === 'quad') { g.beginPath(); g.rect(169, 473, 148, 140); g.fillStyle = grad(g, 0, 473, 0, 613, [[0, '#4DB97F'], [0.5, '#02944F'], [1, '#2A4A3C']]); }
  g.fill(); traco(g, 6, NEGRO); g.restore();
}
function livroLogo(g, { formas = ['quad', 'tri', 'circ', 'ret'], letras = true } = {}) {
  com(g, () => {
    g.translate(-370, 750);
    g.beginPath(); g.moveTo(50, 38); g.bezierCurveTo(190, 4, 400, 62, 570, 42); g.lineTo(570, 656); g.bezierCurveTo(400, 672, 220, 612, 50, 660); g.closePath(); g.fillStyle = grad(g, 50, 0, 570, 0, [[0, '#FFF792'], [0.33, '#FFF25A'], [0.48, '#FFE919'], [0.72, '#FFD525'], [0.76, '#F0B933'], [0.85, '#E6A136'], [1, '#DC8D40']]); g.fill(); traco(g, 12, NEGRO);
    g.beginPath(); g.moveTo(1170, 38); g.bezierCurveTo(1010, 10, 820, 62, 650, 42); g.lineTo(650, 656); g.bezierCurveTo(820, 668, 1010, 612, 1170, 660); g.closePath(); g.fillStyle = grad(g, 650, 0, 1170, 0, [[0, '#DC8D40'], [0.12, '#E9AA36'], [0.24, '#FFD524'], [0.45, '#FFE81A'], [0.6, '#FFEF47'], [1, '#FFF794']]); g.fill(); traco(g, 12, NEGRO);
    g.beginPath(); g.rect(570, 42, 80, 614); g.fillStyle = C.branco; g.fill(); traco(g, 12, NEGRO);
    [[94, 66], [146, 123], [334, 309], [386, 368], [568, 541], [618, 598]].forEach(([a, b]) => { g.beginPath(); g.moveTo(574, a); g.lineTo(646, b); traco(g, 8, NEGRO); });
    formas.forEach((f) => formaLivro(g, f)); if (letras) g.drawImage(letrasCECS(), 710, 80);
  });
}
const PELE = '#E1A47A';
function maoLivro(g, lado) {   // quatro dedos segurando a capa, como na logo
  const d = lado < 0 ? [[91, 214, 63, 27, 5], [84, 273, 68, 27, 3], [84, 331, 63, 27, -1], [85, 384, 50, 22, 0]] : [[1126, 217, 66, 27, -8], [1128, 275, 69, 27, -4], [1128, 334, 65, 27, -2], [1128, 387, 53, 22, -2]];
  com(g, () => { g.translate(-370, 750); d.forEach(([x, y, a, b, r]) => { g.beginPath(); g.ellipse(x, y, a, b + 3, rad(r), 0, TAU); g.fillStyle = PELE; g.fill(); traco(g, 13, NEGRO); }); });
}
// mão solta (mesma pele e traço da logo): 'aponta' ou 'acena'; desenhada em torno de (0,0), virada para cima
function maoSolta(g, x, y, giro, tipo) {
  com(g, () => {
    g.translate(x, y); g.rotate(rad(giro)); const dedo = (a, b, w, h, r) => { com(g, () => { g.translate(a, b); g.rotate(rad(r)); rr(g, -w / 2, -h, w, h + 20, w / 2); g.fillStyle = PELE; g.fill(); traco(g, 13, NEGRO); }); };
    if (tipo === 'aponta') { dedo(-34, -20, 50, 132, -3); g.beginPath(); g.ellipse(0, 30, 76, 70, 0, 0, TAU); g.fillStyle = PELE; g.fill(); traco(g, 13, NEGRO);[[16, -14, 40, 28], [30, 28, 42, 27], [22, 68, 38, 24]].forEach(([a, b, c, d]) => { g.beginPath(); g.ellipse(a, b, c, d, 0, 0, TAU); g.fillStyle = PELE; g.fill(); traco(g, 11, NEGRO); }); dedo(-58, 44, 44, 62, 38); }
    else { [[-54, -30, 42, 92, -20], [-16, -42, 44, 108, -6], [26, -40, 44, 104, 7], [62, -22, 40, 84, 21]].forEach((d) => dedo(...d)); dedo(-66, 48, 46, 84, -58); g.beginPath(); g.ellipse(2, 26, 82, 78, 0, 0, TAU); g.fillStyle = PELE; g.fill(); traco(g, 13, NEGRO); g.beginPath(); g.ellipse(0, 24, 74, 68, 0, 0, TAU); g.fillStyle = PELE; g.fill(); }
  });
}
// piscadas com semente: retorna 0..1
function piscada(t, seed = 1) { let p = 0; for (let i = 0; i < 24; i++) { const a = i * 2.3 + rnd(seed, i) * 1.5 + 0.9, d = t - a; if (d >= 0 && d < 0.2) p = Math.max(p, Math.sin(Math.PI * d / 0.2)); } return p; }
// mascote completo. (x, y) = centro da base do livro na tela; e = escala uniforme
function mascote(g, x, y, e, o = {}) {
  com(g, () => {
    g.translate(x, y); g.scale(e, e); g.rotate(rad(o.giro || 0)); g.translate(-240, -1410);
    com(g, () => { g.translate(270 + (o.corpoX || 0), 800 + (o.corpoY || 0)); g.rotate(rad(o.cabeca || 0)); g.translate(-270, -800); corpoLapis(g, { ...o, base: 1100 }); });
    livroLogo(g, o); if (o.maoE !== 'solta') maoLivro(g, -1); if (o.maoD !== 'solta') maoLivro(g, 1);
  });
}
