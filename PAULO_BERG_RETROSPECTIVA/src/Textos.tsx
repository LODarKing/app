import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tl from '../dados/timeline.json';
import {lim, q, rampa} from './tempo';
import {interpolate, Easing} from 'remotion';

type Linha = string | [string, number];
type Texto = {id: string; em: number; sai: number; pos: string; anim: string; linhas: Linha[]; escala?: number; fluxo?: string};
const T = tl.textos as unknown as Texto[];
const OURO = '#F0CF93', BASE = 72, OUT = 11;
const cont = Easing.bezier(0.5, 0, 0.8, 0.4);

/** *trecho* vira destaque: serifa italica dourada, maior */
const partes = (s: string) => s.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((p) => {
  const d = p.startsWith('*'); return p.replace(/\*/g, '').trim().split(' ').filter(Boolean).map((w) => ({w, d}));
});

const Palavra: React.FC<{w: string; d: boolean; k: number; f: number; anim: string; e: number; vida: number}> = ({w, d, k, f, anim, e, vida}) => {
  const base: React.CSSProperties = d
    ? {fontFamily: 'Newsreader', fontStyle: 'italic', fontWeight: 500, color: OURO, fontSize: BASE * 1.52 * e, lineHeight: 1, letterSpacing: '-0.015em', fontVariationSettings: '"opsz" 60'}
    : {fontFamily: 'Figtree', fontWeight: 600, color: '#fff', fontSize: BASE * e, lineHeight: 1.16, letterSpacing: '-0.012em'};
  const ini = k * (anim === 'palavras' ? 3.2 : 1.4) + (d ? 4 : 0);
  let st: React.CSSProperties;
  if (d) {                                       // destaque: cortina da esquerda pra direita + assentamento de escala
    const t = rampa(f, ini, ini + 26), z = 1.07 - 0.07 * rampa(f, ini, ini + 40) + 0.025 * (f / vida);
    st = {clipPath: `inset(-30% ${100 - 115 * t}% -40% -12%)`, transform: `scale(${z})`, transformOrigin: '0% 80%'};
  } else if (anim === 'palavras') {
    const t = rampa(f, ini, ini + 22); st = {opacity: rampa(f, ini, ini + 12, (x) => x), transform: `translateY(${26 * (1 - t)}px)`};
  } else {
    const t = rampa(f, ini, ini + 24); st = {transform: `translateY(${150 * (1 - t)}%)`};
  }
  if (f <= ini) st.visibility = 'hidden';        // nada de pedaco de letra vazando antes da hora
  const miolo = <span style={{display: 'inline-block', ...base, ...st}}>{w}</span>;
  return anim === 'mascara' && !d
    ? <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0.06em 0.05em 0.2em', margin: '-0.06em -0.05em -0.2em', filter: 'drop-shadow(0 2px 14px rgba(10,6,2,.62))'}}>{miolo}</span>
    : <span style={{display: 'inline-block', filter: 'drop-shadow(0 2px 14px rgba(10,6,2,.62))'}}>{miolo}</span>;
};

const Bloco: React.FC<{t: Texto}> = ({t}) => {
  const abs = useCurrentFrame(), a = q(t.em), b = q(t.sai), e = t.escala ?? 1;
  if (abs < a || abs >= b + OUT) return null;
  const s = interpolate(abs, [b, b + OUT], [0, 1], {...lim, easing: cont});
  const lugar: React.CSSProperties = t.pos === 'alto' ? {top: 300} : {bottom: t.pos === 'final' ? 350 : 420};
  const grade = t.fluxo === 'grade';
  return <div style={{position: 'absolute', left: 84, width: 912, ...lugar, opacity: 1 - s, transform: `translateY(${-22 * s}px)`,
    display: 'flex', flexDirection: grade ? 'row' : 'column', flexWrap: grade ? 'wrap' : 'nowrap', alignItems: grade ? 'baseline' : 'flex-start', columnGap: 30, rowGap: grade ? 4 : 2}}>
    {t.linhas.map((l, i) => {
      const [txt, em] = typeof l === 'string' ? [l, null] : l, f = abs - (em === null ? a + i * 6 : q(em));
      return <div key={i} style={{display: 'flex', flexWrap: 'nowrap', whiteSpace: 'nowrap', alignItems: 'baseline', columnGap: BASE * 0.27 * e, width: grade && i === 0 ? '100%' : undefined}}>
        {partes(txt).map((p, k) => <Palavra key={k} {...p} k={k} f={f} anim={t.anim} e={e} vida={b - a} />)}
      </div>;
    })}
  </div>;
};

/** degrade de leitura: so existe embaixo (ou em cima) do texto, enquanto ha texto */
const forca = (f: number, ps: string[]) => Math.max(0, ...T.filter((t) => ps.includes(t.pos)).map((t) => rampa(f, q(t.em) - 8, q(t.em) + 14, (x) => x * x * (3 - 2 * x)) * (1 - rampa(f, q(t.sai) + 2, q(t.sai) + 24, (x) => x * x * (3 - 2 * x)))));

export const Sombra: React.FC = () => {
  const f = useCurrentFrame(), b = forca(f, ['baixo']), a = forca(f, ['alto']), fim = rampa(f, q(88), q(89.5), (x) => x * x * (3 - 2 * x));
  return <AbsoluteFill>
    <AbsoluteFill style={{opacity: Math.max(b, fim), background: 'linear-gradient(to top, rgba(12,8,5,.70) 0%, rgba(12,8,5,.62) 22%, rgba(12,8,5,.36) 36%, rgba(12,8,5,.10) 46%, transparent 54%)'}} />
    <AbsoluteFill style={{opacity: a, background: 'linear-gradient(to bottom, rgba(12,8,5,.58) 0%, rgba(12,8,5,.52) 22%, rgba(12,8,5,.20) 34%, transparent 46%)'}} />
  </AbsoluteFill>;
};
export const Textos: React.FC = () => <AbsoluteFill>{T.map((t) => <Bloco key={t.id} t={t} />)}</AbsoluteFill>;
