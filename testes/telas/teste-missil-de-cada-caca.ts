// NOME: Mísseis: cada caça trava da sua distância e na sua velocidade
// O QUE CONFERE: Voa com os 13 caças e confere, em cada um, se o míssil trava logo antes da distância da tabela e não trava logo depois, e se
//   ele chega à velocidade certa. Confere também que a melhoria do míssil aumenta a distância.
// DE ONDE VEM: Armas. Pedido de 28/12/2026.
//
// (12.2: a trava passou de 1,2 para 2 segundos; o teste espera mais)
import { teste, confere, regras, abreJogo } from "./apoio/jogo.js";

const E = regras("valores.js", "economia.js").VOO_ECONOMIA, P = E.valores(), TODOS: string[] = [...E.ORDEM];
const caca = (missil: number) => ({ motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, missil, pintura: "original" });
await teste(async () => {
  // dois celulares ao mesmo tempo, cada um com metade dos caças: um sem melhoria nenhuma, o outro com as cinco
  const metade = async (ids: string[], nivel: number) => {
    const cacas: Record<string, unknown> = { f16: caca(nivel) }; for (const id of ids) cacas[id] = caca(nivel);
    const p = await abreJogo({ nome: `caças com ${nivel} melhorias`, perfil: { xp: 400000, cacas } });
    for (const id of ids) {
      if (!confere(`${id}: decolou`, await p.voa({ modo: "sobrevivencia", cenario: "litoral", caca: id }))) continue;
      const certo = P[`${id}_trava`] + nivel * P[`${id}_travaMais`], kmh = P[`${id}_mvel`] * 50;
      const r = await p.voo(`
        if (!R.inimigos.length) T.inimigoAtras(1000); const i = R.inimigos[0]; i.dif = Object.assign({}, i.dif, { fogeTiro: 0, flares: 0 });
        const fora = (d) => { a.vida = 100; a.pos.y = 1500; for (const o of R.inimigos) { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 999; if (o !== i) o.pos.y = 9000; } i.vivo = true; i.vida = 100; i.pos.copy(T.aFrente(d)); i.quat.copy(a.quat); i.vel = a.vel; };
        const tenta = (d) => { passa(2.5, () => fora(d * 1000)); const q = !!T.combate().travado; passa(0.6, () => { fora(3000); i.pos.y = 9000; }); return q; };
        const longe = tenta(${certo} + 0.08), perto = tenta(${certo} - 0.08);
        passa(2.5, () => fora(1200)); T.armas({ guiados: 4 }); R.misseis.length = 0; tecla('Space'); const m = R.misseis.find((x) => x.dono === a && x.guiado); let maior = 0;
        if (m) passa(4, () => { fora(15000); m.pos.y = 1500; maior = Math.max(maior, m.vel); });
        const caca = JSON.parse(localStorage.getItem('voo-livre-pref') || '{}').caca; return { longe, perto, kmh: Math.round(maior * 3.6), caca };`);
      await p.solta();
      confere(`${id}: voou com ele`, r.caca === id, r.caca);
      confere(`${id}: trava a ${certo.toFixed(2)} km`, r.perto === true && r.longe === false, r);
      confere(`${id}: míssil a ${kmh} km/h`, Math.abs(r.kmh - kmh) < 20, r.kmh);
    }
  };
  await Promise.all([metade(TODOS.filter((_, k) => k % 2 === 0), 0), metade(TODOS.filter((_, k) => k % 2 === 1), 5)]);
  const v = (k: string) => TODOS.map((id) => P[`${id}_${k}`]);
  confere("o caça mais caro trava de mais longe que o primeiro", v("trava")[12] > v("trava")[0] && v("trava")[12] + 5 * v("travaMais")[12] >= 5, [v("trava"), v("travaMais")]);
  confere("toda melhoria aumenta a distância", v("travaMais").every((x) => x > 0), v("travaMais"));
}, 4);
