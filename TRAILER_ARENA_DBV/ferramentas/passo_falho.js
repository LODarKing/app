// passo automático para a unidade adversária: tenta e não cumpre (para a Unidade Farol vencer)
(async () => {
  const vis = (b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.disabled; };
  const bs = [...document.querySelectorAll('button')].filter(vis);
  const prio = [/^Encerrar turno/, /^Não cumpriu/, /^Passar/, /^Caminho seguro/, /^Tentar missão/, /^Mostrar a rota/, /^Começar mímica/, /^Rolar o dado/, /^Bíblia$/, /^Trilha$/, /^Serviço$/, /^Vida DBV$/];
  for (const re of prio) { const b = bs.find((b) => re.test(b.innerText.trim())); if (b) { b.click(); return 'clicou: ' + b.innerText.trim().replace(/\s+/g, ' ').slice(0, 40); } }
  const conf = bs.find((b) => /Volte|Siga em frente/.test(b.innerText)); if (conf) { conf.click(); const c = [...document.querySelectorAll('button')].find((b) => /Confirmar sequência/.test(b.innerText)); if (c && !c.disabled) c.click(); return 'sinais (errado)'; }
  const alt = bs.filter((b) => /^[A-D]\s/.test(b.innerText.trim())); if (alt.length) { alt[alt.length - 1].click(); return 'alternativa D'; }
  if (bs.some((b) => /Pular animação/.test(b.innerText))) return 'aguardando';
  return 'parado: ' + bs.map((b) => b.innerText.trim().slice(0, 30)).join(' | ');
})()
