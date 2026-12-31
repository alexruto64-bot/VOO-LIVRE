// NOME: Radar no voo livre, com o mapa dentro dele
// O QUE CONFERE: No voo livre o radar aparece, com a velocidade e a altura embaixo dele. Nas montanhas o fundo do radar é o mapa do lugar: em vários
//   pontos e rumos, onde há lago de verdade o radar mostra azul, e onde é cidade mostra cinza, sempre com a frente do caça para cima. No 5 × 5 os
//   inimigos aparecem em vermelho por cima do mapa, no lugar certo.
// DE ONDE VEM: Voo e controles. Pedido de 30/12/2026 ("adicionar o radar também no modo livre, e dentro do radar ver o mapa… e os inimigos").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

// a cor da tela em volta de um ponto do radar (dx para a direita, dy para a frente, em px da página), lida logo depois de desenhar
const LE = `const tela = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], folha = document.createElement('canvas'), pincel = folha.getContext('2d', { willReadFrequently: true });
  const fotografa = () => { __voo.medirDesenho(1); folha.width = tela.width; folha.height = tela.height; pincel.drawImage(tela, 0, 0); };
  const cor = (dx, dy, m = 1) => { const q = T.radar(), k = tela.width / innerWidth, d = pincel.getImageData(Math.round((q.x + dx) * k) - m, Math.round((q.y - dy) * k) - m, 2 * m + 1, 2 * m + 1).data, c = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let e = 0; e < 3; e++) c[e] += d[i + e] * 4 / d.length; return c; };`;
await teste(async () => {
  const p = await abreJogo({ dpr: 2 });
  if (!confere("decolou nas montanhas, em voo livre", await p.voa({ modo: "livre", cenario: "montanhas" }))) return;
  confere("o mapa do radar carregou", await p.ate("__vooTeste.radar().mapa", 20));
  const r = await p.voo(`${LE} passa(0.5); const s = { radar: T.radar(), certos: 0, errados: [], agua: 0, cidade: 0, seco: 0 }, caixa = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; s.disco = caixa('#radar'); s.dados = caixa('#dados-voo'); s.classe = document.querySelector('.sem-radar') ? 'sem radar' : 'com radar';
    // lago, cidade e terra em volta de seis pontos do mapa, em rumos diferentes
    for (const [x, z, rumo] of [[7000, 11200, 60], [7000, 11200, 200], [-12000, -8800, 330], [0, 2500, 45], [-9000, 5200, 100], [6800, -8000, 290]]) {
      T.ir(x, T.altura(x, z) + 900, z, rumo, 0, 0); T.manche(0, 0); passa(0.05); fotografa(); const q = T.radar(), f = [Math.sin(rumo * Math.PI / 180), -Math.cos(rumo * Math.PI / 180)], por = q.alcance / q.raio;
      for (let dx = -55; dx <= 55; dx += 5) for (let dy = -55; dy <= 55; dy += 5) { const d = Math.hypot(dx, dy); if (d > q.raio * 0.85 || d < 12 || Math.abs(dx) < 3 || Math.abs(dy) < 3) continue;
        const A = dx * por, B = dy * por, wx = a.pos.x + B * f[0] - A * f[1], wz = a.pos.z + B * f[1] + A * f[0], volta = [[0, 0], [260, 0], [-260, 0], [0, 260], [0, -260], [190, 190], [-190, -190], [190, -190], [-190, 190]], agua = volta.filter(([i, j]) => RELEVO.agua(wx + i, wz + j) > 0).length, perto = [[480, 0], [-480, 0], [0, 480], [0, -480], [340, 340], [-340, -340]].some(([i, j]) => RELEVO.agua(wx + i, wz + j) > 0);
        const c = cor(dx, dy), azul = c[2] > c[0] * 1.45 && c[2] > c[1] * 1.08, cinza = Math.max(...c) - Math.min(...c) < 34 && c[0] > 55; let ok = null;
        if (agua === 9) { ok = azul; s.agua++; } else if (Math.abs(wx) < 5200 && Math.abs(wz) < 3900 && !['P', 'A'].includes((CIDADE.quadrao ? CIDADE.quadrao(wx, wz) || {} : {}).letra)) { ok = cinza; s.cidade++; } else if (!agua && !perto) { ok = !azul; s.seco++; }
        if (ok === true) s.certos++; else if (ok === false) s.errados.push([x, z, rumo, dx, dy, Math.round(wx), Math.round(wz), c.map(Math.round)]); } }
    s.quantosErrados = s.errados.length; s.errados = s.errados.slice(0, 6); return s;`);
  await p.solta(); diz("medidas", r);
  confere("o radar aparece no voo livre", r.radar.visto === true && r.classe === "com radar", [r.radar, r.classe]);
  confere("a velocidade e a altura ficam embaixo dele, sem encostar", r.dados[1] >= r.disco[3] && r.disco[0] >= 0 && r.disco[1] >= 0, [r.disco, r.dados]);
  confere("o teste viu lago, cidade e terra", r.agua >= 12 && r.cidade >= 60 && r.seco >= 200, [r.agua, r.cidade, r.seco]);
  confere("o mapa do radar mostra cada coisa no lugar dela, com a frente do caça para cima", r.quantosErrados <= 0.03 * (r.certos + r.quantosErrados), { certos: r.certos, errados: r.quantosErrados, quais: r.errados });
  if (confere("decolou no 5 × 5, nas montanhas", await p.voa({ modo: "equipe", cenario: "montanhas" }))) {
    const e = await p.voo(`${LE} passa(0.3); const s = { vistos: 0, faltou: [] }, x = 0, z = 1500; a.invulneravel = 99;
      for (const [dx, dy] of [[30, 30], [-34, 18], [10, -38], [-22, -30]]) { const ini = R.inimigos.find((i) => i.time !== a.time && i.vivo), q = T.radar(), por = q.alcance / q.raio, rumo = 70, f = [Math.sin(rumo * Math.PI / 180), -Math.cos(rumo * Math.PI / 180)];
        T.ir(x, 900, z, rumo, 0, 0); passa(0.02); const A = dx * por, B = dy * por; ini.pos.set(a.pos.x + B * f[0] - A * f[1], 900, a.pos.z + B * f[1] + A * f[0]); passa(0.02); fotografa(); let achou = false; for (let i = -3; i <= 3 && !achou; i++) for (let j = -3; j <= 3 && !achou; j++) { const c = cor(dx + i, dy + j, 0); if (c[0] > 170 && c[0] > c[1] * 1.7 && c[0] > c[2] * 1.7) achou = true; } if (achou) s.vistos++; else s.faltou.push([dx, dy, cor(dx, dy)]); }
      return s;`);
    await p.solta(); confere("os inimigos aparecem em vermelho por cima do mapa, no lugar certo", e.vistos === 4, e);
  }
  if (confere("decolou em voo livre num mapa antigo", await p.voa({ modo: "livre", cenario: "floresta" }))) confere("lá o radar também aparece", await p.roda("__vooTeste.avancar(0.3, 60); return __vooTeste.radar().visto && !document.querySelector('.sem-radar')"));
}, 4);
