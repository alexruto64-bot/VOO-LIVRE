// NOME: Na tela: avião embaixo, radar grande e marca pequena
// O QUE CONFERE: Com os 13 caças: a mira fica no meio da tela e o avião embaixo dela, quase na borda, sem tapar a mira nem sair da tela. Em
//   quatro tamanhos de celular: o radar ocupa mais de um terço da altura, sem encostar em nada, e o anel no alvo travado tem menos de meio
//   centímetro.
// DE ONDE VEM: Voo e controles. Pedido de 28/12/2026 ("nosso avião está muito no meio da tela… nosso radar tá muito pequeno… o círculo pequeno travado no alvo é menor e mais sutil").
//
import { teste, confere, diz, abreJogo, regras } from "./apoio/jogo.js";

const TODOS: string[] = [...regras("valores.js", "economia.js").VOO_ECONOMIA.ORDEM], zero = { motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, missil: 0, pintura: "original" };
const VE = "const ve = () => { T.avancar(1 / 60, 60); const r = T.lugarNaTela(); for (const k in r) r[k] = +r[k].toFixed(3); return r; };";
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 400000, cacas: Object.fromEntries(TODOS.map((id) => [id, zero])) } }), largura: number[] = [];
  for (const id of TODOS) {
    if (!confere(`${id}: decolou`, await p.voa({ modo: "livre", cenario: "litoral", caca: id }))) continue;
    // reto, na velocidade de sempre, com a câmera já parada atrás
    const r = await p.voo(`${VE} T.ir(0, 2600, 0, 0, 0, 0); passa(3, () => { a.invulneravel = 9; }); return ve();`);
    await p.solta(); largura.push(r.dir - r.esq); diz(id, [`mira ${r.miraY}`, `avião de ${r.alto} a ${r.baixo}`, `largura ${(r.dir - r.esq).toFixed(2)}`]);
    confere(`${id}: a mira fica no meio da tela`, Math.abs(r.miraX - 0.5) < 0.02 && r.miraY > 0.44 && r.miraY < 0.53, r);
    confere(`${id}: o avião fica embaixo da mira, sem tapar`, r.alto > r.miraY + 0.02, r);
    confere(`${id}: o avião fica perto da borda de baixo, inteiro na tela`, r.baixo > 0.82 && r.baixo <= 1, r);
    confere(`${id}: no meio, nem grande nem pequeno demais`, Math.abs((r.esq + r.dir) / 2 - 0.5) < 0.03 && r.dir - r.esq > 0.14 && r.dir - r.esq < 0.36, r);
  }
  await p.fecha();
  for (const tela of ["celp", "gal", "cel", "grande"]) {
    const q = await abreJogo({ nome: tela, tela });
    if (!confere(`${tela}: decolou`, await q.voa({ modo: "equipe", cenario: "litoral" }))) continue;
    const r = await q.voo(`${VE} passa(1); const d = document.querySelector('#radar').getBoundingClientRect(), perto = ['.manche-base', '#dados-voo', '.bt-tras', '#placar', '#tempo'].map((s) => { const e = document.querySelector(s), b = e && e.getBoundingClientRect(); return b && b.width > 2 ? [s, b.left, b.top, b.right, b.bottom] : null; }).filter(Boolean);
      return Object.assign(ve(), { radar: [d.left, d.top, d.right, d.bottom], perto });`);
    await q.solta(); const [x0, y0, x1, y1] = r.radar, parte = (y1 - y0) / q.altura; diz(tela, { radar: `${Math.round(x1 - x0)} de ${q.altura} (${Math.round(parte * 100)}% da altura)`, anel: r.anelCm });
    confere(`${tela}: o radar ocupa de 34% a 40% da altura (era 28%)`, parte >= 0.34 && parte <= 0.4 && Math.abs((x1 - x0) - (y1 - y0)) < 2, r.radar);
    confere(`${tela}: o radar está inteiro na tela, sem encostar em nada`, x0 >= 0 && y0 >= 0 && r.perto.every(([, a, b, c, d]: number[]) => Math.min(x1, c) - Math.max(x0, a) <= 1 || Math.min(y1, d) - Math.max(y0, b) <= 1), [r.radar, r.perto]);
    confere(`${tela}: o anel no alvo travado tem menos de meio centímetro (tinha 0,83 com o tracejado)`, r.anelCm >= 0.3 && r.anelCm <= 0.5, r.anelCm);
    confere(`${tela}: a mira no meio e o avião embaixo`, r.miraY > 0.44 && r.miraY < 0.53 && r.baixo > 0.82 && r.baixo <= 1, r);
    await q.fecha();
  }
}, 4);
