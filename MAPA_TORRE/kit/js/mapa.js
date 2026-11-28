// Mapa ilustrado da Trilha da Bússola (Torre, Amontada-CE). Coordenadas locais em metros: x = leste, y = norte,
// origem na coordenada da largada (-3.36165, -39.81897). Norte verdadeiro para cima.
// Estrada: OpenStreetMap, ajustada à imagem aérea. Casas, árvores, cerca e plantação: traçadas sobre imagem aérea (aprox. ±2 m).
'use strict';
const CENA = {
  estrada: [[-140, 13.5], [-100, 13], [-60, 11], [-30, 9], [0, 8], [30, 9], [60, 13], [90, 19], [130, 27]],
  larguraEstrada: 12,
  entrada: [[6, 2], [7, -12], [8, -26]],       // entrada de cascalho até a casa
  patio: [-50, -5, 22, 8, 0],                  // pátio de cascalho em frente à casa A
  casas: [[-50, -22, 16, 22, 0, 0], [5.5, -36, 15, 24, 0, 1], [-6, -37.5, 8, 17, 0, 2]],
  cerca: [[[-64, 1.5], [1, 1.5]], [[12, 2], [70, 4]]],
  plantacao: [[14, -6], [36, -5], [58, -8], [64, -15], [60, -24], [46, -29], [30, -28], [20, -22], [26, -16], [42, -17], [50, -20], [44, -12], [24, -11]],
  // árvores: [x, y, raio]
  arvores: [[-56, 42, 5.5], [-51, 35, 5], [-46, 27, 5.5], [-48, 17, 4], [-100, 28, 10], [-70, 30, 2.5], [-30, 48, 1.8], [6, 40, 1.6], [85, 58, 2.5], [100, 57, 2.8], [63, 95, 1.8], [82, 80, 2.2], [80, 112, 2.5], [-75, 123, 2.5],
    [-38, -5, 3], [-38, -14, 3], [-37, -24, 3], [-22, -6, 2.5], [-14, -6, 2.5], [-6, -12, 3], [-11, -17, 3], [-30, -38, 3], [-40, -48, 3.5], [-56, -47, 3], [-62, -25, 3],
    [24, -45, 4], [34, -52, 4], [15, -58, 4], [-15, -50, 3], [19, -3, 2.3], [24, -2, 2.3], [28, -38, 3], [-25, -30, 3], [52, -40, 3], [70, -30, 2.5], [80, -10, 2.5], [-66, -10, 2.5]],
};

const MAPA = (() => {
  const MM = 300 / 25.4;          // pixels por milímetro (300 dpi)
  const ESC = 750;                // escala 1:750
  const K = (1000 / ESC) * MM;    // pixels por metro
  let J, X0, Y1, Wpx, Hpx;
  const P = (x, y) => [(x - X0) * K, (Y1 - y) * K];
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; const t = clamp(((px - ax) * dx + (py - ay) * dy) / L2); return Math.hypot(ax + t * dx - px, ay + t * dy - py); }
  function distPoli(px, py, pl) { let d = 1e9; for (let i = 0; i < pl.length - 1; i++) d = Math.min(d, distSeg(px, py, pl[i][0], pl[i][1], pl[i + 1][0], pl[i + 1][1])); return d; }
  function dentroRet(px, py, [cx, cy, w, h, a], m = 0) { const r = (-a * Math.PI) / 180, dx = px - cx, dy = py - cy, u = dx * Math.cos(r) - dy * Math.sin(r), v = dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(u) < w / 2 + m && Math.abs(v) < h / 2 + m; }
  function dentroElip(px, py, [cx, cy, rx, ry, a]) { const r = (-a * Math.PI) / 180, dx = px - cx, dy = py - cy, u = dx * Math.cos(r) - dy * Math.sin(r), v = dx * Math.sin(r) + dy * Math.cos(r); return (u * u) / (rx * rx) + (v * v) / (ry * ry) < 1; }

  function retPath(ctx, [cx, cy, w, h, a], ex = 0) {
    const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), hw = w / 2 + ex, hh = h / 2 + ex;
    const q = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([u, v]) => P(cx + u * c - v * s, cy + u * s + v * c));
    ctx.beginPath(); q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); return q;
  }
  const TELHA = [['#E2683A', '#C24F27', '#F08A5D'], ['#D9573B', '#B4432C', '#EC7B5E'], ['#E8803F', '#C8652A', '#F5A166']];
  function casa(ctx, c) {
    const [cx, cy, w, h, a, tc] = c, [cl, ce, cc] = TELHA[tc];
    // sombra
    ctx.save(); ctx.translate(1.1 * K, 1.4 * K); retPath(ctx, c); ctx.fillStyle = 'rgba(30,50,25,0.35)'; ctx.fill(); ctx.restore();
    // paredes visíveis (base clara) e telhado de quatro águas
    retPath(ctx, c, 0.35); ctx.fillStyle = '#FFF4E2'; ctx.fill(); ctx.lineWidth = 0.18 * K; ctx.strokeStyle = '#5A3424'; ctx.stroke();
    const r = (a * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r), long = w >= h, hw = w / 2, hh = h / 2;
    const L = (u, v) => P(cx + u * co - v * si, cy + u * si + v * co);
    const cumeA = long ? [-(hw - hh * 0.9), 0] : [0, -(hh - hw * 0.9)], cumeB = long ? [hw - hh * 0.9, 0] : [0, hh - hw * 0.9];
    const cant = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    // 4 águas: cada face com tom de luz (luz de noroeste)
    const faces = long
      ? [[cant[0], cant[1], cumeB, cumeA, ce], [cant[1], cant[2], cumeB, null, ce], [cant[2], cant[3], cumeA, cumeB, cl], [cant[3], cant[0], cumeA, null, cl]]
      : [[cant[0], cant[1], cumeA, null, ce], [cant[1], cant[2], cumeB, cumeA, ce], [cant[2], cant[3], cumeB, null, cl], [cant[3], cant[0], cumeA, cumeB, cl]];
    for (const [p1, p2, p3, p4, cor] of faces) {
      ctx.beginPath(); const pts = [p1, p2, p3, p4].filter(Boolean).map(([u, v]) => L(u, v));
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
    }
    // telhas (linhas finas paralelas ao beiral)
    ctx.save(); retPath(ctx, c); ctx.clip(); ctx.strokeStyle = 'rgba(90,40,20,0.22)'; ctx.lineWidth = 0.08 * K;
    for (let k = -Math.max(hw, hh); k < Math.max(hw, hh); k += 0.9) { const [ax, ay] = L(-hw, k), [bx, by] = L(hw, k); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
    ctx.restore();
    // cumeeira e arestas
    ctx.strokeStyle = cc; ctx.lineWidth = 0.28 * K; ctx.lineCap = 'round';
    const [ax, ay] = L(...cumeA), [bx, by] = L(...cumeB); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,40,20,0.55)'; ctx.lineWidth = 0.12 * K;
    for (const [u, v] of cant) { const [x, y] = L(u, v), [qx, qy] = L(...(long ? (u < 0 ? cumeA : cumeB) : (v < 0 ? cumeA : cumeB))); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(qx, qy); ctx.stroke(); }
    retPath(ctx, c); ctx.lineWidth = 0.22 * K; ctx.strokeStyle = '#5A3424'; ctx.stroke();
  }

  function render(canvas, dados, janela) {
    J = dados; [X0, Y1] = [janela.x0, janela.y1]; Wpx = canvas.width; Hpx = canvas.height;
    const ctx = canvas.getContext('2d'), rnd = mulberry32(919), RUA = CENA.estrada;
    const linha = (pl, w, cor, dash) => { ctx.beginPath(); pl.forEach(([x, y], i) => { const [X, Y] = P(x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.lineWidth = w * K; ctx.strokeStyle = cor; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash ? dash.map((d) => d * K) : []); ctx.stroke(); ctx.setLineDash([]); };
    const poli = (pl) => { ctx.beginPath(); pl.forEach(([x, y], i) => { const [X, Y] = P(x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); };
    const yEstrada = (x) => { for (let i = 0; i < RUA.length - 1; i++) if (x >= RUA[i][0] && x <= RUA[i + 1][0]) return lerp(RUA[i][1], RUA[i + 1][1], (x - RUA[i][0]) / (RUA[i + 1][0] - RUA[i][0])); return RUA[0][1]; };
    // chão: pasto seco (palha) ao norte da estrada; terreiro com mais sombra ao sul
    ctx.fillStyle = '#E6D49A'; ctx.fillRect(0, 0, Wpx, Hpx);
    { const [, ys] = P(0, 2); ctx.fillStyle = '#DCC690'; ctx.fillRect(0, ys, Wpx, Hpx - ys); }
    for (let i = 0; i < 320; i++) { const x = rnd() * Wpx, y = rnd() * Hpx, r = (4 + rnd() * 11) * K; ctx.fillStyle = ['rgba(205,186,120,0.45)', 'rgba(240,226,170,0.5)', 'rgba(196,196,128,0.35)'][Math.floor(rnd() * 3)]; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.65, rnd() * 3, 0, 7); ctx.fill(); }
    // tufos de capim
    ctx.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * Wpx, y = rnd() * Hpx, h = (0.5 + rnd() * 0.6) * K; ctx.strokeStyle = rnd() < 0.5 ? 'rgba(168,140,72,0.55)' : 'rgba(150,150,80,0.5)'; ctx.lineWidth = 0.12 * K;
      ctx.beginPath(); for (const a of [-0.5, 0, 0.5]) { ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * h, y - Math.cos(a) * h); } ctx.stroke();
    }
    // estrada de terra: borda, leito e trilhos de pneu
    linha(RUA, CENA.larguraEstrada + 1.2, '#C29D6E'); linha(RUA, CENA.larguraEstrada, '#E9D2A8');
    for (const off of [-2.2, -0.8, 0.8, 2.2]) linha(RUA.map(([x, y]) => [x, y + off]), 0.45, 'rgba(176,138,96,0.55)');
    for (let i = 0; i < 700; i++) { const x = X0 + rnd() * (Wpx / K), y = yEstrada(x) + (rnd() - 0.5) * CENA.larguraEstrada * 0.9, [X, Y] = P(x, y); ctx.fillStyle = rnd() < 0.5 ? 'rgba(150,110,70,0.5)' : 'rgba(255,245,220,0.6)'; ctx.fillRect(X, Y, 3, 3); }
    // entrada, pátio e plantação
    linha(CENA.entrada, 7, '#EDE4CF');
    retPath(ctx, CENA.patio); ctx.fillStyle = '#EDE4CF'; ctx.fill();
    poli(CENA.plantacao); ctx.fillStyle = '#7FB04E'; ctx.fill(); ctx.lineWidth = 0.4 * K; ctx.strokeStyle = '#4E7F2E'; ctx.stroke();
    ctx.save(); poli(CENA.plantacao); ctx.clip(); ctx.strokeStyle = 'rgba(60,110,40,0.55)'; ctx.lineWidth = 0.25 * K;
    for (let y = -32; y < 0; y += 1.4) { const [ax, ay] = P(10, y), [bx, by] = P(70, y + 4); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); } ctx.restore();
    // cerca de arame (estacas)
    for (const c of CENA.cerca) { linha(c, 0.15, '#6B5A45'); const [a, b] = c, L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += 2.5) { const [X, Y] = P(lerp(a[0], b[0], t / L), lerp(a[1], b[1], t / L)); ctx.fillStyle = '#5A4632'; ctx.fillRect(X - 0.2 * K, Y - 0.2 * K, 0.4 * K, 0.4 * K); } }
    for (const c of CENA.casas) casa(ctx, c);
    // árvores (traçadas) + moitas espalhadas no pasto, longe do caminho das crianças
    const caminho = J.pontos.map((p) => [p.x, p.y]);
    const arv = CENA.arvores.map(([x, y, r], i) => [x, y, r, i]);
    const R = mulberry32(5151);
    for (let i = 0; i < 260; i++) {
      const x = X0 - 5 + R() * (Wpx / K + 10), y = Y1 + 5 - R() * (Hpx / K + 10), r = 0.7 + R() * 0.9;
      if (Math.abs(y - yEstrada(x)) < CENA.larguraEstrada / 2 + 1.5 || distPoli(x, y, caminho) < 3.5 || CENA.casas.some((c) => dentroRet(x, y, c, 1.5))) continue;
      if (y < 2 && R() < 0.6) continue;
      arv.push([x, y, r, 1000 + i]);
    }
    arv.sort((a, b) => b[1] - a[1]);
    for (const [x, y, r, k] of arv) {
      const pequena = r < 2, sp = pequena ? COPAS.folhosas[6 + (k % 6)] : COPAS.folhosas[k % COPAS.folhosas.length], [X, Y] = P(x, y);
      ctx.globalAlpha = 0.4; COPAS.sombra(ctx, sp, X + 0.8 * K, Y + 1.1 * K, r * K); ctx.globalAlpha = 1; COPAS.desenha(ctx, sp, X, Y, r * K);
    }
    // pegadas de um ponto ao outro
    const pe = (x, y, ang, esq) => {
      const [X, Y] = P(x, y); ctx.save(); ctx.translate(X, Y); ctx.rotate(-ang); ctx.scale(K / 6.5, K / 6.5); if (esq) ctx.scale(-1, 1);
      ctx.fillStyle = '#5B3A22';
      ctx.beginPath(); ctx.ellipse(0, 2.5, 2.3, 4.2, 0.12, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.2, 8.4, 1.8, 2.1, 0, 0, 7); ctx.fill();
      for (const [dx, dy, r] of [[-2.4, 12.2, 0.9], [-0.9, 13.1, 0.8], [0.6, 13.2, 0.75], [1.9, 12.6, 0.65], [2.9, 11.6, 0.55]]) { ctx.beginPath(); ctx.arc(dx * 0.85 + 0.6, dy * 0.95 - 1.2, r * 1.1, 0, 7); ctx.fill(); }
      ctx.restore();
    };
    for (let i = 0; i < J.pontos.length - 1; i++) {
      const a = J.pontos[i], b = J.pontos[i + 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ang = Math.atan2(dy, dx) - Math.PI / 2;
      const ini = 4.2, fim = L - 4.4, n = Math.max(1, Math.floor((fim - ini) / 2.9));
      for (let k = 0; k <= n; k++) { const t = ini + (k * (fim - ini)) / n, lado = k % 2 ? 1 : -1; pe(a.x + ux * t - uy * 0.55 * lado, a.y + uy * t + ux * 0.55 * lado, ang, lado > 0); }
    }
  }
  return { render, P: (x, y) => P(x, y), K, ESC, MM, CENA };
})();
