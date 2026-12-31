// NOME: Decolagem: os dez saem dos hangares e ninguém briga na pista
// O QUE CONFERE: No 5 × 5 cada caça começa parado dentro do seu hangar, e os nove do computador sobem sozinhos sem bater em nada. Enquanto a pessoa
//   está no chão nenhuma arma dela dispara, ninguém a escolhe como alvo e nem um inimigo perto a fere. Na sobrevivência os inimigos só chegam depois
//   que ela sobe. Quem cai no 5 × 5 volta voando; com a opção ligada, decola de novo do mesmo hangar.
// DE ONDE VEM: Voo e controles. Pedidos de 29/12 e 31/12/2026 ("quero fazer aquilo do avião decolar do hangar quando ele nascer").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000 } });
  if (!confere("começou o 5 × 5", await p.voa({ modo: "equipe", cenario: "montanhas", decola: true }))) return;
  const r = await p.voo(`window.__quedas = []; const r = {}, H = CIDADE.HANGARES;
    const onde = (o) => { const h = o.decola && o.decola.h; if (!h) return null; const dx = o.pos.x - h.x, dz = o.pos.z - h.z; return { hangar: H.indexOf(h) + 1, eq: h.eq, s: +(dx * h.fx + dz * h.fz).toFixed(1), l: +(dz * h.fx - dx * h.fz).toFixed(1), y: +(o.pos.y - h.y).toFixed(1), kmh: Math.round(o.vel * 3.6) }; };
    r.todos = [a, ...R.inimigos].map((o) => Object.assign({ nosso: o === a || o.time === a.time }, onde(o)));
    // todas as armas, com o caça no hangar
    const conta = () => { const x = T.armas({}); return [x.guiados, x.foguetes, x.flares, R.misseis.length].join(); };
    passa(0.5); r.armas = [conta()]; T.atirando(true); for (const t of ['Space', 'KeyX', 'KeyF']) tecla(t); passa(0.6); for (const t of ['Space', 'KeyX', 'KeyF']) tecla(t); T.atirando(false); r.armas.push(conta());
    // a pessoa espera no hangar (sem deixar passar dos 15 segundos) enquanto os outros sobem; depois um inimigo vem para cima dela
    let noAr = 0, alvo = 0, baixo = 1e9;
    for (let t = 0; t < 26; t += 0.25) {
      a.decola.t = Math.min(a.decola.t, 9); passa(0.25); const v = R.inimigos.filter((i) => i.vivo && !i.decola); if (!noAr && v.length === 9) noAr = t;
      for (const i of R.inimigos) if (i.alvo === a) alvo++;
      for (const i of v) baixo = Math.min(baixo, i.pos.y - R.superficie(i.pos.x, i.pos.z));
    }
    r.noAr = noAr; r.baixo = Math.round(baixo); r.batidas = window.__quedas.filter((q) => q[0] === 'ia' && (q[1] === 'chao' || q[1] === 'agua')); r.vivos = R.inimigos.filter((i) => i.vivo).length;
    const i = R.inimigos.find((q) => q.vivo && q.time !== a.time), h = a.decola.h, [x, z] = h.em(700, 0);
    for (let t = 0; t < 6; t += 0.25) { i.pos.set(x, h.y + 260, z); a.decola.t = Math.min(a.decola.t, 9); passa(0.25); if (i.alvo === a) alvo++; }
    r.alvo = alvo; r.vida = Math.round(a.vida); r.estado = __voo.estado; r.atras = R.misseis.filter((m) => m.alvo === a).length; return r;`);
  await p.solta(); diz(r);
  confere("são dez, cada um parado dentro do seu hangar", r.todos.length === 10 && new Set(r.todos.map((o: any) => o.hangar)).size === 10 && r.todos.every((o: any) => o.s < -4 && o.s > -30 && Math.abs(o.l) < 0.3 && o.kmh === 0 && o.y > 1.8 && o.y < 4.2), r.todos);
  confere("cada equipe sai de um lado", new Set(r.todos.filter((o: any) => o.nosso).map((o: any) => o.eq)).size === 1 && new Set(r.todos.filter((o: any) => !o.nosso).map((o: any) => o.eq)).size === 1, r.todos.map((o: any) => [o.nosso, o.eq]));
  confere("no hangar nenhuma arma dispara", r.armas[0] === r.armas[1], r.armas);
  confere("os nove do computador sobem sozinhos em menos de 22 segundos", r.noAr > 0 && r.noAr < 22, r.noAr);
  confere("nenhum deles bate depois de subir", r.batidas.length === 0 && r.baixo > 40, [r.batidas, r.baixo]);
  confere("ninguém ataca quem ainda está no chão", r.alvo === 0 && r.atras === 0 && r.vida === 100 && r.estado === "voando", [r.alvo, r.atras, r.vida, r.estado]);

  if (!confere("começou a sobrevivência", await p.voa({ modo: "sobrevivencia", cenario: "montanhas", decola: true }))) return;
  const s = await p.voo(`const r = {}; let k = 0; passa(12); r.noChao = R.inimigos.length; T.comandos(true, false);
    while (a.decola && k++ < 1800) { if (a.vel * 3.6 > 280) T.manche(-1, 0); passa(1 / 60); } r.subindo = R.inimigos.length; T.manche(0, 0); T.comandos(false, false);
    a.invulneravel = 99; k = 0; while (!R.inimigos.length && k++ < 900) passa(1 / 60); r.chegou = +(k / 60).toFixed(1); r.quantos = R.inimigos.length; return r;`);
  diz("sobrevivência", s);
  confere("sobrevivência: os inimigos esperam ela subir", s.noChao === 0 && s.subindo === 0, s);
  confere("sobrevivência: e chegam depois", s.quantos > 0 && s.chegou < 10, s);
  await p.solta();

  // quem cai no 5 × 5: a pessoa e um inimigo são derrubados juntos. Com a opção desligada voltam voando; ligada, cada um sai do hangar em que começou
  for (const deNovo of [false, true]) {
    const jeito = deNovo ? "decolando de novo" : "voltando voando";
    if (!confere(`começou outro 5 × 5, ${jeito}`, await p.voa({ modo: "equipe", cenario: "montanhas", decola: true }))) continue;
    const v = await p.voo(`const r = {}; T.decolaDeNovo(${deNovo}); const k = R.inimigos.findIndex((i) => i.time !== a.time), ele = R.inimigos[k], f = ele.ficha; r.meu = a.decola.k + 1; r.dele = ele.decola.k + 1;
      T.semDecolagem(); passa(1); let t = 0, n = 0; const anda = (s) => { passa(s); t += s; };
      ele.invulneravel = a.invulneravel = 0; T.armas({ guiados: 0, foguetes: 0 }); T.ferirK(k, 1000, 'tiro'); T.morrer();
      while (__voo.estado !== 'batido' && n++ < 200) { a.pos.y = Math.min(a.pos.y, R.superficie(a.pos.x, a.pos.z) + 1); anda(0.05); } r.caiu = __voo.estado; t = 0;
      n = 0; while (__voo.estado !== 'voando' && n++ < 300) anda(0.05); const d = T.decola(); r.volta = d && { hangar: d.hangar, fase: d.fase, cena: d.cena, kmh: d.kmh }; r.vida = Math.round(a.vida); r.guiados = T.armas({}).guiados;
      n = 0; T.comandos(true, false); while (a.decola && n++ < 1200) { if (a.vel * 3.6 > 280) T.manche(-1, 0); anda(0.05); if (f.caca && !r.ele) r.ele = f.caca.decola ? { hangar: f.caca.decola.k + 1, fase: f.caca.decola.fase } : 'voando'; } T.comandos(false, false); T.manche(0, 0);
      r.tempo = +t.toFixed(1); n = 0; a.invulneravel = 99; while (!(f.caca && !f.caca.decola) && n++ < 900) { passa(0.05); if (f.caca && !r.ele) r.ele = f.caca.decola ? { hangar: f.caca.decola.k + 1, fase: f.caca.decola.fase } : 'voando'; } r.eleNoAr = !!(f.caca && f.caca.vivo && !f.caca.decola); r.estado = __voo.estado; return r;`);
    await p.solta(); diz(jeito, v);
    confere(`${jeito}: caiu e voltou inteiro, com as armas cheias`, v.caiu === "batido" && v.estado === "voando" && v.vida === 100 && v.guiados > 0, v);
    if (deNovo) {
      confere("a pessoa sai do mesmo hangar, parada e sem a cena do começo", !!v.volta && v.volta.hangar === v.meu && v.volta.fase === "chao" && v.volta.kmh === 0 && !v.volta.cena, v);
      confere("o inimigo também, e sobe sozinho", v.ele !== "voando" && !!v.ele && v.ele.hangar === v.dele && v.ele.fase === "chao" && v.eleNoAr, v);
    } else confere("os dois voltam já voando", v.volta === null && v.ele === undefined ? v.eleNoAr : v.ele === "voando", v);
  }
}, 4);
