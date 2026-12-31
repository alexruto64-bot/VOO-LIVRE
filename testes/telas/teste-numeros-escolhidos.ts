// NOME: Números do jogo: os que você escolheu não mudam sozinhos
// O QUE CONFERE: Lê a lista de números do jogo e compara com os números que você mandou usar: 2 flares que voltam em 15 segundos, 4 mísseis,
//   trava em 2 segundos, 3 segundos entre um míssil e outro, velocidades, força do tiro e da trava, a fuga dos inimigos em cada jogo e a decolagem.
// DE ONDE VEM: Números do jogo. Pedidos de 03/11, 04/11, 27/12, 28/12 e 31/12/2026.
//
// Mudou um número porque o dono do jogo pediu? Mude aqui também, com a data. Mudou sem ele pedir? O erro é do jogo.
import { teste, confere, regras } from "./apoio/jogo.js";

const T = regras("valores.js").VOO_TABELA;
const MODOS: [string, string, number][] = [["Sobrevivência", "sobrevivencia", 1], ["Mata-mata", "equipe", 1], ["Missões", "missoes", 1], ["Voo livre", "livre", 1]];
// valem para todos os jogos
const TODOS: Record<string, number> = {
  velNormal: 1000, velMaxima: 2500, velMinima: 250, gasolinaDura: 15, gasolinaEnche: 20,      // 03/11: velocidades e gasolina
  missilVel: 5000, missilQtd: 4, missilDano: 50, miraTempo: 1.25, miraDistancia: 2500, tiroVel: 3420,      // 03/11 e 04/11: míssil e tiro
  missilTempo: 2, missilEspera: 3, fogueteEspera: 3,      // 28/12 (12.2): 2 s com o inimigo no círculo para travar (era 1,2) e 3 s entre um disparo e outro, em cada arma
  missilMeu: 75, missilVolta: 20,      // 27/12: míssil mais certeiro
  flaresQtd: 2, flaresVolta: 15, flaresAlcance: 2, flaresEspera: 3,      // 27/12: 2 flares, um de volta a cada 15 s
  decolaEspera: 15, decolaVolta: 3,      // 28/12 e 31/12: parado, decola sozinho em 15 s; bateu na decolagem, volta ao hangar em 3 s
};
await teste(async () => {
  for (const [nome, jogo, nivel] of MODOS) {
    const v = T.valores(jogo, nivel);
    for (const [k, certo] of Object.entries(TODOS)) if (v[k] !== undefined || k !== "missilMeu") confere(`${nome}: ${k} = ${certo}`, v[k] === certo, v[k]);
  }
  // 27/12 (10.1): o mata-mata e as missões com caças. 28/12 (12.2): a trava da metralhadora 30% mais fraca em todos (era 40 no mata-mata e 100 no começo)
  const par = (v: any) => [v.pilotoFogeTiro, v.travaForca, v.forcaTiro];
  const mm = par(T.valores("equipe", 1));
  confere("mata-mata: fuga 30%, trava 28% e tiro 75%", mm.join() === "30,28,75", mm);
  for (const k of [4, 6]) { const q = par(T.valores("missoes", k)); confere(`missão ${k}, de caças: igual ao mata-mata`, q.join() === "30,28,75", q); }
  for (const k of [1, 2, 3, 5]) { const q = par(T.valores("missoes", k)); confere(`missão ${k}, de alvos no chão: trava 70%, tiro inteiro`, q.join() === "0,70,100", q); }
  // 27/12 (10.3): a sobrevivência chega aos números do mata-mata aos poucos
  const niveis = Array.from({ length: 15 }, (_, i) => par(T.valores("sobrevivencia", i + 1)));
  confere("sobrevivência: o nível 1 começa fácil", niveis[0].join() === "0,70,100", niveis[0]);
  confere("sobrevivência: o último nível é como o mata-mata", niveis[14].join() === "30,28,75", niveis[14]);
  confere("sobrevivência: fica mais difícil sem voltar atrás", niveis.every((x, i) => !i || (x[0] >= niveis[i - 1][0] && x[1] <= niveis[i - 1][1] && x[2] <= niveis[i - 1][2])), niveis);
  const equipe = T.valores("equipe", 1);
  confere("mata-mata: 5 minutos", equipe.duracaoPartida === 5, equipe.duracaoPartida);
  // 28/12 (12.0): o prêmio de cada partida
  const P = T.valores("progresso", 1), venceu = [P.ecoVitoria, P.ecoVitoria2, P.ecoVitoria3, P.ecoVitoria4], missoes = [1, 2, 3, 4, 5, 6].map((k) => P["ecoMissao" + k]);
  confere("equipe que venceu: 500, 400, 300 e, do 4º lugar em diante, 200", venceu.join() === "500,400,300,200", venceu);
  confere("equipe que perdeu: 50 para todos", P.ecoDerrota === 50, P.ecoDerrota);
  confere("sobrevivência: 15 moedas por nível", P.ecoNivelSobrev === 15, P.ecoNivelSobrev);
  confere("missões: de 20 a 50 moedas, da mais fácil à mais difícil", missoes[0] === 20 && missoes[5] === 50 && missoes.every((x, k) => !k || x > missoes[k - 1]), missoes);
  // 28/12 (12.2): cada medalha vale de 10 a 60 moedas, são poucas, e o bônus de vitórias seguidas não existe mais
  const med = Object.entries(regras("valores.js", "economia.js").VOO_ECONOMIA.MEDALHAS).map(([id, m]: any) => [id, P[m.chave]]);
  confere("medalhas: cada uma vale de 10 a 60 moedas", med.every(([, n]) => n >= 10 && n <= 60) && med.some(([, n]) => n === 10) && med.some(([, n]) => n === 60), med);
  confere("medalhas: no máximo 12 diferentes", med.length <= 12, med.length);
  confere("vitórias seguidas: não pagam mais nada", P.serieBonus === undefined && P.serieTeto === undefined, [P.serieBonus, P.serieTeto]);
}, 1);
