// NOME: Voo: decola em todos os modos e cenários
// O QUE CONFERE: Decola no voo livre, na sobrevivência, no mata-mata e nas missões, e em cada um dos cinco cenários, voa alguns
//   segundos e vê se o caça está no ar, andando, com os botões na tela e sem nenhum erro.
// DE ONDE VEM: O jogo inteiro. É a primeira coisa que não pode quebrar em nenhuma versão (28/12/2026; montanhas, 29/12/2026).
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

const VOOS = [
  { modo: "livre", cenario: "floresta", ceu: "dia" },
  { modo: "sobrevivencia", cenario: "cidade", ceu: "entardecer" },
  { modo: "equipe", cenario: "acores", ceu: "noite" },
  { modo: "equipe", cenario: "litoral", ceu: "nublado" },
  { modo: "equipe", cenario: "montanhas", ceu: "amanhecer" },
  { modo: "sobrevivencia", cenario: "montanhas", ceu: "tempestade" },
  { modo: "missoes", missao: 1 },
];
await teste(async () => {
  const p = await abreJogo();
  for (const v of VOOS) {
    const nome = [v.modo, v.cenario ?? `missão ${v.missao}`, v.ceu].filter(Boolean).join(", ");
    if (!confere(`${nome}: decolou`, await p.voa(v))) continue;
    const antes = await p.roda("return __vooTeste.pos()");
    await p.roda("__vooTeste.avancar(4, 60); return 1");
    const e = await p.roda(`const T = __vooTeste, c = T.combate(); return { pos: T.pos(), voo: T.voo(), chao: T.chao().folga, estado: __voo.estado, cacas: c.cacas.length, vida: c.vida,
      botoes: ["tiro", "acelerar", "frear", "pausa"].filter((a) => { const b = document.querySelector('[data-acao="' + a + '"]'); return !b || !b.getClientRects().length; }), manche: document.getElementById("manche-area").getClientRects().length }`);
    const andou = Math.hypot(...e.pos.map((x: number, i: number) => x - antes[i]));
    confere(`${nome}: o caça andou`, Number.isFinite(andou) && andou > 300, andou);
    confere(`${nome}: continua no ar`, e.estado === "voando" && e.chao > 20 && e.vida > 0, e);
    confere(`${nome}: manche e botões na tela`, e.manche > 0 && e.botoes.length === 0, e.botoes);
    if (v.modo === "sobrevivencia" || v.modo === "equipe") confere(`${nome}: tem adversário`, e.cacas > 0, e.cacas);
    if (v.modo === "equipe") confere(`${nome}: são 5 contra 5`, e.cacas === 9, e.cacas);
  }
}, 4);
