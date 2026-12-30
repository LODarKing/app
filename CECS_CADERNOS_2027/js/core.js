// Núcleo: canvas, matemática, easing, ruído com semente, texto animado, fundos e legendas.
// Contrato: window.seek(t) desenha o quadro do instante t. Nenhum estado passa de um quadro para outro.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const { W, H } = CFG, C = CFG.cor, EV = TL.ev, CENAS = {};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = {
  io: (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, o: (k) => 1 - Math.pow(1 - k, 3), i: (k) => k * k * k, o5: (k) => 1 - Math.pow(1 - k, 5),
  s: (k) => k * k * (3 - 2 * k),
  back: (k, c = 1.7) => 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2),        // passa do ponto e volta
  ant: (k, c = 1.3) => (c + 1) * k * k * k - c * k * k,                                     // antecipação
};
// mola amortecida 0→1 (t em segundos)
const mola = (t, f = 2.2, d = 6) => t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t);
const tremor = (t, f = 5, d = 7) => t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(2 * Math.PI * f * t);  // recuperação após impacto
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = (seed, i = 0) => mulberry32(seed * 7919 + i * 104729)();
// quadros-chave: kf(t, [[t0,v0],[t1,v1,ease],...])
function kf(t, ks) { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb, e = ease.io] = ks[i]; return lerp(va, vb, e((t - a) / (b - a))); } return ks[ks.length - 1][1]; }
const TAU = Math.PI * 2, rad = (g) => g * Math.PI / 180;
const fonte = (px, tit) => tit ? `400 ${px}px Caprasimo` : `800 ${px}px Archivo`;
function com(g, f) { g.save(); f(g); g.restore(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function poli(g, pts, fecha = true) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (fecha) g.closePath(); }
function traco(g, lw, cor = C.tinta) { g.lineWidth = lw; g.strokeStyle = cor; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
// linha que se desenha (0→1) ao longo de pontos
function tracoProg(g, pts, k, lw, cor, dash) {
  if (k <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let r = L * clamp(k); g.beginPath(); g.moveTo(...pts[0]); let fim = pts[0];
  for (let i = 0; i < seg.length && r > 0; i++) { const f = Math.min(1, r / seg[i]); fim = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; g.lineTo(...fim); r -= seg[i]; }
  if (dash) g.setLineDash(dash); traco(g, lw, cor); g.setLineDash([]); return fim;
}
function texto(g, s, x, y, px, cor, { tit = false, al = 'left', base = 'alphabetic', extr = 0, corExtr = C.tinta, borda = 0 } = {}) {
  g.font = fonte(px, tit); g.textAlign = al; g.textBaseline = base; g.lineJoin = 'round';
  if (extr) { g.fillStyle = corExtr; g.strokeStyle = corExtr; g.lineWidth = borda * 2; for (let d = extr; d >= 0; d -= 2) { if (borda) g.strokeText(s, x, y + d); g.fillText(s, x, y + d); } }
  g.fillStyle = cor; g.fillText(s, x, y);
}
// palavra que salta com mola a partir do canto de baixo; sai encolhendo para a própria linha de base
function salta(g, s, x, y, px, cor, t0, t, o = {}) {
  if (t < t0) return; const k = mola(t - t0, o.f || 2.5, o.d || 12), sai = o.t1 ? ease.i(prog(t, o.t1 - 0.22, o.t1)) : 0, e = k * (1 - sai); if (e <= 0.01) return;
  g.font = fonte(px, o.tit !== false); const w = g.measureText(s).width, ax = o.al === 'center' ? 0 : w * 0.25;
  com(g, () => { g.translate(x + ax, y); g.rotate(rad((1 - k) * (o.giro ?? -9))); g.scale(e, e); texto(g, s, -ax, 0, px, cor, { tit: o.tit !== false, extr: 10, borda: 7, ...o }); });
}
// ---------------------------------------------------------------- fundos (cores da logo; formas do livro da logo em tom sobre tom)
function formas(g, t, cor, par = 0) {
  const it = [['ret', 190, 420, 1.5, -12], ['circ', 900, 300, 1.6, 0], ['tri', 860, 1220, 1.7, 14], ['quad', 130, 1180, 1.3, 10], ['circ', 420, 1760, 1.2, 0], ['ret', 960, 1720, 1.1, 22], ['tri', 520, 90, 1, -20]];
  g.fillStyle = cor;
  it.forEach(([f, x, y, s, r], i) => com(g, () => {
    g.translate(x + Math.sin(t * 0.5 + i * 2) * 16 + par * (0.4 + (i % 3) * 0.3), y + Math.cos(t * 0.42 + i) * 18 - t * 5); g.rotate(rad(r + Math.sin(t * 0.35 + i) * 5)); g.scale(s, s);
    if (f === 'ret') g.fillRect(-120, -50, 240, 100); if (f === 'circ') { g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.fill(); } if (f === 'tri') { poli(g, [[0, -90], [95, 80], [-95, 80]]); g.fill(); } if (f === 'quad') g.fillRect(-75, -75, 150, 150);
  }));
}
function pauta(g, cor, margem, dy = 0) { g.strokeStyle = cor; g.lineWidth = 3; g.beginPath(); for (let y = 40 + ((dy % 72) + 72) % 72; y < H; y += 72) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); if (margem) { g.strokeStyle = margem; g.lineWidth = 5; g.beginPath(); g.moveTo(44, 0); g.lineTo(44, H); g.stroke(); } }
function fundoAzul(g, t, par = 0) { g.fillStyle = C.azul; g.fillRect(0, 0, W, H); formas(g, t, '#34529C', par); pauta(g, '#4566B4', '#D9B73A', -t * 6); }
function fundoAmarelo(g, t, cy = 1000) {
  const r = g.createRadialGradient(W / 2, cy, 80, W / 2, cy, 1150); r.addColorStop(0, C.amarelo); r.addColorStop(0.45, '#FFDC20'); r.addColorStop(1, C.ouro); g.fillStyle = r; g.fillRect(0, 0, W, H);
  formas(g, t, 'rgba(255,190,20,.42)'); pauta(g, 'rgba(236,170,10,.42)', 'rgba(57,89,166,.55)', -t * 6);
}
// ---------------------------------------------------------------- selos (únicos usos de verde e vermelho)
function selo(g, ok, x, y, r, t0, t, t1 = 1e9) {
  if (t < t0 || t >= t1) return; const k = mola(t - t0, 2.4, 9) * (1 - ease.i(prog(t, t1 - 0.2, t1)));
  com(g, () => {
    g.translate(x, y); g.rotate(rad((1 - k) * (ok ? -50 : 40))); g.scale(k, k); g.beginPath(); g.arc(0, r * 0.1, r, 0, TAU); g.fillStyle = C.tinta; g.fill(); traco(g, r * 0.2);
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = ok ? C.ok : C.erro; g.fill(); traco(g, r * 0.13);
    const d = prog(t, t0 + 0.08, t0 + 0.3);
    if (ok) tracoProg(g, [[-r * 0.46, r * 0.04], [-r * 0.12, r * 0.38], [r * 0.5, -r * 0.36]], d, r * 0.27, C.branco);
    else { tracoProg(g, [[-r * 0.38, -r * 0.38], [r * 0.38, r * 0.38]], d * 2, r * 0.27, C.branco); tracoProg(g, [[r * 0.38, -r * 0.38], [-r * 0.38, r * 0.38]], d * 2 - 1, r * 0.27, C.branco); }
  });
}
// etiqueta (como a de caderno), presa a um ponto da imagem
function etiqueta(g, s, x, y, px, t0, t, { ok = null, fundo = C.branco, cor = C.azulFundo, giro = -2, t1 = 1e9 } = {}) {
  if (t < t0 || t >= t1) return; const k = mola(t - t0, 2.2, 9) * (1 - ease.i(prog(t, t1 - 0.2, t1))); g.font = fonte(px); const w = g.measureText(s).width, r = px * 0.62, bw = w + px * 1.1 + (ok === null ? 0 : r * 2.1), bh = px * 1.75;
  com(g, () => {
    g.translate(x, y); g.rotate(rad(giro + (1 - k) * 14)); g.scale(k, k); rr(g, -bw / 2, -bh / 2 + 7, bw, bh, px * 0.32); g.fillStyle = C.tinta; g.fill(); traco(g, 6); rr(g, -bw / 2, -bh / 2, bw, bh, px * 0.32); g.fillStyle = fundo; g.fill(); traco(g, 6);
    texto(g, s, -bw / 2 + px * 0.55, px * 0.36, px, cor); if (ok !== null) selo(g, ok, bw / 2 - r * 1.45, 0, r, t0 + 0.12, t);
  });
}
// ---------------------------------------------------------------- legenda palavra por palavra (faixa segura acima dos botões das redes)
function legenda(g, t) {
  const l = TL.legendas.find((x) => t >= x.a && t < x.b); if (!l) return; let px = 54; const lh = 66, maxW = 930; g.font = fonte(px); { const w0 = g.measureText(l.ws.map((w) => w[0]).join(' ')).width * 1.04; if (w0 > maxW) { px = Math.floor(px * maxW / w0); g.font = fonte(px); } } const esp = g.measureText(' ').width * 1.6;
  const m = l.ws.map((w) => g.measureText(w[0]).width), tot = m.reduce((a, b) => a + b + esp, -esp); const lin = [[]];
  if (tot <= maxW + 40) l.ws.forEach((_, i) => lin[0].push(i));
  else { let best = 1, bd = 1e9; for (let i = 1; i < m.length; i++) { const a = m.slice(0, i).reduce((x, y) => x + y + esp, -esp), d = Math.abs(a - (tot - a)); if (d < bd) { bd = d; best = i; } } l.ws.forEach((_, i) => { if (i === best) lin.push([]); lin[lin.length - 1].push(i); }); }
  const lw = lin.map((q) => q.reduce((a, i) => a + m[i] + esp, -esp)), bw = Math.max(...lw) + 68, bh = lin.length * lh + 32, cy = 1484, k = ease.o(prog(t, l.a, l.a + 0.14));
  com(g, () => {
    g.translate(W / 2, cy + (1 - k) * 22); rr(g, -bw / 2, -bh / 2, bw, bh, 24); g.fillStyle = C.azulFundo; g.fill(); traco(g, 6);
    lin.forEach((q, r) => { let x = -lw[r] / 2; const y = -bh / 2 + 17 + lh * r + 51; q.forEach((i) => { const [w, a, , ch] = l.ws[i], e = t < a - 0.03 ? 0 : 1, p = e ? 1 + 0.035 * Math.exp(-(t - a) * 9) * (t >= a ? 1 : 0) : 1; com(g, () => { g.translate(x + m[i] / 2, y - 18); g.scale(p, p); texto(g, w, 0, 18, px, e ? (ch ? C.amarelo : C.branco) : (ch ? '#B4A53F' : '#93A3D0'), { al: 'center' }); }); x += m[i] + esp; }); });
  });
}
