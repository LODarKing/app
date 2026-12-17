// Utilidades puras: tudo é função do tempo (segundos do filme). Nada de Math.random.
import { Easing } from 'remotion';
import timeline from './dados/timeline.json';

export const TL = timeline as any;
export const FPS: number = TL.fps;
export const W = 1080;
export const H = 1920;

// Identidade do site (Manrope + azul profundo + dourado). Bricolage só nos títulos do trailer.
export const COR = {
  noite: '#0a1a31',
  fundo: '#0f2647',
  azul: '#112948',
  azul2: '#1b4778',
  linha: '#21507f',
  ouro: '#f4ca38',
  ouro2: '#f8d465',
  areia: '#e6c47c',
  areiaEsc: '#a9792f',
  branco: '#ffffff',
  tinta: '#071326',
};
export const FONTE_TITULO = "'Bricolage Grotesque', sans-serif";
export const FONTE_UI = "'Manrope', sans-serif";

export const easeSite = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.75, 0);

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

// mulberry32: ruído com semente
export function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Cam = { t: number; cx: number; cy: number; s: number; rot: number };

// câmera interpolada entre quadros-chave (suave nas duas pontas)
export function camEm(cam: Cam[], t: number): Cam {
  if (t <= cam[0].t) return cam[0];
  for (let i = 0; i < cam.length - 1; i++) {
    const a = cam[i], b = cam[i + 1];
    if (t <= b.t) {
      const k = easeIO(prog(t, a.t, b.t));
      return { t, cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) };
    }
  }
  return cam[cam.length - 1];
}

// ponto-âncora do quadro: onde (cx, cy) da tela do celular aparece
export const ANCORA = { x: 540, y: 900 };

// leva um ponto da tela (px CSS do celular) para o quadro 1080×1920
export function telaParaQuadro(c: Cam, x: number, y: number, ancora = ANCORA) {
  const r = (c.rot * Math.PI) / 180;
  const dx = (x - c.cx) * c.s, dy = (y - c.cy) * c.s;
  return { x: ancora.x + dx * Math.cos(r) - dy * Math.sin(r), y: ancora.y + dx * Math.sin(r) + dy * Math.cos(r) };
}

export const beat = (i: number) => {
  const b: number[] = TL.batidas;
  const per = (b[b.length - 1] - b[0]) / (b.length - 1);
  if (i < 0) return b[0] + i * per;
  const k = Math.floor(i);
  if (k + 1 >= b.length) return b[b.length - 1] + (i - b.length + 1) * per;
  return b[k] + (i - k) * (b[k + 1] - b[k]);
};

export const cena = (id: string) => TL.cenas.find((c: any) => c.id === id);
