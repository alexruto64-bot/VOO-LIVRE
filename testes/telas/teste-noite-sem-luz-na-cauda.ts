// NOME: Noite: sem ponto de luz na cauda do seu caça
// O QUE CONFERE: Voa de noite com vários caças e procura luz acesa perto da cauda do seu. Só podem estar acesas as duas das pontas das asas.
// DE ONDE VEM: Voo e controles. Pedido de 25/12/2026 ("tirar o ponto luminoso na cauda do avião na noite").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

const zero = { motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, missil: 0, pintura: "original" };
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 400000, cacas: { f16: zero, f18: zero, f14: zero, su57: zero } } });
  for (const id of ["f16", "f18", "f14", "su57"]) {
    if (!confere(`${id}: decolou de noite`, await p.voa({ modo: "livre", cenario: "litoral", ceu: "noite", caca: id }))) continue;
    const r = await p.voo(`passa(0.5); T.avancar(1 / 60, 60); const v = a.pos.clone(), inv = a.quat.clone().invert();
      return T.luzesCacas().map((l) => v.clone().set(l[0], l[1], l[2]).sub(a.pos)).filter((d) => d.length() < 30).map((d) => d.applyQuaternion(inv)).map((d) => [+d.x.toFixed(1), +d.y.toFixed(1), +d.z.toFixed(1)]);`);
    await p.solta();
    confere(`${id}: só as luzes das asas`, r.length === 2 && r.every((l: number[]) => Math.abs(l[0]) > 2) && r[0][0] * r[1][0] < 0, r);
  }
}, 2);
