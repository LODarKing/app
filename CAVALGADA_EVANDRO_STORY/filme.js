// Filme = função pura do tempo: window.seek(t) desenha o quadro do instante t (async só para decodificar o quadro do vídeo).
const COR = { laranja: '#FF6A13', laranjaEsc: '#D94A00', ciano: '#00B59C', cianoEsc: '#007F72', creme: '#FFEEDA', tinta: '#0C2623' };
const W = 1080, H = 1920, B = TL.beat, cv = document.getElementById('c'), x = cv.getContext('2d');
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const p = (t, a, d) => cl((t - a) / d);                         // progresso 0..1
const sai = (k) => 1 - (1 - k) ** 4, entra = (k) => k ** 3;     // desacelera / acelera
const mola = (k) => k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(9.5 * k) * (1 - k);
const trote = (t) => Math.abs(Math.sin(Math.PI * t / B));       // sobe e desce do trote, na batida
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const IMG = {}, carrega = async (n, src) => { const i = new Image(); i.src = src; await i.decode(); IMG[n] = i; };
const cache = new Map();
async function quadro(n) { // quadro do vídeo original (1..167) ou recorte mNNN
  if (!cache.has(n)) { const i = new Image(); i.src = `assets/video/${n}`; cache.set(n, i.decode().then(() => i)); if (cache.size > 12) cache.delete(cache.keys().next().value); }
  return cache.get(n);
}
const clipe = (d, n) => quadro(`../${d}/${String(cl(Math.round(n), 1, d === 'clipa' ? 163 : 271)).padStart(3, '0')}.jpg`);
const nq = (n) => String(cl(Math.round(n), 1, 167)).padStart(3, '0');

// ---------- textura de impressão (tinta falhada) ----------
const falha = novo(1080, 1080);
{ const r = mulberry32(41), c = falha.getContext('2d');
  for (let i = 0; i < 2600; i++) { const s = r() ** 5 * 4.5 + .7; c.globalAlpha = .35 + r() * .6; c.beginPath(); c.ellipse(r() * 1080, r() * 1080, s * (1 + r() * 2.2), s * .6, .1, 0, 7); c.fill(); }
  for (let i = 0; i < 70; i++) { c.globalAlpha = .25 + r() * .3; c.fillRect(r() * 1080, r() * 1080, 30 + r() * 150, 1 + r() * 1.6); } }

// ---------- letras de madeira ----------
const letras = {};
function tipo(txt, cor) { // cada letra vira um carimbo próprio, na altura das maiúsculas
  const k = txt + cor; if (letras[k]) return letras[k];
  const F = 400, m = novo(8, 8).getContext('2d'); m.font = `${F}px Titulo`; let X = 0; const out = [];
  [...txt].forEach((ch, i) => {
    const mt = m.measureText(ch), w = mt.width;
    if (ch !== ' ') {
      const c = novo(Math.ceil(w) + 40, 460), g = c.getContext('2d'); g.font = `${F}px Titulo`; g.textBaseline = 'alphabetic'; g.fillStyle = cor;
      g.fillText(ch, 20, 400); g.globalCompositeOperation = 'destination-out'; g.drawImage(falha, -((i * 137) % 500), -((i * 211) % 500));
      out.push({ c, X: X - 20, w });
    }
    X += w * .985;
  });
  const cap = m.measureText('H').actualBoundingBoxAscent, acento = Math.max(cap, m.measureText(txt).actualBoundingBoxAscent);
  return letras[k] = { out, larg: X, cap, acento };
}
// texto preenchendo a caixa (cx, topo das maiúsculas, largura, altura); anim(i) -> {y,s,r} por letra
function madeira(txt, cx, y, w, h, cor, anim, sombra) {
  const passo = (c, dx, dy) => { const T = tipo(txt, c), sx = w / T.larg, sy = h / T.cap;
    T.out.forEach((l, i) => { const a = anim ? anim(i) : null; if (a && a.s <= 0) return;
      const mx = cx - w / 2 + (l.X + 20 + l.w / 2) * sx + dx, my = y + h + dy + (a?.y || 0);
      x.save(); x.translate(mx, my); if (a?.r) x.rotate(a.r); x.scale(sx * (a?.s ?? 1), sy * (a?.sy ?? a?.s ?? 1)); x.drawImage(l.c, -20 - l.w / 2, -400); x.restore(); }); };
  if (sombra) passo(sombra[0], sombra[1], sombra[2]); passo(cor, 0, 0);
}
function tabua(txt, cx, cy, w, h, rot, corT, corL, k, seed = 5) { // tábua cortada na goiva com texto; k = carimbada 0..1
  if (k <= 0) return; const s = lerp(1.9, 1, sai(cl(k * 1.6))) , r = mulberry32(seed);
  x.save(); x.translate(cx, cy); x.rotate(rot + (1 - sai(k)) * .1); x.scale(s, s);
  const borda = (dx, dy, c) => { const q = mulberry32(seed); x.fillStyle = c; x.beginPath(); const n = 12;
    for (let i = 0; i <= n; i++) x.lineTo(-w / 2 + w * i / n + dx, -h / 2 + (q() - .5) * 11 + dy); x.lineTo(w / 2 + 12 + dx, dy + (q() - .5) * 14);
    for (let i = n; i >= 0; i--) x.lineTo(-w / 2 + w * i / n + dx, h / 2 + (q() - .5) * 11 + dy); x.lineTo(-w / 2 - 12 + dx, dy + (q() - .5) * 14); x.fill(); };
  borda(12, 14, COR.tinta); borda(0, 0, corT);
  const T = tipo(txt, corL), ex = (T.acento - T.cap) / T.cap, hh = h * .56 / (1 + ex * .5);
  madeira(txt, 0, -hh / 2 + hh * ex * .35, w - 90, hh, corL); x.restore();
}

// ---------- ferradura ----------
function ferraduraPath(c, r) { // contorno externo
  c.moveTo(-.62 * r, 1.02 * r); c.bezierCurveTo(-1.25 * r, .1 * r, -1.02 * r, -1.02 * r, 0, -1.02 * r); c.bezierCurveTo(1.02 * r, -1.02 * r, 1.25 * r, .1 * r, .62 * r, 1.02 * r); }
function miolo(c, r) { c.moveTo(-.3 * r, 1.02 * r); c.bezierCurveTo(-.82 * r, .1 * r, -.62 * r, -.62 * r, 0, -.62 * r); c.bezierCurveTo(.62 * r, -.62 * r, .82 * r, .1 * r, .3 * r, 1.02 * r); }
function ferradura(cx, cy, r, rot, cor, furo) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = cor; x.beginPath(); ferraduraPath(x, r); x.lineTo(.3 * r, 1.02 * r);
  x.bezierCurveTo(.82 * r, .1 * r, .62 * r, -.62 * r, 0, -.62 * r); x.bezierCurveTo(-.62 * r, -.62 * r, -.82 * r, .1 * r, -.3 * r, 1.02 * r); x.closePath(); x.fill();
  x.fillStyle = furo; for (const s of [-1, 1]) for (const [a, b, g] of [[.4, -.76, .5], [.72, -.42, 1.05], [.82, .02, 1.5], [.7, .44, 1.85]]) { x.save(); x.translate(s * a * r, b * r); x.rotate(s * g); x.fillRect(-.065 * r, -.03 * r, .13 * r, .06 * r); x.restore(); }
  x.restore();
}
// cena nova entra por dentro da ferradura, que passa pela câmera; k 0..1
async function peloCasco(k, cor, cena) {
  if (k <= 0) return; if (k >= 1) return cena();
  const r = 90 + 3300 * k ** 2.6 + 330 * sai(cl(k * 2.5)), cx = 540, cy = 960, rot = lerp(-.5, .12, k);
  x.save(); x.beginPath(); x.save(); x.translate(cx, cy); x.rotate(rot); miolo(x, r * 1.03); x.closePath(); x.restore(); x.clip(); await cena(); x.restore();
  ferradura(cx, cy, r, rot, cor, COR.tinta);
}

// ---------- fundos ----------
function raios(cx, cy, r0, r1, n, giro, cor, larg = .5) { x.fillStyle = cor; for (let i = 0; i < n; i++) { const a = giro + i / n * Math.PI * 2, q = Math.PI / n * larg, m = i % 2 ? .82 : 1;
  x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a - q) * r1 * m, cy + Math.sin(a - q) * r1 * m); x.lineTo(cx + Math.cos(a + q) * r1 * m, cy + Math.sin(a + q) * r1 * m); x.fill(); } }
const tintas = {};
function xilo(n, cor) { const k = n + cor; if (!tintas[k]) { const i = IMG[n], c = novo(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); tintas[k] = c; } return tintas[k]; }
function img(i, cx, cy, s, rot = 0, ax = .5, ay = .5) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.drawImage(i, -i.width * ax, -i.height * ay); x.restore(); }
function chapa(cor) { x.fillStyle = cor; x.fillRect(-60, -60, W + 120, H + 120); }

// ================= CENAS (t = tempo global) =================
const tabuas = novo(W, H);
async function titulo(t) {
  const n = nq(1 + t * 30), L = 'CAVALGADA';
  const letra = (i) => { const k = p(t, i * B / 4 - .1, .3); return { s: k <= 0 ? 0 : 1, sy: k <= 0 ? 0 : mola(k), y: 0, r: 0 }; };
  if (t < 4 * B) {
    const cai = p(t, 4 * B - .36, .36), fundo = () => { chapa(COR.laranja); img(xilo('xilo3', COR.laranjaEsc), 540 - t * 22, 640, 1.55 + t * .05, 0, .55, .28); raiosSol(t); };
    if (cai <= 0) fundo(); else { // tábuas do fundo despencam e revelam a rua atrás dele
      const c = tabuas.getContext('2d'); fundo(); c.drawImage(cv, 0, 0); img(await quadro(`${n}.jpg`), 540, 960, 1);
      for (let i = 0; i < 6; i++) { const f = entra(p(t, 4 * B - .36 + ((i * 5) % 6) * .02, .25)); if (f >= 1) continue; x.save(); x.translate(i * 180 + 90, f * 2100); x.rotate(f * (i % 2 ? .1 : -.1)); x.drawImage(tabuas, i * 180, 0, 180, H, -90, 0, 181, H); x.restore(); }
    }
    madeira(L, 540, 412, 1000, 318, COR.creme, letra, [COR.tinta, 9, 10]); tabua('HOJE TEVE', 540, 318, 620, 132, -.025, COR.ciano, COR.creme, 1, 12);
    const z = 1 + .02 * trote(t) * cl((4 * B - .36 - t) * 4); img(await quadro(`m${n}.webp`), 540, 1920, z, 0, .5, 1);
  } else {
    const q = await quadro(`${n}.jpg`), k = sai(p(t, 4 * B, .4)), z = lerp(1, 1.05, k);
    img(q, 540, 960, z);
    const j = (i) => ({ y: -14 * Math.max(0, Math.sin((t - 4 * B) / B * Math.PI - i * .55)) * cl(3.6 - t, 0, 1), s: 1 });
    madeira(L, 540, lerp(412, 372, k), 1000, lerp(318, 205, k), COR.laranja, j, [COR.tinta, 9, 10]); tabua('HOJE TEVE', 540, lerp(318, 292, k), 620, lerp(132, 118, k), -.025, COR.ciano, COR.creme, 1, 12);
    tabua('DO EVANDRO', 540, 1530, 900, 212, -.05, COR.ciano, COR.creme, p(t, 5 * B - .06, .3), 9);
  }
}
function raiosSol(t) { raios(540, 900, 300, 1500, 26, Math.floor(t / (B / 2)) * .06, 'rgba(255,146,60,.55)', .55); }

function chao(y, cor, k) { const r = mulberry32(91), g = lerp(H + 40, y, k); for (const [d, c] of [[-16, COR.tinta], [0, cor]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 18; i++) x.lineTo(i * 60, g + d + (r() - .5) * 18); x.lineTo(W, H); x.fill(); } }
async function chapeu(t) {
  const u = t - 8 * B, k = sai(cl(u / 1.875)), b = trote(u) * 16;
  chapa(COR.ciano); img(xilo('xilo3', COR.tinta), 540 + 40 - u * 45, 960 - b * .4, 1.42 + .05 * k, .02, .52, .5);
  madeira('CHAPÉU', 540, 335, 990, 370, COR.laranja, (i) => { const q = mola(p(t, 8 * B + .02 + i * .045, .42)); return { s: 1, y: (1 - q) * 520, r: (1 - q) * .25 * (i % 2 ? 1 : -1) }; }, [COR.tinta, 10, 12]);
  const e = mola(p(t, 8 * B - .12, .5)); img(IMG.chapeu, 540 + (1 - e) * -500, 1800 + (1 - e) * 500 - b, lerp(1.04, 1.12, k), lerp(-.02, .015, k), .45, 1);
  chao(1735, COR.laranja, sai(p(t, 8 * B - .1, .3)));
  tabua('NA CABEÇA', 540, 1545, 880, 206, .045, COR.creme, COR.tinta, p(t, 10 * B - .06, .3), 21);
}

function tira(src, sx, sy, sw, y, h, dx, u) { const s = W / sw, z = 1.06 + u * .03; x.save(); x.beginPath(); x.rect(0, y, W, h); x.clip(); x.translate(540 + dx, y + h / 2); x.scale(s * z, s * z); x.drawImage(src, -(sx + sw / 2) - u * 14, -(sy + h / s / 2)); x.restore(); }
async function cavalo(t, abre = 0) {
  const u = t - 12 * B, a = 1 - sai(p(t, 12 * B - .1, .3)), c = 1 - sai(p(t, 12.5 * B - .1, .3)), g = entra(abre) * 1100, b = trote(u) * 14;
  x.save(); x.translate(-g, 0); if (t > 12 * B - .1) { x.fillStyle = COR.creme; x.fillRect(a * 1100, 0, W, 962); tira(await clipe('clipa', 2 + Math.max(0, u) * 21), 20, 700, 1040, 0, 962, a * 1100 - b * .3, u); }
  madeira('CAVALO', 540 + a * 1100, 700 - b * 1.4, 960, 330, COR.creme, null, [COR.tinta, 10, 12]); x.restore();
  x.save(); x.translate(g, 0); if (t > 12.5 * B - .1) { x.fillStyle = COR.creme; x.fillRect(-c * 1100, 960, W, 960); tira(IMG.foto3, 640, 210, 525, 962, 958, -c * 1100 + b * .3, u); }
  x.restore();
  if (t > 12 * B && g < 5) madeira('CAVALO', 540 + a * 1100, 700 - b * 1.4, 960, 330, COR.creme, null, [COR.tinta, 10, 12]);
  x.save(); x.translate(g, 0); tabua('NA RUA', 540, 1500, 760, 240, -.045, COR.laranja, COR.creme, p(t, 14 * B - .06, .3), 33); x.restore();
}

async function estrada(t) {
  const u = t - 16 * B, m = t < 18 * B; // plano 1: a estrada e o céu; plano 2: a tropa vindo atrás
  const q = m ? await clipe('clipa', 62 + u * 30) : await clipe('clipb', 62 + (t - 18 * B) * 30);
  img(q, 540, 960, m ? 1.03 + u * .05 : lerp(1.16, 1.04, sai(p(t, 18 * B, .6))));
  if (m) madeira('SOL', 540, 300 - trote(u) * 12, 800, 520, COR.laranja, (i) => { const k = mola(p(t, 16 * B + i * B / 4, .4)); return { s: k <= 0 ? 0 : 1, sy: k, y: 0 }; }, [COR.tinta, 11, 13]);
  tabua('NA ESTRADA', 540, m ? 1540 : 360, 900, 210, -.04, COR.ciano, COR.creme, m ? p(t, 17 * B - .06, .3) : p(t, 18 * B - .04, .3), 71);
}

async function amigo(t) {
  const u = t - 20 * B, b = trote(u) * 15, k = cl(u / 1.875);
  chapa(COR.laranja); img(xilo('xilo1', COR.laranjaEsc), 540 + 60 - u * 40, 960, 1.4, 0, .5, .5);
  const s = mola(p(t, 20 * B - .05, .5)); x.fillStyle = COR.ciano; x.beginPath(); x.arc(540, 960, 505 * s, 0, 7); x.fill(); raios(540, 960, 540 * s, 700 * s, 30, Math.floor(u / (B / 2)) * .105, COR.ciano, .5);
  madeira('AMIGO', 540, 262, 980, 350, COR.creme, (i) => { const q = mola(p(t, 20 * B + i * .05, .42)); return { s: 1, y: (1 - q) * 480, r: 0 }; }, [COR.tinta, 10, 12]);
  const e = mola(p(t, 20 * B, .5)); img(IMG.amigo, 540, 1838 - b * .8 + (1 - e) * 1300, lerp(.915, .945, k), lerp(.008, -.008, k), .5, 1);
  chao(1735, COR.ciano, sai(p(t, 20 * B - .1, .3)));
  tabua('DO LADO', 540, 1548, 800, 206, .045, COR.ciano, COR.creme, p(t, 22 * B - .06, .3), 47);
}

async function prosa(t) {
  const u = t - 24 * B, b = trote(u) * 13, k = cl(u / 1.875), g = sai(p(t, 24 * B - .12, .36));
  x.save(); x.translate((1 - g) * -1140, 0); x.beginPath(); x.rect(0, 0, W, H); x.clip();
  chapa(COR.ciano); img(xilo('xilo5', COR.cianoEsc), 540 - 30 + u * 34, 900, 1.45); const s = mola(p(t, 24 * B, .5));
  x.fillStyle = COR.laranja; x.beginPath(); x.arc(540, 960, 500 * s, 0, 7); x.fill(); raios(540, 960, 535 * s, 690 * s, 30, -Math.floor(u / (B / 2)) * .105, COR.laranja, .5);
  madeira('PROSA', 540, 262, 980, 350, COR.creme, (i) => { const q = mola(p(t, 24 * B + .04 + i * .05, .42)); return { s: 1, y: (1 - q) * 480, r: 0 }; }, [COR.tinta, 10, 12]);
  img(IMG.prosa, 540, 2090 - b, lerp(1.215, 1.245, k), lerp(-.006, .006, k), .5, 1);
  chao(1652, COR.laranja, 1); tabua('BOA', 540, 1545, 560, 206, -.045, COR.creme, COR.tinta, p(t, 26 * B - .06, .3), 83); x.restore();
}

async function lugar(t) {
  const u = t - 28 * B, k = sai(p(t, 28 * B - .08, .42));
  x.save(); x.translate(0, (1 - k) * 1980); img(await quadro(`${nq(86 + u * 30)}.jpg`), 540, 960, lerp(1.16, 1.02, cl(u / 1.875)));
  x.restore();
  tabua('BUENOS', 300, 1530, 540, 196, -.05, COR.laranja, COR.creme, p(t, 29 * B - .06, .3), 52);
  tabua('AIRES', 806, 1512, 440, 196, .035, COR.ciano, COR.creme, p(t, 30 * B - .06, .3), 63);
}

async function final(t) {
  const u = t - 32 * B, b = trote(u) * (t < 38 * B ? 11 : 0);
  chapa(COR.creme);
  const s = mola(p(t, 32 * B - .1, .6)), sy = lerp(1500, 900, s);
  raios(540, sy, 470, 1500, 32, Math.floor(u / (B / 2)) * .05, '#FFD3A6', .55);
  x.fillStyle = COR.laranja; x.beginPath(); x.arc(540, sy, 480, 0, 7); x.fill();
  madeira('OBRIGADO', 540, 262, 960, 215, COR.laranja, (i) => { const q = p(t, 32 * B + i * B / 8, .3); return { s: q <= 0 ? 0 : lerp(1.8, 1, sai(q)), y: 0, r: (1 - sai(q)) * .2 }; }, [COR.tinta, 7, 8]);
  const e = mola(p(t, 32.5 * B - .05, .5)); img(IMG.turma, 540 + 12, 1762 + (1 - e) * 1500 - b, .95, 0, .53, 1);
  tabua('BUENOS AIRES', 540, 566, 700, 150, -.035, COR.ciano, COR.creme, p(t, 34 * B - .06, .3), 9);
  // chão: faixa ciano na frente das pernas; a área de baixo fica livre para a assinatura
  const g = sai(p(t, 32 * B, .4)), gy = lerp(2000, 1235, g), r = mulberry32(77);
  x.fillStyle = COR.tinta; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 18; i++) x.lineTo(i * 60, gy - 12 + (r() - .5) * 16); x.lineTo(W, H); x.fill();
  x.fillStyle = COR.ciano; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 18; i++) x.lineTo(i * 60, gy + 6 + (r() - .5) * 14); x.lineTo(W, H); x.fill();
  madeira('CAVALGADA DO EVANDRO', 540, gy + 52, 900, 80, COR.creme, (i) => { const q = p(t, 36 * B + i * .015, .25); return { s: q <= 0 ? 0 : 1, sy: mola(q), y: 0 }; });
  // rastro de ferraduras embaixo do nome, de batida em batida
  for (let i = 0; i < 7; i++) { const q = p(t, 35 * B + i * B / 2, .16); if (q > 0) ferradura(150 + i * 130, 1432 + (i % 2 ? 22 : -8), 30 * lerp(2, 1, sai(q)), Math.PI / 2 + .1, COR.cianoEsc, COR.ciano); }
}

async function desenha(t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  const D = .34; // tremida curta na carimbada
  const f = [4, 5, 10, 14, 17, 18, 22, 26, 29, 30, 34].map((b) => t - b * B).find((d) => d >= 0 && d < .16); if (f !== undefined) { const a = (1 - f / .16) * 9; x.translate(Math.sin(f * 150) * a, Math.cos(f * 130) * a); }
  if (t < 8 * B) { await titulo(t); await peloCasco(p(t, 8 * B - D, D), COR.laranja, () => chapeu(t)); }
  else if (t < 12 * B) { await chapeu(t); if (t > 12 * B - .1) await cavalo(t); }
  else if (t < 12.5 * B + .2) { await chapeu(t); await cavalo(t); }
  else if (t < 16 * B + .1) { const k = p(t, 16 * B - .2, .3); if (k > 0) await estrada(t); await cavalo(t, k); }
  else if (t < 20 * B) { await estrada(t); await peloCasco(p(t, 20 * B - D, D), COR.laranja, () => amigo(t)); }
  else if (t < 24 * B + .24) { await amigo(t); if (t > 24 * B - .12) await prosa(t); }
  else if (t < 28 * B + .36) { await prosa(t); if (t > 28 * B - .08) await lugar(t); }
  else if (t < 32 * B) { await lugar(t); await peloCasco(p(t, 32 * B - D, D), COR.ciano, () => final(t)); }
  else await final(t);
}
window.seek = async (t) => { await desenha(cl(t, 0, TL.dur)); };
window.png = (tp = 'image/png', q) => cv.toDataURL(tp, q);
window.ready = (async () => {
  await Promise.all([document.fonts.load('40px Titulo', 'CAVALGÉÇ')]);
  await Promise.all([['chapeu', 'png'], ['amigo', 'png'], ['turma', 'png'], ['prosa', 'png'], ['xilo5', 'png'], ['xilo1', 'png'], ['xilo3', 'png'], ['foto1', 'jpg'], ['foto3', 'jpg']].map(([n, e]) => carrega(n, `assets/${n}.${e}`)));
  if (!location.search.includes('render')) { const t0 = performance.now(), l = async () => { await seek((performance.now() - t0) / 1000 % TL.dur); requestAnimationFrame(l); }; if (location.hash === '#play') l(); else seek(0); }
})();
