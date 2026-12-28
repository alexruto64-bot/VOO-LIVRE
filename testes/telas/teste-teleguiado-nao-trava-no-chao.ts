// NOME: Missões: o míssil teleguiado não trava em alvo do chão nem do mar
// O QUE CONFERE: Nas missões de caminhão, defesa e navio, deixa o alvo no meio da mira por 4 segundos: o teleguiado não pode travar nem sair.
//   O foguete sai. E nas missões contra caças o teleguiado trava normalmente.
// DE ONDE VEM: Armas. Pedido de 27/12/2026 ("pode até deixar lá os teleguiados, porém ele não trava em alvos terrestres").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  for (const n of [1, 3, 5]) {
    if (!confere(`missão ${n}: decolou`, await p.voa({ modo: "missoes", missao: n }))) continue;
    const r = await p.voo(`
      const u = T.unidades().find((x) => x.vivo && x.visto !== undefined) || T.unidades().find((x) => x.vivo); if (!u) return { sem: true };
      let travou = false, viu = false;
      const mira = () => { a.vida = 100; a.invulneravel = 9; const b = u.pos, chao = R.superficie(b.x, b.z); T.ir(b.x, Math.max(chao, b.y) + 700, b.z + 1100, 0, 0, -32); a.vel = 200; R.misseis.length = 0; };
      passa(4, () => { mira(); const c = T.combate(); if (c.travado) travou = true; if (c.noCentro) viu = true; });
      mira(); T.armas({ guiados: 4, foguetes: 12 }); tecla('Space'); const guiados = R.misseis.filter((m) => m.guiado && m.dono === a).length, foguetes0 = T.armas({}).foguetes; tecla('KeyX');
      return { travou, viu, guiados, restam: T.armas({}).guiados, foguete: foguetes0 - T.armas({}).foguetes, tipo: u.tipo };`);
    confere(`missão ${n}: achou o alvo na mira`, r.viu, r);
    confere(`missão ${n}: o teleguiado não travou nem saiu`, !r.travou && r.guiados === 0 && r.restam === 4, r);
    confere(`missão ${n}: o foguete sai`, r.foguete >= 1, r);
    await p.solta();
  }
  confere("missão 4: decolou", await p.voa({ modo: "missoes", missao: 4 }));
  const c = await p.voo(`
    let i = null; for (let k = 0; k < 60 && !i; k++) { passa(0.5, () => { a.vida = 100; a.invulneravel = 9; }); i = R.inimigos.find((x) => x.vivo && x.time !== a.time); } if (!i) return { sem: true };
    i.dif = Object.assign({}, i.dif, { fogeTiro: 0, flares: 0 }); let travou = false;
    passa(3, () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 1500; i.tempoMissil = i.tempoFoguete = i.tempoTiro = 99; i.pos.copy(T.aFrente(1200)); i.quat.copy(a.quat); i.vel = a.vel; if (T.combate().travado) travou = true; });
    return { travou };`);
  confere("missão 4: em caça o teleguiado trava", c.travou === true, c);
}, 4);
