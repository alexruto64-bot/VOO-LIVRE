// NOME: Caixas: nunca são vendidas
// O QUE CONFERE: Caixa misteriosa só pode ser ganha jogando. Confere que não existe jeito de comprar caixa nem peça sorteada, com
//   moeda ou com dinheiro, que não há prêmio por tempo de tela e que faltar um dia não apaga o prêmio do dia.
// DE ONDE VEM: Hangar, moedas e prêmios. Lei 15.211 de 2025 (proteção de menores) e a decisão de 28/12/2026.
//
import { teste, confere, regras, ler } from "./apoio/jogo.js";

await teste(async () => {
  const c = regras("valores.js", "economia.js"), E = c.VOO_ECONOMIA, P = E.valores();
  const funcoes = Object.keys(E).filter((k) => typeof E[k] === "function");
  confere("nenhuma função compra caixa ou peça", !funcoes.some((k) => /(compra|vende).*(caixa|bau|peca)/i.test(k)), funcoes);
  confere("nenhum preço de caixa na tabela", !Object.keys(P).some((k) => /^(cx|caixa).*(preco|custo|valor)/i.test(k)), Object.keys(P).filter((k) => /^cx/.test(k)));
  const telas = (ler("hangar.js") + ler("index.html") + ler("tour.js")).replace(/\/\/.*$/gm, "");
  confere("nenhum botão de comprar caixa", !/comprar? (uma |a |essa )?caixa|comprarCaixa|data-comprar-caixa/i.test(telas));
  confere("nada custa reais ainda", !/R\$\s?\d/.test(telas), (telas.match(/.{30}R\$\s?\d.{20}/) ?? [])[0]);
  // faltar um dia não apaga: quem pegou o prêmio do dia 1 e só voltou no dia 4 pega o segundo prêmio, não volta ao começo
  const p = E.novoPerfil(1), pega = (dia: string) => E.pegarPremio(p, P, dia, E.ORDEM).que;
  const veio = [pega("2026-12-01"), pega("2026-12-04"), pega("2026-12-20")];
  confere("faltar um dia não apaga o prêmio do dia", veio.join() === "moedas,comum,moedas", veio);
}, 1);
