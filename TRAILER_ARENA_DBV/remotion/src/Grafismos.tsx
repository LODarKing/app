// Recursos da edição (não são funções do site): a trilha do tabuleiro que liga as cenas,
// o selo que salta nela e o lenço que nasce do selo.
import React from 'react';
import { COR, H, W, clamp, easeIO, easeSite, lerp, mulberry32, prog } from './lib';

// ---------------------------------------------------------------- selo (desenho original)
export const Selo: React.FC<{ x: number; y: number; tam: number; rot?: number; opacity?: number }> = ({ x, y, tam, rot = 0, opacity = 1 }) => {
  const n = 18;
  let d = '';
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 50 : 45;
    d += `${i === 0 ? 'M' : 'L'}${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
  }
  return (
    <svg width={tam} height={tam * 1.25} viewBox="0 0 120 150" style={{ position: 'absolute', left: x - tam / 2, top: y - tam / 2, transform: `rotate(${rot}deg)`, opacity, overflow: 'visible' }}>
      <path d="M38 88 L26 146 L44 134 L56 148 L62 96 Z" fill="#d9a514" stroke={COR.tinta} strokeWidth={3} strokeLinejoin="round" />
      <path d="M82 88 L94 146 L76 134 L64 148 L58 96 Z" fill="#d9a514" stroke={COR.tinta} strokeWidth={3} strokeLinejoin="round" />
      <path d={d + 'Z'} fill={COR.ouro} stroke={COR.tinta} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={60} cy={60} r={34} fill={COR.azul} stroke={COR.tinta} strokeWidth={3} />
      <path d="M60 34 L66 54 L86 60 L66 66 L60 86 L54 66 L34 60 L54 54 Z" fill={COR.ouro2} stroke={COR.tinta} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={60} cy={60} r={4.5} fill={COR.tinta} />
    </svg>
  );
};

// ---------------------------------------------------------------- passagem: a trilha cruza o quadro
export const PASSAGEM_DUR = 0.52;
const LARG = 300; // largura da faixa da trilha (perpendicular)

export function geomPassagem(t: number, T: number, idx: number) {
  const k = easeIO(prog(t, T - PASSAGEM_DUR / 2, T + PASSAGEM_DUR / 2));
  const pos = lerp(H + 420, -420, k);
  const r = mulberry32(900 + idx);
  const ang = (r() > 0.5 ? 1 : -1) * (9 + r() * 8);
  const tg = Math.tan((ang * Math.PI) / 180);
  const meia = LARG / 2 / Math.cos((ang * Math.PI) / 180);
  const linha = (x: number, off: number) => pos + off + (x - W / 2) * tg;
  return { k, pos, ang, tg, meia, linha };
}

export function clipSaindo(t: number, T: number, idx: number) {
  const g = geomPassagem(t, T, idx);
  return `polygon(0px 0px, ${W}px 0px, ${W}px ${g.linha(W, -g.meia) + 2}px, 0px ${g.linha(0, -g.meia) + 2}px)`;
}
export function clipEntrando(t: number, T: number, idx: number) {
  const g = geomPassagem(t, T, idx);
  return `polygon(0px ${g.linha(0, g.meia) - 2}px, ${W}px ${g.linha(W, g.meia) - 2}px, ${W}px ${H}px, 0px ${H}px)`;
}

export const FaixaTrilha: React.FC<{ t: number; T: number; idx: number; comSelo?: boolean }> = ({ t, T, idx, comSelo = true }) => {
  if (t < T - PASSAGEM_DUR / 2 || t > T + PASSAGEM_DUR / 2) return null;
  const g = geomPassagem(t, T, idx);
  const comp = 2600;
  // casas ao longo da linha central (espaçamento fixo, deslocadas pela semente)
  const r = mulberry32(400 + idx);
  const fase = 60 + r() * 120;
  const casas = [];
  for (let i = -6; i <= 6; i++) casas.push(i * 240 + fase);
  // o selo salta de uma casa para a seguinte durante a passagem
  const salto = easeSite(prog(t, T - 0.12, T + 0.16));
  const xs = lerp(casas[5], casas[6], salto);
  const arco = Math.sin(Math.PI * clamp(salto)) * 90;
  return (
    <div style={{ position: 'absolute', left: W / 2, top: g.pos, width: 0, height: 0, transform: `rotate(${g.ang}deg)` }}>
      <div style={{ position: 'absolute', left: -comp / 2, top: -LARG / 2, width: comp, height: LARG, background: COR.areia, borderTop: `14px solid ${COR.areiaEsc}`, borderBottom: `14px solid ${COR.areiaEsc}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: -comp / 2, top: -LARG / 2 + 14, width: comp, height: 26, background: 'rgba(120,80,20,0.18)' }} />
      <svg width={comp} height={20} style={{ position: 'absolute', left: -comp / 2, top: -10 }}>
        <line x1={0} y1={10} x2={comp} y2={10} stroke="#fff6dc" strokeWidth={9} strokeDasharray="46 34" strokeLinecap="round" strokeDashoffset={-fase} />
      </svg>
      {casas.map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 44, top: -44, width: 88, height: 88, borderRadius: 24, background: COR.azul, border: `7px solid ${COR.ouro}`, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(80,50,10,0.35)' }} />
      ))}
      {comSelo && <Selo x={xs} y={-30 - arco} tam={128} rot={-g.ang} />}
    </div>
  );
};

// ---------------------------------------------------------------- lenço: varre o quadro e cobre o corte
// fase: 'nasce' (do selo até cobrir) e 'sai' (descobre a cena nova). dir: 1 sobe para a direita, -1 para a esquerda.
export const LencoVarre: React.FC<{ t: number; ini: number; cobre: number; sai: number; origem: { x: number; y: number }; dir?: number }> = ({ t, ini, cobre, sai, origem, dir = 1 }) => {
  if (t < ini || t > sai) return null;
  let x: number, y: number, esc: number, rot: number;
  if (t <= cobre) {
    const k = easeIn(prog(t, ini, cobre));
    x = lerp(origem.x, W / 2, k); y = lerp(origem.y, H / 2 - 100, k);
    esc = lerp(0.12, 12, k * k); rot = lerp(-40 * dir, 8 * dir, k);
  } else {
    const k = easeSite(prog(t, cobre, sai));
    x = lerp(W / 2, W / 2 + dir * 3400, k); y = lerp(H / 2 - 100, -3600, k);
    esc = 12; rot = lerp(8 * dir, 24 * dir, k);
  }
  return (
    <svg width={400} height={330} viewBox="0 0 400 330" style={{ position: 'absolute', left: x - 200, top: y - 120, transform: `rotate(${rot}deg) scale(${esc})`, transformOrigin: '200px 120px', overflow: 'visible' }}>
      <path d="M8 20 L392 20 L200 320 Z" fill={COR.ouro} stroke={COR.tinta} strokeWidth={4} strokeLinejoin="round" />
      <path d="M8 20 L392 20 L360 70 L40 70 Z" fill="#e2b21e" stroke={COR.tinta} strokeWidth={4} strokeLinejoin="round" />
      <path d="M150 70 L250 70 L200 148 Z" fill="#d9a514" opacity={0.6} />
      <ellipse cx={200} cy={118} rx={30} ry={22} fill={COR.azul} stroke={COR.tinta} strokeWidth={4} />
      <ellipse cx={200} cy={118} rx={14} ry={9} fill={COR.ouro2} />
    </svg>
  );
};

const easeIn = (x: number) => x * x * x;
