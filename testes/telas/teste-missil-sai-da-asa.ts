// NOME: Mísseis: saem de baixo da asa, caem um pouco e só depois acendem
// O QUE CONFERE: Lança os mísseis de cinco caças, um por um. Cada um tem que sair do lugar onde estava pendurado, cair do cabide junto com o
//   avião, acender e passar à frente, sem bater no próprio avião, e o míssil que saiu some da asa.
// DE ONDE VEM: Armas. Pedido de 28/12/2026 ("seria muito top ver eles saindo de baixo da asa do avião").
//
import { teste, confere, regras, abreJogo } from "./apoio/jogo.js";

const E = regras("valores.js", "economia.js").VOO_ECONOMIA, zero = { motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, missil: 0, pintura: "original" };
await teste(async () => {
  const cacas: Record<string, unknown> = {}; for (const id of E.ORDEM) cacas[id] = zero;
  const p = await abreJogo({ perfil: { xp: 400000, cacas } });
  for (const id of ["f16", "gripen", "f15", "f22", "su57"]) {
    if (!confere(`${id}: decolou`, await p.voa({ modo: "sobrevivencia", cenario: "litoral", caca: id }))) continue;
    const r = await p.voo(`
      if (!R.inimigos.length) T.inimigoAtras(1000); const i = R.inimigos[0], V3 = a.pos.constructor; i.dif = Object.assign({}, i.dif, { fogeTiro: 0, flares: 0 });
      const la = () => { a.vida = 100; a.pos.y = 1500; for (const o of R.inimigos) { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 999; if (o !== i) o.pos.y = 9000; } i.vivo = true; i.vida = 100; i.pos.copy(T.aFrente(1400)); i.quat.copy(a.quat); i.vel = a.vel; };
      const doCaca = (q) => { const v = q.clone().sub(a.pos).applyQuaternion(a.quat.clone().invert()); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)]; };
      const max = T.armas({}).maxGuiados, l = []; passa(2.4, la);      // (12.2: a trava leva 2 segundos)
      for (let n = max; n > 0; n--) {
        passa(1.4, la); R.misseis.length = 0; T.armas({ guiados: n, esperaGuiado: 0 }); passa(0.05, la); const antes = T.penduradas(), certo = VOO_ARMAS.saida('${id}', max, n);
        tecla('Space'); const m = R.misseis.find((x) => x.guiado && x.dono === a); if (!m) { l.push({ n, nada: true, travado: T.combate().travado }); continue; }
        const saiu = doCaca(m.pos), solta = m.solta; let baixo = 0, acendeu = -1; passa(0.6, (t) => { la(); if (m.solta) baixo = Math.min(baixo, doCaca(m.pos)[1]); else if (acendeu < 0) { acendeu = t; } });
        l.push({ n, saiu, certo: certo.slice(0, 3).map((x) => +x.toFixed(2)), direto: !!certo[3], solta: +solta.toFixed(2), caiu: +(saiu[1] - baixo).toFixed(2), acendeu: +acendeu.toFixed(2), depois: doCaca(m.pos), vida: Math.round(a.vida), sumiu: antes.pontos - T.penduradas().pontos });
      }
      return { max, l };`);
    await p.solta();
    confere(`${id}: lançou todos`, r.l.length === r.max && r.l.every((x: any) => !x.nada), r);
    const dif = (x: any) => Math.hypot(...x.saiu.map((v: number, k: number) => v - x.certo[k]));
    confere(`${id}: saem do lugar onde estavam pendurados`, r.l.every((x: any) => dif(x) < 0.15), r.l.map((x: any) => [x.saiu, x.certo]));
    confere(`${id}: saem de baixo do avião`, r.l.every((x: any) => x.saiu[1] < 0.3), r.l.map((x: any) => x.saiu));
    confere(`${id}: caem do cabide antes de acender`, r.l.every((x: any) => x.direto || (x.solta > 0.1 && x.caiu > 0.3 && x.acendeu > 0)), r.l);
    confere(`${id}: acendem e passam à frente`, r.l.every((x: any) => x.depois[2] < x.saiu[2] - 8), r.l.map((x: any) => x.depois));
    confere(`${id}: o míssil que saiu some da asa`, r.l.every((x: any) => x.sumiu > 0), r.l.map((x: any) => x.sumiu));
    confere(`${id}: não machuca o próprio avião`, r.l.every((x: any) => x.vida === 100));
  }
}, 4);
