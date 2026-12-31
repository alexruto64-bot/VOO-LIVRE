// NOME: Casas: nos bairros e na cidade, param o caça, o míssil e o tiro
// O QUE CONFERE: No lugar de cada marca dos bairros e dos sítios há uma casa de verdade, com o piso acima do chão, fora da rua e sem árvore dentro.
//   Depois joga o caça, o foguete, o míssil e os tiros contra três casas dos bairros e três da cidade: nenhum passa da parede, e quem está atrás
//   dela não se machuca.
// DE ONDE VEM: Armas. Pedido de 30/12/2026 ("nenhum deles pode atravessar o prédio"), e as casas no lugar das caixas pretas.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ antes: "let s0 = 11; Math.random = () => { s0 |= 0; s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };" });
  if (!confere("decolou nas montanhas, no 5 × 5", await p.voa({ modo: "equipe", cenario: "montanhas" }))) return;
  const c = await p.roda(`const C = CIDADE, T = __vooTeste, L = C.lotes(), r = { marcas: L.marcas, casas: L.l.length, enterrada: 0, alta: 0, arvore: [], mole: [], modelos: new Set(L.l.map((o) => o.casa)).size };
    for (const o of L.l) {
      const em = (a, b) => [o.x + a * o.larg / 2 * o.co + b * o.fundo / 2 * o.si, o.z + b * o.fundo / 2 * o.co - a * o.larg / 2 * o.si];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const [x, z] = em(a, b), y = T.altura(x, z); if (y > o.y + 0.02) r.enterrada++; if (o.y - y > 3) r.alta++; }
      for (const [a, b] of [[0, 0], [0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]]) { const [x, z] = em(a, b), chao = T.altura(x, z); if ([2, 5, 9, 14].some((y) => MATA.bate(x, chao + y, z))) { r.arvore.push([Math.round(x), Math.round(z)]); break; } }
      let duro = 0; for (const [a, b] of [[0, 0], [0, 0.35], [0, -0.35], [0.4, 0], [-0.4, 0]]) { const [x, z] = em(a, b), h = C.raio(x, o.y + 30, z, x, o.y + 0.4, z); if (h >= 0 && 30 - 29.6 * h > 2 && 30 - 29.6 * h < 9) duro++; } if (!duro) r.mole.push([o.casa, Math.round(o.x), Math.round(o.z)]);
    } return r;`);
  diz("as casas dos bairros", c);
  confere("quase toda marca virou casa (as poucas de fora caíam em ladeira forte ou em cima da rua)", c.marcas === 456 && c.casas >= 440, [c.marcas, c.casas]);
  confere("mais de dez modelos de casa", c.modelos >= 10, c.modelos);
  confere("o piso fica acima do chão, sem ficar alto demais", c.enterrada === 0 && c.alta === 0, [c.enterrada, c.alta]);
  confere("nenhuma árvore dentro de casa", c.arvore.length === 0, c.arvore.slice(0, 6));
  confere("toda casa é dura", c.mole.length === 0, c.mole.slice(0, 6));

  const r = await p.voo(`
    const C = CIDADE, i = R.inimigos.find((o) => o.time !== a.time); R.inimigos.sort((p, q) => (q === i) - (p === i)); const LL = C.lotes().l; let s0 = 5; const S = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    // um caminho de 260 m a 5 m do chão (o míssil cai um pouco ao sair da asa), com um sobrado no meio dele e nada mais: nem árvore, nem morro
    const acha = (quantas, em) => { const l = []; for (let k = 0; k < 60000 && l.length < quantas; k++) {
      const [x0, z0] = em(), rumo = Math.floor(S() * 24) * 15, g = rumo * Math.PI / 180, dx = Math.sin(g), dz = -Math.cos(g), x = x0 - dx * 130, z = z0 - dz * 130, chao = T.altura(x0, z0), y = chao + 5, vai = (l, v) => C.raio(x + dz * l, y + v, z - dx * l, x + dz * l + dx * 260, y + v, z - dx * l + dz * 260) * 260, d = vai(0, 0); if (!(d > 80 && d < 150)) continue;
      if (![[-4, 0], [4, 0], [0, 0.6], [0, -1.5], [-4, -1.5], [4, -1.5]].every(([q, v]) => { const e = vai(q, v); return e > 0 && Math.abs(e - d) < 9; })) continue; const alto = 40 - 39.6 * C.raio(x + dx * (d + 1), chao + 40, z + dz * (d + 1), x + dx * (d + 1), chao + 0.4, z + dz * (d + 1)); if (!(alto > 5.8 && alto < 9.5)) continue;
      // (nem embaixo das asas: 8 m para cada lado)
      const limpo = (s) => [-8, -4, 0, 4, 8].every((l) => { const px = x + dx * s + dz * l, pz = z + dz * s - dx * l; return T.altura(px, pz) <= y - 3.8 && ![-1, 0, 1.5, 3].some((v) => MATA.bate(px, y + v, pz)); });
      let ok = true, ate = 0; for (let s = -14; s < d - 2 && ok; s += 3) if (!limpo(s)) ok = false; if (!ok || C.perto(x, y, z, x + dx * (d - 14), y, z + dz * (d - 14), 8) >= 0) continue;
      for (let s = d + 34; s < 250 && !ate; s += 6) if (C.perto(x + dx * (s - 9), y, z + dz * (s - 9), x + dx * (s + 9), y, z + dz * (s + 9), 9) < 0 && limpo(s - 8) && limpo(s) && limpo(s + 8)) ate = s; if (ate) l.push([x, y, z, rumo, d, ate]); } return l; };
    const bairros = acha(3, () => { const o = LL[Math.floor(S() * LL.length)]; return [o.x, o.z]; }), centro = acha(3, () => { let q = null, x, z; for (let k = 0; k < 400 && !(q && 'ch'.includes(q.letra)); k++) { x = (S() - 0.5) * 14000; z = (S() - 0.5) * 12500; q = C.quadrao(x, z); } return [x, z]; });
    const saida = { bairros: bairros.length, centro: centro.length, caca: [], foguete: [], missil: [], tiro: [] };
    const vivo = () => { for (let k = 0; k < 40 && __voo.estado !== 'voando'; k++) passa(0.25); }, quieto = (o) => { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 999; o.desvio = o.fuga = 0; };
    const arruma = () => { T.tempoPartida(500); vivo(); for (const o of R.inimigos) { quieto(o); if (o !== i) o.pos.set(0, 9000, 0); } while (R.misseis.length) { R.misseis[0].vida = 0; passa(1 / 60); } for (const t of T.tiros()) t.vida = 0; T.manche(0, 0); T.atirando(false); T.armas({ guiados: 2, foguetes: 4, esperaGuiado: 0, esperaFoguete: 0 }); };
    const poe = (o, x, y, z, rumo) => { const p0 = a.pos.toArray(), q0 = a.quat.clone(); T.ir(x, y, z, rumo, 0, 0); const q = a.quat.clone(); if (o === a) return; a.pos.fromArray(p0); a.quat.copy(q0); o.pos.set(x, y, z); o.quat.copy(q); o.vel = 60; o.vida = 100; o.vivo = true; o.invulneravel = 0; };
    const lugar = ([x, y, z, rumo]) => { const g = rumo * Math.PI / 180, dx = Math.sin(g), dz = -Math.cos(g); return { y, em: (s) => [x + dx * s, y, z + dz * s, rumo], andou: (q) => (q.x - x) * dx + (q.z - z) * dz }; };
    const atira = (L, tipo, ate, seg) => {
      arruma(); let quem = a, alvo = i; if (tipo === 'missil') { quem = i; alvo = a; }
      const segura = () => { poe(quem, ...L.em(0)); poe(alvo, ...L.em(ate)); a.vel = 150; quieto(i); };
      a.vida = 100; a.invulneravel = 0; segura(); let max = 0, n = 0, fim = 0, feriu = 0; if (tipo === 'foguete') tecla('KeyX'); else if (tipo === 'missil') T.missilInimigo(); else T.atirando(true);
      for (let q = 0; q < 60 * seg && !fim; q++) {
        passa(1 / 60); if (alvo.vida < 100 || (alvo !== a && !alvo.vivo)) feriu = fim = 1; if (tipo === 'tiro' && q === 30) T.atirando(false);
        const vivos = tipo === 'tiro' ? T.tiros().filter((t) => t.vida > 0 && t.dono === quem) : R.misseis.filter((m) => m.dono === quem);
        for (const t of vivos) { n++; max = Math.max(max, L.andou(t.pos)); } if (n && !vivos.length && (tipo !== 'tiro' || q > 35)) fim = 1; segura();
      }
      T.atirando(false); return { max, n, feriu };
    };
    for (const c of [...bairros, ...centro]) {
      const L = lugar(c), d = c[4]; arruma(); i.pos.set(0, 9000, 0); poe(a, ...L.em(0)); a.vel = 200; a.vida = 100; a.invulneravel = 0; let k = 0; const reto = a.quat.clone(); while (__voo.estado === 'voando' && k++ < 200) { a.pos.y = L.y; a.quat.copy(reto); passa(1 / 60); }          // (a ajuda do chão puxaria o nariz para cima e ele pularia a casa)
      saida.caca.push([__voo.estado, +(L.andou(a.pos) - d).toFixed(1)]); for (const tipo of ['foguete', 'missil', 'tiro']) { const q = atira(L, tipo, c[5], 5); saida[tipo].push([q.n, +(q.max - d).toFixed(1), q.feriu]); }
    } return saida;`);
  confere("achou três casas de bairro e três da cidade para o teste", r.bairros === 3 && r.centro === 3, [r.bairros, r.centro]);
  confere("o caça bate na casa", r.caca.length === 6 && r.caca.every((x: any) => x[0] === "batido" && x[1] > -13 && x[1] <= 4), r.caca);
  for (const [k, nome] of [["missil", "o míssil"], ["foguete", "o foguete"], ["tiro", "o tiro"]]) confere(nome + " para na casa e não machuca quem está atrás dela", r[k].length === 6 && r[k].every((x: any) => x[0] > 0 && x[1] <= 9 && !x[2]), r[k]);
}, 5);
