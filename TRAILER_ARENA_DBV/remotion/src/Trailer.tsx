// O trailer inteiro: função pura do quadro. Cenas em camadas, trilha do tabuleiro ligando as cenas.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Plano, PlanoCelular } from './Celular';
import { Fundo } from './Fundo';
import { FaixaTrilha, LencoVarre, PASSAGEM_DUR, clipEntrando, clipSaindo } from './Grafismos';
import { Legenda, Titulo } from './Textos';
import { ArenaBrasao, CartaoFinal, Diretoria, QuatroClubes, SeloConquistado, SeloViraLenco } from './cenas/Especiais';
import { COR, FPS, TL, camEm } from './lib';

// cenas que começam com a trilha do tabuleiro cruzando o quadro
const COM_TRILHA = ['expedicao', 'duelo', 'pontinhos', 'biblioteca', 'agenda', 'diretoria', 'conquista'];
const D2 = PASSAGEM_DUR / 2;

const Camada: React.FC<{ cenaId: string; t: number; frame: number; a: number; z: number; variante: string }> = ({ cenaId, t, frame, a, z, variante }) => {
  const c = TL.cenas.find((x: any) => x.id === cenaId);
  const planos: Plano[] = TL.planos.filter((p: any) => p.cena === cenaId);
  const fromCena = Math.round(a * FPS);
  const entra = COM_TRILHA.indexOf(cenaId);
  const prox = TL.cenas[TL.cenas.indexOf(c) + 1];
  const sai = prox ? COM_TRILHA.indexOf(prox.id) : -1;
  let clip: string | undefined;
  if (entra >= 0 && t < c.ini + D2) clip = clipEntrando(t, c.ini, entra);
  else if (sai >= 0 && t > c.fim - D2) clip = clipSaindo(t, c.fim, sai);
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      {planos.map((p, i) => {
        // limites em quadros inteiros: o mesmo arredondamento decide quem aparece e onde a Sequence começa
        const from = Math.round((i === 0 ? a : p.ini) * FPS);
        const ate = Math.round((i === planos.length - 1 ? z : p.fim) * FPS);
        if (frame < from || frame >= ate) return null;
        const pa = from / FPS, pz = ate / FPS;
        return (
          <Sequence key={p.id} from={from - fromCena} durationInFrames={ate - from} layout="none">
            <PlanoCelular p={p} t={t} a={pa} z={pz} desde={from / FPS} c={camEm(p.cam, t)} />
          </Sequence>
        );
      })}
      {cenaId === 'gancho' && (
        <Titulo t={t} x={72} y={262} tam={142} sai={TL.batidas[7] - 0.3} linhas={[
          [{ texto: 'Sua', t0: TL.palavras[0].ini }, { texto: 'unidade', t0: TL.palavras[1].ini }],
          [{ texto: 'topa', t0: TL.palavras[2].ini }, { texto: 'o', t0: TL.palavras[3].ini }],
          [{ texto: 'desafio?', t0: TL.palavras[4].ini, cor: COR.ouro }],
        ]} />
      )}
      {cenaId === 'home' && <ArenaBrasao t={t} />}
      {cenaId === 'expedicao' && <SeloConquistado t={t} />}
      {cenaId === 'agenda' && <QuatroClubes t={t} />}
      {cenaId === 'diretoria' && <Diretoria t={t} desde={fromCena / FPS} />}
      {cenaId === 'final' && <CartaoFinal t={t} variante={variante} />}
    </AbsoluteFill>
  );
};

export const Trailer: React.FC<{ variante: 'prelancamento' | 'lancamento' }> = ({ variante }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const m = TL.marcos;
  const esp = TL.cenas.find((c: any) => c.id === 'especialidade').ini;
  return (
    <AbsoluteFill style={{ background: COR.fundo }}>
      <Fundo t={t} />
      {TL.cenas.map((c: any, i: number) => {
        const entra = COM_TRILHA.includes(c.id);
        const prox = TL.cenas[i + 1];
        const sai = prox && COM_TRILHA.includes(prox.id);
        const from = Math.round(Math.max(0, c.ini - (entra ? D2 : 0)) * FPS);
        const ate = i === TL.cenas.length - 1 ? TL.quadros : Math.round((c.fim + (sai ? D2 : 0)) * FPS);
        if (frame < from || frame >= ate) return null;
        return (
          <Sequence key={c.id} from={from} durationInFrames={ate - from} layout="none">
            <Camada cenaId={c.id} t={t} frame={frame} a={from / FPS} z={ate / FPS} variante={variante} />
          </Sequence>
        );
      })}
      {COM_TRILHA.map((id, idx) => {
        const T = TL.cenas.find((c: any) => c.id === id).ini;
        return <FaixaTrilha key={id} t={t} T={T} idx={idx} />;
      })}
      <SeloViraLenco t={t} />
      <LencoVarre t={t} ini={m.lenco_abre} cobre={m.lenco_cobre} sai={m.lenco_sai} origem={{ x: 540, y: 1250 }} dir={1} />
      <LencoVarre t={t} ini={esp - 0.5} cobre={esp} sai={esp + 0.56} origem={{ x: 1250, y: 2100 }} dir={-1} />
      <Legenda t={t} ocultarAte={TL.legendas[1].ini} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
