// Versão simples: imagem em tela cheia, corte na batida, pouco texto e um laço. window.seek(t) = quadro do instante t.
const COR = { laranja: '#FF6A13', ciano: '#00B59C', claro: '#FFF6EA', tinta: '#0B2B27' };
const W = 1080, H = 1920, B = TL.beat, cv = document.getElementById('c'), x = cv.getContext('2d');
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, p = (t, a, d) => cl((t - a) / d);
const sai = (k) => 1 - (1 - k) ** 4, suave = (k) => k * k * (3 - 2 * k);
const cache = new Map();
function abre(src) { if (!cache.has(src)) { const i = new Image(); i.src = src; cache.set(src, i.decode().then(() => i)); if (cache.size > 16) cache.delete(cache.keys().next().value); } return cache.get(src); }

// ---------- planos: b0..b1 em batidas ----------
const PLANOS = [
  { b: 0, v: 'rua', n: 63 }, { b: 4, v: 'estrada', n: 39 }, { b: 6, v: 'selfie', n: 36 }, { b: 8, v: 'tropa', n: 36 },
  // fotos: [centro x, centro y, largura visível] do início ao fim
  { b: 10, f: 'cavalo', a: [945, 345, 385], z: [935, 330, 365] },
  { b: 12, f: 'amigo', a: [470, 800, 890], z: [560, 790, 850], sobe: 1 },
  { b: 14, f: 'outro', a: [449, 790, 880], z: [449, 770, 820], sobe: 1 },
  { b: 16, f: 'prosa', a: [372, 632, 706], z: [360, 640, 670], sobe: 1 },
  { b: 18, v: 'maos', n: 66 }, { b: 22, v: 'sela', n: 33 }, { b: 24, fim: 1 }];
async function plano(i, t) {
  const P = PLANOS[i], u = Math.max(0, t - P.b * B), d = ((PLANOS[i + 1]?.b ?? 32) - P.b) * B;
  if (P.fim) return final(t);
  if (P.v) { // assenta depois do corte, com leve aproximação contínua
    const im = await abre(`assets/v/${P.v}/${String(cl(Math.floor(u * 30 + .01) + 1, 1, P.n)).padStart(3, '0')}.jpg`);
    const z = (lerp(1.1, 1, sai(cl(u / .45))) + .03 * u / d) * W / im.width; x.drawImage(im, 540 - im.width * z / 2, 960 - im.height * z / 2, im.width * z, im.height * z);
  } else { const im = await abre(`assets/v/${P.f}.jpg`), k = cl(u / d), [cx, cy, w] = P.a.map((v, j) => lerp(v, P.z[j], sai(k) * .6 + k * .4)), z = W / w;
    x.drawImage(im, 540 - cx * z, 960 - cy * z, im.width * z, im.height * z); }
}

// ---------- texto: cada linha sobe de trás de uma borda invisível ----------
function linha(txt, X, y, tam, cor, k, fora = 0) {
  if (k <= 0 || fora >= 1) return; x.font = `${tam}px Titulo`; x.letterSpacing = `${-tam * .035}px`; x.textBaseline = 'alphabetic';
  x.save(); x.beginPath(); x.rect(0, y - tam * .86, W, tam * 1.14); x.clip(); x.fillStyle = cor; x.fillText(txt, X, y + (1 - sai(k)) * tam * 1.2 - suave(fora) * tam * 1.25); x.restore();
}
// ---------- laço: corda que corre, dá uma volta e segue ----------
function laco(X, y, larg, cor, k, some = 0, esp = 13) {
  if (k <= 0 || some >= 1) return; const N = 160, pts = [], R = 46, c = .66; // volta em 66% do caminho
  for (let i = 0; i <= N; i++) { const s = i / N; let px, py;
    const volta = cl((s - c + .13) / .26), an = suave(volta) * Math.PI * 2; px = X + larg * (s < c - .13 ? s / (c - .13) * c : s > c + .13 ? c + (s - c - .13) / (1 - c - .13) * (1 - c) : c) + Math.sin(an) * R * 1.35; py = y + Math.sin(s * 7) * 9 * (1 - s * .4) + (1 - Math.cos(an)) * R; pts.push([px, py]); }
  const a = Math.floor(suave(some) * N), b = Math.round(suave(k) * N); if (b - a < 1) return;
  x.strokeStyle = cor; x.lineWidth = esp; x.lineCap = x.lineJoin = 'round'; x.beginPath(); for (let i = a; i <= b; i++) x.lineTo(...pts[i]); x.stroke();
}
function titulo(t) {
  if (t > 6 * B) return; const f = p(t, 5.35 * B, .28);
  const g = x.createLinearGradient(0, 0, 0, 980); g.addColorStop(0, 'rgba(6,38,40,.62)'); g.addColorStop(.6, 'rgba(6,38,40,.42)'); g.addColorStop(1, 'rgba(6,38,40,0)'); x.globalAlpha = 1 - f; x.fillStyle = g; x.fillRect(0, 0, W, 980); x.globalAlpha = 1;
  linha('Hoje teve', 84, 372, 84, COR.claro, p(t, -.25, .45), f);
  linha('Cavalgada', 78, 548, 194, COR.claro, p(t, -.08, .45), f);
  linha('do Evandro', 78, 730, 180, COR.laranja, p(t, 1 * B - .12, .45), f);
  laco(84, 808, 900, COR.laranja, p(t, 2 * B - .1, .75), p(t, 5.2 * B, .35));
}
async function final(t) {
  const u = t - 24 * B, im = await abre('assets/v/turma.jpg'), topo = Math.min(1390, lerp(H, 1190, sai(p(t, 24 * B, .5)))), z = lerp(1.0, .945, sai(cl(u / 3.75)));
  x.drawImage(im, 540 - 632 * z, 250 - 452 * z, im.width * z, im.height * z); // cabeças logo abaixo da área do perfil
  x.fillStyle = COR.laranja; x.fillRect(0, topo, W, H - topo);
  linha('Obrigado,', 78, 1364, 176, COR.claro, p(t, 25 * B - .12, .45)); linha('Buenos Aires', 82, 1498, 128, COR.tinta, p(t, 26 * B - .12, .45));
  laco(84, 1556, 900, COR.ciano, p(t, 27 * B - .1, .8));
}
window.seek = async (t) => {
  t = cl(t, 0, TL.dur); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  let i = PLANOS.length - 1; while (t < PLANOS[i].b * B - 1e-6) i--;
  const P = PLANOS[i], u = t - P.b * B, k = P.sobe ? sai(cl(u / .34)) : 1;
  if (k < 1) { x.save(); x.translate(0, -k * 560); await plano(i - 1, P.b * B - .001); x.restore(); x.save(); x.translate(0, (1 - k) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); await plano(i, t); x.restore(); }
  else await plano(i, t);
  titulo(t);
};
window.png = () => cv.toDataURL('image/png');
window.ready = (async () => { await document.fonts.load('80px Titulo'); if (!location.search.includes('render')) { if (location.hash === '#play') { const t0 = performance.now(), l = async () => { await seek((performance.now() - t0) / 1000 % TL.dur); requestAnimationFrame(l); }; l(); } else seek(0); } })();
