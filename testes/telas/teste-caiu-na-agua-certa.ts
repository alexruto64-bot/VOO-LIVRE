// NOME: Caiu na água: lago, rio ou mar, com o nome certo
// O QUE CONFERE: Em três lugares o caça cai na água, no 5 × 5, na sobrevivência e no voo livre. O aviso, a lista de quem caiu e a tela do fim dizem
//   onde foi: lago nas montanhas, rio na floresta e mar no litoral.
// DE ONDE VEM: Telas e menus. Em 31/12/2026 o aviso dizia "Você caiu no mar" até nas montanhas, que só têm lagos.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

// um ponto com água em cada lugar: o lago grande das montanhas, o meio do rio e o primeiro pedaço de mar aberto
const AGUA: Record<string, string> = {
  montanhas: "[7454, 12108]",
  floresta: "[T.rio(-3000), -3000]",
  litoral: "(() => { for (let k = 0; k < 900; k++) { const x = -4500 + (k % 30) * 300, z = -4500 + Math.floor(k / 30) * 300; if ([0, 60, -60].every((d) => T.alturaChao(x + d, z + d) < -4) && T.altura(x, z) < 1) return [x, z]; } return null; })()",
};
const CASOS = [["montanhas", "equipe", "lago"], ["montanhas", "sobrevivencia", "lago"], ["floresta", "equipe", "rio"], ["floresta", "livre", "rio"], ["litoral", "sobrevivencia", "mar"]];
await teste(async () => {
  const p = await abreJogo();
  for (const [cenario, modo, certo] of CASOS) {
    const onde = `${cenario}, ${modo}`;
    if (!confere(`${onde}: começou`, await p.voa({ modo, cenario, ceu: "dia" }))) return;
    const r = await p.voo(`const q = ${AGUA[cenario]}; if (!q) return { semAgua: true }; const antes = T.mensagem(); T.config('ajudaChao', false); T.config('avisos', true);      // (a lista de quem caiu só aparece com os avisos ligados)
      for (const i of R.inimigos) i.pos.y = 9000; a.ultimoAtacante = null;      // (longe, para a queda não ir para a conta de ninguém)
      T.ir(q[0], T.altura(q[0], q[1]) + 60, q[1], 60, 0, -80); a.vel = 277; a.invulneravel = 0; for (let k = 0; k < 200 && __voo.estado === 'voando'; k++) passa(0.02);
      const msg = T.mensagem(), r = { estado: __voo.estado, aviso: msg === antes ? '' : msg, lista: document.querySelector('#feed').textContent, fim: document.querySelector('#fim').hidden ? '' : document.querySelector('#fim-olho').textContent }; T.config('ajudaChao', true); T.config('avisos', false); return r;`);
    await p.solta(); diz(onde, r);
    if (!confere(`${onde}: ele caiu na água`, !r.semAgua && r.estado !== "voando", r)) continue;
    const nomes = [...`${r.aviso} ${r.lista} ${r.fim}`.matchAll(/caiu no (lago|rio|mar)/gi)].map((m) => m[1].toLowerCase());
    confere(`${onde}: a tela diz ${certo}`, nomes.length >= (modo === "equipe" ? 2 : 1) && nomes.every((n) => n === certo), nomes);
  }
}, 4);
