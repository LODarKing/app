// Capa vertical "Conheça a Arena DBV": brasão, uma jogada real no celular e a trilha.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Celular } from './Celular';
import { Fundo } from './Fundo';
import { Selo } from './Grafismos';
import { COR, FONTE_TITULO, FONTE_UI } from './lib';

export const Capa: React.FC = () => (
  <AbsoluteFill style={{ background: COR.fundo }}>
    <Fundo t={9} />
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <path d="M-80 1980 Q 220 1700 120 1450 T 520 1180" stroke={COR.areiaEsc} strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d="M-80 1980 Q 220 1700 120 1450 T 520 1180" stroke={COR.areia} strokeWidth={52} fill="none" strokeLinecap="round" />
      <path d="M-80 1980 Q 220 1700 120 1450 T 520 1180" stroke="#fff6dc" strokeWidth={8} fill="none" strokeDasharray="34 26" strokeLinecap="round" />
    </svg>
    <Celular c={{ t: 0, cx: 206, cy: 470, s: 1.32, rot: 6 }} ancora={{ x: 690, y: 1180 }} t={0}>
      <Img src={staticFile('quadros/c02_expedicao_t1_2.95.jpg')} style={{ width: 1236, height: 2744, display: 'block' }} />
    </Celular>
    <Selo x={170} y={1440} tam={150} rot={-8} />
    <div style={{ position: 'absolute', left: 80, top: 262, fontFamily: FONTE_UI, fontWeight: 800, fontSize: 76, lineHeight: 1.15, color: COR.branco, letterSpacing: '-0.02em' }}>
      <span style={{ background: COR.noite, padding: '0 14px', marginLeft: -14 }}>Conheça a</span>
    </div>
    <div style={{ position: 'absolute', left: 72, top: 392, fontFamily: FONTE_TITULO, fontWeight: 800, fontSize: 196, lineHeight: 1, color: COR.branco, letterSpacing: '-0.035em' }}>
      <span style={{ background: COR.noite, padding: '0 18px', marginLeft: -18 }}>Arena <span style={{ color: COR.ouro }}>DBV</span></span>
    </div>
    <Img src={staticFile('site/arena-dbv-brasao-480.webp')} style={{ position: 'absolute', left: 92, top: 640, width: 300, height: 289, filter: 'drop-shadow(0 18px 30px rgba(2,8,20,0.55))' }} />
  </AbsoluteFill>
);
