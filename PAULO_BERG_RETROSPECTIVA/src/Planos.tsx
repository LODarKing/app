import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import tl from '../dados/timeline.json';
import {FPS, TOTAL, q, rampa, vaivem} from './tempo';

type Plano = {em: number; clipe?: string; foto?: string; trans?: string; dur?: number; ini?: number; zoom?: number[]; foco?: number[]};
const P = tl.planos as Plano[];
const meia = (p?: Plano) => (p && p.trans !== 'corte' && p.dur ? p.dur / 2 : 0);

/** camada de video: um clipe tratado, com aproximacao lenta */
const Clipe: React.FC<{p: Plano; n: number}> = ({p, n}) => {
  const f = useCurrentFrame(), [a, b] = p.zoom ?? [1, 1.03], z = a + (b - a) * (f / n), [x, y] = p.foco ?? [50, 50];
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${x}% ${y}%`}}>
    <OffthreadVideo muted src={staticFile(`clipes/${p.clipe}.mp4`)} trimBefore={Math.round((p.ini ?? 0) * FPS)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </AbsoluteFill>;
};

/** selfie: a camera passeia da esposa pras filhas e chega no Paulo */
const Selfie: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame(), L = 2676, t = rampa(f, 6, n - 14, (x) => (1 - Math.cos(Math.PI * x)) / 2);
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={staticFile('fotos/familia_selfie.jpg')} style={{position: 'absolute', height: 1920, width: L, transform: `translateX(${-(1575 - 1575 * t)}px) scale(${1.03 + 0.02 * t})`, transformOrigin: '50% 60%'}} />
  </AbsoluteFill>;
};

/** foto final: abre do casal pra familia inteira e depois se aproxima bem devagar */
const Final: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame(), abre = rampa(f, 0, q(95.5) - q(88), vaivem), chega = rampa(f, q(92.5) - q(88), n, (x) => (x < .2 ? x * x / .36 : (x - .1) / .9));
  const z = 1.13 - 0.13 * abre + 0.06 * chega;       // a aproximacao comeca antes de a abertura acabar: a foto nunca para
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a1410'}}>
    <Img src={staticFile('fotos/familia_final.jpg')} style={{position: 'absolute', width: 1080, top: -52, transform: `scale(${z})`, transformOrigin: '46% 21%'}} />
  </AbsoluteFill>;
};

const mascara = (tipo: string | undefined, t: number): React.CSSProperties => {
  if (!tipo || tipo === 'corte' || t >= 1) return {};
  if (tipo.startsWith('varre')) {                      // borda macia que anda junto com a panoramica
    const p = -30 + 160 * t, m = `linear-gradient(${tipo === 'varre-dir' ? 270 : 90}deg, #000 ${p - 30}%, transparent ${p}%)`;
    return {maskImage: m, WebkitMaskImage: m};
  }
  return {opacity: t};
};

const Camada: React.FC<{p: Plano; n: number}> = ({p, n}) => {
  const f = useCurrentFrame(), t = p.trans && p.trans !== 'corte' ? rampa(f, 0, p.dur!, vaivem) : 1;
  return <AbsoluteFill style={mascara(p.trans, t)}>
    {p.clipe ? <Clipe p={p} n={n} /> : p.foto === 'familia_selfie' ? <Selfie n={n} /> : <Final n={n} />}
  </AbsoluteFill>;
};

export const Planos: React.FC = () => <>{P.map((p, i) => {
  const a = p.em < 0 ? 0 : Math.round(q(p.em) - meia(p)), prox = P[i + 1], b = prox ? Math.round(q(prox.em) + meia(prox)) : TOTAL;
  return <Sequence key={i} from={a} durationInFrames={b - a} name={p.clipe ?? p.foto}><Camada p={p} n={b - a} /></Sequence>;
})}</>;

/** luz quente e discreta: acompanha a entrada da foto da familia e as fusoes; vinheta leve no filme todo */
export const Luz: React.FC = () => {
  const f = useCurrentFrame(), c = q(88), s = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - c + 26) / 80))), pos = -20 + 1.5 * (f - c + 26);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'radial-gradient(120% 85% at 50% 45%, transparent 58%, rgba(14,8,4,.34) 100%)'}} />
    {s > 0 && <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.62 * s, background: `radial-gradient(75% 60% at ${pos}% 22%, #ffd9a0 0%, rgba(214,132,58,.55) 42%, transparent 78%)`}} />}
  </AbsoluteFill>;
};
