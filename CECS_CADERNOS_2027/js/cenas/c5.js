// CENA 5 — encerramento: tudo organizado na mochila; o lápis agradece e acena.
const itensMochila = (g, t, bx, by, e) => {   // cada objeto descreve um arco e entra pela boca da mochila
  const it = [[EV.guarda1, -72, 330, -8, (q) => caderno2D(q, 0, 190, 250, 344, 0, 'foguete')], [EV.guarda2, 40, 345, 6, (q) => caderno2D(q, 0, 190, 250, 344, 0, 'geo')], [EV.guarda3, -10, 330, -2, (q) => folha2D(q, 0, 0, 0.27, 0)], [EV.guarda4, 120, 300, 9, (q) => lapis(q, 0, -210, 380, 44, 90, C.ouro, C.branco)]];
  it.forEach(([t1, dx, alt, ang, f], i) => { const k = prog(t, t1 - 0.62, t1); if (k <= 0) return; const afunda = ease.io(prog(t, EV.fechaMochila - 0.35, EV.fechaMochila)) * 300, X = lerp(1240, bx + dx * e, ease.o(k)), y0 = 620, topo = by - (420 + alt - 60) * e - 120, Y = k < 1 ? lerp(y0, by - 430 * e, k * k) - Math.sin(Math.PI * k) * 330 : by - 430 * e + tremor(t - t1, 4, 8) * 26; com(g, () => { g.translate(X, Y + afunda * (k >= 1 ? 1 : 0)); g.rotate(rad(lerp(190 + i * 40, ang, ease.o(k)))); g.scale(e * 0.92, e * 0.92); f(g); }); });
};
CENAS.c5 = (g, t) => {
  fundoAzul(g, t); const kd = ease.back(prog(t, 33.0, 33.6), 1.3), cx = 540, cy = 1000;
  g.save(); g.beginPath(); g.rect(0, 0, W, PRATELEIRA + 8); g.clip(); g.beginPath(); g.arc(cx, cy, 478 * kd, 0, TAU); g.fillStyle = C.branco; g.fill(); g.beginPath(); g.arc(cx, cy, 462 * kd, 0, TAU); const r = g.createRadialGradient(cx, cy, 40, cx, cy, 470); r.addColorStop(0, C.amarelo); r.addColorStop(1, C.ouro); g.fillStyle = r; g.fill(); g.restore();
  const km = mola(t - EV.mochila + 0.05, 1.4, 8), bx = 306, by = PRATELEIRA + (1 - km) * 900, e = 1.14, imp = [EV.guarda1, EV.guarda2, EV.guarda3, EV.guarda4].reduce((s, x) => s + tremor(t - x, 3.2, 7), 0);
  const fch = ease.back(prog(t, EV.fechaMochila - 0.2, EV.fechaMochila + 0.2), 1.1), aba = lerp(1, -1, clamp(fch, 0, 1.04));
  g.save(); g.beginPath(); g.rect(0, 0, W, PRATELEIRA + 8); g.clip();
  mochila(g, bx, by, e, 'fundo', { aba: Math.max(0, aba) }); com(g, () => { g.beginPath(); g.rect(0, 0, W, PRATELEIRA); g.clip(); itensMochila(g, t, bx, by, e); }); com(g, () => { g.translate(bx, by); g.rotate(rad(imp * 1.6)); g.translate(-bx, -by); mochila(g, bx, by, e, 'frente', { aba, incha: imp }); });
  // mascote
  const k = mola(t - 33.75, 1.4, 5), ace = ease.back(prog(t, EV.agradece - 0.2, EV.agradece + 0.25), 1.3) * (1 - ease.io(prog(t, 41.95, 42.22))), alvo = [EV.guarda1, EV.guarda2, EV.guarda3, EV.guarda4], seg = alvo.reduce((s, x) => { const q = prog(t, x - 0.62, x); return q > 0 && q < 1 ? q : s; }, -1), my = PRATELEIRA + (1 - k) * 760;
  const ol = ace > 0.1 ? [0, -0.25 + Math.sin(t) * 0.1] : seg >= 0 ? [lerp(0.8, -0.9, seg), lerp(-0.9, 0.1, seg)] : [-0.75, 0]; const acena = Math.sin((t - EV.agradece) * TAU * 1.5) * ace;
  mascote(g, 772, my, 0.46, { cabeca: Math.sin(t * 2.1) * 1.4 - (ace < 0.1 ? 3 : 0) + acena * 2.2 + tremor(t - EV.fechaMochila, 2.4, 4) * 5, corpoY: Math.sin(t * 2.1) * 5 - Math.max(0, imp) * 14, olhar: ol, pisca: piscada(t, 8), sorriso: 0.35 + ace * 0.65, maoD: ace > 0.02 ? 'solta' : 'livro' });
  g.restore();
  if (ace > 0.02) com(g, () => { g.translate(lerp(1020, 968, ace), lerp(1180, 905, ace)); g.scale(0.66, 0.66); g.rotate(rad(acena * 20 + 6)); g.translate(0, -30); maoSolta(g, 0, 0, 0, 'acena'); });
  // a régua que passou vira a prateleira
  const q = ease.io(prog(t, 33.125, 33.6)); com(g, () => { g.translate(lerp(-140, -30, q), lerp(-60, PRATELEIRA, q)); g.rotate((1 - q) * Math.PI / 2); regua(g, 0, 0, lerp(2050, 1140, q), lerp(120, 62, q), {}); });
  // agradecimento
  const tx = CFG.texto; salta(g, tx.c5a[0], 78, 340, 118, C.branco, EV.agradece, t, { t1: 42.2 }); salta(g, tx.c5a[1], 78, 464, 112, C.amarelo, EV.compreensao, t, { t1: 42.23 }); if (t > EV.nucleo) etiqueta(g, tx.c5b, 296, 574, 58, EV.nucleo, t, { giro: -2, t1: 42.25 });
};
