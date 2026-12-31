// Árvores do Voo Livre, feitas do zero: nenhum modelo nem foto de terceiros. As folhas e a casca são figuras nossas (texturas/arvores_folhas.webp).
// A árvore é parada, em 3D de verdade: nada nela vira para a câmera. A copa é feita de tufos presos no lugar, em andares: cada tufo é uma telha de
// folhagem deitada para fora e uma nadadeira em pé, que dá a beirada irregular de quem olha de lado.
// Tudo em metros, do tamanho de uma árvore de verdade: de 2 a 50 m. Uma árvore grande não é a pequena esticada: tem mais galhos e mais tufos. Folhas e casca usam a mesma folha de figuras: a árvore inteira é um desenho só.
(function (G) {
  'use strict';
  const sorteio = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Onde está cada figura: a largura / altura e o retângulo de cada uma, e as quatro cascas. 0, 1 e 4: ramos em arco; 2 e 3: copas redondas.
  const NOMES = { larga: 0, alto: 1, bola: 2, bola2: 3, comprida: 4, faixa: 5, faixa2: 6, faixa3: 7, clara: 8, abeto: 9, leque: 10, tufo: 11, tufo2: 12, ramo: 13, raminho: 14, raminho2: 15 };
  const FOLHA = {
    prop: [1.37,2.144,1.042,1.022,2.814,0.794,0.963,1.034,0.542,0.666,1.026,1.119,1.071,1.245,0.789,0.399],
    rets: [[0.00195, 0.63281, 0.24805, 0.99609], [0.25195, 0.63281, 0.49805, 0.99609], [0.00195, 0.20313, 0.21289, 0.625], [0.2168, 0.20313, 0.42969, 0.625], [0.00195, 0.00391, 0.42969, 0.19531], [0.50195, 0.80859, 0.61523, 0.99609], [0.50195, 0.61328, 0.61523, 0.80078], [0.50195, 0.41797, 0.61523, 0.60547], [0.61914, 0.41797, 0.77637, 0.99609], [0.78027, 0.4375, 0.97168, 0.99609], [0.50195, 0.02344, 0.67383, 0.41016], [0.67773, 0.21094, 0.79443, 0.41016], [0.79834, 0.21094, 0.91504, 0.41016], [0.67773, 0.00977, 0.79443, 0.20313], [0.79834, 0.00977, 0.85449, 0.20313], [0.8584, 0.00977, 0.91504, 0.20313]],
    cascas: [[0.43359, 0.00391, 0.49805, 0.625], [0.97559, 0.41797, 0.99805, 0.99609], [0.91895, 0.00391, 0.94141, 0.41016], [0.94531, 0.00391, 0.96777, 0.41016]],
  };
  // a segunda folha (texturas/arvores_altas.webp): pinheiros altos, copas inteiras de folha miúda e moitas cortadas delas
  const ALTAS = { pinho: 0, pinho2: 1, leque2: 2, copa1: 3, copa2: 4, topo: 5, moita1: 6, moita2: 7, moita3: 8, moita4: 9, moita5: 10, moita6: 11 };
  const FOLHA2 = {
    prop: [0.334,0.49,1.026,1.23,0.668,0.964,1.201,1.186,1.264,1.202,1.2,1.323],
    rets: [[0.00195, 0.00391, 0.16211, 0.99609], [0.16602, 0.26172, 0.34961, 0.99609], [0.16602, 0.00391, 0.28711, 0.25391], [0.35352, 0.51953, 0.64648, 0.99609], [0.65039, 0.42969, 0.83789, 0.99609], [0.35352, 0.01172, 0.58984, 0.50391], [0.59375, 0.20508, 0.70605, 0.39063], [0.70996, 0.20508, 0.82227, 0.39063], [0.82617, 0.20508, 0.93848, 0.39063], [0.59375, 0.00977, 0.70605, 0.19531], [0.70996, 0.00977, 0.82227, 0.19531], [0.82617, 0.00977, 0.93848, 0.19531]],
    cascas: [[0.94336, 0.41797, 0.99805, 0.99609], [0.94336, 0.00391, 0.99805, 0.41016]],
  };
  // forma: semente, alto (m), copa: [largura, altura] (m), tronco (raio, m), galhos e menores (quantos), lados (do tronco)
  // tipo: copa (redonda, em tufos), copona (as de 7 a 16 m: várias bolas de folhagem), pinheiro, cipreste, clara (em ponta, folhas claras) ou fina (tronco alto, tufos soltos); casca: qual das quatro
  // aneis: [quantos tufos, altura na copa (-1 a 1), quanto para fora (0 a 1), largura (parte da copa), [figuras que podem], quanto deitam (graus: 0 = em pé)]
  const PADRAO = {
    tipo: 'copa', casca: 0, semente: 5, alto: 4, copa: [3.57, 2.74], tronco: 0.103, lados: 6, galhos: 4, menores: 3,
    aneis: [[1, 0.70, 0.04, 0.46, [2], 86], [5, 0.56, 0.40, 0.36, [0, 2, 0], 60], [8, 0.30, 0.64, 0.34, [0, 1, 0, 2], 46], [10, 0.02, 0.78, 0.34, [0, 0, 4, 1], 32], [9, -0.24, 0.74, 0.34, [0, 0, 4], 20], [6, -0.50, 0.52, 0.34, [0, 0, 4], 8]],
  };
  function fazArvore(THREE, forma, opc) {
    const o = Object.assign({}, PADRAO, forma, opc), F = forma && forma.folha === 2 ? FOLHA2 : FOLHA, r = sorteio(o.semente), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const R = o.copa[0] / 2, H = o.copa[1] / 2, meio = V(0, o.alto - H, 0), RAIO_TUFO = o.tufo || 0.336 * o.copa[0];
    const pos = [], nor = [], uv = [], ao = [], plano = [], ind = [], g0 = r() * 6.283;
    // o perfil das copas em ponta: [altura (0 = pé da copa, 1 = ponta), largura (parte da maior)]. raioEm: o raio da copa numa altura do chão
    const perfil = o.perfil, raioEm = (y) => { const t = Math.max(0, Math.min(1, (y - (o.alto - 2 * H)) / (2 * H))); let i = 1; while (i < perfil.length - 1 && perfil[i][0] < t) i++; const [a, b] = [perfil[i - 1], perfil[i]]; return R * (a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0])); };
    // um ponto da copa. c: centro do tufo (a luz arredonda em volta dele)
    let bolaDe = null;    // a bola de folhagem de onde este tufo sai (só nas árvores grandes)
    const ponto = (p, c, u, v, luz, lado) => {
      const n = V((c.x - meio.x) / R, (c.y - meio.y) / H, (c.z - meio.z) / R); if (bolaDe) n.multiplyScalar(0.55).add(V((c.x - bolaDe.c.x) / bolaDe.q, (c.y - bolaDe.c.y) / bolaDe.h, (c.z - bolaDe.c.z) / bolaDe.q)); n.y += 0.35; n.normalize().addScaledVector(p, 1 / RAIO_TUFO).addScaledVector(c, -1 / RAIO_TUFO).normalize();
      const fundo = perfil ? Math.hypot(p.x, p.z) / Math.max(0.12 * R, raioEm(p.y)) : Math.hypot((p.x - meio.x) / R, (p.y - meio.y) / H, (p.z - meio.z) / R);
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v); ao.push(luz * (0.60 + 0.40 * Math.min(1, fundo * 1.1))); plano.push(lado.x, lado.y, lado.z);
      return pos.length / 3 - 1;
    };
    const quadro = (a, b, c, d) => ind.push(a, b, c, a, c, d);
    // folha: a mesma folhagem num plano só. x e y: para onde vão a largura e a altura da figura
    let deLado = 1;       // 0,5: folhagem em pé que some para quem olha de cima (de lá só se veria a beirada clara dela)
    const folha = (c, x, y, larg, fig, luz, baixo) => {
      const [u0, v0, u1, v1] = F.rets[fig], alt = larg / F.prop[fig], vira = r() < 0.5, lado = V().crossVectors(x, y).normalize().multiplyScalar(deLado), k = [];
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.push(ponto(c.clone().addScaledVector(x, a * larg / 2).addScaledVector(y, b * alt / 2), c, (a < 0) !== vira ? u0 : u1, b < 0 ? v0 : v1, luz * (b < 0 ? baixo : 1.06), lado));
      quadro(k[0], k[1], k[2], k[3]);
    };
    // telha: a folhagem deitada para fora, como a telha que cobre a de baixo, um pouco curva; deita: 0 = em pé, 90° = de barriga para cima
    const CIMA = V(0, 1, 0);
    const telha = (c, rad, deita, larg, fig, luz, giro, curva) => {
      const [u0, v0, u1, v1] = F.rets[fig], alt = larg / F.prop[fig], vira = curva && r() < 0.5, n = rad.clone().multiplyScalar(Math.cos(deita)).addScaledVector(CIMA, Math.sin(deita)), t = V(-rad.z, 0, rad.x), s = V().crossVectors(t, n), cg = Math.cos(giro), sg = Math.sin(giro), sd = Math.sin(deita);
      const x = t.clone().multiplyScalar(cg).addScaledVector(s, sg), y = s.clone().multiplyScalar(cg).addScaledVector(t, -sg), k = [];
      if (curva) {
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const p = c.clone().addScaledVector(x, i * larg / 2).addScaledVector(y, j * alt / 2).addScaledVector(n, -curva * (i * i * 0.6 * larg + j * j * 0.5 * alt)), lado = n.clone().addScaledVector(x, i * curva * 2.4).addScaledVector(y, j * curva * 2).normalize();
          k.push(ponto(p, c, u0 + ((vira ? -i : i) * 0.5 + 0.5) * (u1 - u0), v0 + (j * 0.5 + 0.5) * (v1 - v0), luz * (j > 0 ? 1.12 - 0.12 * sd : j < 0 ? 0.80 + 0.55 * sd : 1 + 0.06 * sd), lado));
        }
        for (const [a, b, e, d] of [[4, 3, 0, 1], [4, 1, 2, 5], [4, 5, 8, 7], [4, 7, 6, 3]]) quadro(k[a], k[b], k[e], k[d]);
      } else folha(c, x, y, larg, fig, luz, 0.80 + 0.50 * sd);
    };
    // de lado: sai do tronco para fora, caindo um pouco na ponta; é a beirada irregular de quem olha de lado
    const nadadeira = (c, rad, larg, fig, luz, cai) => folha(c, rad.clone().multiplyScalar(Math.cos(cai)).addScaledVector(CIMA, -Math.sin(cai)), rad.clone().multiplyScalar(Math.sin(cai)).addScaledVector(CIMA, Math.cos(cai)), larg, fig, luz, 0.84);
    // deitada: a que aparece para quem olha de cima; as pontas das folhas ficam para fora
    const deitada = (c, rad, larg, fig, luz, cai) => { const q = V(-rad.z, 0, rad.x); folha(c, q, rad.clone().multiplyScalar(-Math.cos(cai)).addScaledVector(CIMA, Math.sin(cai)), larg, fig, luz, 1.18); };
    // as bolas de folhagem das árvores grandes, uma na ponta de cada galho grosso. bolas: [quantas, altura na copa (-1 a 1), quanto para fora, raio (parte de R)]
    const bolas = [];
    (o.bolas || []).forEach(([n, alt, fora, raio], j) => {
      for (let i = 0; i < n; i++) {
        const a = g0 + j * 2.0 + (i + (r() - 0.5) * 0.36) / n * 6.283, q = raio * R * (0.88 + r() * 0.24), h = q * 0.86 * Math.sqrt(H / R), d = fora * R * (0.92 + r() * 0.16), y = meio.y + alt * H * (0.9 + 0.2 * r()) + (r() - 0.5) * 0.10 * H;
        bolas.push({ c: V(Math.cos(a) * d, Math.min(y, o.alto - h * 1.02), Math.sin(a) * d), q, h, topo: n === 1 });
      }
    });
    const copas = {
    // copona: por dentro, a copa inteira em três planos em pé e um guarda-chuva de folhagem vista de cima; por fora, moitas em 3D na ponta de cada galho
    copona() {
      const L0 = o.tufo, M = [ALTAS.moita1, ALTAS.moita2, ALTAS.moita3, ALTAS.moita4, ALTAS.moita5, ALTAS.moita6], longe = (p, b) => Math.hypot((p.x - b.c.x) / b.q, (p.y - b.c.y) / b.h, (p.z - b.c.z) / b.q);
      inteira(o.inteira, 3, 0.90);
      telha(V(0, meio.y + H * 0.58, 0), V(Math.cos(g0), 0, Math.sin(g0)), 1.571, R * 1.36, ALTAS.topo, 0.96, r() * 6.283, 0.17);
      telha(V(0, meio.y - H * 0.04, 0), V(Math.cos(g0 + 2), 0, Math.sin(g0 + 2)), 1.571, R * 1.72, ALTAS.topo, 0.70, r() * 6.283, 0.06);
      bolas.forEach((b) => {
        const n = Math.round(4 * Math.PI * b.q * b.h / (L0 * L0 * (o.vao || 0.52))), a0 = r() * 6.283; bolaDe = b;
        for (let i = 0; i < n; i++) {
          const y = 1 - 2 * (i + 0.5) / n, a = a0 + i * 2.39996 + (r() - 0.5) * 0.5, s = Math.sqrt(1 - y * y), rad = V(Math.cos(a), 0, Math.sin(a)), k = 0.84 + r() * 0.14, c = V(b.c.x + rad.x * s * b.q * k, b.c.y + y * b.h * k, b.c.z + rad.z * s * b.q * k);
          // o que aponta para dentro da árvore, o de baixo e o que cairia dentro de outra bola ficam de fora
          const paraFora = (c.x - meio.x) * rad.x * s + (c.z - meio.z) * rad.z * s; if (y < -0.66 || (y < 0.5 && paraFora < 0.10 * R)) continue;
          let perto = 9; for (const e of bolas) if (e !== b) perto = Math.min(perto, longe(c, e)); if (perto < 0.86) continue;
          const alt = (c.y - meio.y) / H, luz = (0.80 + 0.20 * Math.min(1, (y + 0.7) / 1.1)) * (alt < -0.35 ? 0.86 : 1) * (0.88 + 0.12 * Math.min(1, (perto - 0.86) / 0.5)) * (0.95 + r() * 0.10);
          const L = L0 * (0.84 + r() * 0.36), deita = Math.max(0.12, Math.asin(Math.max(-0.2, Math.min(0.99, y))) * 0.84 + 0.20 + (r() - 0.5) * 0.30), fig = y > 0.62 ? (r() < 0.7 ? ALTAS.moita4 : ALTAS.moita5) : M[Math.floor(r() * 6)];
          telha(c, rad, deita, L, fig, luz, (r() - 0.5) * 0.7, 0);
          if (y < 0.80) nadadeira(c.clone().addScaledVector(rad, 0.02 * L).addScaledVector(CIMA, -0.04 * L), rad, L * (0.88 + r() * 0.14), M[Math.floor(r() * 6)], luz * 0.97, deita * 0.5 + r() * 0.15);
          if (y < 0.50 && r() < 0.55) deitada(c.clone().addScaledVector(rad, 0.04 * L).addScaledVector(CIMA, 0.04 * L), rad, L * (0.90 + r() * 0.12), ALTAS.moita4, luz * 1.02, 0.35 + r() * 0.2);
        }
      });
      bolaDe = null;
    },
    // pinheirao: os pinheiros de 15 a 50 m. A árvore inteira em quatro planos em pé e, por cima, andares de galhos em leque, abertos e caídos na ponta
    pinheirao() {
      const pe = o.alto - 2 * H, n0 = o.andares;
      for (let k = 0; k < 4; k++) inteira(o.figuras[k % o.figuras.length], 4, 0.96, k);
      for (let j = 0; j < n0; j++) {
        const t = 0.015 + 0.87 * Math.pow(j / (n0 - 1), 0.94), n = Math.max(3, Math.round(o.porAndar * (0.55 + 0.45 * raioEm(pe + t * 2 * H) / R)));
        for (let i = 0; i < n; i++) {
          const an = g0 + j * 2.4 + (i + (r() - 0.5) * 0.40) / n * 6.283, rad = V(Math.cos(an), 0, Math.sin(an)), y = pe + (t + (r() - 0.5) * 0.7 / n0) * 2 * H, fora = raioEm(y) * (0.80 + r() * 0.26) + 0.01 * R, cai = 0.52 + 0.34 * t + (r() - 0.5) * 0.16;
          leque(V(0, y + fora * Math.tan(cai) * 0.86, 0), rad, fora, y, fora * (0.92 + r() * 0.20), ALTAS.leque2, (0.90 + 0.14 * t) * (0.93 + r() * 0.14));
        }
      }
    },
    copa() {
    o.aneis.forEach(([quantos, alt, fora, larg, quais, deita], j) => {
      for (let i = 0; i < quantos; i++) {
        const an = g0 + j * 1.9 + (i + (r() - 0.5) * 0.45) / quantos * 6.283, f = fora * (0.9 + r() * 0.2), y = alt + (r() - 0.5) * 0.14, rad = V(Math.cos(an), 0, Math.sin(an)), c = V(rad.x * f * R, y * H, rad.z * f * R).add(meio), fig = quais[Math.floor(r() * quais.length)];
        const L = larg * o.copa[0] * (0.82 + r() * 0.38) * (fig === 4 ? 1.1 : 1), luz = (alt < -0.2 ? 0.84 : 1) * (0.94 + r() * 0.12), d = (deita + (r() - 0.5) * 16) * Math.PI / 180;
        telha(c, rad, d, L, fig, j ? luz : luz * 1.15, (r() - 0.5) * 0.5, j ? 0 : 0.16);
        if (j) nadadeira(c.clone().addScaledVector(rad, 0.06 * L).addScaledVector(CIMA, -0.05 * L), rad, L * (0.92 + r() * 0.12), r() < 0.6 ? 0 : fig === 2 ? 1 : fig, luz, d * 0.6 + r() * 0.15);
        else for (const g of [0.4, 1.97]) folha(c.clone().addScaledVector(CIMA, -0.10 * L), V(Math.cos(g + g0), 0, Math.sin(g + g0)), CIMA, L * 0.86, 0, luz, 0.84);
        if (deita < 50) deitada(c.clone().addScaledVector(rad, 0.10 * L).addScaledVector(CIMA, 0.05 * L), rad, L * (0.92 + r() * 0.12), r() < 0.5 ? 0 : 2, luz * 1.02, 0.35 + r() * 0.2);
      }
    });
    // o miolo: folhagem escura que não deixa ver através da copa
    for (let i = 0; i < 3; i++) { const a = g0 + i * 1.047; nadadeira(meio.clone().add(V(0, H * 0.02, 0)), V(Math.cos(a), 0, Math.sin(a)), o.copa[0] * 0.66, i % 2 ? 2 : 3, 0.66, 0); }
    deitada(meio.clone().add(V(0, H * 0.10, 0)), V(Math.cos(g0), 0, Math.sin(g0)), o.copa[0] * 0.72, 2, 0.74, 0);
    },
    // pinheiro: a árvore inteira em quatro planos em pé e, por cima, andares de galhos em leque, abertos e caídos na ponta
    pinheiro() {
      const pe = o.alto - 2 * H;
      inteira(NOMES.abeto, 4, 0.98);
      [[7, 0.02], [7, 0.14], [6, 0.27], [6, 0.40], [5, 0.53], [5, 0.66], [4, 0.79]].forEach(([n, t], j) => {
        for (let i = 0; i < n; i++) {
          const an = g0 + j * 2.4 + (i + (r() - 0.5) * 0.35) / n * 6.283, rad = V(Math.cos(an), 0, Math.sin(an)), y = pe + (t + (r() - 0.5) * 0.05) * 2 * H, fora = raioEm(y) * (0.90 + r() * 0.22) + 0.04, cai = 0.62 + 0.30 * t + (r() - 0.5) * 0.14;
          leque(V(0, y + fora * Math.tan(cai) * 0.86, 0), rad, fora, y, fora * (1.06 + r() * 0.16), NOMES.leque, (0.92 + 0.12 * t) * (0.94 + r() * 0.12));
        }
      });
    },
    // cipreste: camadas de raminhos, uma dentro da outra. Cada camada é um anel de folhagem com as pontas para cima e um pouco para fora, tapando o pé da
    // de cima: o contorno sai desigual de qualquer lado e, de cima, se veem as pontas abertas. Por dentro, um miolo escuro fecha os vãos
    cipreste() {
      const pe = o.alto - 2 * H, N = 9, anel = (linhas, fig, gira, incl) => {
        const [u0, v0, u1, v1] = F.rets[fig], jr = [], jy = [];
        const torto = r() * 6.283; for (let i = 0; i < N; i++) { jr.push(1 + (r() - 0.5) * 0.30); jy.push((r() - 0.5) * 0.20 + 0.10 * Math.cos(i / N * 6.283 + torto)); }
        for (let i = 0; i < N; i++) {
          const k = linhas.map(([y, q, v, luz], n) => [i, i + 1].map((c) => {
            const a = gira + (c % N) / N * 6.283, s = n / (linhas.length - 1), q2 = q * (1 + (jr[c % N] - 1) * s), y2 = y + jy[c % N] * s, x = V(Math.cos(a), 0, Math.sin(a)), z = ponto(x.clone().multiplyScalar(q2).setY(y2), V(0, y2 - 0.1, 0), u0 + (i % 3 + (c - i)) / 3 * (u1 - u0), v0 + v * (v1 - v0), 1, x.clone().setY(incl).normalize().multiplyScalar(2)); ao[z] = luz; return z;
          }));
          for (let n = 0; n < k.length - 1; n++) quadro(k[n][0], k[n + 1][0], k[n + 1][1], k[n][1]);
        }
      };
      // o miolo, escuro
      anel([0.03, 0.25, 0.52, 0.76].map((t, n) => [pe + t * 2 * H, n === 3 ? 0.02 : raioEm(pe + t * 2 * H) * 0.60, 0.10 + 0.22 * n, 0.50 + 0.10 * t]), NOMES.faixa3, g0, 0);
      // as camadas: altura do pé (parte da copa), altura do anel (m)
      [[-0.010, 0.66], [0.070, 0.78], [0.170, 0.84], [0.280, 0.86], [0.395, 0.84], [0.510, 0.78], [0.625, 0.70], [0.730, 0.60], [0.825, 0.50]].forEach(([t, alt], j) => {
        const y = pe + t * 2 * H, luz = (1.02 + 0.08 * t) * (0.95 + r() * 0.10), topo = Math.min(y + alt, o.alto - 0.12), h = topo - y;
        anel([[y, raioEm(y + 0.08) * 0.72, 0, 0.56 * luz], [y + h * 0.48, raioEm(y + h * 0.48) * 0.90, 0.48, 0.88 * luz], [topo, raioEm(topo) * 0.95 + 0.06 * (1 - 0.70 * t), 1, 1.08 * luz]], [NOMES.faixa3, NOMES.faixa2, NOMES.faixa][j % 3], g0 + j * 2.13 + r() * 0.3, 0.25);
      });
      // raminhos soltos na beirada: desfiam o pé e quebram o contorno dos andares
      for (let i = 0; i < 24; i++) {
        const pes = i < 10, t = pes ? 0.005 + 0.05 * r() : 0.12 + 0.74 * (i - 10 + r()) / 14, a = g0 + i * 2.399 + r() * 0.4, x = V(Math.cos(a), 0, Math.sin(a)), y = pe + t * 2 * H, q = raioEm(y + 0.05), sobe = pes ? 0.25 + 0.40 * r() : 1.02 + 0.28 * r(), L = (pes ? 0.24 : 0.20) * (0.85 + 0.35 * r());
        const dir = x.clone().multiplyScalar(Math.cos(sobe)).addScaledVector(CIMA, Math.sin(sobe)), lado = x.clone().multiplyScalar(-Math.sin(sobe)).addScaledVector(CIMA, Math.cos(sobe));
        folha(x.clone().multiplyScalar(q * (pes ? 0.76 : 0.93)).setY(y + (pes ? 0.03 : 0.12)), lado, dir, L, NOMES.raminho, pes ? 0.74 + 0.1 * r() : 0.96 + 0.12 * t, 0.8);
      }
      // para quem olha de cima: raminhos abertos para fora, saindo do meio, em andares
      [[7, 0.20], [7, 0.36], [6, 0.52], [5, 0.67], [4, 0.80]].forEach(([n, t], j) => {
        for (let i = 0; i < n; i++) {
          const a = g0 + 0.7 + j * 1.7 + (i + (r() - 0.5) * 0.4) / n * 6.283, x = V(Math.cos(a), 0, Math.sin(a)), y = pe + t * 2 * H, q = raioEm(y), L = q * 0.52 + 0.09, sobe = 0.70 + 0.25 * r(), dir = x.clone().multiplyScalar(Math.cos(sobe)).addScaledVector(CIMA, Math.sin(sobe));
          folha(x.clone().multiplyScalar(q * 0.66).setY(y + 0.30), V(-x.z, 0, x.x), dir, L * (0.85 + 0.3 * r()), NOMES.raminho, (0.98 + 0.12 * t) * (0.94 + r() * 0.12), 0.72);
        }
      });
      // a ponta: raminhos em pé, cruzados
      deLado = 0.5; for (let k = 0; k < 3; k++) { const a = g0 + k * 1.047, L = 0.42 - 0.05 * k; folha(V(0, o.alto - 0.30 + 0.03 * k, 0), V(Math.cos(a), 0, Math.sin(a)), CIMA, L * 0.95, NOMES.raminho, 1.04, 0.86); }
      deLado = 1;
    },
    // clara: a copa inteira em quatro planos e andares de ramos soltos, com vãos por onde se vê o tronco
    clara() {
      const pe = o.alto - 2 * H;
      inteira(NOMES.clara, 4, 0.98);
      [[5, 0.07], [5, 0.22], [4, 0.38], [4, 0.53], [3, 0.69]].forEach(([n, t], j) => {
        for (let i = 0; i < n; i++) {
          const an = g0 + j * 1.9 + (i + (r() - 0.5) * 0.5) / n * 6.283, rad = V(Math.cos(an), 0, Math.sin(an)), y = pe + (t + (r() - 0.5) * 0.05) * 2 * H, q = raioEm(y), L = (q * 0.78 + 0.12) * (0.88 + r() * 0.28), c = rad.clone().multiplyScalar(q * 0.66).setY(y + 0.03), fig = NOMES.ramo, luz = 0.92 + 0.10 * t + r() * 0.08;
          telha(c, rad, 0.62 + r() * 0.36, L, fig, luz, (i % 2 ? 1 : -1) * (0.5 + r() * 1.3), 0);
          nadadeira(c.clone().addScaledVector(rad, 0.05), rad, L * 0.95, fig, luz * 0.98, 0.15 + r() * 0.2);
        }
      });
      // de cima: um ramo deitado por andar fecha o miolo
      for (const t of [0.24, 0.50, 0.76]) deitada(V(0, pe + t * 2 * H, 0), V(Math.cos(g0 + t * 7), 0, Math.sin(g0 + t * 7)), raioEm(pe + t * 2 * H) * 1.7 + 0.1, NOMES.ramo, 0.90 + 0.12 * t, 0.06);
    },
    // fina: tufos soltos e desiguais em volta de um tronco alto, cada um com três planos em pé, um deitado e um de lado
    fina() {
      o.tufos.forEach(([x, y, z, L], i) => {
        const c = V(x, y, z), a0 = g0 + i * 1.7, fig = i % 2 ? NOMES.tufo2 : NOMES.tufo, luz = 0.94 + r() * 0.12;
        deLado = 0.5; for (let k = 0; k < 3; k++) { const a = a0 + k * 1.047 + (r() - 0.5) * 0.3; folha(c.clone().add(V((r() - 0.5) * 0.1 * L, (r() - 0.5) * 0.12 * L, (r() - 0.5) * 0.1 * L)), V(Math.cos(a), 0, Math.sin(a)), CIMA, L * (0.92 + r() * 0.16), k ? fig : NOMES.tufo + NOMES.tufo2 - fig, luz, 0.80); }
        deLado = 1; deitada(c.clone().add(V(0, 0.06 * L, 0)), V(Math.cos(a0), 0, Math.sin(a0)), L * 1.02, fig, luz * 1.03, 0.12);
        for (let k = 0; k < 3; k++) { const a = a0 + 2 + k * 2.094, rad = V(Math.cos(a), 0, Math.sin(a)); telha(c.clone().addScaledVector(rad, 0.17 * L).add(V(0, 0.08 * L, 0)), rad, 0.72, L * 0.80, k % 2 ? fig : NOMES.tufo + NOMES.tufo2 - fig, luz, r() * 6.283, 0); }
      });
    } };
    // a árvore inteira em planos em pé que se cruzam no tronco. A figura traz o próprio claro e escuro
    const inteira = (fig, n, luz, so) => {      // so: só um dos n planos
      for (let k = so === undefined ? 0 : so; k < (so === undefined ? n : so + 1); k++) {
        const a = g0 + (k + (r() - 0.5) * 0.12) * Math.PI / n, x = V(Math.cos(a), 0, Math.sin(a)), [u0, v0, u1, v1] = F.rets[fig], e = 0.95 + 0.07 * r(), pe = o.alto - 2 * H, alt = 2 * H * (k ? e : 1), lado = V(-x.z, 0, x.x).multiplyScalar(deLado), vira = k % 2 === 1, q = [];
        for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) q.push(ponto(x.clone().multiplyScalar(i * R * e).setY(pe + j * alt), V(0, pe + j * alt * 0.9, 0), (i < 0) !== vira ? u0 : u1, j ? v1 : v0, luz, lado));
        quadro(q[0], q[1], q[2], q[3]); for (const i of q) ao[i] = luz;
      }
    };
    // um galho em leque: sai de "alto", no tronco, e cai em curva até a ponta, a "fora" metros do tronco e na altura y
    const leque = (alto, rad, fora, y, larg, fig, luz) => {
      const [u0, v0, u1, v1] = F.rets[fig], t = V(-rad.z, 0, rad.x), vira = r() < 0.5, meio2 = rad.clone().multiplyScalar(fora * 0.52).setY(alto.y + (y - alto.y) * 0.36), ponta = rad.clone().multiplyScalar(fora).setY(y), k = [];
      [[alto, 1], [meio2, 0.5], [ponta, 0]].forEach(([p, v], j) => { const d = (j === 0 ? meio2.clone().sub(alto) : j === 1 ? ponta.clone().sub(alto) : ponta.clone().sub(meio2)).normalize(), lado = V().crossVectors(d, t).normalize(); for (const i of [-1, 1]) k.push(ponto(p.clone().addScaledVector(t, i * larg / 2), p, (i < 0) !== vira ? u0 : u1, v0 + v * (v1 - v0), luz * (j === 0 ? 0.80 : j === 1 ? 0.98 : 1.10), lado)); });
      quadro(k[0], k[1], k[3], k[2]); quadro(k[2], k[3], k[5], k[4]);
    };
    // uma pluma em pé, do ponto a ao ponto b
    const empe = (a, b, larg, fig, luz) => { const y = b.clone().sub(a), rad = V(a.x, 0, a.z).normalize(); folha(a.clone().lerp(b, 0.5), V(-rad.z, 0, rad.x), y.clone().normalize(), larg, fig, luz, 0.82); };
    copas[o.tipo]();
    const folhas = ind.length;
    // um tubo por pontos: a casca acompanha o comprimento e a grossura, sem esticar. raiz: quanto o pé abre em gomos
    const CASCA_ALTA = 0.443 * o.alto, GROSSO = o.tronco * 1.1;
    const GRANDE = o.tipo === 'copona' || o.tipo === 'pinheirao', VOLTA = 15.4 * o.tronco;
    const tubao = (pts, raios, lados, raiz) => {
      const p2 = [pts[0]], r2 = [raios[0]], z2 = [raiz ? raiz[0] : 0]; let comp = 0;
      for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); for (let v = (Math.floor(comp / VOLTA) + 1) * VOLTA; v < comp + d - 0.02 * VOLTA; v += VOLTA) { const k = (v - comp) / d; p2.push(pts[i - 1].clone().lerp(pts[i], k)); r2.push(raios[i - 1] + (raios[i] - raios[i - 1]) * k); z2.push(raiz ? raiz[i - 1] + (raiz[i] - raiz[i - 1]) * k : 0); } comp += d; p2.push(pts[i]); r2.push(raios[i]); z2.push(raiz ? raiz[i] : 0); }
      tubo(p2, r2, lados, z2);
    };
    const tubo = (pts, raios, lados, raiz) => {
      const comp = [0]; for (let i = 1; i < pts.length; i++) comp.push(comp[i - 1] + pts[i].distanceTo(pts[i - 1]));
      const B = F.cascas[o.casca], larg = Math.min(1, Math.max(0.3, raios[0] / GROSSO)), u0 = r() * (1 - larg), v0 = GRANDE ? 0 : r() * Math.max(0, 1 - comp[comp.length - 1] / CASCA_ALTA), altura = (c) => { if (!GRANDE) return Math.min(1, v0 + c / CASCA_ALTA); const w = c / VOLTA % 2; return w > 1 ? 2 - w : w; }, g1 = r() * 6.283;
      let k0 = -1, ref = V(1, 0, 0);
      pts.forEach((c, i) => {
        const dir = (i === 0 ? pts[1].clone().sub(c) : i === pts.length - 1 ? c.clone().sub(pts[i - 1]) : pts[i + 1].clone().sub(pts[i - 1])).normalize(), a = ref.clone().addScaledVector(dir, -ref.dot(dir)).normalize(), b = V().crossVectors(dir, a), k = pos.length / 3; ref = a;
        for (let j = 0; j <= lados; j++) {
          const g = j / lados * 6.283, n = a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)), gomo = raiz ? raiz[i] * Math.sin(g * 3 + g1) : 0, p = c.clone().addScaledVector(n, raios[i] * (1 + gomo));
          pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); plano.push(0, 0, 0); const f = 1 - Math.abs(j / lados * 2 - 1); uv.push(B[0] + (u0 + f * larg) * (B[2] - B[0]), B[1] + altura(comp[i]) * (B[3] - B[1]));
          // a sombra da copa cai no alto do tronco e nos galhos; o pé também escurece um pouco
          ao.push(Math.max(0.36, Math.min(1.08, 1.08 - 0.66 * (p.y - (meio.y - H * 1.05)) / (H * 0.62))) * (p.y < 0.02 * o.alto ? 0.78 : 1) * (1 + 0.16 * gomo));
          if (i && j < lados) { const e = k0 + j, q = k + j; quadro(e, e + 1, q + 1, q); }
        }
        k0 = k;
      });
    };
    const troncos = {
    // o tronco dos pinheiros altos: reto. Dentro da copa ele afina logo e some: dali para cima só se vê a folhagem, como nos de verdade
    pinheirao() {
      const T = o.tronco, a0 = r() * 6.283, torto = V(Math.cos(a0), 0, Math.sin(a0)).multiplyScalar(0.004 * o.alto), eixo = (t) => torto.clone().multiplyScalar(Math.sin(t * 5)).setY(t * o.alto), pe = (o.alto - 2 * H) / o.alto;
      tubao([-0.010, 0.010, Math.min(0.06, pe * 0.6), pe + 0.02, pe + 0.09, pe + 0.20].map(eixo), [T * 1.75, T * 1.22, T, T * 0.90, T * 0.46, T * 0.12], 8, [0.20, 0.13, 0.03, 0, 0, 0]);
    },
    // o tronco sobe até a bola do alto; de cada altura sai um galho grosso para uma das outras bolas
    copona() {
      const base = meio.y - H, T = o.tronco, a0 = r() * 6.283, tomba = 0.022 * o.alto, lado = V(-Math.sin(a0), 0, Math.cos(a0)), frente = V(Math.cos(a0), 0, Math.sin(a0)), forq = base + 0.34 * H, topo = bolas.find((b) => b.topo) || bolas[0], fim = topo.c.clone().add(V(0, topo.h * 0.2, 0));
      const eixo = (y) => { const q = y / forq, p = frente.clone().multiplyScalar(tomba * q * q * 0.5).addScaledVector(lado, 0.010 * o.alto * Math.sin(Math.min(q, 1.6) * 3.4)); if (y > forq) { const k = (y - forq) / (fim.y - forq); p.lerp(V(fim.x, 0, fim.z), k * k); } return p.setY(y); };
      tubao([-0.02 * o.alto, 0.035 * o.alto, forq * 0.5, forq].map(eixo), [T * 1.9, T * 1.22, T * 0.96, T * 0.84], o.alto > 9 ? 8 : 7, [0.24, 0.15, 0.03, 0]);
      tubo([forq * 0.98, forq + (fim.y - forq) * 0.45, fim.y].map(eixo), [T * 0.74, T * 0.42, T * 0.12], 5);
      const curva = (p0, p1, p2, q) => p0.clone().multiplyScalar((1 - q) * (1 - q)).addScaledVector(p1, 2 * q * (1 - q)).addScaledVector(p2, q * q);
      bolas.filter((b) => !b.topo).sort((p, q) => p.c.y - q.c.y).forEach((b, i, L) => {
        const q = i / Math.max(1, L.length - 1), y0 = base * 0.90 + (forq + 0.25 * H - base * 0.90) * q, p0 = eixo(y0), p2 = b.c.clone().add(V(0, -b.h * 0.10, 0)), sobe = p2.y - y0, p1 = p0.clone().add(V((p2.x - p0.x) * 0.50, Math.max(0.10 * o.alto, sobe) * 0.30, (p2.z - p0.z) * 0.50)), g = T * (0.56 - 0.18 * q);
        tubo([p0, curva(p0, p1, p2, 0.36), curva(p0, p1, p2, 0.70), p2], [g, g * 0.74, g * 0.50, g * 0.16], i < 5 ? 5 : 4);
      });
    },
    copa() {
    const base = meio.y - H, T = o.tronco, forq = Math.max(0.157 * o.alto, base * 0.84), a0 = r() * 6.283, tomba = (0.3 + r() * 0.35) * o.alto / 14, lado = V(-Math.sin(a0), 0, Math.cos(a0)), frente = V(Math.cos(a0), 0, Math.sin(a0));
    // o eixo da árvore: do chão à forquilha, com uma curva leve, e daí até o meio da copa
    const eixo = (y) => { const q = y / forq; return frente.clone().multiplyScalar(tomba * (q < 1 ? q * q : 1 - 0.5 * Math.min(1, (q - 1) * 0.8))).addScaledVector(lado, 0.012 * o.alto * Math.sin(Math.min(q, 1.6) * 3.4)).setY(y); };
    tubo([-0.028 * o.alto, 0.022 * o.alto, forq * 0.36, forq * 0.7, forq * 1.02].map(eixo), [T * 1.95, T * 1.34, T * 1.02, T * 0.92, T * 0.86], o.lados, [0.24, 0.17, 0.05, 0, 0]);
    tubo([eixo(forq * 0.96), eixo(forq + H * 0.42), eixo(forq + H * 1.05)], [T * 0.74, T * 0.5, T * 0.2], Math.max(4, o.lados - 2));
    // galhos: saem do eixo em alturas diferentes, abrem e sobem em arco; de alguns sai um galho menor
    const curva = (p0, p1, p2, q) => p0.clone().multiplyScalar((1 - q) * (1 - q)).addScaledVector(p1, 2 * q * (1 - q)).addScaledVector(p2, q * q);
    for (let i = 0; i < o.galhos; i++) {
      const q = i / Math.max(1, o.galhos - 1), an = g0 + 0.5 + i * 2.4 + (r() - 0.5) * 0.5, y0 = forq * (0.84 + 0.30 * q), p0 = eixo(y0), sai = R * (0.70 - 0.22 * q) * (0.9 + r() * 0.2), p2 = V(Math.cos(an) * sai, meio.y - H * (0.22 - 0.42 * q), Math.sin(an) * sai);
      const sobe = p2.y - y0, p1 = p0.clone().add(V(Math.cos(an + 0.25) * sai * 0.52, sobe * 0.30, Math.sin(an + 0.25) * sai * 0.52)), g = T * (0.60 - 0.14 * q);
      tubo([p0, curva(p0, p1, p2, 0.34), curva(p0, p1, p2, 0.68), p2], [g, g * 0.74, g * 0.5, g * 0.2], Math.max(4, o.lados - 2));
      if (i < o.menores) {
        const s = curva(p0, p1, p2, 0.42), av = an + (i % 2 ? -1 : 1) * (0.9 + r() * 0.4), f2 = R * 0.66, fim = V(Math.cos(av) * f2, meio.y - H * (0.30 - 0.12 * i), Math.sin(av) * f2);
        tubo([s, s.clone().lerp(fim, 0.5).add(V(0, -H * 0.05, 0)), fim], [g * 0.44, g * 0.3, g * 0.1], 3);
      }
    }
    },
    // reto até perto da ponta, quase sem curva; os da fina ainda abrem um galho para cada tufo
    reto() {
      const T = o.tronco, a0 = r() * 6.283, torto = V(Math.cos(a0), 0, Math.sin(a0)).multiplyScalar(o.torto || 0.02), eixo = (t) => torto.clone().multiplyScalar(Math.sin(t * 5)).setY(t * o.alto), curva = (p0, p1, p2, q) => p0.clone().multiplyScalar((1 - q) * (1 - q)).addScaledVector(p1, 2 * q * (1 - q)).addScaledVector(p2, q * q);
      const ate = o.ate || 0.9, k = ate / 0.9; tubo([-0.028, 0.02, 0.14 * k, 0.36 * k, 0.64 * k, ate].map(eixo), [T * 1.8, T * 1.25, T, T * 0.88, T * 0.66, T * 0.16], o.lados, [0.20, 0.14, 0.04, 0, 0, 0]);
      for (const [i, [x, y, z, L]] of (o.tufos || []).entries()) { const t = Math.max(0.34, y / o.alto - (0.9 + 0.25 * r()) / 4.4), p0 = eixo(Math.min(t, ate * 0.94)), p2 = V(x, y + 0.05 * L, z), p1 = p0.clone().lerp(p2, 0.55).add(V(0, -0.10 * L, 0)), g = T * (0.46 - 0.02 * i); if (Math.hypot(x, z) > 0.25) tubo([p0, curva(p0, p1, p2, 0.5), p2], [g, g * 0.62, g * 0.2], 4); }
    } };
    (troncos[o.tipo] || troncos.reto)();
    if (o.exato) { let y = 0; for (let i = 1; i < pos.length; i += 3) y = Math.max(y, pos[i]); const k = o.exato / y; for (let i = 0; i < pos.length; i++) pos[i] *= k; }
    const geo = new THREE.BufferGeometry(), f32 = (a, n) => new THREE.Float32BufferAttribute(a, n);
    geo.setAttribute('position', f32(pos, 3)); geo.setAttribute('normal', f32(nor, 3)); geo.setAttribute('uv', f32(uv, 2)); geo.setAttribute('ao', f32(ao, 1)); geo.setAttribute('plano', f32(plano, 3)); geo.setIndex(ind);
    geo.userData = { triangulos: ind.length / 3, folhas: folhas / 3, casca: (ind.length - folhas) / 3, pontos: pos.length / 3, alto: Math.max(...pos.filter((v, i) => i % 3 === 1)) }; return geo;
  }
  // o quadro da foto de longe de cada árvore: meia largura, altura do meio e meia altura (m). As pontas de folhagem que passam da copa não contam (são transparentes)
  function quadroDe(geo) {
    const P = geo.attributes.position, pl = geo.attributes.plano, d = [], y = [];
    for (let i = 0; i < P.count; i++) if (Math.abs(pl.getX(i)) + Math.abs(pl.getY(i)) + Math.abs(pl.getZ(i)) > 0) { d.push(Math.hypot(P.getX(i), P.getZ(i))); y.push(P.getY(i)); }
    d.sort((a, b) => a - b); const L = d[Math.floor(d.length * 0.97)] * 1.02, topo = Math.max(...y) * 1.015, pe = -0.01 * topo; return [L, (topo + pe) / 2, (topo - pe) / 2];
  }
  // GLSL. dePerfil: quanto uma folhagem está de frente para quem olha (plano: o lado para onde ela dá, no mundo; zero no tronco; de tamanho 2 na que nunca some). doAlto: a que fica em pé (tamanho 0,5) some para quem olha de cima. recorta: tira o que é
  // transparente e, na folhagem vista de quina, some com as folhinhas aos poucos, as escuras primeiro (de quina ela viraria um risco)
  const GLSL = `
      float dePerfil(vec3 plano, vec3 p) { float q = dot(plano, plano); return q > 0.0 && q < 2.0 ? smoothstep(0.28, 0.66, abs(dot(normalize(plano), normalize(cameraPosition - p)))) : 1.0; }
      float doAlto(vec3 plano, vec3 olho) { float q = dot(plano, plano); return q > 0.0 && q < 0.5 ? 1.0 - smoothstep(0.45, 0.80, abs(olho.y)) : 1.0; }`;
  const RECORTA = `
      bool some(vec4 t, float frente, float corte) { return t.a < corte || frente < 0.2 || t.g < pow(1.0 - frente, 1.15) * 1.02 - 0.01; }`;
  // As quatro primeiras com 7, 12 e 16 m. copa e tronco: as medidas de árvores de verdade desta altura
  const TAMANHOS = [
    { alto: 7, copa: 5.7, tronco: 0.095, tufo: 1.70, bolas: [[1, 0.42, 0.08, 0.54], [5, -0.12, 0.46, 0.46]] },
    { alto: 12, copa: 9.2, tronco: 0.175, tufo: 2.35, bolas: [[1, 0.48, 0.08, 0.48], [4, 0.16, 0.45, 0.44], [5, -0.32, 0.54, 0.38]] },
    { alto: 16, copa: 12.0, tronco: 0.245, tufo: 2.80, bolas: [[1, 0.52, 0.08, 0.44], [5, 0.20, 0.46, 0.40], [6, -0.32, 0.57, 0.34]] }];
  const grandes = () => [].concat(...[[1.08, 0.66, [0.80, 0.90, 0.92], 'copa1'], [0.94, 0.72, [0.92, 1.07, 0.82], 'copa2'], [0.82, 0.77, [1.20, 1.05, 0.82], 'copa2'], [0.94, 0.70, [1.22, 1.26, 1.10], 'copa1']].map(([larga, alta, tom, fig], k) => TAMANHOS.map((T, j) => ({
    nome: 'árvore ' + (k + 1), folha: 2, exato: T.alto, larga: T.alto * (1 - alta * 0.60), tipo: 'copona', casca: 0, semente: 21 + k * 7 + j * 3, alto: T.alto, copa: [T.copa * larga, T.alto * alta], tronco: T.tronco, tufo: T.tufo, bolas: T.bolas, inteira: ALTAS[fig], tom }))));
  // Os pinheiros: altura, copa e tronco (raio, a 1,3 m do chão) de abetos de verdade; pe: onde começa a copa (parte da altura)
  const PERFIL_P = [[0, 0.62], [0.04, 0.90], [0.10, 0.97], [0.20, 0.98], [0.32, 0.94], [0.45, 0.86], [0.58, 0.73], [0.70, 0.54], [0.80, 0.40], [0.90, 0.24], [0.96, 0.11], [1, 0.03]];
  const pinheiros = () => [[15, 5.2, 0.14, 0.05, 11, 7, ['pinho2'], [1.00, 0.90, 0.98]], [20, 6.2, 0.18, 0.07, 12, 7, ['pinho', 'pinho2'], [0.96, 0.88, 0.94]], [30, 8.0, 0.27, 0.11, 14, 7, ['pinho', 'pinho2'], [0.95, 0.85, 0.96]], [40, 10.0, 0.40, 0.14, 16, 7, ['pinho'], [0.93, 0.84, 0.92]], [50, 12.0, 0.55, 0.17, 18, 7, ['pinho'], [0.92, 0.82, 0.94]]].map(([alto, copa, tronco, pe, andares, porAndar, figs, tom], k) => ({
    nome: 'pinheiro', folha: 2, exato: alto, larga: alto * (pe + 0.16), tipo: 'pinheirao', casca: 1, semente: 61 + k * 5, alto, copa: [copa, alto * (1 - pe)], tronco, andares, porAndar, figuras: figs.map((n) => ALTAS[n]), perfil: PERFIL_P, tom }));
  // As formas que existem. larga: a altura (m) onde a copa é mais larga (2,6 nas primeiras); é dali que sai a sombra dela. tom: a cor de cada modelo (multiplica a das folhas), para a mata vista de cima ter várias árvores. alto: a altura (m) de uma árvore de tamanho 1; copa: a altura do meio da copa; meio e metade: centro e meia largura das fotos de longe (texturas/arvores_longe.webp)
  const VERDE = { alto: 4, meio: 2.17, metade: 2.37, copa: 2.6, formas: [{ semente: 2, tom: [0.80, 0.90, 0.92] }, { semente: 9, copa: [3.03, 3.09], alto: 4.11, tom: [0.92, 1.07, 0.82] }, { semente: 12, copa: [2.74, 3.37], alto: 4.40, tom: [1.20, 1.05, 0.82] }, { semente: 4, copa: [2.91, 3.26], alto: 4.29, tom: [1.22, 1.26, 1.10] },
    { nome: 'pinheiro', larga: 0.9, tipo: 'pinheiro', casca: 1, semente: 3, alto: 4.35, copa: [2.16, 3.72], tronco: 0.085, ate: 0.52, tom: [0.96, 0.86, 1.00], perfil: [[0, 0.96], [0.06, 1], [0.95, 0.10], [1, 0.02]] },
    { nome: 'cipreste', larga: 1.5, tipo: 'cipreste', casca: 2, semente: 7, alto: 4.35, copa: [1.36, 3.92], tronco: 0.075, ate: 0.3, tom: [0.96, 0.96, 0.92], perfil: [[0, 0.46], [0.03, 0.62], [0.08, 0.80], [0.15, 0.92], [0.25, 0.98], [0.35, 0.95], [0.45, 0.89], [0.55, 0.80], [0.65, 0.67], [0.75, 0.55], [0.85, 0.38], [0.93, 0.18], [1, 0.03]] },
    { nome: 'clara', larga: 1.5, tipo: 'clara', casca: 2, semente: 5, alto: 4.38, copa: [2.36, 3.36], tronco: 0.060, ate: 0.46, tom: [1.00, 0.98, 1.00], perfil: [[0, 0.72], [0.10, 1], [0.40, 0.76], [0.70, 0.42], [1, 0.04]] },
    { nome: 'fina', larga: 3.1, tipo: 'fina', casca: 3, semente: 6, alto: 4.40, copa: [2.40, 2.75], tronco: 0.062, torto: 0.05, ate: 0.84, tom: [1.08, 0.95, 0.88], tufos: [[-0.22, 3.88, 0.12, 1.24], [0.52, 3.80, -0.16, 1.08], [-0.62, 3.26, -0.24, 1.34], [0.58, 3.10, 0.34, 1.32], [-0.80, 2.56, 0.22, 1.02], [0.46, 2.44, -0.44, 1.06], [-0.10, 3.10, 0.66, 1.22], [0.06, 3.06, -0.72, 1.24], [-0.05, 3.42, 0.02, 1.20]] },
    // 29/12/2026: os outros tamanhos. exato: a altura da árvore pronta (m)
    { nome: 'fina pequena', exato: 2.1, larga: 1.55, tipo: 'fina', casca: 3, semente: 16, alto: 2.2, copa: [1.30, 1.42], tronco: 0.034, torto: 0.03, ate: 0.84, tom: [1.08, 0.95, 0.88], tufos: [[-0.10, 1.92, 0.05, 0.70], [0.26, 1.82, -0.08, 0.62], [-0.30, 1.60, -0.12, 0.74], [0.26, 1.50, 0.18, 0.72], [-0.12, 1.42, 0.32, 0.64], [0.05, 1.52, -0.33, 0.66], [-0.02, 1.68, 0.02, 0.66]] },
    ...grandes(), ...pinheiros()] };
  G.ARVORES = { VERDE, GLSL, RECORTA, FOLHA, NOMES, FOLHA2, ALTAS, quadroDe, faz: fazArvore };
})(typeof window !== 'undefined' ? window : globalThis);
