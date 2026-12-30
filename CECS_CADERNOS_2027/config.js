// Tudo que se edita sem mexer no desenho: cores (medidas na logo), textos, pausas e legendas.
const CFG = {
  W: 1080, H: 1920, fps: 30, bpm: 120,
  cor: {
    azul: '#3959A6', azulEsc: '#2C4687', azulFundo: '#22376F', tinta: '#0E1530', azulClaro: '#5877C4',
    amarelo: '#FFE81A', ouro: '#FFC928', branco: '#FEFEFE',
    ok: '#1FA45B', erro: '#E0333A',              // só nos selos de aprovação e erro
  },
  fonte: { titulo: 'Caprasimo', ui: 'Archivo' },
  // Pausas acrescentadas no silêncio natural da fala (a voz não é acelerada nem esticada).
  // [ponto de corte na gravação original, silêncio acrescentado]
  inicioVoz: 0.35, fimExtra: 4.75,
  pausas: [[5.65, 0.35], [11.45, 0.55], [14.82, 0.35], [21.5, 0.75], [30.5, 0.5]],
  // Legendas: cada linha é um bloco; *asteriscos* marcam a palavra-chave (amarelo).
  legendas: [
    '*Atenção, famílias!*', 'Temos uma *orientação importante*', 'sobre os *cadernos* das crianças.',
    'Para as *atividades escolares,*', 'solicitamos cadernos', 'no *tamanho padrão*', 'do modelo *brochura.*',
    'As atividades são preparadas', 'em *folhas A4.*', 'Nos cadernos *menores,*', 'partes das folhas ficam *sobrando*', 'e podem acabar', '*rasgando* ou *amassando.*',
    'E a *personalização?*', 'Está *liberada!*', 'Vocês podem escolher', 'a *decoração* que preferirem,', 'desde que mantenham', 'o *tamanho padrão*', 'da brochura.',
    'Com esse cuidado,', 'ajudamos a *organizar* e *preservar*', 'as *atividades* das crianças.', '*Agradecemos* a compreensão', 'de todas as *famílias!*',
  ],
  texto: {
    c1a: ['ATENÇÃO,', 'FAMÍLIAS!'], c1b: ['Qual é o', 'caderno certo', 'para 2027?'],
    c2a: ['CADERNO', 'BROCHURA'], c2b: 'Tamanho padrão',
    c3a: ['ATIVIDADES EM', 'FOLHAS A4'], c3ok: 'Tamanho padrão', c3nao: 'Tamanho menor',
    c3b: ['Folhas sobrando,', 'amassadas ou', 'rasgadas'], c3nota: 'Comparação ilustrativa',
    c4a: ['PERSONALIZAR?', 'PODE!'], c4b: ['DIMINUIR', 'O TAMANHO?', 'NÃO!'], c4m: 'mesmo tamanho',
    c5a: ['Agradecemos', 'a compreensão!'], c5b: 'Núcleo Gestor',
  },
};
if (typeof window !== 'undefined') window.CFG = CFG;
