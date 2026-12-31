// NOME: Sala aberta: o lugar de cada partida é sorteado
// O QUE CONFERE: Direto no servidor das salas: abre 400 salas livres e joga 12 partidas em cada. A primeira partida tem que cair nos quatro
//   lugares, mais ou menos por igual, nunca pode repetir o lugar da anterior, e o que a sala mostra na espera tem que ser o que começa. O céu
//   também é sorteado, sem noite nem tempestade.
// DE ONDE VEM: Jogar online. Pergunta de 28/12/2026 ("o cenário é escolhido aleatório, né?"): não era, seguia sempre a mesma ordem.
//
import { pathToFileURL } from "node:url";
import { teste, confere, diz, onde } from "./apoio/jogo.js";

await teste(async () => {
  const { Sala } = await import(pathToFileURL(onde("servidor/salas.js")).href);
  const abre = (opc = {}) => { const s = new Sala("TEST", Object.assign({ aberta: true, hora: () => 0, agendar: () => 0 }, opc)); s.criada = true; return s; };
  const primeiro: Record<string, number> = {}, ceus: Record<string, number> = {}; let repetiu = 0, mudou = 0;
  for (let n = 0; n < 400; n++) {
    const s = abre(); let antes = "";
    for (let k = 0; k < 12; k++) {
      const na_espera = s.cfg = s.proximaAberta(), comecou = s.cfg = s.proximaAberta();
      if (!k) primeiro[comecou.cenario] = (primeiro[comecou.cenario] || 0) + 1; ceus[comecou.ceu] = (ceus[comecou.ceu] || 0) + 1;
      if (comecou.cenario === antes) repetiu++; if (na_espera.cenario !== comecou.cenario || na_espera.ceu !== comecou.ceu) mudou++;
      antes = comecou.cenario; s.partida++;
    }
  }
  diz("primeira partida de cada sala", primeiro); diz("céus", ceus);
  confere("a primeira partida cai nos quatro lugares", Object.keys(primeiro).sort().join() === "acores,cidade,floresta,litoral" && Object.values(primeiro).every((n) => n > 60 && n < 145), primeiro);
  confere("nunca repete o lugar da partida anterior", repetiu === 0, repetiu);
  confere("o que apareceu na espera é o que começa", mudou === 0, mudou);
  confere("o céu também é sorteado, sem noite nem tempestade", Object.keys(ceus).length >= 3 && !["noite", "tempestade", "neblina"].some((c) => ceus[c]), ceus);
  // a sala que o servidor desligou e trouxe de volta continua com o lugar que já tinha mostrado
  const s = abre(); s.cfg = s.proximaAberta(); s.gente.set(1, { id: 1, nome: "Teste", caca: "f16", pontos: 0, abates: 0, mortes: 0, time: 0, vaga: 0, pessoa: true, chave: "x", entrou: 0, caiuEm: 0, con: {} });
  const outra = new Sala("TEST", { aberta: true, hora: () => 0, agendar: () => 0 }); outra.restaurar(JSON.parse(JSON.stringify(s.resumo())));
  confere("sala trazida de volta: o lugar mostrado não muda", outra.cfg.cenario === s.cfg.cenario && outra.proximaAberta().cenario === s.cfg.cenario && outra.proximaAberta().ceu === s.cfg.ceu, [s.cfg, outra.cfg]);
  confere("todos contra todos, 5 minutos", s.cfg.modo === "todos" && s.cfg.duracao === 5, s.cfg);
}, 1);
