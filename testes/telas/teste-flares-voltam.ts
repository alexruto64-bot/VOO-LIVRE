// NOME: Flares: são 2, voltam em 15 segundos e enganam o míssil de perto
// O QUE CONFERE: No mata-mata: começa com 2 flares, cada um que sai volta 15 segundos depois, nunca passa de 2, e quem é abatido renasce com
//   os 2. O míssil a menos de 2 km cai no flare; o que está longe não cai.
// DE ONDE VEM: Armas. Pedido de 27/12/2026 ("deixa por padrão só 2 flares, e cada 1 recarrega a cada 15 s ou quando morrer").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("decolou no mata-mata", await p.voa({ modo: "equipe", cenario: "litoral" }));
  const r = await p.voo(`
    const calmo = () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 2500; for (const i of R.inimigos) { i.pos.y = 9000; i.tempoMissil = i.tempoFoguete = i.tempoTiro = 99; } R.misseis.length = 0; };
    const q = () => T.armas({}).flares, veio = { comeco: [q(), T.armas({}).maxFlares] };
    passa(0.5, calmo); T.flares(); veio.um = q();
    passa(1, calmo); T.flares(); veio.cedo = q();                       // ainda nos 3 segundos de espera entre um e outro
    passa(2.2, calmo); T.flares(); veio.dois = q();
    passa(3.2, calmo); T.flares(); veio.zero = q();                     // acabou: não sai mais nenhum
    passa(8.2, calmo); veio.aos14 = q();                                // 14,6 s depois do primeiro
    passa(1, calmo); veio.aos15 = q();
    passa(14, calmo); veio.aos29 = q(); passa(1.2, calmo); veio.aos30 = q();
    passa(20, calmo); veio.nuncaPassa = q();
    T.flares(); passa(3.2, calmo); T.flares(); veio.gastou = q();
    a.invulneravel = 0; T.morrer(); passa(0.1); veio.morto = T.combate().mortes;
    for (let k = 0; k < 40 && !(a.vida > 0 && T.combate().invulneravel > 0); k++) passa(0.25); passa(0.2); veio.renasceu = q();
    return veio;`);
  confere("começa com 2 de 2", r.comeco.join() === "2,2", r.comeco);
  confere("cada salva gasta 1", r.um === 1 && r.dois === 0, r);
  confere("3 segundos de espera entre um e outro", r.cedo === 1, r.cedo);
  confere("sem flares, não sai nada", r.zero === 0, r.zero);
  confere("o primeiro volta em 15 segundos", r.aos14 === 0 && r.aos15 === 1, [r.aos14, r.aos15]);
  confere("o segundo volta 15 segundos depois", r.aos29 === 1 && r.aos30 === 2, [r.aos29, r.aos30]);
  confere("nunca passa de 2", r.nuncaPassa === 2, r.nuncaPassa);
  confere("quem é abatido renasce com os 2", r.gastou === 0 && r.morto === 1 && r.renasceu === 2, [r.gastou, r.morto, r.renasceu]);
  // o míssil de verdade: de longe não cai; de perto cai (com a sorte do flare a favor)
  const m = await p.voo(`
    const sorte = Math.random; Math.random = () => 0.2; T.armas({ flares: 2, esperaFlare: 0 });
    const tenta = (d) => { R.misseis.length = 0; T.armas({ flares: 2, esperaFlare: 0 }); a.invulneravel = 0; a.vida = 100; a.pos.y = 2500; const i = R.inimigos[0]; i.vivo = true; i.pos.copy(T.aFrente(-3000)); i.quat.copy(a.quat); i.grupo.quaternion.copy(a.quat); i.vel = a.vel; T.missilInimigo(); passa(0.8, () => { a.vida = 100; a.pos.y = 2500; }); const x = R.misseis.find((k) => k.guiado && k.alvo === a); if (!x) return null;
      x.pos.copy(T.aFrente(-d)); x.solta = 0; const antes = x.rastreando; T.flares(); return [antes, x.rastreando]; };
    const longe = tenta(2600), perto = tenta(1200); Math.random = sorte; return { longe, perto };`);
  confere("míssil a 2,6 km não cai no flare", m.longe && m.longe[0] === true && m.longe[1] === true, m.longe);
  confere("míssil a 1,2 km cai no flare", m.perto && m.perto[0] === true && m.perto[1] === false, m.perto);
}, 3);
