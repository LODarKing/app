// Contrato de render: window.seek(t) escolhe a cena e desenha o quadro inteiro.
const SEM_LEGENDA = /[?&]legenda=0/.test(location.search);
window.seek = (t) => {
  t = clamp(t, 0, TL.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; const s = TL.cenas.find((c) => t >= c.t0 && t < c.t1);
  ctx.save(); CENAS[s.id](ctx, t, s); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (!SEM_LEGENDA) legenda(ctx, t);
};
window.png = (q) => q ? cv.toDataURL('image/jpeg', q) : cv.toDataURL('image/png');
window.info = () => ({ dur: TL.dur, cenas: TL.cenas });
window.lab = (n) => {   // conferências de desenho
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#FFD525'; ctx.fillRect(0, 0, W, H);
  if (n === 'mascote') mascote(ctx, 540, 1500, 0.8, {});
  if (n === 'material') { fundoAzul(ctx, 1); caderno2D(ctx, 200, 500, 280, 385, -4); caderno2D(ctx, 520, 500, 280, 385, 3, 'estrelas'); caderno2D(ctx, 850, 500, 280, 385, 0, 'foguete'); caderno2D(ctx, 200, 950, 280, 385, 0, 'geo'); caderno2D(ctx, 520, 950, 280, 385, 0, 'escola'); folha2D(ctx, 860, 740, 0.33, 4); mochila(ctx, 300, 1640, 1, 'fundo', { aba: 1 }); mochila(ctx, 300, 1640, 1, 'frente', { aba: 1 }); mochila(ctx, 780, 1640, 0.8, 'fundo', { aba: 0 }); mochila(ctx, 780, 1640, 0.8, 'frente', { aba: -1 }); copoLapis(ctx, 960, 1250, 0.8, 0); maoSolta(ctx, 100, 1180, 0, 'aponta'); maoSolta(ctx, 420, 1130, 0, 'acena'); regua(ctx, 40, 1720, 900, 70); }
};
window.ready = Promise.all(['400 40px Caprasimo', '700 40px Archivo', '800 40px Archivo', '900 40px Archivo'].map((f) => document.fonts.load(f, 'ãçíÁ'))).then(() => document.getElementById('logo').decode());
