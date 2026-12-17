// Textos do trailer: títulos com revelação por máscara (sem fade) e legendas de até 2 linhas.
import React from 'react';
import { COR, FONTE_TITULO, FONTE_UI, TL, easeSite, prog } from './lib';

// uma palavra sobe de dentro de uma máscara no instante t0
export const Palavra: React.FC<{ texto: string; t: number; t0: number; cor?: string; sai?: number }> = ({ texto, t, t0, cor = COR.branco, sai }) => {
  const k = easeSite(prog(t, t0, t0 + 0.32));
  const ks = sai !== undefined ? easeSite(prog(t, sai, sai + 0.28)) : 0;
  if (t < t0) return <span style={{ display: 'inline-block', visibility: 'hidden' }}>{texto}</span>;
  return (
    <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.06em', marginBottom: '-0.06em' }}>
      <span style={{ display: 'inline-block', color: cor, transform: `translateY(${(1 - k) * 105 - ks * 105}%)` }}>{texto}</span>
    </span>
  );
};

// bloco de linhas: cada palavra entra com sua própria faixa navy (para ler sobre a interface)
export const Titulo: React.FC<{
  t: number; x: number; y: number; tam: number; linhas: { texto: string; t0: number; cor?: string }[][];
  sai?: number; faixa?: boolean; peso?: number; fonte?: string; entre?: number;
}> = ({ t, x, y, tam, linhas, sai, faixa = true, peso = 800, fonte = FONTE_TITULO, entre = 1.02 }) => {
  if (sai !== undefined && t > sai + 0.4) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontFamily: fonte, fontWeight: peso, fontSize: tam, lineHeight: entre, letterSpacing: '-0.025em' }}>
      {linhas.map((ln, i) => {
        const si = sai !== undefined ? sai + i * 0.04 : undefined;
        const ks = si !== undefined ? easeSite(prog(t, si, si + 0.24)) : 0;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', marginBottom: tam * 0.08 }}>
            {ln.map((w, j) => {
              const kf = easeSite(prog(t, w.t0 - 0.02, w.t0 + 0.2));
              const ultima = j === ln.length - 1;
              return (
                <span key={j} style={{ position: 'relative', display: 'inline-block', marginRight: ultima ? 0 : '0.26em' }}>
                  {faixa && t >= w.t0 - 0.02 && (
                    <span style={{ position: 'absolute', left: j === 0 ? '-0.16em' : '-0.27em', right: '-0.16em', top: '0.02em', bottom: '-0.06em', background: COR.noite, transformOrigin: '0 50%', transform: `scaleX(${kf * (1 - ks)})` }} />
                  )}
                  <span style={{ position: 'relative' }}><Palavra texto={w.texto} t={t} t0={w.t0} cor={w.cor} sai={si} /></span>
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// legendas: Manrope 800, branco sobre caixa navy, acima da interface do Instagram (base em y ≤ 1540)
export const Legenda: React.FC<{ t: number; ocultarAte?: number }> = ({ t, ocultarAte = 0 }) => {
  const l = TL.legendas.find((x: any) => t >= x.ini && t < x.fim);
  if (!l || t < ocultarAte) return null;
  const k = easeSite(prog(t, l.ini, l.ini + 0.16));
  return (
    <div style={{ position: 'absolute', left: 60, bottom: 1920 - 1535, maxWidth: 860, transform: `translateY(${(1 - k) * 14}px)` }}>
      <div style={{ background: 'rgba(7,19,38,0.94)', borderRadius: 18, padding: '16px 26px 18px', fontFamily: FONTE_UI, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: COR.branco, letterSpacing: '-0.01em', borderLeft: `8px solid ${COR.ouro}` }}>
        {l.linhas.map((ln: string, i: number) => <div key={i}>{ln}</div>)}
      </div>
    </div>
  );
};
