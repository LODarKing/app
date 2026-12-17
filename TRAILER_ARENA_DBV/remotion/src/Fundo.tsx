// Fundo: azul profundo com curvas de nível (mapa de expedição) geradas com semente.
// O mapa desliza devagar ao longo do filme, como quem segue a trilha.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { COR, H, W, mulberry32 } from './lib';

const CEL = 24; // px por célula
const MW = 1500, MH = 4200; // tamanho do mapa
const NX = Math.ceil(MW / CEL) + 1, NY = Math.ceil(MH / CEL) + 1;

function campo(): number[][] {
  // ruído de valor em 3 oitavas, interpolação suave
  const oitavas = [
    { passo: 520, peso: 1.0, sem: 11 },
    { passo: 260, peso: 0.45, sem: 23 },
    { passo: 120, peso: 0.18, sem: 37 },
  ];
  const grades = oitavas.map((o) => {
    const r = mulberry32(o.sem);
    const gx = Math.ceil(MW / o.passo) + 2, gy = Math.ceil(MH / o.passo) + 2;
    const g: number[][] = [];
    for (let j = 0; j < gy; j++) { g.push([]); for (let i = 0; i < gx; i++) g[j].push(r()); }
    return g;
  });
  const sm = (t: number) => t * t * (3 - 2 * t);
  const f: number[][] = [];
  for (let j = 0; j < NY; j++) {
    f.push([]);
    for (let i = 0; i < NX; i++) {
      const x = i * CEL, y = j * CEL;
      let v = 0;
      oitavas.forEach((o, k) => {
        const gx = x / o.passo, gy = y / o.passo;
        const x0 = Math.floor(gx), y0 = Math.floor(gy), tx = sm(gx - x0), ty = sm(gy - y0);
        const g = grades[k];
        const a = g[y0][x0], b = g[y0][x0 + 1], c = g[y0 + 1][x0], d = g[y0 + 1][x0 + 1];
        v += o.peso * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
      });
      f[j].push(v / 1.63);
    }
  }
  return f;
}

function curvas(f: number[][], niveis: number[]): string {
  // marching squares: segmentos de cada nível num único caminho
  let d = '';
  for (const lv of niveis) {
    for (let j = 0; j < NY - 1; j++) {
      for (let i = 0; i < NX - 1; i++) {
        const a = f[j][i], b = f[j][i + 1], c = f[j + 1][i + 1], e = f[j + 1][i];
        const idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (e > lv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * CEL, y = j * CEL;
        const top = [x + CEL * (lv - a) / (b - a), y];
        const rig = [x + CEL, y + CEL * (lv - b) / (c - b)];
        const bot = [x + CEL * (lv - e) / (c - e), y + CEL];
        const lef = [x, y + CEL * (lv - a) / (e - a)];
        const seg = (p: number[], q: number[]) => { d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
        switch (idx) {
          case 1: case 14: seg(lef, bot); break;
          case 2: case 13: seg(bot, rig); break;
          case 3: case 12: seg(lef, rig); break;
          case 4: case 11: seg(top, rig); break;
          case 5: seg(lef, top); seg(bot, rig); break;
          case 6: case 9: seg(top, bot); break;
          case 7: case 8: seg(lef, top); break;
          case 10: seg(top, rig); seg(lef, bot); break;
        }
      }
    }
  }
  return d;
}

const F = campo();
const NIVEIS = [0.26, 0.32, 0.38, 0.44, 0.5, 0.56, 0.62, 0.68, 0.74];
const D_FINAS = curvas(F, NIVEIS);
const D_MESTRAS = curvas(F, [0.41, 0.59]);

export const Fundo: React.FC<{ t: number; deslocar?: number }> = ({ t, deslocar = 0 }) => {
  const y = -((t * 26 + deslocar) % (MH - H - 40));
  const x = -180 + Math.sin(t * 0.11) * 60;
  return (
    <AbsoluteFill style={{ background: COR.fundo }}>
      <svg width={MW} height={MH} style={{ position: 'absolute', left: x, top: y }}>
        <path d={D_FINAS} stroke={COR.linha} strokeWidth={1.6} fill="none" opacity={0.55} />
        <path d={D_MESTRAS} stroke="#2c6198" strokeWidth={2.6} fill="none" opacity={0.6} />
      </svg>
    </AbsoluteFill>
  );
};

export const MAPA = { W: MW, H: MH };
