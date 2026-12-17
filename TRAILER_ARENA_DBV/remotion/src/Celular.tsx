// O celular: a captura real (1236×2744 = 412×915 CSS ×3) posicionada pela câmera do plano.
// Com escala alta a tela ocupa o quadro inteiro e a moldura fica fora dele; quando a câmera
// recua, a moldura aparece em volta da própria interface.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { ANCORA, Cam, COR, FPS, clamp, easeSite, prog, telaParaQuadro } from './lib';

const VW = 1236, VH = 2744, K = 3; // pixels do vídeo por px CSS

export type Plano = {
  id: string; ini: number; fim: number; clipe: string; src0: number; vel: number;
  segs: any[]; cam: Cam[]; toques: { t: number; x: number; y: number; rotulo: string }[];
  segurar: { ini: number; fim: number; x: number; y: number }[];
  borrar: { x: number; y: number; w: number; h: number; ate: number }[];
};

// Conteúdo da tela: vídeo (com trecho congelado no fim, se houver) entre os tempos a e z do filme.
export const Tela: React.FC<{ p: Plano; a: number; z: number; desde: number }> = ({ p, a, z, desde }) => {
  // desde = instante do filme em que a Sequence-mãe começa (para converter em quadros locais)
  const still = p.segs.find((s) => s.still);
  const corte = still ? still.ini : Infinity;
  const fimVideo = Math.min(z, corte);
  const out: React.ReactNode[] = [];
  if (fimVideo > a) {
    const from = Math.round((a - desde) * FPS);
    const dur = Math.max(1, Math.round((fimVideo - desde) * FPS) - from);
    const srcA = Math.max(0, p.src0 + (a - p.ini) * p.vel);
    out.push(
      <Sequence key="v" from={from} durationInFrames={dur} layout="none">
        <OffthreadVideo src={staticFile(`clipes/${p.clipe}.mp4`)} trimBefore={Math.round(srcA * FPS)}
          playbackRate={p.vel} muted style={{ width: VW, height: VH, display: 'block' }} />
      </Sequence>,
    );
  }
  if (still && z > corte) {
    const from = Math.round((Math.max(a, corte) - desde) * FPS);
    out.push(
      <Sequence key="s" from={from} layout="none">
        <Img src={staticFile(still.still)} style={{ width: VW, height: VH, display: 'block', position: 'absolute', left: 0, top: 0 }} />
      </Sequence>,
    );
  }
  return <>{out}</>;
};

// Moldura + tela, transformadas pela câmera. children = camadas extras no espaço da tela (px CSS).
export const Celular: React.FC<{
  c: Cam; ancora?: { x: number; y: number }; children?: React.ReactNode; sombra?: boolean;
  t: number; borrar?: Plano['borrar'];
}> = ({ c, ancora = ANCORA, children, sombra = true, t, borrar = [] }) => {
  const sc = c.s / K;
  const tr = `translate(${ancora.x}px, ${ancora.y}px) rotate(${c.rot}deg) scale(${sc}) translate(${-c.cx * K}px, ${-c.cy * K}px)`;
  const bz = 14 * K; // espessura da moldura
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: VW, height: VH, transformOrigin: '0 0', transform: tr }}>
      <div style={{
        position: 'absolute', left: -bz, top: -bz, width: VW + 2 * bz, height: VH + 2 * bz, borderRadius: 58 * K,
        background: COR.tinta, border: `${1.5 * K}px solid #2b5687`,
        boxShadow: sombra ? `0 ${30 * K}px ${70 * K}px rgba(2,8,20,0.55)` : undefined,
      }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: VW, height: VH, borderRadius: 44 * K, overflow: 'hidden', background: '#0b1d36' }}>
        {children}
        {borrar.filter((b) => t < b.ate).map((b, i) => (
          <div key={i} style={{
            position: 'absolute', left: b.x * K, top: b.y * K, width: b.w * K, height: b.h * K,
            backdropFilter: `blur(${16 * K}px)`, WebkitBackdropFilter: `blur(${16 * K}px)`, background: 'rgba(16,40,72,0.35)',
          }} />
        ))}
      </div>
    </div>
  );
};

// A mão que toca: chega, pressiona no instante real do toque (onda dourada) e sai.
export const Mao: React.FC<{ x: number; y: number; t: number; tToque: number; s: number; segurarAte?: number }> = ({ x, y, t, tToque, s, segurarAte }) => {
  const fimPress = segurarAte ?? tToque + 0.08;
  const chega = easeSite(prog(t, tToque - 0.34, tToque - 0.02));
  const sai = prog(t, fimPress + 0.12, fimPress + 0.42);
  if (t < tToque - 0.34 || t > fimPress + 0.42) return null;
  const tam = 150 * clamp(s / 2.5, 0.62, 1.15);
  const off = (1 - chega) * 1 + sai * sai * 1.2;
  const dx = off * tam * 1.1, dy = off * tam * 1.9;
  const press = t >= tToque - 0.02 && t <= fimPress + 0.1 ? 0.93 : 1;
  const onda = prog(t, tToque, tToque + 0.42);
  return (
    <>
      {t >= tToque && onda < 1 && (
        <div style={{
          position: 'absolute', left: x, top: y, width: 10, height: 10, marginLeft: -5, marginTop: -5, borderRadius: '50%',
          border: `${5 * (1 - onda) + 1}px solid ${COR.ouro}`, transform: `scale(${1 + onda * tam * 0.07})`, opacity: 1 - onda,
        }} />
      )}
      <svg width={tam} height={tam * 1.5} viewBox="0 0 100 150" style={{
        position: 'absolute', left: x - tam * 0.3 + dx, top: y - tam * 0.06 + dy, overflow: 'visible',
        transform: `scale(${press})`, transformOrigin: '30% 4%',
      }}>
        {/* dedo indicador + mão, traço navy, desenho plano */}
        <path d="M30 6 C22 6 18 12 18 20 L18 78 C12 72 4 72 2 80 C0 88 8 96 14 104 L30 128 C38 140 50 146 66 146 L74 146 C90 146 98 134 98 118 L98 72 C98 64 92 60 86 62 C86 54 80 50 74 52 C73 45 66 42 60 45 L42 45 L42 20 C42 12 38 6 30 6 Z"
          fill="#ffe2c6" stroke={COR.tinta} strokeWidth={5} strokeLinejoin="round" />
        <path d="M60 45 L60 74 M74 52 L74 76 M86 62 L86 80" stroke={COR.tinta} strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M24 14 C26 10 34 10 36 14" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.7} />
      </svg>
    </>
  );
};

// Plano completo: tela + mãos. Renderizado dentro de uma Sequence que começa em `desde`.
export const PlanoCelular: React.FC<{ p: Plano; t: number; a: number; z: number; desde: number; c: Cam; maos?: boolean; ancora?: { x: number; y: number } }> = ({ p, t, a, z, desde, c, maos = true, ancora = ANCORA }) => {
  return (
    <AbsoluteFill>
      <Celular c={c} t={t} borrar={p.borrar} ancora={ancora}>
        <Tela p={p} a={a} z={z} desde={desde} />
      </Celular>
      {maos && p.toques.filter((q) => q.t - p.ini >= 0.3).map((q, i) => {
        const pt = telaParaQuadro(c, q.x, q.y, ancora);
        return <Mao key={i} x={pt.x} y={pt.y} t={t} tToque={q.t} s={c.s} />;
      })}
      {maos && p.segurar.map((g, i) => {
        const pt = telaParaQuadro(c, g.x, g.y, ancora);
        return <Mao key={'g' + i} x={pt.x} y={pt.y} t={t} tToque={Math.max(g.ini, p.ini + 0.36)} s={c.s} segurarAte={g.fim} />;
      })}
    </AbsoluteFill>
  );
};
