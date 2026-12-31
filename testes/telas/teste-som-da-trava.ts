// NOME: Som da trava: ronca nos 2 segundos e apita quando travou
// O QUE CONFERE: Grava, sem tocar no computador, o som que acompanha a trava do míssil. Durante os 2 segundos ele tem que subir de tom e de
//   volume; travou, vira um apito fixo; soltou, cala. No jogo ele tem que ligar e desligar junto com o círculo, e ficar baixo enquanto o
//   próximo míssil não pode sair.
// DE ONDE VEM: Armas. Pedido de 28/12/2026 ("adicione um som de espera desses 2s pra saber quando o avião travou o alvo").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
  // no jogo: a fase do som acompanha o círculo (0 calado, 1 contando, 2 travado)
  const f = await p.voo(`const i = R.inimigos.find((x) => x.time !== a.time); i.dif = Object.assign({}, i.dif, { flares: 0, fogeTiro: 0 }); const l = [];
    const la = (d) => () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 3000; for (const o of R.inimigos) { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 99; if (o !== i) o.pos.y = 9000; } i.vivo = true; i.vida = 100; i.pos.copy(T.aFrente(d)); i.quat.copy(a.quat); i.vel = a.vel; l.push([T.somTrava().fase, T.combate().travado ? 2 : T.combate().candidato ? 1 : 0]); };
    passa(1, la(9000)); const longe = l.at(-1)[0]; l.length = 0; passa(1.5, la(1400)); const contando = l.at(-1)[0]; passa(1.2, la(1400)); const travado = l.at(-1)[0], iguais = l.filter(([s, c]) => s === c).length / l.length; passa(0.6, la(9000)); return { longe, contando, travado, iguais, depois: l.at(-1)[0] };`);
  confere("no jogo: calado com o alvo longe", f.longe === 0, f);
  confere("no jogo: ronca enquanto conta e apita quando trava", f.contando === 1 && f.travado === 2 && f.iguais > 0.9, f);
  confere("no jogo: cala quando o alvo sai", f.depois === 0, f);
  // o som: 0,3 s calado; 2 s contando; 2,3 s travado; solta; depois travado com o próximo míssil ainda na espera
  const s = await p.voo(`
    const SR = 44100, dur = 8, C = new OfflineAudioContext(1, SR * dur, SR);
    const em = (t) => t < 0.3 ? [0, 0, true] : t < 2.3 ? [1, (t - 0.3) / 2, true] : t < 4.6 ? [2, 1, true] : t < 6 ? [0, 0, true] : [2, 1, false];
    for (let k = 1; k < dur * 60 - 2; k++) C.suspend(k / 60).then(() => { T.tocarTrava(C, C.destination, ...em(k / 60)); C.resume(); });
    const d = (await C.startRendering()).getChannelData(0), alto = (a, z) => { let q = 0; for (let i = Math.round(a * SR); i < z * SR; i++) q += d[i] * d[i]; return +Math.sqrt(q / ((z - a) * SR)).toFixed(4); };
    const tom = (a, z) => { let m = 0, q = 0; const i0 = Math.round(a * SR), n = Math.round((z - a) * SR); for (let f = 60; f < 4000; f += 20) { const c = 2 * Math.cos(2 * Math.PI * f / SR); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const s0 = d[i0 + i] + c * s1 - s2; s2 = s1; s1 = s0; } const e = s1 * s1 + s2 * s2 - c * s1 * s2; if (e > m) { m = e; q = f; } } return q; };
    const tiro = T.sonsGravados().tiro.getChannelData(0); let t = 0; for (const x of tiro) t += x * x;
    return { antes: alto(0.05, 0.25), sobe: [[0.35, 0.8], [1, 1.5], [1.8, 2.25]].map(([a, z]) => [alto(a, z), tom(a, z)]), travou: [alto(2.35, 2.9), tom(2.35, 2.9)], segue: [alto(3.6, 4.5), tom(3.6, 4.5)], soltou: alto(5, 5.8), espera: alto(7, 7.9), tiro: +(Math.sqrt(t / tiro.length) * 0.5).toFixed(4) };`);
  diz("som", s);
  confere("contando: o som sobe de volume e de tom", s.antes < 0.001 && s.sobe[0][0] > 0.01 && s.sobe[2][0] > s.sobe[0][0] * 1.4 && s.sobe[2][1] > s.sobe[0][1] * 1.5, s);
  confere("travou: apito fixo, bem diferente do ronco", s.travou[0] > s.sobe[2][0] * 1.2 && s.travou[1] === s.segue[1] && s.travou[1] > s.sobe[2][1] * 1.2, s);
  confere("depois do aviso, o apito fica mais baixo e não incomoda", s.segue[0] < s.travou[0] * 0.6 && s.segue[0] > 0.01, s);
  confere("soltou: cala", s.soltou < 0.003, s);
  confere("na espera do próximo míssil: só um apito baixinho", s.espera > 0.002 && s.espera < s.segue[0] * 0.6, s);
  confere("nunca mais alto que o tiro", Math.max(s.travou[0], s.sobe[2][0]) < s.tiro, s);
}, 2);
