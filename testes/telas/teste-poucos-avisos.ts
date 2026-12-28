// NOME: Poucos avisos: a tela fica limpa e o rádio fala pouco
// O QUE CONFERE: Num mata-mata de verdade, com os avisos do jeito que vêm: em 40 segundos o rádio fala no máximo 3 vezes, com um bom silêncio
//   entre elas, e quase nada aparece escrito. Aviso comum não aparece; o importante aparece curto; só o grave aparece inteiro.
// DE ONDE VEM: Telas e menus. Pedido de 26/12/2026 ("tem muito aviso aparecendo na tela, está poluindo demais" e "fica falando toda hora").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("os avisos extras vêm desligados", await p.roda("return JSON.parse(localStorage.getItem('voo-config') || '{}').avisos !== true"));
  confere("decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
  await p.ate("__vooTeste.radio().carregado", 15);
  // 40 segundos de batalha, na velocidade de verdade: anota cada recado e cada fala
  const r = await p.roda(`const T = __vooTeste, R = __vooRede, m = [], f = [], t0 = performance.now(), antes = T.radio().ditas; let um = '', dois = '';
    while (performance.now() - t0 < 40000) {
      R.aviao.vida = Math.max(R.aviao.vida, 60);
      const t = [...document.querySelectorAll('.recado')].filter((e) => !e.hidden && e.getClientRects().length).map((e) => e.textContent.trim()).join(' / '); if (t !== um) { um = t; if (t) m.push([Math.round((performance.now() - t0) / 1000), t]); }
      const l = T.radio().legenda || ''; if (l !== dois) { dois = l; if (l) f.push([Math.round((performance.now() - t0) / 1000), l]); }
      if (Math.random() < 0.02) { const k = R.inimigos.findIndex((i) => i.vivo); if (k >= 0) T.ferirK(k, 1000); }      // uma batalha movimentada: caças caindo o tempo todo
      await new Promise((ok) => setTimeout(ok, 100));
    }
    return { recados: m, falas: f, ditas: T.radio().ditas - antes };`);
  confere("o rádio fala no máximo 3 vezes em 40 segundos", r.falas.length <= 3 && r.ditas <= 3, r);
  confere("no máximo 4 recados na tela em 40 segundos", r.recados.length <= 4, r.recados);
  // os três pesos de aviso (só a caixa dos recados: a do míssil chegando é outra, e pode estar na tela)
  const w = await p.voo(`const ve = (peso) => { T.recado('Título|Explicação comprida', 2, '', '', peso); const e = document.getElementById('mensagem'), t = e.hidden ? '' : e.textContent.trim().replace(/\\s+/g, ' '); passa(3); return t; }; passa(4); return [ve(0), ve(1), ve(2)];`);
  confere("aviso comum não aparece", w[0] === "", w);
  confere("aviso importante aparece só com o título", /Título/.test(w[1]) && !/Explicação/.test(w[1]), w);
  confere("aviso grave aparece inteiro", /Título/.test(w[2]) && /Explicação/.test(w[2]), w);
}, 3);
