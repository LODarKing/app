// um passo automático da Expedição: age dentro do cartão de missão; resolve "Sinais de pista" lendo a instrução
(async () => {
  const visivel = (b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.disabled; };
  const todos = [...document.querySelectorAll('button')].filter(visivel);
  const conf = [...document.querySelectorAll('button')].find(b => /Confirmar sequência/.test(b.innerText));
  if (conf && conf.getBoundingClientRect().height > 0) {
    if (!conf.disabled) { conf.click(); return 'clicou: Confirmar sequência'; }
    const txt = document.body.innerText;
    const m = txt.match(/segundos\s*\n(?:\d+ s\s*\n)?\s*([^\n]+)\n/);
    const instr = (m ? m[1] : '').toLowerCase();
    const mapa = [['volte', 'Volte'], ['siga', 'Siga em frente'], ['em frente', 'Siga em frente'], ['esquerda', 'Vire à esquerda'], ['direita', 'Vire à direita'], ['espere', 'Espere aqui'], ['aguarde', 'Espere aqui']];
    const achados = [];
    for (const [k, v] of mapa) { let i = instr.indexOf(k); while (i >= 0) { achados.push([i, v]); i = instr.indexOf(k, i + 1); } }
    achados.sort((a, b) => a[0] - b[0]);
    const seq = []; for (const [, v] of achados) if (seq[seq.length - 1] !== v) seq.push(v);
    for (const v of seq) { const b = todos.find(b => b.innerText.trim() === v); if (b) { b.click(); await new Promise(r => setTimeout(r, 250)); } }
    return 'sinais: "' + instr + '" -> ' + seq.join(', ');
  }
  const prio = [/^Atalho com desafio/, /^Mostrar a rota/, /^Começar mímica/, /^Começar/, /^Acert/, /^A equipe acertou/, /^Adivinh/, /^Conseguiram/, /^Sim/, /^Rolar o dado/, /^Tentar missão/, /^Cumpriu a missão/, /^Encerrar turno/, /^Continuar/, /^Ver resultado/, /^Ver placar/, /^Seguir/, /^Avançar/, /^Revelar/];
  for (const re of prio) { const b = todos.find(b => re.test(b.innerText.trim())); if (b) { b.click(); return 'clicou: ' + b.innerText.trim().replace(/\s+/g, ' '); } }
  const alt = todos.find(b => /^[A-D]\s/.test(b.innerText.trim()));
  if (alt) { alt.click(); return 'alternativa: ' + alt.innerText.trim().replace(/\s+/g, ' '); }
  const ab = todos.find(b => /^Abrir missão/.test(b.innerText.trim())); if (ab) { ab.click(); return 'clicou: Abrir missão'; }
  if (todos.some(b => /Pular animação/.test(b.innerText))) return 'aguardando animação';
  return 'sem ação conhecida: ' + todos.map(b => b.innerText.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean).join(' | ');
})()
