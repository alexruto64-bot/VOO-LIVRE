// NOME: Caças do computador: desviam em vez de bater de frente
// O QUE CONFERE: Põe caças inimigos vindo de frente, dos lados e de cima contra o seu, que voa reto sem desviar, em 24 encontros. Eles têm
//   que passar longe: nenhuma batida, e todos passando a mais de 100 metros (sem o desvio, passam a 1 e a 3 metros).
// DE ONDE VEM: Voo e controles. Reclamação de novembro de 2026 ("tem muito caça que são camicases, eles vêm até mim para bater de frente").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ antes: "let s0 = 7; Math.random = () => { s0 |= 0; s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };" });
  confere("decolou", await p.voa({ modo: "sobrevivencia", cenario: "litoral" }));
  const r = await p.voo(`
    const perto = [], batidas = []; if (!R.inimigos.length) T.inimigoAtras(1000);
    const i = R.inimigos[0], V3 = a.pos.constructor;
    for (let n = 0; n < 24; n++) {
      const graus = [0, 0, 8, -8, 25, -25, 60, -60][n % 8], alto = [0, 60, -40][n % 3], d = 1700;
      T.ir(0, 2500, 0, 0, 0, 0); a.vel = 277; a.vida = 100; R.misseis.length = 0;
      const g = graus * Math.PI / 180; i.vivo = true; i.vida = 100; i.pos.set(Math.sin(g) * d, 2500 + alto, -Math.cos(g) * d - (graus ? 277 * 3 : 0)); i.vel = 277; i.invulneravel = 0; i.ficha.trombou = 0;
      // o nariz dele no ponto onde os dois vão se encontrar
      const alvo = new V3(0, 2500, graus ? -277 * 6 : -d / 2), o = i.grupo.clone(); o.position.copy(i.pos); o.up.set(0, 1, 0); o.lookAt(i.pos.clone().multiplyScalar(2).sub(alvo)); i.quat.copy(o.quaternion); i.grupo.quaternion.copy(o.quaternion);
      let menor = 1e9; const v0 = a.vida;
      passa(9, () => { a.quat.set(0, 0, 0, 1); a.vel = 277; a.pos.y = 2500; a.vida = 100; a.invulneravel = 0; i.vida = 100; i.tempoMissil = i.tempoFoguete = i.tempoTiro = 99; for (const x of R.inimigos) if (x !== i) x.pos.y = 9000; menor = Math.min(menor, i.pos.distanceTo(a.pos)); });
      perto.push(Math.round(menor)); if (i.ficha.trombou) batidas.push(n);
    }
    return { perto, batidas };`);
  diz("distância em que cada um passou (m):", r.perto.join(" "));
  confere("nenhuma batida em 24 encontros", r.batidas.length === 0, r);
  confere("todos passam a mais de 100 metros", r.perto.length === 24 && r.perto.every((d: number) => d > 100), r.perto);
}, 3);
