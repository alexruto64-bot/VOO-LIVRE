// NOME: Hangares: cada caça sai do seu, virado para o centro
// O QUE CONFERE: São 10 hangares na beira da cidade, 5 de cada lado, com a pista livre de árvore e de prédio. No 5 × 5 cada um dos dez caças começa
//   dentro de um hangar diferente, os da mesma equipe do mesmo lado, todos virados para o centro da cidade; já no ar, em seis segundos reto
//   ninguém bate. O lado de cada equipe muda. No voo livre e na sobrevivência também se sai de um deles. O hangar é duro, e pela porta passa o
//   maior caça.
// DE ONDE VEM: Voo e controles. Pedido de 29/12/2026 ("espalhados pelas bordas, todos direcionados pro centro da cidade"). Desde 31/12/2026 começam dentro deles.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000 } });
  // de que hangar cada um está em cima, quanto está torto em relação ao centro da cidade e a folga do chão
  const MEDE = `const H = CIDADE.HANGARES, V = a.pos.constructor, emCima = (o) => { let m = [-1, 1e9]; H.forEach((h, k) => { const [x, z] = h.em(0, 0), d = Math.hypot(o.pos.x - x, o.pos.z - z); if (d < m[1]) m = [k, d]; }); return m; },
    torto = (o) => { const n = new V(0, 0, -1).applyQuaternion(o.quat), c = new V(-o.pos.x, 0, -o.pos.z).normalize(); n.y = 0; return n.normalize().angleTo(c) * 57.3; }, ficha = (o) => { const [k, d] = emCima(o); return { hangar: k + 1, eq: H[k].eq, longe: Math.round(d), torto: +torto(o).toFixed(1), folga: Math.round(o.pos.y - R.superficie(o.pos.x, o.pos.z)) }; };`;
  if (!confere("decolou no 5 × 5", await p.voa({ modo: "equipe", cenario: "montanhas" }))) return;
  const l = await p.voo(`${MEDE} const l = [];
    for (let k = 0; k < 8; k++) { a.invulneravel = 99; T.tempoPartida(0.1); for (let n = 0; n < 40 && __voo.estado !== 'fim'; n++) passa(0.05); document.querySelector('#denovo').click();
      const todos = [a, ...R.inimigos.filter((i) => i.vivo)], m = { nos: [], eles: [] }; m.dentro = todos.map(ficha); T.semDecolagem(); for (const o of todos) (o === a || o.time === a.time ? m.nos : m.eles).push(ficha(o)); a.invulneravel = 0; T.manche(0, 0); passa(6); m.vida = Math.round(a.vida); m.estado = __voo.estado; m.vivos = R.inimigos.filter((i) => i.vivo).length; l.push(m); } return l;`);
  await p.solta(); const todos = l.flatMap((m: any) => [...m.nos, ...m.eles]); diz("a primeira partida", l[0]);
  confere("cinco de cada equipe", l.every((m: any) => m.nos.length === 5 && m.eles.length === 5), l.map((m: any) => [m.nos.length, m.eles.length]));
  confere("cada caça no seu hangar, sem repetir", l.every((m: any) => new Set([...m.nos, ...m.eles].map((o: any) => o.hangar)).size === 10), l.map((m: any) => [...m.nos, ...m.eles].map((o: any) => o.hangar)));
  const dentro = l.flatMap((m: any) => m.dentro); confere("todos começam no chão, dentro do hangar, virados para o centro", dentro.every((o: any) => o.longe < 20 && o.folga < 6 && o.torto < 4), dentro.filter((o: any) => o.longe >= 20 || o.folga >= 6 || o.torto >= 4));
  confere("cada um no mesmo hangar, no chão e no ar", l.every((m: any) => m.dentro.map((o: any) => o.hangar).sort().join() === [...m.nos, ...m.eles].map((o: any) => o.hangar).sort().join()), l[0]);
  confere("postos no ar, ficam em cima do hangar", todos.every((o: any) => o.longe < 260 && o.folga >= 140 && o.folga <= 240), todos.filter((o: any) => o.longe >= 260 || o.folga < 140 || o.folga > 240));
  confere("todos virados para o centro da cidade", todos.every((o: any) => o.torto < 4), todos.map((o: any) => o.torto));
  confere("cada equipe fica com um lado só", l.every((m: any) => new Set(m.nos.map((o: any) => o.eq)).size === 1 && new Set(m.eles.map((o: any) => o.eq)).size === 1 && m.nos[0].eq !== m.eles[0].eq), l.map((m: any) => [m.nos.map((o: any) => o.eq), m.eles.map((o: any) => o.eq)]));
  confere("o lado e o hangar da pessoa mudam de uma partida para outra", new Set(l.map((m: any) => m.nos[0].hangar)).size >= 3, l.map((m: any) => m.nos[0].hangar));
  confere("seis segundos reto e ninguém bateu", l.every((m: any) => m.vida === 100 && m.estado === "voando" && m.vivos === 9), l.map((m: any) => [m.vida, m.estado, m.vivos]));

  // voo livre e sobrevivência
  for (const modo of ["livre", "sobrevivencia"]) { if (!confere(`decolou: ${modo}`, await p.voa({ modo, cenario: "montanhas" }))) continue; const f: any = await p.voo(`${MEDE} return ficha(a);`); await p.solta(); confere(`${modo}: sai de um hangar, virado para o centro`, f.longe < 420 && f.torto < 6 && f.folga >= 120, f); }

  // o prédio: duro por fora e no fundo, aberto na porta; a pista sem nada em cima; a base alinhada com a cidade
  const h = await p.roda(`const C = CIDADE, T = __vooTeste, r = []; C.HANGARES.forEach((h, k) => { const P = (s, l, y) => { const [x, z] = h.em(s, l); return [x, h.y + y, z]; }, q = { k: k + 1 };
      q.asa = [30, 2, 0, -10, -30].every((s) => C.raio(...P(s, -10, 2.2), ...P(s, 10, 2.2)) < 0); q.fundo = +(60 - 120 * C.raio(...P(60, 0, 3), ...P(-60, 0, 3))).toFixed(1); q.teto = +(40 - 39 * C.raio(...P(-18, 0, 40), ...P(-18, 0, 1))).toFixed(1); q.lado = +(60 - 60 * C.raio(...P(-18, 60, 2), ...P(-18, 0, 2))).toFixed(1);
      q.arvore = 0; q.predio = 0; for (let s = -44; s <= 1250; s += 8) for (const l of [-20, -10, 0, 10, 20]) { const [x, z] = h.em(s, l), chao = T.altura(x, z); if ([2, 5, 9, 14].some((y) => MATA.bate(x, chao + y, z))) q.arvore++; if (s > 60 && C.raio(x, h.y + 1.5, z, x, h.y + 60, z) >= 0) q.predio++; }
      q.eq = h.eq; q.dist = Math.round(Math.hypot(h.x, h.z)); r.push(q); }); return r;`);
  diz("os 10 hangares", h);
  confere("são 10, 5 de cada equipe", h.length === 10 && h.filter((q: any) => q.eq === 1).length === 5, h.map((q: any) => q.eq));
  confere("pela porta passa uma asa de 20 m", h.every((q: any) => q.asa), h);
  confere("o fundo, o teto e os lados são duros", h.every((q: any) => q.fundo < -34 && q.fundo > -37 && q.teto > 8.5 && q.teto < 10 && q.lado > 11 && q.lado < 22), h.map((q: any) => [q.fundo, q.teto, q.lado]));
  confere("nenhuma árvore nem prédio na pista e no pátio", h.every((q: any) => !q.arvore && !q.predio), h.map((q: any) => [q.arvore, q.predio]));
}, 4);
