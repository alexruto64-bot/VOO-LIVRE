// NOME: Online: nascem longe uns dos outros e a trava é a mesma
// O QUE CONFERE: Dois celulares e quatro caças do computador numa sala, nos dois modos. No primeiro instante ninguém está perto nem de frente para
//   um inimigo, e os dois celulares veem todos no mesmo lugar. Um celular põe o outro na mira: reto, trava em 2 segundos; o outro faz curva
//   fechada, e a trava cai.
// DE ONDE VEM: Jogar online. Pedidos de 28/12/2026 sobre onde os aviões nascem e a trava do míssil, conferidos também com gente de verdade na sala.
//
import { teste, confere, diz } from "./apoio/jogo.js";
import { jogador, distancia } from "./apoio/sala.js";

// anota onde todos estavam no primeiro instante em que os seis apareceram
const ANOTA = `setInterval(() => { try { const R = __vooRede; if (window.__nasceu || __voo.estado !== 'voando' || !R.rede || R.inimigos.length < 5) return;
  const frente = (q) => { const [x, y, z, w] = q.toArray(); return [-2 * (x * z + w * y), -2 * (y * z - w * x), -1 + 2 * (x * x + y * y)]; };
  window.__nasceu = [{ num: R.rede.eu, o: R.aviao }, ...R.inimigos.map((i) => ({ num: i.num, o: i }))].map(({ num, o }) => ({ num, time: o.time, pos: o.pos.toArray(), nariz: frente(o.quat) })); } catch (e) { /* ainda abrindo */ } }, 25);`;
const fora = (a: any, b: any) => { const d = [0, 1, 2].map((k) => b.pos[k] - a.pos[k]), t = Math.hypot(...d); return Math.acos(Math.max(-1, Math.min(1, d.reduce((s, x, k) => s + (x / t) * a.nariz[k], 0)))) * 57.3; };
await teste(async () => {
  for (const modo of ["todos", "juntos"]) {
    const a: any = await jogador("Teste 1", { nome: modo + " 1", antes: ANOTA }), b: any = await jogador("Teste 2", { nome: modo + " 2", antes: ANOTA }), codigo = await a.cria();
    await a.roda(`document.querySelector('#sala-modo [data-valor=${modo}]').click(); return 1`); await a.poePcs(4);
    await b.entra(codigo); confere(`${modo}: os dois na sala`, await b.naSala());
    await a.ate("!document.getElementById('sala-comecar').disabled", 10); await a.roda("document.getElementById('sala-comecar').click(); return 1");
    confere(`${modo}: os dois voando`, (await Promise.all([a.voando(), b.voando()])).every(Boolean));
    await Promise.all([a, b].map((p) => p.ate("!!window.__nasceu", 20)));
    const na = await a.roda("return window.__nasceu"), nb = await b.roda("return window.__nasceu"), jogo = await a.roda("return __vooRede.rede.modo");
    let perto = 1e9, frente = 180, igual = 0;
    for (const [k, x] of na.entries()) for (const y of na.slice(k + 1)) {
      if (jogo !== "todos" && x.time === y.time) continue;
      perto = Math.min(perto, distancia(x.pos, y.pos)); frente = Math.min(frente, Math.max(fora(x, y), fora(y, x)));
    }
    for (const x of na) { const y = nb.find((q: any) => q.num === x.num); igual = Math.max(igual, y ? distancia(x.pos, y.pos) : 1e9); }
    diz(modo, { jogo, perto: Math.round(perto), frente: Math.round(frente), igual: Math.round(igual) });
    confere(`${modo}: no começo, longe dos inimigos`, perto >= (jogo === "todos" ? 5500 : 8000), Math.round(perto));
    confere(`${modo}: no começo, ninguém de frente para um inimigo`, frente >= 50, Math.round(frente));
    confere(`${modo}: os dois celulares veem todos no mesmo lugar`, igual < 700, Math.round(igual));
    if (modo === "todos") {
      // um na mira do outro: os dois retos, 1.200 m um na frente do outro
      const eu = await a.eu(), ele = await b.eu(), poe = (p: any, z: number) => p.roda(`const T = __vooTeste, x = __vooRede.aviao; T.manche(0, 0); T.ir(0, 3200, ${z}, 0, 0, 0); x.vel = 278; x.invulneravel = 60; return 1`);
      await Promise.all([poe(a, 6000), poe(b, 4800)]);
      const olha = (s: number) => a.roda(`const T = __vooTeste, l = [], t0 = performance.now(), nome = __vooRede.inimigos.find((i) => i.num === ${ele}).nome; let conta = null, travou = null, soltou = null, gira = 0;
        while (performance.now() - t0 < ${s * 1000}) { const c = T.combate(), t = (performance.now() - t0) / 1000, i = __vooRede.inimigos.find((x) => x.num === ${ele}); gira = Math.max(gira, t > 1 ? (i.virando || 0) * 57.3 : 0);
          if (c.candidato === nome) { if (conta === null) conta = t; } else if (travou === null) conta = null; if (c.travado === nome) { if (travou === null) travou = t; } else if (travou !== null && soltou === null) soltou = t; await new Promise((r) => setTimeout(r, 25)); }
        return { conta, travou, soltou, gira: Math.round(gira), agora: T.combate().travado === nome };`);
      const reto = await olha(5); diz("reto", reto);
      confere("com o outro reto na frente: trava em 2 segundos", reto.travou !== null && reto.travou - reto.conta >= 1.7 && reto.travou - reto.conta <= 2.5, reto);
      confere("com o outro reto: a trava fica, e a rede não faz parecer que ele vira", reto.agora && reto.soltou === null && reto.gira < 8, reto);
      await b.roda("__vooTeste.manche(0, 1); return 1");
      const curva = await olha(5); diz("curva fechada", curva);
      confere("o outro fez curva fechada: a trava cai", curva.soltou !== null && curva.soltou < 4 && curva.gira > 20, [curva, eu]);
    }
    await a.fecha(); await b.fecha();
  }
}, 3);
