// Momentos desenhados pela edição sobre as capturas reais.
import React from 'react';
import { AbsoluteFill, Img, Sequence, staticFile } from 'remotion';
import { Celular, Plano, Tela } from '../Celular';
import { Selo } from '../Grafismos';
import { Titulo } from '../Textos';
import { COR, FONTE_UI, FPS, H, TL, W, beat, camEm, clamp, easeIO, easeSite, lerp, prog, telaParaQuadro } from '../lib';

const planoPorId = (id: string): Plano => TL.planos.find((p: any) => p.id === id);

// recorte de uma captura congelada (px CSS centrado em cx, cy) num cartão
const Miniatura: React.FC<{ img: string; cx: number; cy: number; w: number; h: number; s: number }> = ({ img, cx, cy, w, h, s }) => (
  <div style={{ width: w, height: h, borderRadius: 26, overflow: 'hidden', position: 'relative', background: COR.azul, border: `6px solid ${COR.tinta}`, boxShadow: '0 22px 44px rgba(2,8,20,0.5)' }}>
    <Img src={staticFile(img)} style={{ position: 'absolute', width: 412 * s, height: 915 * s, left: w / 2 - cx * s - 6, top: h / 2 - cy * s - 6 }} />
  </div>
);

// ---------------------------------------------------------------- Arena: o brasão sai da página e as capturas do gancho o cercam
export const ArenaBrasao: React.FC<{ t: number }> = ({ t }) => {
  const m = TL.marcos;
  const p = planoPorId('home');
  if (t < m.arena_brasao || t > p.fim + 0.3) return null;
  const c0 = camEm(p.cam, m.arena_brasao);
  const ini = telaParaQuadro(c0, 347, 162);
  const k = easeSite(prog(t, m.arena_brasao, m.arena_brasao + 0.62));
  const larg0 = 115 * c0.s, larg1 = 400;
  const x = lerp(ini.x, 540, k), y = lerp(ini.y, 800, k), lw = lerp(larg0, larg1, k);
  const flutua = Math.sin((t - m.arena_brasao) * 2.4) * 6;
  const minis = m.minis;
  const destinos = [
    { x: 175, y: 770, r: -9, de: { x: -320, y: 1300 } },
    { x: 905, y: 720, r: 8, de: { x: 1400, y: 400 } },
    { x: 540, y: 1200, r: -3, de: { x: 540, y: 2300 } },
  ];
  return (
    <AbsoluteFill>
      {minis.map((mi: any, i: number) => {
        const a = m.arena_brasao + 0.14 + i * 0.1;
        const kk = easeSite(prog(t, a, a + 0.55));
        if (t < a) return null;
        const d = destinos[i];
        const orb = (t - a) * 3;
        const px = lerp(d.de.x, d.x, kk) + Math.cos(orb + i * 2) * 5;
        const py = lerp(d.de.y, d.y, kk) + Math.sin(orb + i * 2) * 7;
        const w = 236, h = 330;
        return (
          <div key={i} style={{ position: 'absolute', left: px - w / 2, top: py - h / 2, transform: `rotate(${lerp(d.r * 3, d.r, kk)}deg)` }}>
            <Miniatura img={mi.img} cx={mi.cx} cy={mi.cy} w={w} h={h} s={1.02} />
          </div>
        );
      })}
      <Img src={staticFile('site/arena-dbv-brasao-480.webp')} style={{ position: 'absolute', left: x - lw / 2, top: y - (lw * 462) / 480 / 2 + flutua * k, width: lw, height: (lw * 462) / 480, filter: `drop-shadow(0 ${18 * k}px ${30 * k}px rgba(2,8,20,0.55))` }} />
      <Titulo t={t} x={80} y={262} tam={150} linhas={[[{ texto: 'Arena', t0: m.arena_titulo }, { texto: 'DBV', t0: m.arena_titulo + 0.08, cor: COR.ouro }]]} />
      <Titulo t={t} x={84} y={440} tam={54} peso={800} fonte={FONTE_UI} linhas={[[{ texto: 'Jogos livres', t0: m.arena_titulo + 0.22 }, { texto: 'sem cadastro', t0: m.arena_titulo + 0.3 }]]} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Expedição: o selo conquistado vira o marcador da trilha
export const SeloConquistado: React.FC<{ t: number }> = ({ t }) => {
  const m = TL.marcos;
  const p = planoPorId('e_selo');
  if (t < m.selo_sai || t > p.fim + 0.05) return null;
  const c = camEm(p.cam, t);
  const o = telaParaQuadro(c, 207, 410);
  const k = easeSite(prog(t, m.selo_sai, m.selo_sai + 0.4));
  const x = lerp(o.x, 820, k), y = lerp(o.y, 1260, k) - Math.sin(Math.PI * k) * 140;
  return <Selo x={x} y={y} tam={lerp(60, 150, k)} rot={lerp(-30, 0, k)} />;
};

// selo que reaparece e se desdobra no lenço (antes da Jornada)
export const SeloViraLenco: React.FC<{ t: number }> = ({ t }) => {
  const m = TL.marcos;
  const a = m.lenco_abre - 0.3;
  if (t < a || t > m.lenco_abre + 0.12) return null;
  const k = easeSite(prog(t, a, m.lenco_abre));
  const some = prog(t, m.lenco_abre, m.lenco_abre + 0.12);
  return <Selo x={540} y={lerp(2050, 1250, k)} tam={150 * (1 - some)} rot={lerp(20, -10, k) + some * 120} />;
};

// ---------------------------------------------------------------- quatro clubes: um brasão por colcheia
const CLUBES = [
  { nome: 'Edwardo Schimidt', img: 'site/edwardo-brasao-site.webp', px: 109, py: 258, ar: 480 / 600 },
  { nome: 'Capitão Bates', img: 'site/capitao-bates-brasao.webp', px: 301, py: 258, ar: 1 },
  { nome: 'Navegadores de Cristo', img: 'site/navegadores.jpg', px: 109, py: 510, ar: 1 },
  { nome: 'Galileus', img: 'site/galileus.jpg', px: 301, py: 510, ar: 1 },
];
export const QuatroClubes: React.FC<{ t: number }> = ({ t }) => {
  const m = TL.marcos;
  const p = planoPorId('a_clubes');
  if (t < m.clubes[0] - 0.2 || t > p.fim + 0.3) return null;
  const c = camEm(p.cam, t);
  const vela = clamp(prog(t, m.clubes[0] - 0.2, m.clubes[0] + 0.1)) * 0.78;
  const pos = [{ x: 285, y: 680 }, { x: 795, y: 680 }, { x: 285, y: 1150 }, { x: 795, y: 1150 }];
  const D = 330;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(7,19,38,${vela})` }} />
      {CLUBES.map((cl, i) => {
        const a = m.clubes[i];
        if (t < a) return null;
        const k = easeSite(prog(t, a, a + 0.42));
        const o = telaParaQuadro(c, cl.px, cl.py);
        const x = lerp(o.x, pos[i].x, k), y = lerp(o.y, pos[i].y, k);
        const d = lerp(90 * c.s, D, k);
        const kn = easeSite(prog(t, a + 0.16, a + 0.5));
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: '#ffffff', border: `${lerp(2, 8, k)}px solid ${COR.ouro}`, overflow: 'hidden', boxShadow: '0 18px 40px rgba(2,8,20,0.5)' }}>
              <Img src={staticFile(cl.img)} style={{ position: 'absolute', left: '7%', top: '7%', width: '86%', height: '86%', objectFit: 'contain' }} />
            </div>
            <div style={{ position: 'absolute', left: pos[i].x - 240, width: 480, top: pos[i].y + D / 2 + 18, textAlign: 'center', overflow: 'hidden' }}>
              <div style={{ fontFamily: FONTE_UI, fontWeight: 800, fontSize: 36, color: COR.branco, transform: `translateY(${(1 - kn) * 110}%)`, letterSpacing: '-0.01em' }}>{cl.nome}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- diretoria: um único plano com os dois espaços
export const Diretoria: React.FC<{ t: number; desde: number }> = ({ t, desde }) => {
  const m = TL.marcos;
  const [dA, dB] = TL.diretoria;
  const ini = dA.ini;
  const fim = TL.cenas.find((c: any) => c.id === 'diretoria').fim + 0.3;
  const pA: Plano = { id: 'r_a', ini, fim, clipe: dA.clipe, src0: dA.src, vel: dA.vel, segs: [{ ini, fim, src: dA.src, vel: dA.vel }], cam: [], toques: [], segurar: [], borrar: [] };
  const pB: Plano = { id: 'r_b', ini: dB.ini, fim, clipe: dB.clipe, src0: dB.src, vel: dB.vel, segs: [{ ini: dB.ini, fim, src: dB.src, vel: dB.vel }], cam: [], toques: [], segurar: [], borrar: [] };
  const kIn = easeSite(prog(t, ini - 0.1, ini + 0.6));
  const kB = easeSite(prog(t, m.central_entra - 0.05, m.central_entra + 0.7));
  const deriva = (t - ini) * 0.012;
  const cA = { t, cx: 206, cy: 440, s: lerp(1.5, 1.2, kB) + deriva * 0.4, rot: lerp(-2, -4.5, kB) };
  const aA = { x: lerp(540, 312, kB), y: lerp(lerp(1150, 1000, kIn), 990, kB) };
  const cB = { t, cx: 206, cy: 440, s: 1.2 + deriva * 0.4, rot: lerp(14, 4, kB) };
  const aB = { x: lerp(1500, 778, kB), y: lerp(1300, 1080, kB) };
  return (
    <AbsoluteFill>
      <Celular c={cA} t={t} ancora={aA}><Tela p={pA} a={desde} z={fim} desde={desde} /></Celular>
      {t >= m.central_entra - 0.05 && (
        <Celular c={cB} t={t} ancora={aB}><Tela p={pB} a={dB.ini} z={fim} desde={desde} /></Celular>
      )}
      <Titulo t={t} x={80} y={250} tam={84} linhas={[
        [{ texto: 'Acesso para', t0: m.comunidade_texto }],
        [{ texto: 'diretorias', t0: m.comunidade_texto + 0.1 }, { texto: 'aprovadas', t0: m.comunidade_texto + 0.18, cor: COR.ouro }],
      ]} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cartão final
// Convite no alto, à esquerda; a trilha do tabuleiro sobe do canto e termina no brasão do Distrito.
// Depois que tudo está na tela, o selo volta ao começo da trilha e salta de casa em casa, uma por batida.
const TRILHA_FINAL: [number, number][] = [[-140, 2060], [170, 1850], [70, 1620], [380, 1500], [860, 1580], [1000, 1380], [800, 1250], [560, 1080]];
const amostrasFinal = (() => {
  const pts = TRILHA_FINAL;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  const am: [number, number][] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const qx = x0 + (x1 - x0) * 0.5 + (i % 2 ? 90 : -90), qy = y0 + (y1 - y0) * 0.5;
    d += ` Q${qx} ${qy} ${x1} ${y1}`;
    for (let j = 1; j <= 24; j++) {
      const u = j / 24;
      am.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * qx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * qy + u * u * y1]);
    }
  }
  const acum = [0];
  for (let i = 1; i < am.length; i++) acum.push(acum[i - 1] + Math.hypot(am[i][0] - am[i - 1][0], am[i][1] - am[i - 1][1]));
  return { d, am, acum, total: acum[acum.length - 1] };
})();
const pontoEm = (f: number): [number, number] => {
  const { am, acum, total } = amostrasFinal;
  const L = clamp(f) * total;
  let i = 1;
  while (i < acum.length - 1 && acum[i] < L) i++;
  const u = (L - acum[i - 1]) / Math.max(1e-6, acum[i] - acum[i - 1]);
  return [lerp(am[i - 1][0], am[i][0], u), lerp(am[i - 1][1], am[i][1], u)];
};
const CASAS_FINAL = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82];

export const CartaoFinal: React.FC<{ t: number; variante: string }> = ({ t, variante }) => {
  const c = TL.cenas.find((x: any) => x.id === 'final');
  const m = TL.marcos;
  const T = c.ini;
  if (t < T - 0.6) return null;
  const { d, total } = amostrasFinal;
  const comp = total + 40;
  const kd = easeIO(prog(t, T - 0.6, T + 0.25));
  const kb = easeSite(prog(t, T + 0.05, T + 0.7));
  const flut = Math.sin((t - T) * 1.6) * 6;
  // segunda rodada: o selo volta ao começo da trilha e salta de casa em casa, pousando em cada batida a partir da 128
  const b0 = 128;
  const per = beat(b0 + 1) - beat(b0);
  const DUR_SALTO = 0.55; // fração da batida que o salto ocupa; o pouso cai exatamente na batida
  let seloF = -1, arco = 0;
  if (t >= beat(b0) - DUR_SALTO * per) {
    const q = (t - beat(b0)) / per + DUR_SALTO;
    const casa = Math.floor(q) - 1, u = q - Math.floor(q);
    const k = clamp(u / DUR_SALTO);
    const de = casa < 0 ? -0.06 : casa >= CASAS_FINAL.length ? 1.02 : CASAS_FINAL[casa];
    const para = casa + 1 >= CASAS_FINAL.length ? 1.02 : CASAS_FINAL[casa + 1];
    seloF = lerp(de, para, easeIO(k));
    arco = Math.sin(Math.PI * k) * 70;
  }
  const acesas = seloF < 0 ? -1 : CASAS_FINAL.filter((f) => f <= seloF + 0.001).length;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <mask id="mf"><path d={d} stroke="#fff" strokeWidth={60} fill="none" strokeDasharray={`${comp * kd} ${comp}`} /></mask>
        </defs>
        <path d={d} stroke={COR.areiaEsc} strokeWidth={70} fill="none" strokeLinecap="round" strokeDasharray={`${comp * kd} ${comp}`} opacity={0.9} />
        <path d={d} stroke={COR.areia} strokeWidth={52} fill="none" strokeLinecap="round" strokeDasharray={`${comp * kd} ${comp}`} />
        <path d={d} stroke="#fff6dc" strokeWidth={8} fill="none" strokeDasharray="34 26" strokeLinecap="round" mask="url(#mf)" />
      </svg>
      {CASAS_FINAL.map((f, i) => {
        if (kd < f) return null;
        const [px, py] = pontoEm(f);
        const acesa = i < acesas;
        return <div key={i} style={{ position: 'absolute', left: px - 36, top: py - 36, width: 72, height: 72, borderRadius: 20, background: acesa ? COR.ouro : COR.azul, border: `7px solid ${acesa ? COR.tinta : COR.ouro}`, boxSizing: 'border-box' }} />;
      })}
      {kd < 1 && t < T + 0.25 && <Selo x={pontoEm(kd)[0]} y={pontoEm(kd)[1]} tam={130} />}
      {t >= T + 0.05 && (
        <Img src={staticFile('site/distrito-claro-512.webp')} style={{ position: 'absolute', left: 560 - 310 * kb, top: 1030 - 248 * kb + flut, width: 620 * kb, height: 496 * kb, filter: 'drop-shadow(0 22px 36px rgba(2,8,20,0.6))' }} />
      )}
      {seloF >= 0 && seloF < 1.0 && <Selo x={pontoEm(seloF)[0]} y={pontoEm(seloF)[1] - 30 - arco} tam={118} />}
      <Titulo t={t} x={80} y={292} tam={134} linhas={[
        [{ texto: 'Entre.', t0: m.final_palavras[0] }, { texto: 'Jogue.', t0: m.final_palavras[1] }],
        [{ texto: 'Aprenda.', t0: m.final_palavras[2], cor: COR.ouro }],
      ]} />
      <Titulo t={t} x={84} y={610} tam={46} fonte={FONTE_UI} peso={800} faixa={false} linhas={[[{ texto: 'desbravadores.amontada.chatgpt.site', t0: m.final_url }]]} />
      {variante !== 'lancamento' && (
        <Titulo t={t} x={84} y={684} tam={36} fonte={FONTE_UI} peso={800} faixa={false} linhas={[[{ texto: 'Lançamento oficial · 17 de janeiro de 2027', t0: m.final_lancamento, cor: COR.ouro }]]} />
      )}
    </AbsoluteFill>
  );
};
