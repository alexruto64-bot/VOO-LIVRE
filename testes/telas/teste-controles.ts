// NOME: Controles: básico, profissional e invertido
// O QUE CONFERE: No básico, empurrar para o lado já vira o caça e as asas voltam sozinhas; para cima sobe. No profissional, o lado só deita as
//   asas, que ficam como estão, e puxar para baixo sobe. Inverter troca o sobe e desce nos dois. Confere também com o dedo na tela.
// DE ONDE VEM: Voo e controles. Pedido de novembro de 2026 ("para a esquerda o avião já vira para a esquerda") e o treino de 28/12/2026.
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("decolou", await p.voa({ modo: "livre", cenario: "litoral" }));
  const r = await p.voo(`
    const rumo = () => { const f = T.aFrente(1000).sub(a.pos); return Math.atan2(f.x, -f.z) * 57.2958; }, dif = (x) => Math.round(x - 360 * Math.round(x / 360)), veio = {};
    const jeito = (nome, facil, inverte) => {
      T.controle(facil ? 'facil' : 'pro'); T.config('inverter', inverte); T.inverter && T.inverter(inverte);
      const zera = () => { T.manche(0, 0); T.ir(0, 2500, 0, 0, 0, 0); a.vel = 277; passa(0.4); T.ir(0, 2500, 0, 0, 0, 0); };
      zera(); T.manche(0, 1); passa(1); const esq = { virou: dif(rumo()), asas: __voo.atitude().asas }; T.manche(0, 0); passa(2); esq.depois = __voo.atitude().asas;
      zera(); T.manche(0, -1); passa(1); const dir = { virou: dif(rumo()), asas: __voo.atitude().asas };
      zera(); T.manche(1, 0); passa(0.8); const baixo = __voo.atitude().nariz; zera(); T.manche(-1, 0); passa(0.8); const cima = __voo.atitude().nariz; T.manche(0, 0);
      veio[nome] = { esq, dir, baixo, cima };
    };
    jeito('facil', true, false); jeito('pro', false, false); return veio;`);
  const f = r.facil, q = r.pro;
  confere("básico: esquerda vira para a esquerda", f.esq.virou < -20, f.esq);
  confere("básico: direita vira para a direita", f.dir.virou > 20, f.dir);
  confere("básico: soltou, as asas voltam ao nível", Math.abs(f.esq.depois) < 8, f.esq);
  confere("básico: arrastar para cima sobe e para baixo desce", f.cima > 10 && f.baixo < -10, f);
  confere("profissional: o lado deita as asas sem virar", Math.abs(q.esq.asas) > 40 && Math.abs(q.esq.virou) < 8 && q.esq.asas * q.dir.asas < 0, q);
  confere("profissional: soltou, as asas ficam deitadas", Math.abs(q.esq.depois) > 40, q.esq);
  confere("profissional: puxar para baixo sobe, empurrar desce", q.baixo > 10 && q.cima < -10, q);
  // invertido, ligando pela tela de Configurações, como a pessoa faz
  await p.solta();
  const inv = await p.voo(`const c = document.getElementById('cfg-inverter'); if (!c.checked) c.click(); const sobe = (facil) => { T.controle(facil ? 'facil' : 'pro'); T.ir(0, 2500, 0, 0, 0, 0); a.vel = 277; T.manche(1, 0); passa(0.8); const n = __voo.atitude().nariz; T.manche(0, 0); return n; };
    const v = { facil: sobe(true), pro: sobe(false) }; c.click(); T.controle('facil'); return v;`);
  confere("invertido: troca o sobe e desce no básico", inv.facil > 10, inv);
  confere("invertido: troca o sobe e desce no profissional", inv.pro < -10, inv);
  // com o dedo de verdade no manche da tela
  await p.roda("__vooTeste.ir(0, 2500, 0, 0, 0, 0); return 1"); await p.solta();
  const m = await p.roda("const r = document.getElementById('manche-area').getBoundingClientRect(); return { x: r.x + r.width * 0.45, y: r.y + r.height * 0.6 }"), rumo = "return (() => { const f = __vooTeste.aFrente(1000).sub(__vooRede.aviao.pos); return Math.round(Math.atan2(f.x, -f.z) * 57.2958); })()";
  await p.ate("__voo.estado === 'voando'", 5); const antes = await p.roda(rumo);
  await p.dedo("touchStart", [m]); for (let k = 1; k <= 6; k++) await p.dedo("touchMove", [{ x: m.x + k * 14, y: m.y }]);
  const virou = await p.ate(`(() => { const f = __vooTeste.aFrente(1000).sub(__vooRede.aviao.pos), g = Math.atan2(f.x, -f.z) * 57.2958 - (${antes}); return g - 360 * Math.round(g / 360) > 20; })()`, 20);
  await p.dedo("touchEnd");
  confere("com o dedo: arrastar para a direita vira para a direita", virou === true, [antes, await p.roda(rumo)]);
}, 3);
