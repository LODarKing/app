// CENA 4 — personalizar pode; diminuir o tamanho, não. O tamanho do caderno padrão é rigorosamente o mesmo em todas as capas.
// Saída: a régua atravessa a tela e descobre a cena 5.
const cena4 = preguica(() => { const s = criaCena({ zParede: -0.3 }), a = criaCaderno({}), b = criaCaderno({ esc: MENOR, arte: 'estrelas' }), ea = new THREE.Group(), eb = new THREE.Group(); a.g.position.x = -0.5; b.g.position.x = -0.35; ea.add(a.g); eb.add(b.g); s.s.add(ea, eb);
  const pele = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.436, 36, 1), MAT({ map: tex(800, 1120, (g) => { g.scale(1, 1120 / 1100); arteCapa(g, 'padrao'); }) })); pele.castShadow = true; pele.add(new THREE.Mesh(pele.geometry, MAT({ color: C.branco, side: THREE.BackSide }))); a.g.add(pele); return { s, a, b, ea, eb, pele }; });
const MESA4 = 1272;
function fundoC4(g, t) { fundoAmarelo(g, t, 1000); g.fillStyle = C.azul; g.fillRect(0, MESA4, W, H); g.fillStyle = '#4566B4'; g.fillRect(0, MESA4, W, 16); g.beginPath(); g.moveTo(-10, MESA4); g.lineTo(W + 10, MESA4); traco(g, 9); com(g, () => { g.beginPath(); g.rect(0, MESA4 + 16, W, H); g.clip(); lapis(g, 1010 + Math.sin(t * 0.6) * 6, 1690, 560, 62, 176, C.ouro, C.branco); regua(g, -60, 1770, 560, 66, { giro: 4 }); }); }
const reguaC4 = (t) => lerp(1300, -260, ease.io(prog(t, EV.reguaPassa - 0.12, 33.2)));
CENAS.c4 = (g, t) => {
  const { s, a, b, ea, eb, pele } = cena4(), tx = CFG.texto, zc = MIOLO * 2 + 0.018;
  a.set(0); b.set(0);
  // capas: 1) descasca como adesivo  2) preenchimento a lápis + desenho progressivo  3) giro do caderno  4) círculo que cresce
  const k2 = prog(t, EV.capa2 - 0.05, EV.capa2 + 0.4), k2d = prog(t, EV.capa2 + 0.25, EV.capa3 - 0.12), gir = ease.io(prog(t, EV.capa3 - 0.12, EV.capa3 + 0.42)), k4 = ease.io(prog(t, EV.capa4 - 0.05, EV.capa4 + 0.4));
  if (t < EV.capa1 - 0.1) a.capa([['padrao']], 'p'); else if (k2 <= 0) a.capa([['estrelas']], 'e');
  else if (gir < 0.5) a.capa([['estrelas'], ['escola', k2d, (q) => { q.beginPath(); const x = k2 * 2300; q.moveTo(-300, -50); q.lineTo(x, -50); q.lineTo(x - 1250, 1250); q.lineTo(-300, 1250); q.closePath(); }]], 's' + k2.toFixed(4) + k2d.toFixed(4));
  else if (k4 <= 0) a.capa([['geo']], 'g'); else a.capa([['geo'], ['foguete', 1, (q) => { q.beginPath(); q.arc(450, 640, 1100 * k4, 0, TAU); }]], 'f' + k4.toFixed(4));
  const kp = prog(t, EV.capa1 - 0.15, EV.capa1 + 0.5); pele.visible = kp > 0 && kp < 1; if (pele.visible) { const p = pele.geometry.attributes.position, N = 36, xs = [0], zs = [0]; let x = 0, z = 0; const v = ease.io(kp); for (let i = 1; i <= N; i++) { const q = i / N, an = clamp(Math.PI * 1.15 * v * 1.9 - (1 - q) * Math.PI * 1.1, 0, Math.PI * 0.98); x += Math.cos(an) / N; z += Math.sin(an) / N; xs.push(x); zs.push(z); } const des = ease.i(prog(kp, 0.55, 1)) * 2.4; for (let r = 0; r < 2; r++) for (let i = 0; i <= N; i++) p.setXYZ(r * 37 + i, xs[i] * 1.018 - des, r ? -0.718 : 0.718, zc + zs[i] + des * 0.35); p.needsUpdate = true; pele.geometry.computeVertexNormals(); }
  // posições
  const par = ease.back(prog(t, EV.menor4 - 0.35, EV.menor4 + 0.1), 1.1), sai = ease.io(prog(t, EV.sai4, EV.sai4 + 0.4)), xA = -0.42 * par * (1 - sai), leve = Math.sin(t * 1.5);
  const inc = clamp((t - 23.9) / 0.6) * (1 - prog(t, EV.capa1 - 0.3, EV.capa1) * 0) ; ea.position.set(xA, tremor(t - EV.capa1, 3, 7) * 0.02, 0); ea.rotation.set(rad(leve * 2.4 * inc), rad(inc * Math.sin(t * 1.1) * 7 + gir * 360), rad(tremor(t - EV.pode, 3, 6) * 3));
  const ke = prog(t, EV.menor4 - 0.05, EV.menor4 + 0.35), cai = prog(t, EV.sai4, EV.sai4 + 0.5), trem = tremor(t - EV.nao4, 9, 7); eb.visible = ke > 0 && cai < 1; eb.position.set(0.62 + (1 - ease.back(ke, 1.2)) * 1.6 + trem * 0.05 + cai * 0.25, -0.21 - cai * cai * 4.5 + 0.35 * Math.sin(Math.PI * Math.min(1, cai * 1.6)) * (cai > 0 ? 1 : 0), 0.02); eb.rotation.set(0, rad(leve * 5), rad(trem * 5 - cai * 65));
  s.olha(0, 0, 440, { sy: 945 }); fundoC4(g, t);
  // mascote espia da lateral e reage a cada capa nova
  { const k = ease.back(prog(t, EV.pers + 0.3, EV.pers + 0.75), 1.4) * (1 - ease.i(prog(t, EV.menor4 - 0.55, EV.menor4 - 0.25))), pul = [EV.pode, EV.capa1, EV.capa2, EV.capa3, EV.capa4].reduce((q, x) => q + Math.max(0, tremor(t - x, 2.2, 5)), 0); if (k > 0.01) mascote(g, lerp(1330, 1002, k), MESA4 + 4 - pul * 46, 0.33, { giro: 0, cabeca: -5 - pul * 5 + Math.sin(t * 2.2) * 1.5, olhar: [-0.85, 0.05], pisca: piscada(t, 5), sorriso: 0.3 + pul }); }
  // moldura fixa do tamanho padrão (não muda de lugar nem de medida)
  const cxA = 540 + xA * 440, mw = 252, mh = 324, kF = ease.io(prog(t, EV.pode, EV.pode + 0.5));
  s.desenha(g);
  if (kF > 0) { const q = 56;[[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a1, b1]) => { const X = cxA + a1 * mw, Y = 945 + b1 * mh; tracoProg(g, [[X - a1 * q, Y], [X, Y], [X, Y - b1 * q]], kF, 13, C.azulFundo); }); }
  if (t > EV.capa2 && t < EV.menor4 - 0.1) etiqueta(g, tx.c4m, 540, 1348, 42, EV.capa2, t, { ok: null, fundo: C.azul, cor: C.branco, giro: -1.5 });
  // lápis que pinta a capa 2
  if (k2 > 0 && k2 < 1) { const x = lerp(-120, 700, k2), y = 945 + 180 * Math.sin(k2 * 16); lapis(g, 540 - 220 + x * 0.62, y, 330, 58, -38, C.ouro, C.azul); }
  // comparação: linha de altura do padrão e a diferença no menor
  const kl = ease.io(prog(t, EV.dimin - 0.3, EV.dimin + 0.1)) * (1 - prog(t, EV.sai4 - 0.05, EV.sai4 + 0.1)); if (kl > 0) { const yT = 945 - 0.718 * 440, xR = 540 + 1.02 * 440; com(g, () => { tracoProg(g, [[cxA + mw + 6, yT], [xR, yT]], kl, 9, C.azulFundo, [22, 17]); const X = 540 + 0.62 * 440, y1 = 945 - (0.29) * 440, k = mola(t - EV.dimin, 2.2, 7); if (t > EV.dimin) { g.translate(X, (yT + y1) / 2 - 3); g.scale(k, k); const hh = (y1 - yT) / 2 - 14; poli(g, [[0, -hh], [34, -hh + 40], [13, -hh + 40], [13, hh - 40], [34, hh - 40], [0, hh], [-34, hh - 40], [-13, hh - 40], [-13, -hh + 40], [-34, -hh + 40]]); g.fillStyle = C.branco; g.fill(); traco(g, 8); } }); }
  if (t > EV.nao4 && t < EV.sai4 + 0.45) { const [X, Y] = s.proj(0, 0, 0.12, eb); selo(g, false, X, Y, 104, EV.nao4, t); }
  if (t > EV.sai4 + 0.25) selo(g, true, 540 + 226, 945 + 236, 82, EV.sai4 + 0.25, t);
  // títulos
  const tr = EV.dimin - 0.2, o = { extr: 0, borda: 0 }; salta(g, tx.c4a[0], 78, 400, 106, C.azul, EV.pers, t, { ...o, t1: tr }); salta(g, tx.c4a[1], 78, 574, 186, C.azul, EV.pode, t, { ...o, t1: tr + 0.05 }); selo(g, true, 822, 510, 76, EV.pode + 0.25, t, tr + 0.05);
  const f = EV.reguaPassa + 0.3; salta(g, tx.c4b[0], 78, 330, 98, C.azul, EV.dimin, t, { ...o, t1: f }); salta(g, tx.c4b[1], 78, 436, 98, C.azul, EV.dimin + 0.2, t, { ...o, t1: f }); salta(g, tx.c4b[2], 78, 590, 156, C.azul, EV.nao4, t, { ...o, t1: f }); if (t < f) selo(g, false, 652, 540, 66, EV.nao4 + 0.12, t);
  // régua que atravessa
  const x = reguaC4(t); if (x < 1250) { com(g, () => { g.beginPath(); g.rect(x + 60, 0, 2000, H); g.clip(); fundoAzul(g, t); }); com(g, () => { g.translate(x + 120, -60); g.rotate(Math.PI / 2); regua(g, 0, 0, 2050, 120, {}); }); }
};
