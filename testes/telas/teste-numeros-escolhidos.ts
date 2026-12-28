// NOME: Tabela: os números que você escolheu não mudam sozinhos
// O QUE CONFERE: Lê a tabela do jogo e compara com os números que você mandou usar: 2 flares que voltam em 15 segundos, 4 mísseis,
//   trava em 1,2 segundo, velocidades, força do tiro e da trava e a fuga dos inimigos no mata-mata, na sobrevivência e nas missões.
// DE ONDE VEM: Tabela de ajustes. Pedidos de 03/11, 04/11 e 27/12/2026.
//
// Mudou um número porque o dono do jogo pediu? Mude aqui também, com a data. Mudou sem ele pedir? O erro é do jogo.
import { teste, confere, regras } from "./apoio/jogo.js";

const T = regras("valores.js").VOO_TABELA;
const MODOS: [string, string, number][] = [["Sobrevivência", "sobrevivencia", 1], ["Mata-mata", "equipe", 1], ["Missões", "missoes", 1], ["Voo livre", "livre", 1]];
// valem para todos os jogos
const TODOS: Record<string, number> = {
  velNormal: 1000, velMaxima: 2500, velMinima: 250, gasolinaDura: 15, gasolinaEnche: 20,      // 03/11: velocidades e gasolina
  missilTempo: 1.2, missilVel: 5000, missilQtd: 4, missilDano: 50, miraTempo: 1.25, miraDistancia: 2500, tiroVel: 3420,      // 03/11 e 04/11: travas, míssil e tiro
  missilMeu: 75, missilVolta: 20,      // 27/12: míssil mais certeiro
  flaresQtd: 2, flaresVolta: 15, flaresAlcance: 2, flaresEspera: 3,      // 27/12: 2 flares, um de volta a cada 15 s
};
await teste(async () => {
  for (const [nome, jogo, nivel] of MODOS) {
    const v = T.valores(jogo, nivel);
    for (const [k, certo] of Object.entries(TODOS)) if (v[k] !== undefined || k !== "missilMeu") confere(`${nome}: ${k} = ${certo}`, v[k] === certo, v[k]);
  }
  // 27/12 (10.1): o mata-mata e as missões com caças
  const par = (v: any) => [v.pilotoFogeTiro, v.travaForca, v.forcaTiro];
  const mm = par(T.valores("equipe", 1));
  confere("mata-mata: fuga 30%, trava 40% e tiro 75%", mm.join() === "30,40,75", mm);
  for (const k of [4, 6]) { const q = par(T.valores("missoes", k)); confere(`missão ${k}, de caças: igual ao mata-mata`, q.join() === "30,40,75", q); }
  for (const k of [1, 2, 3, 5]) { const q = par(T.valores("missoes", k)); confere(`missão ${k}, de alvos no chão: sem mudança`, q.join() === "0,100,100", q); }
  // 27/12 (10.3): a sobrevivência chega aos números do mata-mata aos poucos
  const niveis = Array.from({ length: 15 }, (_, i) => par(T.valores("sobrevivencia", i + 1)));
  confere("sobrevivência: o nível 1 começa fácil", niveis[0].join() === "0,100,100", niveis[0]);
  confere("sobrevivência: o último nível é como o mata-mata", niveis[14].join() === "30,40,75", niveis[14]);
  confere("sobrevivência: fica mais difícil sem voltar atrás", niveis.every((x, i) => !i || (x[0] >= niveis[i - 1][0] && x[1] <= niveis[i - 1][1] && x[2] <= niveis[i - 1][2])), niveis);
  const equipe = T.valores("equipe", 1);
  confere("mata-mata: 5 minutos", equipe.duracaoPartida === 5, equipe.duracaoPartida);
  // 28/12 (12.0): o prêmio de cada partida
  const P = T.valores("progresso", 1), venceu = [P.ecoVitoria, P.ecoVitoria2, P.ecoVitoria3, P.ecoVitoria4], missoes = [1, 2, 3, 4, 5, 6].map((k) => P["ecoMissao" + k]);
  confere("equipe que venceu: 500, 400, 300 e, do 4º lugar em diante, 200", venceu.join() === "500,400,300,200", venceu);
  confere("equipe que perdeu: 50 para todos", P.ecoDerrota === 50, P.ecoDerrota);
  confere("sobrevivência: 15 moedas por nível", P.ecoNivelSobrev === 15, P.ecoNivelSobrev);
  confere("missões: de 20 a 50 moedas, da mais fácil à mais difícil", missoes[0] === 20 && missoes[5] === 50 && missoes.every((x, k) => !k || x > missoes[k - 1]), missoes);
}, 1);
