// NOME: Montanhas: sem travar e sem peça sumida
// O QUE CONFERE: No gráfico do celular, o mapa das montanhas abre sem ficar travado. Depois, em mais de cem lugares (cidade, bairros, mata, aeroporto e
//   serra), o desenho fica dentro do limite de peso, e nenhuma casa, prédio, fileira de longe ou árvore deixa de aparecer por falta de lugar na lista.
// DE ONDE VEM: O jogo inteiro. Pedido de 29/12/2026 ("um jeito que não trave mas eu continue vendo as árvores"); em 30/12/2026 o mapa ficava 28 s travado ao abrir.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

// guarda a cidade que o jogo montou (para ler as contas dela) e conta quantos desenhos são pedidos à placa de vídeo
const ANTES = `(() => { let c; Object.defineProperty(window, 'CIDADE', { configurable: true, get: () => c, set(v) { const faz = v.criar; v.criar = (...a) => (window.__cidade = faz(...a)); c = v; } });
  window.__desenhos = 0; const G = WebGL2RenderingContext.prototype; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = G[n]; G[n] = function (...a) { window.__desenhos++; return f.apply(this, a); }; } })()`;
await teste(async () => {
  const p = await abreJogo({ dpr: 2, antes: ANTES });
  await p.roda(`window.__travou = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__travou = Math.max(window.__travou, Math.round(e.duration)); }).observe({ entryTypes: ['longtask'] }); return 1`);
  if (!confere("decolou nas montanhas", await p.voa({ modo: "livre", cenario: "montanhas" }))) return;
  const abriu = await p.roda("return window.__travou");
  const r = await p.voo(`const s = { lugares: 0, peso: [0], desenhos: [0], faltou: [], arvores: [] }, lista = []; a.invulneravel = 999;
    for (let x = -7000; x <= 7000; x += 2000) for (let z = -6000; z <= 6000; z += 2000) lista.push([x, 120, z], [x, 500, z]);          // a cidade inteira, no meio das torres e por cima delas
    for (const [x, z] of [[-360, 8184], [9144, -264], [-9768, -5880], [-1464, -12456], [-13704, 2664], [9000, 6500], [-10300, 2000], [9500, 1500], [17555, -22744], [-16570, -12975]]) lista.push([x, 80, z, 1], [x, 600, z, 1]);          // bairros, mata e campo
    lista.push([-3640, 46, 4950], [-2760, 38, 4815], [9000, 2600, 14000], [-17800, 2580, 2300], [-9000, 500, 3000]);
    for (const [x, y, z, doChao] of lista) {
      T.ir(x, doChao ? T.altura(x, z) + y : y, z, Math.abs(x * 7 + z * 3) % 360, 0, 0); T.manche(0, 0); T.avancar(0.05, 60); window.__desenhos = 0; T.avancar(1 / 60, 60);
      const c = window.__cidade.conta, onde = [x, Math.round(y), z], tri = __voo.triangulos(), m = T.mata(); s.lugares++;
      if (tri > s.peso[0]) s.peso = [tri, ...onde]; if (window.__desenhos > s.desenhos[0]) s.desenhos = [window.__desenhos, ...onde]; if (c.faltou) s.faltou.push([...onde, c.faltou]); const n = m.naoCoube.reduce((q, v) => q + v, 0); if (n) s.arvores.push([...onde, n]);
    } return s;`);
  await p.solta(); diz("ao abrir, a maior travada (ms)", abriu); diz("medidas", r);
  confere("ao abrir, a tela não fica travada por mais de 6 segundos", abriu > 0 && abriu <= 6000, abriu);
  confere("o teste passou por mais de cem lugares", r.lugares > 100, r.lugares);
  confere("o desenho cabe no celular em todos eles (até 480 mil triângulos)", r.peso[0] > 50000 && r.peso[0] <= 480000, r.peso);
  confere("são poucos desenhos por quadro (até 150)", r.desenhos[0] > 20 && r.desenhos[0] <= 150, r.desenhos);
  confere("nenhuma casa, prédio ou fileira de longe some por falta de lugar", r.faltou.length === 0, r.faltou.slice(0, 5));
  confere("nenhuma árvore de perto some por falta de lugar", r.arvores.length === 0, r.arvores.slice(0, 5));
}, 4);
