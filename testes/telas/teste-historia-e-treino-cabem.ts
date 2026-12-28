// NOME: História, treino e passeio: os botões cabem e dão para tocar
// O QUE CONFERE: Em três celulares, nas cenas do comandante, nas lições do treino, na pausa do treino e no passeio pela base: todo botão cabe,
//   nada fica por cima dele, um não encosta no outro, e a fala do comandante não cobre o que ele está mostrando.
// DE ONDE VEM: História e treino. 28/12/2026: o botão "Pular" ficava em cima do mapa da história.
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";
import { olhaBotoes } from "./apoio/botoes.js";

const letras = (p: any) => p.ate("document.fonts.status === 'loaded' && document.fonts.check('20px Teko')", 15);
await teste(async () => {
  const primeiraVez = async (tela: string) => {
    const p = await abreJogo({ nome: "primeira vez, " + tela, tela, naCapa: true, perfil: null }), olha = (nome: string, dentro = "") => olhaBotoes(p, `${tela}, ${nome}`, dentro);
    await p.tecla("Enter", "Enter"); await p.ate("__vooTeste.tela() === 'historia'", 30); await letras(p);
    for (let k = 0; k < 4; k++) { await p.roda(`__vooTeste.tour.teste.abrirCena(${k}); return 1`); await p.toca("#hi-texto"); await olha(`história, cena ${k + 1}`); }
    await p.toca("[data-hi=treino]"); confere(`${tela}: o treino começou`, await p.ate("__voo.estado === 'voando' && __vooTeste.tour.teste.licao === 'p1'", 60));
    for (const k of [0, 4, 5, 7, 9, 10]) { await p.roda(`__vooTeste.tour.teste.abrirLicao(${k}); return 1`); await olha(`treino, lição ${k + 1}`); }
    await p.roda("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p' })); return 1"); await p.ate("!document.getElementById('pausa').hidden", 10); await olha("pausa do treino", "#pausa");
    await p.toca("#trocar"); confere(`${tela}: saiu do treino para a base`, await p.ate("__vooTeste.tela() === 'menu'", 20));
    for (let k = 0; k < 4 && !await p.ate("__vooTeste.tour.teste.parada >= 0", 1.5); k++) await p.roda("const x = document.querySelector('#novidade'); if (x && !x.hidden) [...x.querySelectorAll('button')].pop().click(); return 1");
    // no passeio só o "Pular" se toca: o resto da tela fica escurecido, de propósito
    const cabe = "(() => { const r = document.getElementById('ps-fala').getBoundingClientRect(), l = document.getElementById('ps-luz').getBoundingClientRect(), b = document.querySelector('#passeio [data-ps]').getBoundingClientRect(); const bate = (x, y) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2; return { dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, fala: bate(r, l), pular: bate(b, r), parada: __vooTeste.tour.teste.parada, onde: [r.left, r.top, r.right, r.bottom, l.left, l.top, l.right, l.bottom].map(Math.round) }; })()";
    // a caixa desliza até o lugar: só mede quando duas medidas seguidas dão igual
    const parado = async () => { let antes = ""; for (let v = 0; v < 25; v++) { await p.espera(150); const c = await p.roda("return " + cabe), s = JSON.stringify(c); if (s === antes) return c; antes = s; } return { dentro: false, mexendo: true }; };
    for (let k = 0; k < 6; k++) { await p.roda(`__vooTeste.tour.teste.pararEm(${k}); return 1`); const c = await parado(); confere(`${tela}, passeio ${k + 1}: a fala cabe e não cobre o que ela mostra`, c.parada === k && c.dentro && !c.fala && !c.pular, c); }
  };
  await Promise.all(["gal", "cel", "celp"].map(primeiraVez));
}, 3);
