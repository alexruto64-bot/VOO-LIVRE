// NOME: Internet ruim: o jogo abre logo, e tudo cabe sem as letras de fora
// O QUE CONFERE: As letras do jogo vêm do site do Google. Com esse site travado (nunca responde), o jogo e a tabela de ajustes têm que abrir do
//   mesmo jeito, em poucos segundos. Sem ele, com as letras do próprio celular, nada pode sair da tela, encostar ou ficar cortado.
// DE ONDE VEM: O jogo inteiro. Erro achado pelos testes em 28/12/2026: a internet demorou e o jogo ficou mais de um minuto sem abrir.
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";
import { olhaBotoes } from "./apoio/botoes.js";

const n = (k: number) => ({ motor: k, asas: k, casco: k, canhao: k, radar: k, missil: k, pintura: "original" });
const PERFIL = { nome: "Falcão Doze1", moedas: 1248250, xp: 90000, meta: "f14", cacas: { f16: n(3), f5: n(2), viper: n(5) }, pecas: { f14: 62, su57: 35 }, caixas: { comum: 3, rara: 1, lendaria: 1 } };
await teste(async () => {
  // o site das letras travado: abre em quanto tempo?
  const travado = async (caminho: string, nome: string, aberta: string) => {
    const p = await abreJogo({ nome, letras: "travadas", caminho }), t0 = Date.now(), abriu = await p.ate(aberta, 25), s = (Date.now() - t0) / 1000;
    confere(`${nome}: abre com o site das letras travado`, abriu, `${s.toFixed(0)} s`); await p.fecha();
  };
  await Promise.all([travado("/", "o jogo", "window.__vooTeste && !document.getElementById('capa').hidden && document.getElementById('capa').getClientRects().length"), travado("/ajustes.html#equipe", "a tabela de ajustes", "document.querySelectorAll('.linha input').length > 3")]);
  // sem as letras de fora: as telas com mais texto continuam cabendo
  const cabe = async (tela: string) => {
    const p = await abreJogo({ nome: tela + " sem as letras", tela, letras: "cortadas", perfil: PERFIL }), olha = (nome: string) => olhaBotoes(p, `${tela} sem as letras, ${nome}`, "", 250);
    await p.ate("__vooTeste.hangar.teste.pronta && !document.getElementById('menu-online').hidden", 30); await olha("tela inicial");
    for (const [t, nome] of [["hangar", "Hangar"], ["caixas", "Caixas"], ["premios", "Prêmios"], ["perfil", "Perfil"], ["inicio", "Preparar voo"], ["online", "Jogar online"], ["config", "Configurações"], ["comojogar", "Como jogar"]]) {
      await p.roda(`__vooTeste.mostrar('${t}'); return 1`); await p.ate(`__vooTeste.tela() === '${t}'`, 10); await olha(nome);
    }
    await p.roda("__vooTeste.mostrar('hangar'); __vooTeste.hangar.verCaca('su57'); return 1"); await olha("Hangar, caça que ainda não é meu");
  };
  await Promise.all(["gal", "celp"].map(cabe));
}, 3);
