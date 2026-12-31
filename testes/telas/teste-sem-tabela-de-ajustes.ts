// NOME: Números do jogo: iguais para todos, sem tabela para mudar
// O QUE CONFERE: A tabela de ajustes saiu do jogo. Um aparelho que ainda guarda números mudados nela (flares, velocidade, moedas) joga com os
//   números de todo mundo. Não sobrou botão, aviso nem endereço dela, o que guarda o jogo no aparelho não procura a página que saiu, e cada número
//   está dentro do limite que faz sentido.
// DE ONDE VEM: Números do jogo. Pedido de 28/12/2026 ("tirar a opção de mudar as configurações dos aviões, foguetes etc.").
//
import { teste, confere, diz, abreJogo, regras, ler } from "./apoio/jogo.js";

const MUDADOS = { equipe: { 1: { flaresQtd: 9, velNormal: 1800, duracaoPartida: 12 } }, livre: { 1: { velNormal: 1800 } }, sobrevivencia: { 1: { flaresQtd: 9 } }, progresso: { 1: { inicioMoedas: 999999, inicioCaixas: 20 } } };
await teste(async () => {
  const T = regras("valores.js").VOO_TABELA, fora: any[] = []; let quantos = 0;
  for (const m of T.MODOS) for (let k = 1; k <= m.niveis; k++) {
    const v = T.valores(m.id, k);
    for (const i of T.ITENS) { const x = v[i.id]; if (x === undefined) continue; quantos++; if (!Number.isFinite(x) || x < i.min || x > i.max) fora.push([m.id, k, i.id, x, i.min, i.max]); }
  }
  diz(`${quantos} números conferidos`);
  confere("todo número está dentro do seu limite", quantos > 5000 && fora.length === 0, fora.slice(0, 8));
  // o que guarda o jogo no aparelho só pode falar da página para tirar a cópia antiga dela
  for (const a of ["index.html", "hangar.js", "tour.js", "economia.js", "valores.js", "sw.js"]) {
    const linhas = ler(a).split("\n").filter((l) => /ajustes\.html|voo-ajustes/.test(l) && !(a === "sw.js" && /\.delete\(/.test(l)));
    confere(`${a}: não fala mais da página`, linhas.length === 0, linhas.map((l) => l.trim().slice(0, 120)));
  }

  const p = await abreJogo({ guardado: { "voo-ajustes": MUDADOS } }), limpo = T.valores("equipe", 1);
  await p.roda("__vooTeste.mostrar('config'); return 1"); await p.ate("__vooTeste.tela() === 'config'", 10);
  confere("nas Configurações não há mais a tabela", !/tabela|ajustes/i.test(await p.roda("return document.querySelector('#config').textContent")) && !(await p.roda("return document.querySelectorAll('a[href*=\"ajustes\"]').length")));
  await p.roda("__vooTeste.mostrar('menu'); return 1"); await p.ate("__vooTeste.tela() === 'menu'", 10);
  confere("no menu não há aviso dela", !/ajustes/i.test(await p.roda("return document.querySelector('#menu').textContent")));
  if (!confere("começou o 5 × 5", await p.voa({ modo: "equipe", cenario: "litoral" }))) return;
  const v = await p.voo("const x = T.armas({}), r = { flares: x.maxFlares, tempo: R.jogo.tempo }; passa(6, () => { a.pos.y = 2500; }); r.kmh = Math.round(a.vel * 3.6); return r;"); diz(v);
  confere("os flares são os de todo mundo", v.flares === limpo.flaresQtd, [v.flares, limpo.flaresQtd]);
  confere("a partida dura o mesmo que a de todo mundo", Math.abs(v.tempo - limpo.duracaoPartida * 60) < 3, [v.tempo, limpo.duracaoPartida]);
  confere("a velocidade é a de todo mundo", Math.abs(v.kmh - limpo.velNormal) < 40, [v.kmh, limpo.velNormal]);
  const P = await p.roda("return { moedas: __vooTeste.hangar.perfil.moedas, guardado: !!localStorage.getItem('voo-ajustes') }");
  confere("e o piloto novo não ganha moedas a mais", P.guardado && P.moedas < 100000, P);
}, 3);
