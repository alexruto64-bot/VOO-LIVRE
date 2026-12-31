// NOME: Botões do voo: armas do mesmo tamanho e transparentes
// O QUE CONFERE: Em quatro tamanhos de celular: tiro, míssil, foguete e flares do mesmo tamanho e menores que antes; acelerador e freio do
//   tamanho de sempre; todos 60% transparentes, inteiros enquanto o dedo aperta e com o míssil travado. O dedo acerta em todos, até um pouco
//   fora da beirada, e nenhum encosta em outro nem na lista de quedas.
// DE ONDE VEM: Telas e menus. Pedido de 28/12/2026 ("deixa o botão da arma do mesmo tamanho dos mísseis… e deixa esses botões com 60% de transparência").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const ARMAS = ["tiro", "missil", "foguete", "flare"], TODOS = [...ARMAS, "acel", "freio"];
await teste(async () => {
  const olha = async (tela: string) => {
    const p = await abreJogo({ nome: tela, tela, guardado: { "voo-config": { avisos: true } } });      // (com "mais avisos", que é quando a lista de quedas aparece)
    if (!confere(`${tela}: decolou`, await p.voa({ modo: "equipe", cenario: "litoral" }))) return;
    await p.espera(900);
    const LE = `const le = (n) => { const e = document.querySelector('.bt-' + n), r = e.getBoundingClientRect(); return { n, w: Math.round(e.offsetWidth), h: Math.round(e.offsetHeight), x: r.x + r.width / 2, y: r.y + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom, op: +getComputedStyle(e).opacity }; };`;
    const l = await p.roda(`${LE} return ${JSON.stringify(TODOS)}.map(le)`), de = Object.fromEntries(l.map((x: any) => [x.n, x]));
    confere(`${tela}: as quatro armas do mesmo tamanho`, new Set(ARMAS.map((n) => de[n].w + "x" + de[n].h)).size === 1 && de.tiro.w === de.tiro.h, l.map((x: any) => [x.n, x.w, x.h]));
    confere(`${tela}: menores que antes (tiro tinha 88, míssil 68, foguete 62)`, de.tiro.w >= 48 && de.tiro.w <= 58, de.tiro.w);
    // (62 × 66; em tela baixa, de até 380 pontos, todos os botões sempre tiveram 88% do tamanho)
    const parte = p.altura <= 380 ? 0.88 : 1;
    confere(`${tela}: acelerador e freio do tamanho de sempre`, ["acel", "freio"].every((n) => de[n].w === Math.round(62 * parte) && de[n].h === Math.round(66 * parte)), [de.acel, de.freio].map((x) => [x.w, x.h]));
    confere(`${tela}: 60% transparentes`, l.every((x: any) => Math.abs(x.op - 0.4) < 0.02), l.map((x: any) => [x.n, x.op]));
    // ninguém encosta em ninguém (os redondos, pelo círculo), nem no manche, no radar ou nos botões do alto
    const resto = await p.roda(`return ['.bt-tras', '.bt-camera', '.bt-pausa', '.manche-base'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [s, r.left, r.top, r.right, r.bottom]; })`), ruins: string[] = [];
    for (const [k, a] of l.entries()) {
      for (const b of l.slice(k + 1)) { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < (a.w + b.w) / 2 + 2 && !(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2)) ruins.push(`${a.n} × ${b.n}`); }
      for (const [s, x0, y0, x1, y1] of resto) if (Math.min(a.r, x1) - Math.max(a.l, x0) > 0 && Math.min(a.b, y1) - Math.max(a.t, y0) > 0) ruins.push(`${a.n} × ${s}`);
      if (a.l < 0 || a.t < 0 || a.r > p.largura || a.b > p.altura) ruins.push(`${a.n} fora da tela`);
    }
    confere(`${tela}: nenhum encosta em outro nem sai da tela`, !ruins.length, ruins);
    // o dedo: no meio e 5 pontos além da beirada, para o lado de fora de cada arma
    const erra = await p.roda(`${LE} const erra = []; for (const n of ${JSON.stringify(TODOS)}) { const b = document.querySelector('.bt-' + n), r = le(n), pontos = [[r.x, r.y]]; if (${JSON.stringify(ARMAS)}.includes(n)) pontos.push([r.x, r.t - 5], [r.x, r.b + 5]); for (const [x, y] of pontos) { const q = document.elementFromPoint(x, y); if (!q || !(q === b || b.contains(q))) erra.push(n + ' em ' + Math.round(x) + ',' + Math.round(y)); } } return erra;`);
    confere(`${tela}: o dedo acerta em todos, até na beirada`, !erra.length, erra);
    // com o dedo em cima, o botão aparece inteiro; soltou, volta a ficar transparente
    for (const n of ["tiro", "acel"]) {
      await p.dedo("touchStart", [{ x: de[n].x, y: de[n].y }]); await p.espera(150);
      const no = await p.roda(`return +getComputedStyle(document.querySelector('.bt-${n}')).opacity`); await p.dedo("touchEnd"); await p.espera(150);
      confere(`${tela}: ${n} apertado aparece inteiro e depois volta`, no > 0.95 && Math.abs(await p.roda(`return +getComputedStyle(document.querySelector('.bt-${n}')).opacity`) - 0.4) < 0.02, no);
    }
    // com o alvo travado, o botão do míssil acende
    const t = await p.voo(`const i = R.inimigos.find((x) => x.time !== a.time), b = document.querySelector('.bt-missil'); passa(2.6, () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 3000; for (const o of R.inimigos) { o.tempoMissil = o.tempoTiro = 99; if (o !== i) o.pos.y = 9000; } i.dif = Object.assign({}, i.dif, { flares: 0 }); i.vivo = true; i.vida = 100; i.pos.copy(T.aFrente(1400)); i.quat.copy(a.quat); i.vel = a.vel; });
      T.avancar(1 / 60, 60); await new Promise((r) => setTimeout(r, 400)); return { travado: !!T.combate().travado, op: +getComputedStyle(b).opacity };`);
    confere(`${tela}: com o alvo travado, o míssil acende inteiro`, t.travado && t.op > 0.95, t);
    // a lista de quem derrubou quem fica longe dos botões, e a faixa do abate (a mais comprida) entre o radar e ela
    const f = await p.voo(`for (let k = 0; k < 4; k++) { const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0) { R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000); } passa(0.3); } T.avancar(1 / 60, 60); await new Promise((r) => setTimeout(r, 500));
      const cx = (l) => [...l].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 2).map((r) => [r.left, r.top, r.right, r.bottom].map(Math.round));
      // o que está escrito na faixa (e não a caixa inteira, que é transparente nas pontas), com e sem "mais avisos", com cada título que o jogo mostra
      const escrito = (e) => { if (e.tagName === 'svg') return e; const q = document.createRange(); q.selectNodeContents(e); return q; }, titulo = document.querySelector('#abate-titulo');
      const F = window.__faixa = { texto: titulo.textContent, radar: cx([document.querySelector('#radar')])[0], linhas: [] };
      const comMedalha = [...Object.values(VOO_ECONOMIA.MEDALHAS).map((m) => m.nome), 'Abate múltiplo × 12'], sem = ['Todos contra todos', 'Mata-mata 5 × 5', 'Caminhão-tanque destruído', 'Porta-aviões destruído', 'Missão cumprida!'];
      for (const mais of [true, false]) { document.body.classList.toggle('mais-avisos', mais);
        for (const nome of [...comMedalha, ...sem]) { const m = !sem.includes(nome); T.bandeira(nome, 'Fantasma · +30 por derrubar sozinho', 'seguido', m ? 'multiplo' : null, m ? 60 : 0, true); document.getElementById('abate').getAnimations({ subtree: true }).forEach((x) => x.finish()); F.linhas.push({ mais, nome, partes: cx([...document.querySelectorAll('#abate > *')].map(escrito)) }); } }
      F.some = ['radio-legenda', 'olhando-tras'].map((k) => { const e = document.getElementById(k), h = e.hidden; e.hidden = false; const v = getComputedStyle(e).visibility; e.hidden = h; return v; });
      document.body.classList.add('mais-avisos'); return cx(document.querySelector('#feed').children);`);
    const bate = (f || []).filter(([x0, y0, x1, y1]: number[]) => l.some((b: any) => Math.min(b.r, x1) - Math.max(b.l, x0) > 0 && Math.min(b.b, y1) - Math.max(b.t, y0) > 0));
    confere(`${tela}: a lista de quedas não encosta nos botões`, f && f.length > 0 && !bate.length, [f, bate]);
    const x = await p.roda("return window.__faixa"), encosta = ([a, b, c, d]: number[], q: number[]) => Math.min(c, q[2]) - Math.max(a, q[0]) > 0 && Math.min(d, q[3]) - Math.max(b, q[1]) > 0;
    const tortas = x.linhas.filter((k: any) => k.partes.length < 1 || k.partes.some((q: number[]) => encosta(q, x.radar) || f.some((o: number[]) => encosta(q, o)))), duas = x.linhas.filter((k: any) => !k.mais && Math.max(...k.partes.map((q: number[]) => q[1])) > Math.min(...k.partes.map((q: number[]) => q[3])));
    confere(`${tela}: a faixa do abate não encosta no radar nem na lista de quedas, com nenhum título`, /múltiplo × 4/.test(x.texto) && x.linhas.length === 36 && !tortas.length, [x.texto, x.linhas.length, x.radar, f, tortas]);
    confere(`${tela}: a faixa do abate fica numa linha só`, !duas.length, duas);
    confere(`${tela}: com a faixa na tela, a legenda do rádio e o letreiro da câmera traseira somem`, x.some.every((v: string) => v === "hidden"), x.some);
    await p.solta(); diz(tela, l.map((x: any) => [x.n, x.w, x.h, Math.round(x.l), Math.round(x.t)]));
  };
  for (const t of ["celp", "gal", "cel", "grande"]) await olha(t);
  // em Configurações dá para mudar: começa em 40 e vale na hora
  const p = await abreJogo({ nome: "configurações" });
  const c = await p.roda("__vooTeste.mostrar('config'); const e = document.getElementById('op-botoes'), antes = +e.value; e.value = 80; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return { antes, depois: getComputedStyle(document.body).getPropertyValue('--op-botoes').trim() }");
  confere("configurações: começa em 40 e muda na hora", c.antes === 40 && +c.depois === 0.8, c);
}, 3);
