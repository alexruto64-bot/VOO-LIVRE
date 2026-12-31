// NOME: Mísseis: 3 segundos de espera entre um e outro
// O QUE CONFERE: Aperta o botão do míssil sem parar por 10 segundos, e depois o do foguete: só pode sair um a cada 3 segundos. Um não faz o
//   outro esperar, o botão mostra a espera, e quem volta depois de cair pode disparar na hora. Os caças do computador esperam igual.
// DE ONDE VEM: Armas. Pedido de 28/12/2026 ("soltou 1 míssil teleguiado, precisa esperar 3s pra soltar outro, a mesma coisa pro míssil normal").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
  // um inimigo reto na frente, que não morre: a trava fica o tempo todo
  const alvo = `const i = R.inimigos.find((x) => x.time !== a.time); i.dif = Object.assign({}, i.dif, { flares: 0, fogeTiro: 0 });
    const la = () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 3000; for (const o of R.inimigos) { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 99; if (o !== i) o.pos.y = 9000; } i.vivo = true; i.vida = 100; i.pos.copy(T.aFrente(1500)); i.quat.copy(a.quat); i.vel = a.vel; };`;
  // aperta a cada 0,1 s por 10 segundos e anota a hora de cada um que saiu
  const rajada = (tecla: string, guiado: boolean) => p.voo(`${alvo} passa(2.5, la); T.armas({ guiados: 4, foguetes: 12, esperaGuiado: 0, esperaFoguete: 0 }); const saiu = []; let antes = ${guiado ? "4" : "12"}, anel = 0, t = 0;
    const bt = document.querySelector('.bt-toque.${guiado ? "arma-missil" : "arma-foguete"}');
    for (; t < 10; t += 0.1) { T.armas({ ${guiado ? "guiados: Math.max(1, T.armas({}).guiados)" : ""} }); const q = T.armas({}).${guiado ? "guiados" : "foguetes"}; tecla('${tecla}'); const n = T.armas({}).${guiado ? "guiados" : "foguetes"}; if (n < q) saiu.push(+t.toFixed(1)); passa(0.1, la); if (bt.classList.contains('esperando')) anel++; }
    return { saiu, anel, travado: !!T.combate().travado };`);
  for (const [tecla, guiado, nome] of [["Space", true, "míssil teleguiado"], ["KeyX", false, "míssil normal"]] as [string, boolean, string][]) {
    const r = await rajada(tecla, guiado); diz(nome, r);
    confere(`${nome}: o primeiro sai na hora`, r.saiu[0] <= 0.1, r);
    confere(`${nome}: apertando sem parar por 10 s, saem 4`, r.saiu.length === 4, r);
    confere(`${nome}: de 3 em 3 segundos`, r.saiu.every((t: number, k: number) => !k || t - r.saiu[k - 1] >= 2.95 && t - r.saiu[k - 1] <= 3.25), r);
    confere(`${nome}: o botão mostra a espera`, r.anel > 60, r);
  }
  // um não faz o outro esperar, e apertar durante a espera não gasta nada
  const dois = await p.voo(`${alvo} T.armas({ guiados: 4, foguetes: 12, esperaGuiado: 0, esperaFoguete: 0 }); passa(2.5, la); tecla('Space'); const q1 = T.armas({}).guiados; tecla('KeyX'); const f1 = T.armas({}).foguetes; for (let k = 0; k < 10; k++) { tecla('Space'); tecla('KeyX'); passa(0.1, la); } return [q1, f1, T.armas({}).guiados, T.armas({}).foguetes];`);
  confere("soltou o teleguiado, o normal sai em seguida", dois[0] === 3 && dois[1] === 11, dois);
  confere("apertar durante a espera não gasta míssil", dois[2] === 3 && dois[3] === 11, dois);
  // caiu e voltou: pode disparar na hora
  const volta = await p.voo(`${alvo} T.armas({ esperaGuiado: 3, esperaFoguete: 3 }); a.invulneravel = 0; T.morrer(); for (let n = 0; n < 200 && !(__voo.estado === 'voando' && a.vida === 100); n++) passa(0.05); const x = T.armas({}); return [__voo.estado, x.esperaGuiado, x.esperaFoguete];`);
  confere("quem volta depois de cair dispara na hora", volta[0] === "voando" && volta[1] <= 0 && volta[2] <= 0, volta);

  // os do computador: 60 segundos com eles colados atrás da pessoa, com munição de sobra e pressa de atirar, anotando a hora de cada míssil
  const pc = await p.voo(`const eles = R.inimigos.filter((i) => i.time !== a.time); for (const i of eles) i.tempoMissil = i.tempoFoguete = i.tempoTiro = 0;
    const hora = {}, menor = { guiado: 99, foguete: 99 }; let n = 0, t = 0; const vistos = new Set(R.misseis);
    const V = a.pos.constructor; passa(60, () => { t += 1 / 60; a.vida = 100; a.invulneravel = 9; a.pos.y = 3000;
      eles.forEach((i, k) => { if (!i.vivo) return; i.vida = 100; i.alvo = a; i.armas.guiados = 4; i.armas.foguetes = 12; i.dif = Object.assign({}, i.dif, { recarga: 0.1 }); i.pos.copy(a.pos).addScaledVector(new V(0, 0, -1).applyQuaternion(a.quat), -1100 - k * 150); i.quat.copy(a.quat); });
      for (const m of R.misseis) { if (vistos.has(m)) continue; vistos.add(m); if (!m.dono || m.dono === a) continue; const q = R.inimigos.indexOf(m.dono), c = q + (m.guiado ? 'g' : 'f'); n++; if (hora[c] !== undefined) menor[m.guiado ? 'guiado' : 'foguete'] = Math.min(menor[m.guiado ? 'guiado' : 'foguete'], t - hora[c]); hora[c] = t; } });
    return { n, menor };`);
  diz("caças do computador", pc);
  confere("os caças do computador também esperam 3 s", pc.n > 20 && pc.menor.guiado >= 2.9 && pc.menor.foguete >= 2.9, pc);
}, 3);
