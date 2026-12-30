// Monta timeline.js: tempos do filme a partir dos tempos reais das palavras (ElevenLabs) + pausas do config.
// Todos os eventos (imagem e som) são encaixados na semicolcheia de 120 bpm (0,125 s). Uso: node audio/montar_timeline.mjs
import fs from 'node:fs';
const CFG = new Function(fs.readFileSync('config.js', 'utf8') + ';return CFG;')();
const N = JSON.parse(fs.readFileSync('narracao/palavras_elevenlabs.json', 'utf8'));
const r3 = (x) => Math.round(x * 1000) / 1000, G = 60 / CFG.bpm / 4, snap = (x) => r3(Math.round(x / G) * G);
const F = (t) => r3(t + CFG.inicioVoz + CFG.pausas.reduce((s, [c, d]) => s + (t >= c ? d : 0), 0));
const pal = N.palavras.map(([w, a, b]) => [w, F(a), F(b - 0.001)]);
const W = (s, n = 0) => { const l = pal.filter((p) => p[0].toLowerCase().replace(/[.,!?]/g, '') === s); if (!l[n]) throw new Error('palavra ' + s + ' ' + n); return l[n][1]; };
const fimVoz = F(N.duracao_s), dur = r3(Math.ceil((fimVoz + CFG.fimExtra) / 0.5) * 0.5);
const ev = {
  // cena 1
  mascote: 0.125, atencao: W('atenção') + 0.09, familias: W('famílias'), regua: W('temos'), cadernos1: W('orientação'), copo: W('importante'), folhas1: W('importante') + 0.375,
  qual: W('cadernos'), certo: W('cadernos') + 0.375, para2027: W('crianças'), mergulho: 6.0,
  // cena 2
  chega: W('para') + 0.125, pousa: W('escolares'), titulo2: W('cadernos', 1), padrao2: W('tamanho'), ok2: W('padrão'), abre2: W('modelo') + 0.25, folheia: W('brochura') + 0.25, pagina: 12.5,
  // cena 3
  titulo3: W('atividades', 1), dupla: W('preparadas'), desce: W('folhas') + 0.25, pousaA: W('a4') + 0.5, pousaB: W('a4') + 0.75, ok3: 16.125, nao3: W('menores'), vaiMenor: W('menores') + 0.375,
  sobra: W('ficam'), setas: W('sobrando'), fecha: W('podem') - 0.125, bate: W('acabar') + 0.125, rasga: W('rasgando'), amassa: W('amassando'), abreQuadro: W('amassando') + 0.75, mergulho4: 23.5,
  // cena 4
  pers: W('personalização'), pode: W('está') + 0.125, capa1: W('liberada') + 0.125, capa2: W('podem', 1), capa3: W('decoração'), capa4: W('preferirem'), menor4: W('mantenham'), dimin: W('tamanho', 1), nao4: W('padrão', 1) + 0.25, sai4: W('brochura', 1) + 0.25, reguaPassa: 32.875,
  // cena 5
  mochila: 33.5, guarda1: W('ajudamos') + 0.25, guarda2: W('organizar') + 0.375, guarda3: W('preservar') + 0.375, guarda4: W('atividades', 2) + 0.375, fechaMochila: W('crianças', 1) + 0.25,
  agradece: W('agradecemos'), compreensao: W('compreensão'), nucleo: W('todas'),
  // vinheta
  vinheta: 42.25, disco: 42.625, anel: 43.0, letras: 43.375, fita: 43.875, faixa: 44.125, logo: 44.5,
};
for (const k in ev) ev[k] = snap(ev[k]);
const cenas = [['c1', 0, 6.5], ['c2', 6.5, 12.75], ['c3', 12.75, 23.875], ['c4', 23.875, 33.125], ['c5', 33.125, 42.25], ['c6', 42.25, dur]].map(([id, a, b]) => ({ id, t0: a, t1: b }));
// legendas: consome as palavras na ordem e confere o texto
let i = 0; const leg = CFG.legendas.map((s) => {
  let chave = false; const ws = s.split(' ').map((raw) => {
    if (raw.startsWith('*')) chave = true; const k = chave; if (raw.endsWith('*')) chave = false;
    const w = raw.replace(/\*/g, ''); if (w !== pal[i][0]) throw new Error(`legenda "${w}" difere da narração "${pal[i][0]}"`);
    const p = pal[i++]; return [w, p[1], p[2], k ? 1 : 0];
  }); return { a: ws[0][1] - 0.06, b: ws[ws.length - 1][2], ws };
});
if (i !== pal.length) throw new Error('sobraram palavras sem legenda');
leg.forEach((l, k) => { const n = leg[k + 1]; l.a = r3(Math.max(0, l.a)); l.b = r3(n && n.a - l.b < 0.45 ? n.a : l.b + 0.25); });
const TL = { fps: CFG.fps, bpm: CFG.bpm, dur, fimVoz, cenas, ev, legendas: leg, inicioVoz: CFG.inicioVoz, pausas: CFG.pausas };
fs.writeFileSync('timeline.js', 'const TL = ' + JSON.stringify(TL) + ';\nif (typeof window !== "undefined") window.TL = TL;\n');
fs.writeFileSync('audio/timeline.json', JSON.stringify(TL, null, 1));
const ts = (x) => { const ms = Math.round(x * 1000), p = (v, n = 2) => String(v).padStart(n, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync('CECS_Orientacao_Cadernos_2027.srt', leg.map((l, k) => `${k + 1}\n${ts(l.a)} --> ${ts(l.b)}\n${l.ws.map((w) => w[0]).join(' ')}\n`).join('\n'));
console.log('duração', dur, 'fim da voz', fimVoz); console.log(Object.entries(ev).map(([k, v]) => `${k} ${v}`).join(' | '));
