// NOME: Pausa: o botão Continuar aparece sempre, em todos os jogos
// O QUE CONFERE: Pausa cada jogo (mata-mata, sobrevivência, missão, voo livre e online com a sala cheia) em seis tamanhos de celular, até com a
//   barra do navegador diminuindo a altura. O Continuar tem que estar inteiro na tela, sem precisar arrastar nada, e o toque nele volta ao voo.
// DE ONDE VEM: Telas e menus. Em 28/12/2026, na versão 12.0, a tabela das equipes empurrou os botões para fora da tela na pausa do 5 × 5, e só
//   dava para sair fechando o jogo e perdendo a partida.
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";
import { turma } from "./apoio/sala.js";

const TAMANHOS = [[780, 360], [844, 390], [932, 430], [667, 375], [800, 304], [667, 319]];      // os dois últimos: com a barra do navegador
const muda = async (p: any, [width, height]: number[]) => { await p.envia("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } }); await p.ate(`innerHeight === ${height} && innerWidth === ${width}`, 5); };
// um botão da pausa está inteiro à vista, sem rolar, e na frente de tudo?
const VISTA = `const vista = (e) => { const r = e.getBoundingClientRect(); let inteiro = r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
  for (let q = e.parentElement; q; q = q.parentElement) { const b = q.getBoundingClientRect(); if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowY) && (r.bottom > b.bottom + 1 || r.top < b.top - 1)) inteiro = false; }
  const q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return inteiro && !!q && (q === e || e.contains(q)); };`;
const olha = async (p: any, jogo: string) => {
  confere(`${jogo}: a pausa abriu`, await p.ate("!document.getElementById('pausa').hidden", 10));
  const sem: string[] = [], outros: string[] = [];
  for (const t of TAMANHOS) {
    await muda(p, t);
    const v = await p.roda(`${VISTA} const l = [...document.querySelectorAll('#pausa button')].filter((e) => e.getClientRects().length), c = document.getElementById('continuar'), r = c.getBoundingClientRect(); return { continuar: vista(c), onde: Math.round(r.top) + ' a ' + Math.round(r.bottom), escondidos: l.filter((e) => !vista(e)).map((e) => e.textContent) }`);
    if (!v.continuar) sem.push(`${t.join(" × ")}: ele está de ${v.onde}`);
    if (t[1] >= 360 && v.escondidos.length) outros.push(`${t.join(" × ")}: ${v.escondidos.join(", ")}`);
  }
  confere(`${jogo}: o Continuar aparece inteiro, sem arrastar, nos ${TAMANHOS.length} tamanhos de tela`, !sem.length, sem);
  confere(`${jogo}: os outros botões da pausa também`, !outros.length, outros);
  await muda(p, TAMANHOS[0]); await p.toca("#continuar");
  confere(`${jogo}: tocar em Continuar volta ao voo`, await p.ate("['voando', 'batido'].includes(__voo.estado) && document.getElementById('pausa').hidden", 6));
};
await teste(async () => {
  const sozinho = async () => {
    const p: any = await abreJogo({ nome: "pausa", tela: "gal", perfil: { nome: "Teste", xp: 9000 } });
    for (const [modo, nome] of [["equipe", "Mata-mata 5 × 5"], ["sobrevivencia", "Sobrevivência"], ["missoes", "Missão"], ["livre", "Voo livre"]]) {
      confere(`${nome}: decolou`, await p.voa({ modo, cenario: "litoral", missao: 1 }));
      await p.tecla("KeyP", "p"); await olha(p, nome);
      await p.tecla("KeyP", "p"); await p.ate("!document.getElementById('pausa').hidden", 10); await p.toca("#pausa-menu"); await p.ate("__vooTeste.tela() === 'menu'", 10);
    }
  };
  const online = async () => { const [a]: any = await turma(["Teste 1", "Teste 2"], { pcs: 12 }); await a.pausa(); await olha(a, "Online, sala cheia"); };
  await sozinho();      // (um depois do outro: com os dois juntos, o segundo jogador às vezes demora demais para entrar na sala)
  await online();
}, 3);
