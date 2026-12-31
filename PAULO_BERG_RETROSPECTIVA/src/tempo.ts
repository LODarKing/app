import beats from '../dados/beats.json';
import tl from '../dados/timeline.json';
import {Easing, interpolate} from 'remotion';
export const FPS = tl.fps, TOTAL = Math.round(tl.duracao_s * tl.fps);
/** batida -> quadro */
export const q = (b: number) => Math.round((beats.fase + b * beats.periodo) * FPS);
export const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const sai = Easing.bezier(0.16, 1, 0.3, 1);       // chega rapido e assenta
export const vaivem = Easing.bezier(0.45, 0, 0.25, 1);   // camera
export const rampa = (f: number, a: number, b: number, e = sai) => interpolate(f, [a, b], [0, 1], {...lim, easing: e});
