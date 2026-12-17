// Composições: trailer de pré-lançamento, trailer do dia do lançamento e a capa vertical.
import React from 'react';
import { Composition, Still, continueRender, delayRender, staticFile } from 'remotion';
import { Trailer } from './Trailer';
import { Capa } from './Capa';
import { FPS, H, TL, W } from './lib';

const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

if (typeof document !== 'undefined') {
  const h = delayRender('fontes');
  const fontes = [
    new FontFace('Manrope', `url(${staticFile('fontes/manrope.woff2')}) format('woff2')`, { weight: '200 800', unicodeRange: LATIN }),
    new FontFace('Manrope', `url(${staticFile('fontes/manrope-ext.woff2')}) format('woff2')`, { weight: '200 800', unicodeRange: EXT }),
    new FontFace('Bricolage Grotesque', `url(${staticFile('fontes/bricolage.woff2')}) format('woff2')`, { weight: '200 800', unicodeRange: LATIN }),
    new FontFace('Bricolage Grotesque', `url(${staticFile('fontes/bricolage-ext.woff2')}) format('woff2')`, { weight: '200 800', unicodeRange: EXT }),
  ];
  Promise.all(fontes.map((f) => f.load()))
    .then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); })
    .catch((e) => { console.error(e); continueRender(h); });
}

export const Root: React.FC = () => (
  <>
    <Composition id="Trailer" component={Trailer} durationInFrames={TL.quadros} fps={FPS} width={W} height={H} defaultProps={{ variante: 'prelancamento' as const }} />
    <Composition id="TrailerLancamento" component={Trailer} durationInFrames={TL.quadros} fps={FPS} width={W} height={H} defaultProps={{ variante: 'lancamento' as const }} />
    <Still id="Capa" component={Capa} width={W} height={H} />
  </>
);
