// NOME: Montanhas: os caças do computador não batem no morro
// O QUE CONFERE: Joga uma partida de 5 × 5 e uma de sobrevivência nas montanhas, com a pessoa voando baixo entre os morros. Nenhum caça do computador
//   pode bater no chão, num lago ou num paredão, e a briga tem que ser entre os morros, não por cima deles.
// DE ONDE VEM: Voo e controles. O mapa das montanhas entrou em 29/12/2026. Na primeira partida nele, cinco caças do computador bateram no morro em três minutos.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000 }, antes: "let s0 = 7; Math.random = () => { s0 |= 0; s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };" });
  for (const [modo, dura, meio] of [["equipe", 210, 1600], ["sobrevivencia", 120, 900]] as [string, number, number][]) {
    if (!confere(`${modo}: decolou`, await p.voa({ modo, cenario: "montanhas" }))) continue;
    const r = await p.voo(`window.__quedas = []; const quedas = [], alto = [], V3 = a.pos.constructor; let g = 0.6, x = a.pos.x, y = a.pos.y, z = a.pos.z, minutos = 0;
      for (let seg = 0; seg < ${dura}; seg += 0.5) {
        passa(0.5, () => {
          // a pessoa passeia fazendo curvas, uns 250 m acima do que vem pela frente, sem poder ser derrubada
          g += Math.sin(seg * 0.11) * 0.0035; const dx = -Math.sin(g), dz = -Math.cos(g); x += dx * 277 / 60; z += dz * 277 / 60;
          let h = 0; for (let s = 0; s <= 2400; s += 300) h = Math.max(h, T.altura(x + dx * s, z + dz * s) - s * 0.1); y += Math.max(-1.2, Math.min(2.6, (h + 250 - y) * 0.01));
          a.pos.set(x, Math.max(y, T.altura(x, z) + 60), z); a.quat.setFromAxisAngle(new V3(0, 1, 0), g); a.vel = 277; a.vida = 100; a.invulneravel = 9;
        });
        for (const i of R.inimigos) if (i.vivo) { minutos += 0.5 / 60; alto.push(i.pos.y - T.altura(i.pos.x, i.pos.z)); }
        for (const q of window.__quedas.splice(0)) if (q[0] === 'ia') quedas.push(q[1]);
        if (__voo.estado === 'fim') { document.querySelector('#denovo').click(); T.semDecolagem(); passa(0.2); }
      }
      alto.sort((a, b) => a - b); return { quedas, minutos: Math.round(minutos), meio: Math.round(alto[alto.length >> 1]) };`);
    await p.solta(); diz(modo, r);
    confere(`${modo}: teve caça no ar`, r.minutos >= 2, r.minutos);
    confere(`${modo}: nenhum caça do computador bateu no chão ou na água`, !r.quedas.some((q: string) => q === "chao" || q === "agua"), r.quedas);
    confere(`${modo}: a briga é entre os morros`, r.meio <= meio, `metade deles a mais de ${r.meio} m do chão`);
  }
}, 6);
