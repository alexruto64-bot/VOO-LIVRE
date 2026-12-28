// NOME: Primeira vez: história com o comandante, uma vez só
// O QUE CONFERE: Quem abre o jogo pela primeira vez passa pela capa, pelas quatro cenas do comandante, escolhe "Já sei jogar" e faz o passeio
//   pela base. Abrindo de novo, nada disso volta. Quem já jogava antes também vê a história uma vez e não perde nada do que tinha.
// DE ONDE VEM: História e treino. Pedido de 28/12/2026 ("precisamos de um tour por tudo quando a pessoa entra no jogo").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

const n = { motor: 2, asas: 0, casco: 0, canhao: 0, radar: 0, missil: 0, pintura: "original" };
await teste(async () => {
  const passa = async (nome: string, perfil: any) => {
    const p = await abreJogo({ nome, naCapa: true, perfil, guardado: perfil ? undefined : {} });
    await p.tecla("Enter", "Enter");
    if (!confere(`${nome}: a história abriu`, await p.ate("__vooTeste.tela() === 'historia'", 30), await p.roda("return __vooTeste.tela()"))) return;
    const cenas: number[] = [], textos: string[] = [];
    for (let k = 0; k < 4; k++) {
      cenas.push(await p.roda("return __vooTeste.tour.teste.cena"));
      await p.toca("#hi-texto"); await p.ate("document.querySelector('#hi-texto').lastChild.textContent === ''", 10);      // o primeiro toque completa a fala
      textos.push(await p.roda("return document.querySelector('#hi-texto').firstChild.textContent"));
      if (k < 3) { await p.toca("#hi-texto"); await p.ate(`__vooTeste.tour.teste.cena === ${k + 1}`, 10); }
    }
    confere(`${nome}: as quatro cenas, na ordem`, cenas.join() === "0,1,2,3", cenas);
    confere(`${nome}: todas com texto do comandante`, textos.every((t) => t.length > 30), textos);
    confere(`${nome}: aparecem as duas escolhas`, await p.roda("return ['treino', 'sei'].every((x) => { const b = document.querySelector(`[data-hi=${x}]`); return b && b.getClientRects().length > 0; })"));
    confere(`${nome}: tocou em "Já sei jogar"`, await p.toca("[data-hi=sei]"));
    await p.ate("__vooTeste.tela() === 'menu'", 20);
    // cartões de boas-vindas ou de presente: fecha um por um; depois começa o passeio
    for (let k = 0; k < 6 && !await p.ate("__vooTeste.tour.teste.parada >= 0", 1.5); k++) await p.roda("const x = document.querySelector('#novidade'); if (x && !x.hidden) [...x.querySelectorAll('button')].pop().click(); return 1");
    const paradas: number[] = [];
    for (let k = 0; k < 9; k++) {
      const x = await p.roda("return __vooTeste.tour.teste.parada"); if (x < 0) break;
      if (!paradas.includes(x)) paradas.push(x);
      await p.roda("const e = document.querySelector('#passeio'); e.click(); await new Promise((r) => setTimeout(r, 90)); if (__vooTeste.tour.teste.parada === " + x + ") e.click(); await new Promise((r) => setTimeout(r, 90)); return 1");
    }
    confere(`${nome}: o passeio passou pelas paradas`, paradas.length >= 5, paradas);
    const f = await p.roda("const x = JSON.parse(localStorage.getItem('voo-perfil')); return { historia: x.historia, moedas: x.moedas, cacas: Object.keys(x.cacas), motor: x.cacas.f16.motor, viper: !!x.cacas.viper }");
    confere(`${nome}: a história ficou marcada como vista`, f.historia === 1, f);
    if (perfil) confere(`${nome}: não perdeu nada`, f.moedas >= perfil.moedas && f.viper && f.motor === 2, f);
    // abre de novo: vai direto para o menu
    await p.abre("/"); await p.pronto(); confere(`${nome}: na segunda vez chega ao menu`, await p.menu()); await p.espera(1200);
    confere(`${nome}: a história não volta`, await p.roda("return __vooTeste.tela() === 'menu' && __vooTeste.tour.teste.parada < 0"), await p.roda("return [__vooTeste.tela(), __vooTeste.tour.teste.parada]"));
  };
  await Promise.all([passa("jogador novo", null), passa("quem já jogava", { v: 1, nome: "Teste", moedas: 4321, xp: 9000, historia: undefined, treino: undefined, cacas: { f16: n, viper: n } })]);
}, 3);
