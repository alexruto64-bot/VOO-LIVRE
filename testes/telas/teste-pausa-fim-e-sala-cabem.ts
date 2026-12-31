// NOME: Pausa, fim de partida e sala: os botões cabem e dão para tocar
// O QUE CONFERE: Nas telas que só aparecem jogando (botões do voo, pausa, fim com prêmio e com números, sala do online), em três celulares:
//   todo botão cabe, nada fica por cima dele, um não encosta no outro, o texto não é cortado e o fim não mostra o voo por trás. Com o máximo de
//   medalhas, nada sai de dentro das caixas do prêmio. Na sobrevivência e nas missões, os números do fim enchem a tela.
// DE ONDE VEM: Telas e menus. Dezembro de 2026: botões que saíam da tela ou ficavam atrás de outra coisa, e a conta das medalhas fora da caixa.
//
import { teste, confere } from "./apoio/jogo.js";
import { olhaBotoes } from "./apoio/botoes.js";
import { jogador } from "./apoio/sala.js";

const letras = (p: any) => p.ate("document.fonts.status === 'loaded' && document.fonts.check('20px Teko')", 15);
await teste(async () => {
  const jogando = async (tela: string) => {
    const p: any = await jogador("Falcão Doze1", { nome: tela, tela, perfil: { nome: "Falcão Doze1", xp: 90000, moedas: 1248250 } }), olha = (nome: string, dentro = "") => olhaBotoes(p, `${tela}, ${nome}`, dentro);
    await letras(p);
    confere(`${tela}: decolou`, await p.voa({ modo: "equipe", cenario: "litoral" })); await olha("botões do voo");
    await p.voo("for (let k = 0; k < 6; k++) { a.vida = 100; a.invulneravel = 3; const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0) { R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000); } passa(0.4); } return 1"); await p.solta();
    await p.pausa(); await p.ate("!document.getElementById('pausa').hidden", 10); await olha("pausa", "#pausa");
    await p.toca("#continuar"); await p.ate("__voo.estado === 'voando'", 10);
    // o pior caso para a tela do fim: seis medalhas, repetidas e de nome comprido, no máximo de moedas
    await p.roda("const n = __vooTeste.numeros().numeros; n.tempo = 91; Object.assign(n.medalhas, { multiplo: 4, seq5: 2, triplo: 2, dobra: 2, melhor: 1 }); __vooTeste.pontuar(0, 900); __vooTeste.tempoPartida(0.3); return 1");
    confere(`${tela}: a partida acabou`, await p.ate("!document.getElementById('fim').hidden", 15));
    await p.ate("document.querySelector('#fim-premio .fp-nivel')", 10); await p.roda("document.getElementById('fim-premio').click(); return 1"); await olha("fim, prêmio");
    const fora = await p.roda("const l = []; for (const s of document.querySelectorAll('#fim-premio .chapa')) { const r = s.getBoundingClientRect(); for (const e of s.querySelectorAll('h3, p, b, small, em, svg, button')) { if (!e.getClientRects().length || e.closest('ul')) continue; const q = e.getBoundingClientRect(); if (q.bottom > r.bottom + 1 || q.top < r.top - 1 || q.right > r.right + 1 || q.left < r.left - 1) l.push((e.textContent.trim() || e.tagName).slice(0, 30) + ' (' + Math.round(q.bottom - r.bottom) + ')'); } } return { fora: l, medalhas: document.querySelectorAll('#fim-premio .fp-medalhas > div').length }");
    confere(`${tela}: com seis medalhas, nada sai de dentro das caixas do prêmio`, fora.medalhas === 6 && !fora.fora.length, fora);
    confere(`${tela}: os mostradores do voo não aparecem atrás do fim`, await p.roda("const h = document.getElementById('hud'); return !h || h.hidden || getComputedStyle(h).display === 'none'"));
    await p.toca("#fim-abas [data-fim=numeros]"); await olha("fim, números");
    await p.toca("#fim-menu"); await p.ate("__vooTeste.tela() === 'menu'", 10);
    // sobrevivência e missão: sem as tabelas das equipes, cada número ganha um cartão, e eles têm que encher a tela sem cortar nem rolar
    for (const modo of tela === "celp" ? ["sobrevivencia", "missoes"] : ["sobrevivencia"]) {
      confere(`${tela}: decolou (${modo})`, await p.voa({ modo, cenario: "litoral", missao: 1 }));
      if (modo === "missoes") { await p.voo("for (let v = 0; v < 60 && __voo.estado === 'voando'; v++) { a.vida = 100; T.unidades().forEach((u, k) => { if (u.vivo) T.ferirU(k, 1000); }); passa(0.5); } return 1"); await p.solta(); }
      else { await p.voo("let n = 0; for (let v = 0; v < 60 && n < 8; v++) { a.vida = 100; a.invulneravel = 3; const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0) { R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000); n++; } passa(0.4); } return n"); await p.solta(); await p.roda("__vooRede.aviao.invulneravel = 0; __vooTeste.morrer(); return 1"); }
      confere(`${tela}: acabou (${modo})`, await p.ate("!document.getElementById('fim').hidden", 15)); await p.ate("document.querySelector('#fim-premio .fp-nivel')", 10); await p.roda("document.getElementById('fim-premio').click(); return 1"); await olha(`fim de ${modo}, prêmio`);
      await p.toca("#fim-abas [data-fim=numeros]"); await olha(`fim de ${modo}, números`);
      const n = await p.roda("const e = document.getElementById('fim-placar'), r = e.getBoundingClientRect(), l = [...e.querySelectorAll('.fim-dados > div')].map((x) => x.getBoundingClientRect()); return { quantos: l.length, rola: e.scrollHeight > e.clientHeight + 1, cheio: +((Math.max(...l.map((x) => x.bottom)) - r.top) / r.height).toFixed(2), fora: l.filter((x) => x.right > r.right + 1 || x.bottom > r.bottom + 1).length, tamanhoDaLetra: parseFloat(getComputedStyle(e.querySelector('dd')).fontSize) }");
      confere(`${tela}: os números enchem a tela (${modo})`, n.quantos >= 4 && !n.rola && n.cheio > 0.95 && n.fora === 0 && n.tamanhoDaLetra >= 40, n);
      await p.toca("#fim-menu"); await p.ate("__vooTeste.tela() === 'menu'", 10);
    }
    await p.cria(); await olha("sala do online");
  };
  await Promise.all(["gal", "cel", "celp"].map(jogando));
}, 3);
