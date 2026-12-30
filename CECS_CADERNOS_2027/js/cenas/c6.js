// VINHETA — as peças formam a logo oficial. Toda parte da logo que aparece é recorte do PNG original; ao fim, o PNG inteiro.
const LG = { e: 0.34, x: 540, y: 905 }, lx = (u) => LG.x + (u - 1485.5) * LG.e, ly = (v) => LG.y + (v - 1429) * LG.e, CC = [1486.5, 1416];
const logoPNG = (g) => g.drawImage(document.getElementById('logo'), lx(0), ly(0), 2970 * LG.e, 2970 * LG.e);
CENAS.c6 = (g, t) => {
  const T0 = EV.vinheta, kD = ease.i(prog(t, T0, EV.disco + 0.05)); if (kD < 1) fundoAzul(g, t); g.save(); if (kD < 1) { g.beginPath(); g.arc(540, 1000, lerp(462, 1250, kD), 0, TAU); g.clip(); } fundoAmarelo(g, t, 905); g.restore(); if (kD < 1) { g.beginPath(); g.arc(540, 1000, lerp(470, 1260, kD), 0, TAU); traco(g, 16, C.branco); }
  const  X = lx(CC[0]), Y = ly(CC[1]), pronto = t >= EV.logo, ke = ease.io(prog(t, T0, EV.disco + 0.1));
  // material escolar que sai de cena e volta a repousar nas bordas
  const kb = (d) => mola(t - EV.logo - d, 1.6, 6);
  const repouso = () => { if (t > EV.logo) { caderno2D(g, 176, 1990 + (1 - kb(0)) * 500, 270, 372, -9, 'foguete'); caderno2D(g, 900, 2010 + (1 - kb(0.125)) * 500, 270, 372, 10, 'escola'); lapis(g, 452, 1590 + (1 - kb(0.25)) * 600, 520, 58, 97, C.ouro, C.branco); lapis(g, 610, 1640 + (1 - kb(0.375)) * 600, 520, 58, 84, C.branco, C.ouro); } };
  repouso();
  if (pronto) { const p = 1 + 0.045 * Math.exp(-(t - EV.logo) * 7) * Math.cos((t - EV.logo) * 16); g.translate(X, Y); g.scale(p, p); g.translate(-X, -Y); logoPNG(g); return; }
  // mochila e régua saem
  const s = ease.i(prog(t, T0, T0 + 0.45)); com(g, () => { g.translate(-900 * s, 60 * s); g.rotate(rad(-14 * s)); mochila(g, 306, PRATELEIRA, 1.14, 'fundo', { aba: 0 }); mochila(g, 306, PRATELEIRA, 1.14, 'frente', { aba: -1 }); }); regua(g, lerp(-30, 1250, s), PRATELEIRA, 1140, 62, {});
  // anel azul desenhado pelo lápis
  const R = 891 * LG.e, ka = ease.io(prog(t, EV.anel - 0.1, EV.letras + 0.1)), a0 = Math.PI * 0.72, a1 = a0 + TAU * ka;
  if (ka > 0) { const arco = (r, lw, c) => { g.beginPath(); g.arc(X, Y, r * LG.e, a0, a1); g.lineWidth = lw * LG.e; g.lineCap = 'butt'; g.strokeStyle = c; g.stroke(); }; arco(1061, 340, C.branco); arco(1060, 248, C.azul); }
  // disco amarelo da logo, descoberto pelo mesmo traço
  if (ka > 0) { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R + 1, a0, a1); g.closePath(); const gr = g.createRadialGradient(X, Y, R * 0.1, X, Y, R); gr.addColorStop(0, '#FFE81A'); gr.addColorStop(0.45, '#FFE21C'); gr.addColorStop(1, '#FFC928'); g.fillStyle = gr; g.fill(); }
  // material escolar e páginas orbitam; cada peça entra no anel quando o lápis passa por ela
  for (let i = 0; i < 9; i++) { const an = a0 + (i + 0.6) / 9 * TAU, en = mola(t - T0 - 0.12 - i * 0.04, 1.5, 6), so = ease.i(prog(ka, (i + 0.1) / 9, (i + 0.6) / 9)); if (t < T0 + 0.12 + i * 0.04 || so >= 1) continue; const vo = (1 - en) * 700 + 372, giro = an + (1 - prog(t, T0, EV.anel)) * -1.1; com(g, () => { g.translate(X + Math.cos(giro) * vo, Y + Math.sin(giro) * vo); g.rotate(giro + Math.PI / 2 + Math.sin(t * 3 + i) * 0.1); g.scale(1 - so, 1 - so); const q = i % 5; if (q === 0) caderno2D(g, 0, 75, 108, 148, 0, 'padrao'); if (q === 1) folha2D(g, 0, 0, 0.13, 0); if (q === 2) lapis(g, 0, -90, 190, 34, 90, C.azul, C.ouro); if (q === 3) regua(g, -80, -20, 160, 40, { cor: C.branco }); if (q === 4) { estrela(g, 0, 0, 52); preenche(g, C.azul, 8); } }); }
  // letras do anel: varredura do PNG original no sentido da leitura
  const kl = ease.io(prog(t, EV.letras, EV.fita + 0.1)); if (kl > 0) com(g, () => { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, 1236 * LG.e, a0, a0 + TAU * 0.78 * kl); g.closePath(); g.arc(X, Y, 938 * LG.e, 0, TAU, true); g.clip('evenodd'); g.beginPath(); g.rect(0, 0, W, ly(2150)); g.clip(); logoPNG(g); });
  // mascote vai à posição exata da logo; as formas do livro dão uma volta e pousam na página
  const mx = lerp(772, lx(1490), ke), my = lerp(PRATELEIRA, ly(1990), ke) - Math.sin(Math.PI * ke) * 60, me = lerp(0.46, LG.e, ke), fs = ['quad', 'tri', 'circ', 'ret'], volta = fs.map((f, i) => prog(t, T0 + 0.05 + i * 0.07, EV.anel + i * 0.125)), pousou = fs.filter((_, i) => volta[i] <= 0 || volta[i] >= 1);
  mascote(g, mx, my, me, { formas: fs.filter((f) => pousou.includes(f)), pisca: piscada(t, 5) * (1 - prog(t, 43.8, 44)), sorriso: lerp(1, 0, prog(t, 43.6, 44.2)), olhar: [0, lerp(-0.25, 0, prog(t, 43.6, 44.2))], cabeca: Math.sin(t * 2.1) * 1.4 * (1 - ke), maoD: 'livro' });
  const cen = { quad: [243, 543], tri: [360, 430], circ: [284, 301], ret: [392, 178] };
  fs.forEach((f, i) => { const k = volta[i]; if (k <= 0 || k >= 1) return; const [u, v] = cen[f], hx = mx + (u - 370 - 240) * me, hy = my + (v + 750 - 1410) * me, q = Math.sin(Math.PI * k), an = -Math.PI / 2 + (i - 1.5) * 0.9 + k * 5; com(g, () => { g.translate(hx + Math.cos(an) * 430 * q, hy + Math.sin(an) * 430 * q - 120 * q); g.rotate(rad(360 * ease.io(k))); const z = me * (1 + q * 0.9); g.scale(z, z); g.translate(-u, -v); formaLivro(g, f); }); });
  // fitas saem de trás da faixa; a faixa abre do centro (recortes do PNG)
  const kf1 = ease.back(prog(t, EV.fita - 0.05, EV.faixa + 0.1), 1.2), kx = ease.io(prog(t, EV.faixa - 0.1, EV.logo - 0.03));
  if (kf1 > 0) for (const sd of [-1, 1]) com(g, () => { g.translate(-sd * (1 - kf1) * 420 * LG.e, 0); g.beginPath(); if (sd < 0) g.rect(lx(150), ly(2150), 370 * LG.e, 440 * LG.e); else g.rect(lx(2455), ly(2150), 370 * LG.e, 440 * LG.e); g.clip(); logoPNG(g); });
  if (kx > 0) com(g, () => { const w = 982 * LG.e * kx; g.beginPath(); g.rect(lx(1486) - w, ly(2274), w * 2, 420 * LG.e); g.clip(); logoPNG(g); });
  // o lápis que desenha o anel
  if (ka > 0 && ka < 1) lapis(g, X + Math.cos(a1) * 1190 * LG.e, Y + Math.sin(a1) * 1190 * LG.e, 300, 50, a1 * 180 / Math.PI + 24, C.ouro, C.branco);
};
