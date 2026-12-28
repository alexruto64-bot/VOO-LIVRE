// NOME: Online: na pausa o caça continua voando, e quem cai da internet volta
// O QUE CONFERE: Um jogador abre a pausa: o caça dele segue voando reto, a outra pessoa o vê o tempo todo e pode acertar nele. Ao continuar, ele
//   pega o caça onde está. Depois a internet dele cai de repente: ele volta sozinho para a mesma partida.
// DE ONDE VEM: Jogar online. Pedido de 27/12/2026 ("na pausa o caça continua voando reto"); antes ele parava no ar para os outros.
//
import { teste, confere, espera } from "./apoio/jogo.js";
import { turma, distancia } from "./apoio/sala.js";

await teste(async () => {
  const [a, b]: any = await turma(["Teste 1", "Teste 2"], { pcs: 0 });
  // de lado e mergulhando, e então a pausa
  await a.roda("const q = __vooRede.aviao.pos; __vooTeste.ir(q.x, 1500, q.z, 40, 60, -20); __vooRede.aviao.invulneravel = 0; return 1"); await espera(300);
  await a.pausa(); await espera(2800);
  const caminho: any[] = [], t0 = Date.now(); let visto = 0;
  while (Date.now() - t0 < 4000) { const [m, o] = await Promise.all([a.meu(), b.doOutro(a.num)]); caminho.push([Date.now() - t0, m.pos, o.pos, m]); if (o.vivo) visto++; await espera(150); }
  const s = (caminho.at(-1)[0] - caminho[0][0]) / 1000, kmh = distancia(caminho[0][1], caminho.at(-1)[1]) / s * 3.6, m = caminho.at(-1)[3];
  confere("a pausa abriu e o jogo não parou", m.viva && m.menu && m.estado === "voando", m);
  confere("o caça anda na velocidade normal", kmh > 700 && kmh < 1700, Math.round(kmh));
  confere("reto e nivelado", Math.abs(caminho.at(-1)[1][1] - caminho[0][1][1]) < 60, [caminho[0][1][1], caminho.at(-1)[1][1]].map(Math.round));
  confere("a outra pessoa o vê o tempo todo", visto === caminho.length, [visto, caminho.length]);
  const longe = Math.max(...caminho.map((c) => distancia(c[1], c[2]))); confere("no mesmo lugar nos dois celulares", longe < 160, Math.round(longe));
  await b.roda(`const k = __vooRede.inimigos.findIndex((i) => i.num === ${a.num} && i.vivo); __vooRede.inimigos[k].invulneravel = 0; __vooTeste.ferirK(k, 30, 'tiro'); return 1`);
  confere("na pausa ele leva dano", await a.ate("__vooRede.aviao.vida < 99 && __vooRede.aviao.vida > 40", 8), (await a.meu()).vida);
  const antes = await a.meu(); await a.toca("#continuar"); await espera(400); const depois = await a.meu();
  confere("continuar pega o caça de onde ele está", depois.estado === "voando" && !depois.menu && !depois.viva && distancia(antes.pos, depois.pos) < 1100, [antes, depois]);
  // a internet cai de repente e volta
  const sala = a.salas.get((await a.roda("return document.getElementById('sala-codigo').textContent.trim()"))) || [...a.salas.values()][0];
  sala.gente.get(a.num).con.derrubar();
  confere("a queda foi percebida", await b.ate(`(() => { const f = __vooRede.fichas.find((x) => x.id === ${a.num}); return !f || f.fora || f.auto || !__vooRede.inimigos.some((i) => i.num === ${a.num} && i.remoto); })()`, 12) !== false);
  confere("ele volta sozinho para a mesma partida", await a.ate("__vooRede.rede && __voo.estado === 'voando' && __vooRede.inimigos.some((i) => i.pessoa)", 25), await a.meu());
  confere("e a outra pessoa o vê de novo", await b.ate("__vooRede.inimigos.some((i) => i.pessoa && i.vivo)", 20));
}, 3);
