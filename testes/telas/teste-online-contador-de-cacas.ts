// NOME: Online: o contador de caças do computador não volta atrás
// O QUE CONFERE: Numa sala com internet lenta, quem criou toca depressa no + e no −. O número na tela tem que andar sempre para o mesmo lado,
//   um de cada vez, e quem entra na sala tem que ler o mesmo número. Depois a partida tem que começar com essa quantidade.
// DE ONDE VEM: Jogar online. 27/12/2026: com a internet demorando, o número subia, voltava e subia de novo.
//
import { teste, confere } from "./apoio/jogo.js";
import { jogador } from "./apoio/sala.js";

await teste(async () => {
  const servidor = { atraso: 170, treme: 120 }, a = await jogador("Teste 1", { servidor }), codigo = await a.cria();
  // toca k vezes, uma a cada "ms", e anota todos os números que apareceram
  const toca = (k: number, ms: number) => a.roda(`const b = document.querySelector('#sala-pcs [data-soma="${k < 0 ? -1 : 1}"]'), n = document.getElementById('sala-pcs-n'), v = [+n.textContent], o = new MutationObserver(() => v.push(+n.textContent)); o.observe(n, { childList: true, characterData: true, subtree: true });
    for (let i = 0; i < ${Math.abs(k)}; i++) { b.click(); await new Promise((r) => setTimeout(r, ${ms})); } await new Promise((r) => setTimeout(r, 1600)); o.disconnect(); return v`);
  const reto = (v: number[], passo: number) => v.slice(1).every((x, i) => x === v[i] || x === v[i] + passo);
  confere("a sala abre com 6 caças do computador", await a.roda("return +document.getElementById('sala-pcs-n').textContent") === 6);
  const mais = await toca(3, 110); confere("3 toques rápidos no +: 6, 7, 8, 9, sem voltar", mais[0] === 6 && mais.at(-1) === 9 && reto(mais, 1), mais);
  const menos = await toca(-7, 110); confere("7 toques rápidos no −: de 9 até 2, sem voltar", menos.at(-1) === 2 && reto(menos, -1), menos);
  const b = await jogador("Teste 2"); await b.entra(codigo);
  confere("a outra pessoa entrou", await b.naSala());
  confere("e lê o mesmo número", await b.ate("/com 2 caças do computador/.test(document.getElementById('sala-texto').textContent)", 15), await b.roda("return document.getElementById('sala-texto').textContent"));
  await a.roda("document.getElementById('sala-comecar').click(); return 1");
  confere("os dois voam", await a.voando() && await b.voando());
  for (const p of [a, b]) confere(`${p.nome}: 2 do computador e a outra pessoa`, await p.ate("__vooRede.inimigos.filter((i) => !i.pessoa).length === 2 && __vooRede.inimigos.filter((i) => i.pessoa).length === 1", 20), await p.roda("return __vooRede.inimigos.map((i) => [i.pessoa, i.time])"));
}, 3);
