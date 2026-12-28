// NOME: Caças: só dá para voar com os que você desbloqueou e comprou
// O QUE CONFERE: Com um jogador que só tem o primeiro caça, abre os outros 12 no hangar: dá para olhar, mas não há botão de testar, usar nem jogar,
//   só o preço ou o cadeado do nível. Pedir um deles por fora (a escolha guardada no aparelho, a tela do voo, a tela do online) também não
//   funciona: quem decola é o caça dele. Depois de comprar um, aí sim dá para voar com ele.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedido de 28/12/2026: ninguém faz um voo de teste com um caça que ainda não é dele.
//
import { teste, confere, abreJogo, ler, regras } from "./apoio/jogo.js";

await teste(async () => {
  const caixa = regras() as any, E = caixa.VOO_ECONOMIA, P = E.valores(), preco = P.f5_preco;
  // nível para comprar o F-5, com o dinheiro certo dele, e o Su-57 pedido por fora
  const p = await abreJogo({ nome: "quem está começando", perfil: { moedas: preco, xp: 4000, cacas: { f16: {} } }, guardado: { "voo-livre-pref": { caca: "su57", modo: "livre", cenario: "floresta", ceu: "dia" } } }); await p.menu();
  const escolhido = () => p.roda("return JSON.parse(localStorage.getItem('voo-livre-pref')).caca"), voando = () => p.roda("return __vooTeste.noAr()");
  // a escolha guardada no aparelho pede o Su-57: o jogo tem que abrir com o caça dele
  await p.ate("__vooTeste.noAr()", 30); confere("abriu com o Su-57 pedido e pôs o F-16D dele no lugar", await voando() === "f16" && await escolhido() !== "su57", [await voando(), await escolhido()]);

  await p.roda("__vooTeste.mostrar('hangar'); return 1"); await p.ate("document.querySelectorAll('#hangar .hg-cartao').length > 0", 20);
  for (const id of E.ORDEM.slice(1)) {
    const l: any[] = await p.roda(`__vooTeste.hangar.verCaca('${id}'); return [...document.querySelectorAll('#hg-painel button')].filter((e) => e.getClientRects().length).map((e) => [e.dataset.faz || (e.disabled ? 'trancado' : '?'), e.textContent.trim()])`);
    confere(`${id}: nada de testar, usar ou jogar`, l.length === 2 && l[0][0] === "meta" && ["comprar", "trancado"].includes(l[1][0]) && !l.some(([, t]) => /testar|usar|jogar|voar/i.test(t)), l);
  }
  confere("nenhum texto do jogo promete um voo de teste", !["index.html", "hangar.js", "tour.js"].some((f) => /testar antes|Testar<|data-faz="testar"|experimentar (um|o) caça/i.test(ler(f))));

  // por fora: a escolha guardada, as setas da tela inicial, a tela do voo e a do online
  await p.roda("__vooTeste.mostrar('menu'); return 1");
  for (let k = 0; k < 3; k++) await p.roda("document.querySelectorAll('[data-caca-vai]').forEach((b) => b.click()); return 1");
  for (const [tela, onde] of [["inicio", "#cacas"], ["online", "#on-cacas"]]) {
    const l = await p.roda(`__vooTeste.mostrar('${tela}'); return [...document.querySelectorAll('${onde} [data-caca]')].map((e) => e.dataset.caca)`); confere(`${tela}: só aparece o caça que é dele`, l.join() === "f16", l);
  }
  // um botão falso na lista de caças, pedindo o F-22
  await p.roda("__vooTeste.mostrar('inicio'); const b = document.createElement('button'); b.dataset.caca = 'f22'; document.querySelector('#cacas').append(b); b.click(); b.remove(); await new Promise((r) => setTimeout(r, 2500)); return 1");
  confere("decola", await p.voa({ modo: "livre", cenario: "floresta" })); confere("e quem voa é o F-16D dele", await voando() === "f16", [await voando(), await escolhido()]);

  // comprou: agora pode
  await p.roda('window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", key: "p" })); return 1'); await p.ate('__voo.estado === "pausado"', 10); await p.roda('document.getElementById("pausa-menu").click(); return 1'); await p.ate("__vooTeste.tela() === 'menu'", 10);
  await p.roda("__vooTeste.mostrar('hangar'); __vooTeste.hangar.verCaca('f5'); document.querySelector('#hg-painel [data-faz=\"comprar\"]').click(); return 1");
  confere("comprou o F-5M", await p.ate("__vooTeste.hangar.tem('f5') && !!document.querySelector('#hg-painel [data-faz=\"jogar\"]')", 10), await p.roda("return document.querySelector('#hg-painel').innerText"));
  confere("decola com ele", await p.voa({ modo: "livre", cenario: "floresta", caca: "f5" })); confere("e agora quem voa é o F-5M", await voando() === "f5", await voando());
}, 3);
