import React from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, staticFile} from 'remotion';
import {FPS, TOTAL} from './tempo';
import {Luz, Planos} from './Planos';
import {Sombra, Textos} from './Textos';

const espera = delayRender('fontes');
Promise.all([['Figtree', 'fontes/figtree.woff2', 'normal', '300 900'], ['Newsreader', 'fontes/newsreader-italic.woff2', 'italic', '200 800']].map(([n, u, s, w]) =>
  new FontFace(n, `url(${staticFile(u)}) format('woff2')`, {style: s, weight: w}).load().then((f) => (document.fonts as any).add(f)))).then(() => continueRender(espera));

/** semTexto: so imagem (usado pra tirar o fotograma final limpo) */
export const Filme: React.FC<{semTexto?: boolean; semSom?: boolean}> = ({semTexto, semSom}) => <AbsoluteFill style={{background: '#0d0906'}}>
  <Planos />
  <Luz />
  <Sombra />
  {!semTexto && <Textos />}
  {!semSom && <Audio src={staticFile('audio/trilha_master.wav')} />}
</AbsoluteFill>;

export const Root: React.FC = () => <Composition id="Retrospectiva" component={Filme} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} defaultProps={{semTexto: false, semSom: false}} />;

// contrato do estudio: filme = funcao pura do tempo
(window as any).seek = (t: number) => (window as any).remotion_setFrame?.(Math.round(t * FPS), 'Retrospectiva', 1);
