// NOME: Decolagem: parado sobe sozinho; sem puxar, bate e volta
// O QUE CONFERE: Quem fica parado decola sozinho depois de 15 segundos, sem bater em nada. Quem acelera e não puxa passa do fim da pista, bate e
//   volta em 3 segundos ao mesmo hangar, no voo livre, na sobrevivência e no 5 × 5, sem acabar a partida nem dar ponto a ninguém. Quem solta o
//   acelerador correndo sobe sozinho, e quem para no fim da pista sai do hangar de novo.
// DE ONDE VEM: Voo e controles. Pedido de 28/12/2026 ("se ficar parada e não subir em até 15s aí sim a decolagem é automática").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const ATE = `const ate = (cond, s) => { let k = 0; while (!cond() && k++ < s * 60) passa(1 / 60); return +(k / 60).toFixed(2); };`;
await teste(async () => {
  const p = await abreJogo();
  if (!confere("começou o voo livre", await p.voa({ modo: "livre", cenario: "montanhas", decola: true }))) return;
  const s = await p.voo(`${ATE} const r = {}; ate(() => a.decola.t >= 14.5, 20); r.antes = T.decola(); passa(3); r.sozinho = T.decola(); r.ar = ate(() => a.decola.fase === 'ar', 20); r.livre = ate(() => !a.decola || __voo.estado !== 'voando', 20); r.y = Math.round(a.pos.y); passa(5); r.depois = [__voo.estado, Math.round(a.pos.y)];
    // correu quase a pista toda e soltou
    let bateu = false, voltou = false; const espia = () => { bateu = bateu || __voo.estado !== 'voando'; voltou = voltou || (!!a.decola && a.decola.s < 0); return !a.decola || bateu; };
    T.decola(6); T.comandos(true, false); ate(() => a.decola.s > 1120, 30); r.correndo = T.decola(); T.comandos(false, false); r.solto = [ate(espia, 60), bateu, voltou];
    // parou no fim da pista: não cabe mais uma decolagem ali
    T.decola(6); passa(0.2); Object.assign(a.decola, { s: 1180, t: 14.8 }); a.vel = 0; bateu = voltou = false; r.parou = [ate(espia, 60), bateu, voltou]; return r;`);
  await p.solta();
  diz("parado", s);
  confere("antes dos 15 segundos ele espera", s.antes.kmh === 0 && !s.antes.auto && /sozinho/.test(s.antes.texto), s.antes);
  confere("depois de 15 segundos ele acelera sozinho", s.sozinho.auto && s.sozinho.kmh > 20, s.sozinho);
  confere("e sobe sem ninguém mexer, até 150 m ou mais", s.ar < 15 && s.livre < 12 && s.y >= 150 && s.depois[0] === "voando" && s.depois[1] >= 120, [s.ar, s.livre, s.y, s.depois]);
  confere("soltou correndo, perto do fim: sobe sozinho, sem bater", s.correndo.kmh > 400 && s.solto[0] < 12 && !s.solto[1] && !s.solto[2], [s.correndo, s.solto]);
  confere("parou no fim da pista: sai do hangar de novo e sobe, sem bater", s.parou[0] < 40 && !s.parou[1] && s.parou[2], s.parou);

  for (const modo of ["livre", "sobrevivencia", "equipe"]) {
    if (!confere(`${modo}: começou`, await p.voa({ modo, cenario: "montanhas", decola: true }))) continue;
    const b = await p.voo(`${ATE} const r = { hangar: T.decola().hangar }, soma = () => R.fichas.reduce((q, f) => q + (f.jogador ? 0 : f.pontos), 0); T.manche(0, 0); T.comandos(true, false); let antes = 0; r.correu = ate(() => { if (__voo.estado === 'voando') { antes = soma(); r.s = Math.round(a.decola.s); } return __voo.estado !== 'voando'; }, 40);
      r.estado = __voo.estado; r.ganharam = soma() - antes; r.msg = T.mensagem(); T.comandos(false, false); r.volta = ate(() => __voo.estado === 'voando', 12); const c = T.combate(); r.depois = Object.assign(T.decola() || {}, { estado: __voo.estado, vida: Math.round(a.vida), acabou: c.acabou, nivel: c.nivel, mortes: c.mortes }); passa(1); r.fica = [__voo.estado, !!a.decola, document.querySelector('#fim') ? document.querySelector('#fim').getClientRects().length : 0]; return r;`);
    await p.solta(); diz(modo, b);
    confere(`${modo}: acelerou, não puxou e bateu depois da pista`, b.estado === "batido" && b.s > 1255 && b.s < 1700, b);
    // ("puxe o manche" confundia: no controle fácil o caça sobe com o manche para cima)
    confere(`${modo}: a tela diz que bateu, e o que fazer da próxima vez`, /bateu/i.test(b.msg) && /suba/i.test(b.msg) && !/puxe/i.test(b.msg), b.msg);
    confere(`${modo}: volta em 3 segundos ao mesmo hangar, parado`, b.volta > 2 && b.volta < 4 && b.depois.fase === "chao" && b.depois.hangar === b.hangar && b.depois.s < 0 && b.depois.kmh < 5 && b.depois.vida === 100, [b.volta, b.depois]);
    confere(`${modo}: a partida continua`, b.fica[0] === "voando" && b.fica[1] && !b.fica[2] && !b.depois.acabou, b);
    confere(`${modo}: ninguém ganha ponto com a batida`, b.ganharam === 0, b.ganharam);
    if (modo === "equipe") confere("equipe: a queda conta para a pessoa", b.depois.mortes === 1, b.depois.mortes);
  }
}, 4);
