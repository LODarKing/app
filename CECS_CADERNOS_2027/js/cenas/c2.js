// CENA 2 — o caderno correto: brochura em 3D gira, aproxima-se, ganha o contorno "tamanho padrão" e abre.
// Saída: mergulho na página branca, que vira a folha A4 da cena 3.
const cena2 = preguica(() => { const s = criaCena({ zParede: -0.55 }), c = criaCaderno({ nFolhas: 7 }), e = new THREE.Group(); c.g.position.x = -0.5; e.add(c.g); s.s.add(e); return { s, c, e }; });
CENAS.c2 = (g, t) => {
  const { s, c, e } = cena2(), ab = ease.io(prog(t, EV.abre2, EV.abre2 + 0.75)), zf = Math.pow(prog(t, 12.05, 12.75), 2.4);
  const ch = ease.back(prog(t, EV.chega, EV.pousa), 1.1), giro = kf(t, [[EV.chega, 560], [EV.pousa, 26, ease.o], [8.4, 38], [EV.titulo2, 20], [10.6, 27], [EV.abre2, 14], [EV.abre2 + 0.7, 0]]) + tremor(t - EV.pousa, 2, 4) * 9;
  e.scale.setScalar(0.12 + 0.88 * ch); e.position.set(lerp(1.5, 0, ch) + ab * 0.0, lerp(1.6, 0, ch) + Math.sin(t * 1.7) * 0.012, kf(t, [[EV.pousa, 0], [8.5, 0.55], [EV.titulo2, 0], [20, 0]])); e.rotation.set(rad(-7 + ab * 2 + (1 - ch) * 40), rad(giro), rad(lerp(-3, 0, ab) + (1 - ch) * 30));
  c.g.position.x = lerp(-0.5, 0, ab); c.set(ab, Array.from({ length: 7 }, (_, i) => ease.io(prog(t, EV.folheia - 0.1 + i * 0.09, EV.folheia + 0.5 + i * 0.09))));
  const ppu = lerp(kf(t, [[EV.chega, 470], [EV.pousa, 500], [8.6, 560], [EV.titulo2, 432], [EV.abre2, 438], [EV.abre2 + 0.6, 440]]), 5200, zf), fx = lerp(0, 0.56, ease.o(prog(t, 12.05, 12.5))), fy = lerp(0, -0.012, zf);
  s.olha(fx, fy, ppu, { sy: kf(t, [[EV.chega, 900], [8.6, 900], [EV.titulo2, 912], [EV.abre2, 912], [EV.abre2 + 0.6, 965], [12.1, 965], [12.7, 960]]), tx: 3 * Math.sin(t * 0.8) * (1 - zf) });
  fundoAmarelo(g, t, 960); 
  // facho de papel atrás do caderno: raios de caderno de desenho, girando devagar
  com(g, () => { g.translate(540, 960); g.rotate(t * 0.08); g.fillStyle = 'rgba(255,255,255,.26)'; for (let i = 0; i < 12; i++) { poli(g, [[0, 0], [1300 * Math.cos(rad(i * 30 - 6)), 1300 * Math.sin(rad(i * 30 - 6))], [1300 * Math.cos(rad(i * 30 + 6)), 1300 * Math.sin(rad(i * 30 + 6))]]); g.fill(); } });
  s.desenha(g);
  // contorno progressivo do tamanho padrão, preso às quinas da capa
  if (t > EV.padrao2 && ab < 0.02) { const z = 0.1, m = 0.07, q = [[-m, 0.7 + m], [1 + m + 0.02, 0.7 + m], [1 + m + 0.02, -0.7 - m], [-m, -0.7 - m], [-m, 0.7 + m]].map(([x, y]) => s.proj(x, y, z, c.g)); com(g, () => { tracoProg(g, q, ease.io(prog(t, EV.padrao2, EV.padrao2 + 0.55)), 9, C.azulFundo, [26, 20]); }); selo(g, true, ...s.proj(1.0, 0.66, z, c.g), 74, EV.ok2, t); }
  const fim = EV.abre2 + 0.75, tx = CFG.texto; salta(g, tx.c2a[0], 78, 380, 128, C.azul, EV.titulo2 - 0.05, t, { t1: fim, extr: 0, borda: 0 }); salta(g, tx.c2a[1], 78, 512, 146, C.azul, EV.titulo2 + 0.2, t, { t1: fim + 0.05, extr: 0, borda: 0 });
  if (t < EV.abre2 + 0.2) etiqueta(g, tx.c2b, 540, 1312, 54, EV.padrao2, t, { ok: t >= EV.ok2 ? true : null, fundo: C.azul, cor: C.branco, giro: -1.5 });
};
