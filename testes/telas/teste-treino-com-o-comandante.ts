// NOME: Treino: as lições do comandante, do começo ao fim
// O QUE CONFERE: Um robô faz o treino como uma pessoa: vira nos dois controles, escolhe um, derruba os alvos com tiro, foguete e míssil e engana
//   o míssil com o flare. Confere o presente do fim, que ele só vem uma vez, e que errar o flare três vezes não prende ninguém.
// DE ONDE VEM: História e treino. Pedido de 28/12/2026 ("um mini treino mostrando os comandos, fazendo a pessoa jogar um modo de teste").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

// o robô: decide o manche e os botões a cada passo, olhando a lição e o alvo. erra: não solta os flares
const ROBO = (erra: boolean) => `
  const z = window.__robo || (window.__robo = { veio: [], vezes: {}, L0: null, desde: 0, agora: 0, lancou: 0 }), { veio, vezes } = z; let { L0, desde, agora, lancou } = z;
  const aperta = (acao) => { for (const t of ['pointerdown', 'pointerup']) document.querySelector('[data-acao=' + acao + ']').dispatchEvent(new PointerEvent(t, { pointerId: 7, bubbles: true })); };
  const fim = () => __voo.estado !== 'voando';
  for (let n = 0; n < 15 && !fim(); n++) passa(1, () => {
    if (fim()) return; agora += 1 / 60; const t = T.tour.teste, L = t.licao; if (__voo.estado !== 'voando' || !L) return;
    if (L !== L0) { veio.push(L); L0 = L; desde = agora; lancou = 0; }
    const s = agora - desde; T.comandos(false, false); T.atirando(false);
    if (L === 'p1') T.manche(0, -1); else if (L === 'p2') T.manche(0, 1);
    else if (L === 'p3' || L === 'p4') { const q = T.deitado(), e = (L === 'p3' ? 65 : -65) - q; T.manche(Math.abs(e) < 25 ? 0.8 : 0, Math.max(-1, Math.min(1, -e / 30))); }
    else if (L === 'p5' || L === 'p6') { T.manche(0, 0); if (s > 1 && !lancou) { lancou = 1; document.querySelector('.tr-escolha [data-pronto]').click(); } }
    else {
      const m = T.miraRobo(); T.manche(m ? m[0] : 0, m ? m[1] : 0);
      if (L === 'p7' || (L === 'p10' && t.feito < 0.45)) T.comandos(true, false);
      if (L === 'p8' && m && m[2] < 0.05) T.atirando(true);
      if (L === 'p9' && !t.acabou && m && m[2] < 0.03 && s - lancou > 2.5) { lancou = s; aperta('foguete'); }
      if (L === 'p10' && !t.acabou && T.combate().travado && s - lancou > 3) { lancou = s; aperta('missil'); }
      if (L === 'p12' && !t.acabou && t.missil && t.missil.pos.distanceTo(a.pos) < 1400) { vezes.missil = (vezes.missil || 0) + (t.missil.contado ? 0 : 1); t.missil.contado = 1; if (!${erra} && s - lancou > 1) { lancou = s; aperta('flare'); } }
    }
  });
  Object.assign(z, { L0, desde, agora, lancou }); return { veio, vezes, acabou: fim(), feito: +T.tour.teste.feito.toFixed(2), estado: __voo.estado, tela: T.tela(), segundos: Math.round(agora) };`;
await teste(async () => {
  const caso = async (nome: string, erra: boolean) => {
    const p = await abreJogo({ nome, naCapa: true, perfil: null });
    await p.tecla("Enter", "Enter"); await p.ate("__vooTeste.tela() === 'historia'", 30);
    await p.toca("#hi-pular"); await p.toca("[data-hi=treino]");
    if (!confere(`${nome}: o treino começou`, await p.ate("__voo.estado === 'voando' && __vooTeste.tour.teste.licao === 'p1'", 60))) return;
    let r: any = {}; for (let k = 0; k < 16 && !r.acabou; k++) { r = await p.voo(ROBO(erra)); if (process.env.VER) diz(nome, r); } await p.solta();      // de 15 em 15 segundos de voo
    confere(`${nome}: terminou o treino`, r.acabou, r);
    const certas = ["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", "p12", ...(erra ? [] : ["p14"]), "p16"];
    confere(`${nome}: passou por todas as lições, na ordem`, r.veio.join() === certas.join(), r);
    if (erra) confere(`${nome}: três mísseis, e o treino segue`, r.vezes.missil === 3, r.vezes);
    confere(`${nome}: voltou para a base`, await p.ate("__vooTeste.tela() === 'menu'", 20), r);
    const f = await p.roda("const x = JSON.parse(localStorage.getItem('voo-perfil')); return { moedas: x.moedas, raras: x.caixas.rara, treino: x.treino, partidas: x.numeros ? x.numeros.partidas : 0 }"), P = await p.roda("const v = VOO_ECONOMIA.valores(); return { moedas: v.treinoMoedas, raras: v.treinoCaixas, inicio: v.inicioCaixas }");
    confere(`${nome}: ganhou o presente do treino`, f.treino === 1 && f.moedas === P.moedas && f.raras === P.raras + P.inicio, [f, P]);
    confere(`${nome}: o cartão do presente apareceu`, await p.ate("!document.querySelector('#novidade').hidden", 10));
    if (erra) return;
    // refaz pelo "Como jogar": o presente não vem de novo
    await p.roda("const x = document.querySelector('#novidade'); if (!x.hidden) [...x.querySelectorAll('button')].pop().click(); return 1");
    await p.ate("__vooTeste.tour.teste.parada >= 0", 10); confere(`${nome}: depois do presente vem o passeio`, await p.roda("return __vooTeste.tour.teste.parada >= 0")); await p.toca("#passeio [data-ps]");
    await p.roda("__vooTeste.mostrar('comojogar'); return 1"); confere(`${nome}: dá para treinar de novo pelo "Como jogar"`, await p.toca("#comojogar [data-treino]"));
    confere(`${nome}: o treino abriu de novo`, await p.ate("__voo.estado === 'voando' && __vooTeste.tour.teste.licao === 'p1'", 60));
    await p.voo("for (let k = 13; k <= 13; k++) T.tour.teste.abrirLicao(k); passa(12); return 1"); await p.solta(); await p.ate("__vooTeste.tela() === 'menu'", 20);
    const g = await p.roda("const x = JSON.parse(localStorage.getItem('voo-perfil')); return { moedas: x.moedas, raras: x.caixas.rara }");
    confere(`${nome}: o presente não vem duas vezes`, g.moedas === f.moedas && g.raras === f.raras, [f, g]);
  };
  await Promise.all([caso("quem acerta", false), caso("quem erra os flares", true)]);
}, 4);
