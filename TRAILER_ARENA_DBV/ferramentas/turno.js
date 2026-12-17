// ajudantes de turno da Expedição (executados no gravador): estado e cartão atual
(() => {
  const t = document.body.innerText;
  const vez = (t.match(/Vez de (Unidade \w+)/) || [])[1];
  const casa = (t.match(/Casa (\d+) \/ 12/) || [])[1];
  const selos = [...t.matchAll(/(Unidade \w+)\n(\d) \/ 2 selos/g)].map(m => m[1] + ':' + m[2]).join(' ');
  const cartao = (t.match(/VEZ DA UNIDADE[\s\S]{0,600}?Ver o tabuleiro/) || t.match(/Fim da jogada[\s\S]{0,300}/) || t.match(/Expedição concluída[\s\S]{0,300}/) || [''])[0];
  const btns = [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().height > 0 && !b.disabled).map(b => b.innerText.trim().replace(/\s+/g, ' ').slice(0, 45)).filter(Boolean);
  return `vez=${vez} casa=${casa} selos=[${selos}]\nCARTÃO: ${cartao.replace(/\n+/g, ' | ')}\nBOTÕES: ${btns.join(' | ')}`;
})()
