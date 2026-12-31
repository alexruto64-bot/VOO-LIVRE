// NOME: Montanhas: o prédio para o caça, o míssil, o foguete e o tiro
// O QUE CONFERE: Na cidade das montanhas, joga o caça, o míssil, o foguete e os tiros contra cinco torres: nenhum passa da parede, quem está do outro
//   lado não se machuca, e a trava não atravessa. Pelo vão da avenida, passa tudo. Depois, uma partida entre as torres: os caças do computador têm
//   que desviar dos prédios.
// DE ONDE VEM: Armas. Pedido de 30/12/2026 ("nenhum deles pode atravessar o prédio. é uma ótima forma de um caça despistar um míssil").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ antes: "let s0 = 7; Math.random = () => { s0 |= 0; s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };" });
  if (!confere("decolou nas montanhas, no 5 × 5", await p.voa({ modo: "equipe", cenario: "montanhas" }))) return;
  const r = await p.voo(`
    const C = CIDADE, i = R.inimigos.find((o) => o.time !== a.time); R.inimigos.sort((p, q) => (q === i) - (p === i));
    // os lugares: a parede entre 425 e 850 m à frente, larga, com um lugar livre atrás dela (contra), e 1.700 m de avenida livre (vao), a 90 m do chão
    const contra = [], vao = []; let s0 = 5; const S = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    for (let k = 0; k < 200000 && (contra.length < 5 || vao.length < 3); k++) {
      const x = (S() - 0.5) * 9000, z = (S() - 0.5) * 8000, y = 90, rumo = Math.floor(S() * 4) * 90, g = rumo * Math.PI / 180, dx = Math.sin(g), dz = -Math.cos(g);
      if (C.perto(x - dx * 60, y, z - dz * 60, x + dx * 300, y, z + dz * 300, 14) >= 0) continue;
      const h = C.raio(x, y, z, x + dx * 1700, y, z + dz * 1700), livre = C.perto(x, y, z, x + dx * 1700, y, z + dz * 1700, 12);
      if (h > 0.25 && h < 0.5 && contra.length < 5) {
        const d = h * 1700, bate = (l, v) => { const q = C.raio(x + dz * l, y + v, z - dx * l, x + dz * l + dx * 1700, y + v, z - dx * l + dz * 1700) * 1700; return q > 0 && Math.abs(q - d) < 25; };
        let ate = 0; for (let s = d + 80; s < d + 1200 && !ate; s += 20) if (C.perto(x + dx * (s - 20), y, z + dz * (s - 20), x + dx * (s + 40), y, z + dz * (s + 40), 22) < 0) ate = s;
        if (ate && bate(-7, 0) && bate(7, 0) && bate(0, 7) && bate(0, -7) && C.perto(x, y, z, x + dx * (d - 30), y, z + dz * (d - 30), 8) < 0) contra.push([x, y, z, rumo, d, ate]);
      } else if (livre < 0 && vao.length < 3) vao.push([x, y, z, rumo]);
    }
    const saida = { contra: contra.length, vao: vao.length, caca: [], missil: [], foguete: [], tiro: [], trava: 0, livre: { caca: 0, missil: 0, foguete: 0, tiro: 0, trava: 0 } };
    const vivo = () => { for (let k = 0; k < 40 && __voo.estado !== 'voando'; k++) passa(0.25); }, quieto = (o) => { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 999; o.desvio = o.fuga = 0; };
    const arruma = () => { T.tempoPartida(500); vivo(); for (const o of R.inimigos) { quieto(o); if (o !== i) o.pos.set(0, 9000, 0); } while (R.misseis.length) { R.misseis[0].vida = 0; passa(1 / 60); } for (const t of T.tiros()) t.vida = 0; T.manche(0, 0); T.atirando(false); T.armas({ guiados: 2, foguetes: 4, esperaGuiado: 0, esperaFoguete: 0 }); };
    const poe = (o, x, y, z, rumo) => { const p0 = a.pos.toArray(), q0 = a.quat.clone(); T.ir(x, y, z, rumo, 0, 0); const q = a.quat.clone(); if (o === a) return; a.pos.fromArray(p0); a.quat.copy(q0); o.pos.set(x, y, z); o.quat.copy(q); o.vel = 60; o.vida = 100; o.vivo = true; o.invulneravel = 0; };
    const lugar = ([x, y, z, rumo]) => { const g = rumo * Math.PI / 180, dx = Math.sin(g), dz = -Math.cos(g); return { y, em: (s) => [x + dx * s, y, z + dz * s, rumo], andou: (q) => (q.x - x) * dx + (q.z - z) * dz }; };
    const atira = (L, tipo, ate, seg) => {      // quem atira fica no começo e o alvo em "ate": até onde foi o que ele atirou, e se o alvo se feriu
      arruma(); let quem = a, alvo = i; if (tipo === 'missil') { quem = i; alvo = a; }
      const segura = () => { poe(quem, ...L.em(0)); poe(alvo, ...L.em(ate)); a.vel = 150; quieto(i); };
      a.vida = 100; a.invulneravel = 0; segura(); let max = 0, n = 0, fim = 0, feriu = 0; if (tipo === 'foguete') tecla('KeyX'); else if (tipo === 'missil') T.missilInimigo(); else T.atirando(true);
      for (let q = 0; q < 60 * seg && !fim; q++) {
        passa(1 / 60); if (alvo.vida < 100 || (alvo !== a && !alvo.vivo)) feriu = fim = 1; if (tipo === 'tiro' && q === 40) T.atirando(false);
        const vivos = tipo === 'tiro' ? T.tiros().filter((t) => t.vida > 0 && t.dono === quem) : R.misseis.filter((m) => m.dono === quem);
        for (const t of vivos) { n++; max = Math.max(max, L.andou(t.pos)); } if (n && !vivos.length && (tipo !== 'tiro' || q > 45)) fim = 1; segura();
      }
      T.atirando(false); return { max, n, feriu };
    };
    const trava = (L, ate) => { arruma(); let sim = 0; for (let q = 0; q < 60 * 3; q++) { poe(a, ...L.em(0)); poe(i, ...L.em(ate)); quieto(i); a.vel = 150; a.vida = 100; passa(1 / 60); if (T.combate().travado) sim = 1; } return sim; };
    for (const c of contra) {
      const L = lugar(c), d = c[4], ate = c[5];
      arruma(); i.pos.set(0, 9000, 0); poe(a, ...L.em(0)); a.vel = 277; a.vida = 100; let k = 0; while (__voo.estado === 'voando' && k++ < 400) { a.pos.y = L.y; passa(1 / 60); }
      saida.caca.push([__voo.estado, +(L.andou(a.pos) - d).toFixed(1)]);
      for (const tipo of ['foguete', 'missil', 'tiro']) { const q = atira(L, tipo, ate, 6); saida[tipo].push([q.n, +(q.max - d).toFixed(1), q.feriu]); }
      saida.trava += trava(L, ate);
    }
    for (const c of vao) {
      const L = lugar(c); arruma(); i.pos.set(0, 9000, 0); poe(a, ...L.em(0)); a.vel = 277; a.vida = 100; for (let k = 0; k < 340 && __voo.estado === 'voando'; k++) { a.pos.y = L.y; passa(1 / 60); }
      const v = saida.livre; v.caca += __voo.estado === 'voando' && L.andou(a.pos) > 1450 ? 1 : 0; v.foguete += atira(L, 'foguete', 1500, 8).max > 1400 ? 1 : 0; v.missil += atira(L, 'missil', 1500, 8).feriu; v.tiro += atira(L, 'tiro', 1500, 5).max > 1200 ? 1 : 0; v.trava += trava(L, 1500);
    }
    // a partida: a pessoa dá voltas pelas avenidas, sem poder ser derrubada, e os outros brigam em volta dela por dois minutos
    arruma(); window.__quedas = []; const V3 = a.pos.constructor, volta = [[-2400, -3000], [1800, -3000], [1800, 2504], [-304, 2504], [-304, -600], [-3448, -600], [-3448, 2504], [-2400, 2504]]; let k = 0, s = 0, g = 0, sobre = 0, predio = 0;
    const eixo = (q) => new V3(volta[q % 8][0], 110, volta[q % 8][1]), leva = (o) => { const an = Math.random() * 6.283, d = 1500 + Math.random() * 1500; o.pos.set(a.pos.x + Math.cos(an) * d, 750 + Math.random() * 500, a.pos.z + Math.sin(an) * d); o.tempoMissil = o.tempoFoguete = o.tempoTiro = 1; };
    a.pos.copy(eixo(0)); for (const o of R.inimigos) leva(o);
    for (let t = 0; t < 120; t += 0.5) {
      T.tempoPartida(500);
      passa(0.5, () => {
        let de = eixo(k), ate = eixo(k + 1), L = de.distanceTo(ate); s += 277 / 60; if (s >= L) { s -= L; k = (k + 1) % 8; de = eixo(k); ate = eixo(k + 1); L = de.distanceTo(ate); }
        const d = ate.clone().sub(de).divideScalar(L); let dg = Math.atan2(-d.x, -d.z) - g; dg -= Math.PI * 2 * Math.round(dg / (Math.PI * 2)); g += Math.max(-0.08, Math.min(0.08, dg));
        a.pos.copy(de).addScaledVector(d, s); a.quat.setFromAxisAngle(new V3(0, 1, 0), g); a.vel = 277; a.vida = 100; a.invulneravel = 9;
        for (const o of R.inimigos) if (o.vivo && o.pos.y < 620 && C.topoLargo(o.pos.x, o.pos.z)) sobre += 1 / 3600;
      });
      for (const q of window.__quedas.splice(0)) if (q[1] === 'chao' && C.perto(q[3], q[2], q[4], q[3], q[2], q[4], 16) >= 0) predio++;
      for (const o of R.inimigos) if (o.vivo && o.pos.distanceTo(a.pos) > 5000) leva(o);
    }
    return Object.assign(saida, { sobre: +sobre.toFixed(1), predio });`);
  confere("achou cinco torres e três avenidas para o teste", r.contra === 5 && r.vao === 3, [r.contra, r.vao]);
  confere("o caça bate na parede, com o nariz nela", r.caca.every((x: any) => x[0] === "batido" && x[1] > -13 && x[1] <= 0), r.caca);
  for (const [k, nome] of [["missil", "o míssil"], ["foguete", "o foguete"], ["tiro", "o tiro"]]) confere(nome + " para na parede e não machuca quem está atrás dela", r[k].every((x: any) => x[0] > 0 && x[1] <= 0.5 && x[1] > -25 && !x[2]), r[k]);
  confere("a trava não atravessa o prédio", r.trava === 0, r.trava);
  confere("pelo vão da avenida passam o caça, o míssil, o foguete, o tiro e a trava", Object.values(r.livre).every((v) => v === 3), r.livre);
  diz("caças do computador sobre a cidade:", r.sobre, "minutos; bateram em prédio:", r.predio);
  confere("eles desviam dos prédios (no máximo 1 batida em 6 minutos)", r.sobre > 5 && r.predio <= Math.ceil(r.sobre / 6), [r.predio, r.sobre]);
}, 5);
