// Cadernos e folhas em 3D (three.js) — cada quadro é montado do zero a partir de t.
// Mundo: plano XY = mesa/parede, z = em direção à câmera. 1 unidade = largura da página do caderno padrão.
// Proporções ilustrativas: página padrão 1 × 1,40; folha com proporção A4 real (1 : 1,414); caderno menor = 0,70 do padrão.
const PAG = { w: 1, h: 1.4 }, FOLHA = { w: 0.95, h: 0.95 * 1.4142 }, MENOR = 0.7, MIOLO = 0.04;
const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setPixelRatio(1); ren.setSize(W, H, false); ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const MAT = (o) => new THREE.MeshLambertMaterial(o);
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { g }; return t; }
let TX = null;
function texturas() {
  if (TX) return TX;
  const pagina = (esq) => tex(700, 980, (g) => { g.fillStyle = C.branco; g.fillRect(0, 0, 700, 980); g.strokeStyle = '#C3CFEC'; g.lineWidth = 4; for (let y = 130; y < 950; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(700, y); g.stroke(); } g.strokeStyle = C.ouro; g.lineWidth = 5; const mx = esq ? 625 : 75; g.beginPath(); g.moveTo(mx, 0); g.lineTo(mx, 980); g.stroke(); const q = g.createLinearGradient(esq ? 700 : 0, 0, esq ? 600 : 100, 0); q.addColorStop(0, 'rgba(14,21,48,.30)'); q.addColorStop(1, 'rgba(14,21,48,0)'); g.fillStyle = q; g.fillRect(0, 0, 700, 980); g.strokeStyle = C.tinta; g.lineWidth = 12; g.strokeRect(4, 4, 692, 972); });
  const rasgo = [[840, 640], [770, 690], [745, 668], [690, 742], [650, 728], [610, 806], [560, 800], [530, 882], [474, 884], [452, 960], [400, 972], [376, 1060], [322, 1080], [300, 1188]];
  const lado = (g, dentro) => { g.beginPath(); g.moveTo(...rasgo[0]); rasgo.slice(1).forEach((p) => g.lineTo(...p)); if (dentro) g.lineTo(840, 1188); else { g.lineTo(0, 1188); g.lineTo(0, 0); g.lineTo(840, 0); } g.closePath(); };
  const parte = (dentro) => tex(840, 1188, (g) => { lado(g, dentro); g.save(); g.clip(); arteAtividade(g); g.beginPath(); rasgo.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#E4E8F4'; g.stroke(); g.lineWidth = 10; g.strokeStyle = C.tinta; g.stroke(); g.restore(); });
  return (TX = { pagE: pagina(true), pagD: pagina(false), folha: tex(840, 1188, arteAtividade), folhaA: parte(false), folhaB: parte(true), borda: tex(64, 32, (g) => { g.fillStyle = '#F4F5FA'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#BCC6E0'; for (let y = 3; y < 32; y += 7) g.fillRect(0, y, 64, 2); }), rasgo });
}
const TINTA3 = new THREE.Color(C.tinta);
// ---------------------------------------------------------------- caderno brochura
function criaCaderno({ esc = 1, arte = 'padrao', nFolhas = 6 } = {}) {
  const T = texturas(), w = PAG.w * esc, h = PAG.h * esc, m = MIOLO, g = new THREE.Group(), eC = 0.012, b = 0.018;
  const capaTx = tex(800, 1120, (q) => { q.scale(1, 1120 / 1100); arteCapa(q, arte); }), capa = MAT({ map: capaTx }), azul = MAT({ color: C.azul }), oc = MAT({ color: C.ouro }), borda = MAT({ map: T.borda }), dentro = MAT({ color: C.amarelo });
  const sombra = (o) => { o.castShadow = o.receiveShadow = true; return o; }, add = (p, geo, mat, x, y, z) => { const o = sombra(new THREE.Mesh(geo, mat)); o.position.set(x, y, z); p.add(o); return o; };
  const casco = (p, W3, H3, D3, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(W3 + 0.024, H3 + 0.024, D3 + 0.01), new THREE.MeshBasicMaterial({ color: C.tinta, side: THREE.BackSide })); o.position.set(x, y, z); p.add(o); return o; };
  // metade de trás (fica na mesa)
  add(g, new THREE.BoxGeometry(w + b, h + b * 2, eC), [azul, azul, azul, azul, dentro, azul], w / 2 + b / 2, 0, -eC / 2);
  add(g, new THREE.BoxGeometry(w, h, m), [borda, borda, borda, borda, MAT({ map: T.pagD }), borda], w / 2, 0, m / 2); casco(g, w + b, h + b * 2, m, w / 2 + b / 2, 0, m / 2 - eC);
  // metade da frente (capa + miolo), gira na lombada
  const piv = new THREE.Group(); piv.position.set(0, 0, m + 0.004); g.add(piv);
  add(piv, new THREE.BoxGeometry(w, h, m), [borda, borda, borda, borda, borda, MAT({ map: T.pagE })], w / 2, 0, m / 2);
  add(piv, new THREE.BoxGeometry(w + b, h + b * 2, eC), [azul, azul, azul, azul, capa, dentro], w / 2 + b / 2, 0, m + eC / 2); casco(piv, w + b, h + b * 2, m, w / 2 + b / 2, 0, m / 2 + eC);
  const lomb = add(g, new THREE.BoxGeometry(0.016, h + b * 2, 1), oc, -0.008, 0, 0);
  // folhas que viram
  const NS = 28, folhas = Array.from({ length: nFolhas }, (_, i) => { const geo = new THREE.PlaneGeometry(1, h * 0.995, NS, 1), f = sombra(new THREE.Mesh(geo, MAT({ map: T.pagD, side: THREE.DoubleSide }))); f.receiveShadow = false; g.add(f); return f; });
  let chave = arte + '1';
  return {
    g, w, h, esc,
    // ab: 0 fechado … 1 aberto; viradas: lista 0..1 (0 = à direita, 1 = à esquerda)
    set(ab, viradas = []) {
      piv.rotation.y = -Math.PI * ab; const d = (m * 2 + eC * 2) * (1 - ab) + 0.012; lomb.scale.z = d; lomb.position.z = d / 2 - eC - 0.003;
      folhas.forEach((f, i) => {
        const v = viradas[i]; f.visible = v !== undefined && v > 0.001 && v < 0.999; if (!f.visible) return; const p = f.geometry.attributes.position, base = Math.PI * v, bend = -1.5 * Math.sin(Math.PI * v) * (1 - v * 0.55); let x = 0, z = 0; const X = [0], Z = [0];
        for (let s = 1; s <= NS; s++) { const a = clamp(base + bend * (s / NS), 0, Math.PI); x += Math.cos(a) * w / NS; z += Math.sin(a) * w / NS; X.push(x); Z.push(z); }
        for (let r = 0; r < 2; r++) for (let s = 0; s <= NS; s++) p.setXYZ(r * (NS + 1) + s, X[s], (r ? -1 : 1) * h * 0.4975, m + 0.006 + i * 0.0006 + Z[s]); p.needsUpdate = true; f.geometry.computeVertexNormals();
      });
    },
    // pinta a capa: lista de camadas [arte, k, recorte?]; só repinta quando muda
    capa(camadas, id) { if (id === chave) return; chave = id; const q = capaTx.userData.g; camadas.forEach(([a, k, rec]) => { q.save(); if (rec) { rec(q); q.clip(); } arteCapa(q, a, k ?? 1); q.restore(); }); capaTx.needsUpdate = true; },
  };
}
// ---------------------------------------------------------------- folha A4 deformável
const tri = (x) => Math.abs(((x % 2) + 2) % 2 - 1) * 2 - 1;
const vinco = (x, y) => (tri(x * 5.3 + y * 3.1 + 0.3) + tri(x * -3.7 + y * 6.1 + 1.1) + tri(x * 9.1 + y * -4.3 + 0.7) * 0.6 + tri(x * 2.1 + y * 11.3) * 0.5) / 3.1;
function criaFolha() {
  const T = texturas(), NX = 44, NY = 62, mk = (map) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(FOLHA.w, FOLHA.h, NX, NY), MAT({ map, side: THREE.DoubleSide, alphaTest: 0.5, flatShading: true })); o.castShadow = o.receiveShadow = true; return o; };
  const g = new THREE.Group(), a = mk(T.folha), b = mk(T.folhaB); g.add(a, b); const orig = a.geometry.attributes.position.array.slice();
  return {
    g,
    // curva: ondulação ao cair; lim: {x, y} borda do caderno (coord. da folha) para a parte que sobra; cai, amassa, rasga: 0..1
    set({ curva = 0, lim = null, cai = 0, amassa = 0, rasga = 0, fase = 0 } = {}) {
      a.material.map = rasga > 0 ? T.folhaA : T.folha; b.visible = rasga > 0; const cx = lim ? (300 / 840 - 0.5) * FOLHA.w : 0, cy = -FOLHA.h / 2;
      for (const o of [a, b]) {
        const p = o.geometry.attributes.position; if (!o.visible) continue; const ab = o === b, ang = ab ? -rasga * 0.33 : 0, ca = Math.cos(ang), sa = Math.sin(ang);
        for (let i = 0; i < p.count; i++) {
          let x = orig[i * 3], y = orig[i * 3 + 1], z = curva * (Math.sin(x * 2.6 + fase) * 0.09 + (x * x) * 0.32 + Math.sin(y * 2.1 + fase * 1.3) * 0.05);
          if (lim) {
            const dx = Math.max(0, x - lim.x), dy = Math.max(0, lim.y - y), d = Math.max(dx, dy), s = ease.s(clamp(d / 0.14)), am = amassa * clamp(d / 0.05);
            z = -cai * 0.034 * s + am * 0.085 * (vinco(x, y) * 0.8 + 0.75); x -= dx * 0.42 * amassa; y += dy * 0.40 * amassa; x += am * 0.02 * vinco(y * 1.7, x); y += am * 0.02 * vinco(x * 1.3 + 4, y);
            if (ab) { const rx = x - cx, ry = y - cy; x = cx + rx * ca - ry * sa + rasga * 0.05; y = cy + rx * sa + ry * ca - rasga * 0.05; z += rasga * 0.05 * (0.4 + clamp((x - cx) * 2)); }
          }
          p.setXYZ(i, x, y, z);
        }
        p.needsUpdate = true; o.geometry.computeVertexNormals();
      }
    },
  };
}
// ---------------------------------------------------------------- cena e câmera
function criaCena({ mesa = null, zParede = -0.3, luz = [-1.6, 2.4, 6], alvo = [0, 0] } = {}) {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 80), v = new THREE.Vector3(...luz), cz = v.z / v.length();
  s.add(new THREE.AmbientLight(0xffffff, 0.64 * Math.PI)); const d = new THREE.DirectionalLight(0xffffff, 0.36 * Math.PI / cz); d.position.set(v.x + alvo[0], v.y + alvo[1], v.z); d.target.position.set(alvo[0], alvo[1], 0); s.add(d.target); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 16 }); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.012; d.shadow.radius = 5; s.add(d);
  if (mesa) { const m = new THREE.Mesh(new THREE.PlaneGeometry(mesa.w, mesa.h), MAT({ map: mesa.tx })); m.position.set(mesa.x || 0, mesa.y || 0, -0.02); m.receiveShadow = true; s.add(m); s.userData.mesa = m; }
  else { const m = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: 0x4a2c00, opacity: 0.34, depthWrite: false })); m.position.z = zParede; m.receiveShadow = true; s.add(m); }
  const api = {
    s, cam,
    // olha para (fx, fy) com ppu pixels por unidade; tilt em graus; o ponto cai em (sx, sy) da tela
    olha(fx, fy, ppu, { tx = 0, ty = 0, roll = 0, sx = W / 2, sy = 1000, fz = 0 } = {}) {
      const D = H / (2 * Math.tan(rad(15)) * ppu), a = rad(tx), b = rad(ty); cam.position.set(fx + D * Math.sin(b) * Math.cos(a), fy - D * Math.sin(a), fz + D * Math.cos(a) * Math.cos(b)); cam.up.set(Math.sin(rad(roll)), Math.cos(rad(roll)), 0); cam.lookAt(fx, fy, fz); cam.setViewOffset(W, H, W / 2 - sx, H / 2 - sy, W, H); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    },
    desenha(g) { s.updateMatrixWorld(true); ren.render(s, cam); g.drawImage(ren.domElement, 0, 0, W, H); },
    // ponto 3D (opcionalmente em coordenadas de um objeto) → tela
    proj(x, y, z = 0, obj = null) { const p = new THREE.Vector3(x, y, z); if (obj) { obj.updateWorldMatrix(true, false); p.applyMatrix4(obj.matrixWorld); } p.project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; },
  };
  return api;
}
const preguica = (f) => { let v; return () => v || (v = f()); };
