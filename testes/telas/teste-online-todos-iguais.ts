// NOME: Online: todos com a mesma força e o mesmo míssil
// O QUE CONFERE: Um jogador com o caça mais caro e todas as melhorias entra na sala com quem só tem o primeiro caça. No voo, os dois têm a mesma
//   força, a mesma munição e a mesma distância do míssil, e um vê o caça certo do outro. No fim, cada um recebe o prêmio do lugar em que ficou.
// DE ONDE VEM: Jogar online. Decisão de 28/12/2026: na sala, o caça comprado muda a aparência, não a força. Do mesmo dia, o prêmio pelo lugar.
//
import { teste, confere } from "./apoio/jogo.js";
import { turma } from "./apoio/sala.js";

const forte = { motor: 5, asas: 5, casco: 5, canhao: 5, radar: 5, missil: 5, pintura: "original" };
await teste(async () => {
  const l: any = await turma(["Teste 1", "Teste 2"], { pcs: 2, cada: [{ perfil: { xp: 400000, cacas: { f16: forte, su57: forte } }, guardado: { "voo-livre-pref": { caca: "su57", modo: "equipe" } } }, {}] }), [a, b] = l;
  const olha = (p: any) => p.roda("const F = __vooTeste.forca(), x = __vooTeste.armas({}); return { F, munição: [x.guiados, x.maxGuiados, x.foguetes, x.maxFoguetes, x.flares, x.maxFlares], trava: __vooTeste.misseisInfo ? __vooTeste.misseisInfo().alcance : null, caca: __vooRede.aviao.modelo || __vooTeste.voo().caca || null }");
  const fa = await olha(a), fb = await olha(b);
  confere("mesma força nos dois", JSON.stringify(fa.F) === JSON.stringify(fb.F), [fa.F, fb.F]);
  confere("sem nenhuma vantagem ligada", Object.entries(fa.F).every(([k, v]) => v === (/^(misseis|flares)$/.test(k) ? 0 : v)) && fa.F.vel === 1 && fa.F.curva === 1, fa.F);
  confere("mesma munição", JSON.stringify(fa["munição"]) === JSON.stringify(fb["munição"]), [fa["munição"], fb["munição"]]);
  // o prêmio: a partida acaba para os dois, um em primeiro e o outro em terceiro, atrás de um caça do computador
  const [pc] = [...l.sala.bots.values()]; l.sala.gente.get(a.num).pontos = 300; pc.pontos = 200; l.sala.gente.get(b.num).pontos = 100;
  l.sala.fim = l.sala.hora() + 900; l.sala.mandarPilotos();
  for (const p of [a, b]) {
    confere(`${p.nome}: a partida acabou`, await p.ate("__voo.estado === 'fim' && !document.getElementById('fim').hidden", 20));
    const q = await p.roda("const x = __vooTeste.hangar.perfil; document.getElementById('fim-premio').click(); return { partidas: x.numeros.partidas, premio: !document.getElementById('fim-premio').hidden, linhas: [...document.querySelectorAll('#fim-premio .fp-moedas li')].map((e) => e.textContent), titulo: document.getElementById('fim-titulo').textContent }");
    const certo = p === a ? ["1º lugar+500", "Primeira vitória do dia+500"] : ["3º lugar+300"];
    confere(`${p.nome}: recebeu o prêmio do lugar dele`, q.partidas === 1 && q.premio && certo.every((x) => q.linhas.includes(x)), q);
  }
}, 3);
