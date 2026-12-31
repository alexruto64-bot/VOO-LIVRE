// A mata do mapa novo. Nos morros, 70% de pinheiros de 50 m, o resto pinheiros menores e árvores de copa redonda; nos vales, bosques só de árvores de copa redonda (11 a 21 m), sem pinheiro. As
// árvores são as do chat da vegetação (arvores.js), nossas, do tamanho de árvores de verdade. Onde tem mata quem diz é o relevo (RELEVO.mata para os pinheiros, RELEVO.folha para os bosques, as
// cercas vivas e a cidade); aqui cada árvore é plantada em volta da câmera, sempre no mesmo lugar, sem guardar milhões delas.
//   até uns 95 m      a árvore em 3D
//   até uns 400 m     a mesma árvore em quatro fotos presas no lugar (três em pé, cruzadas, e uma deitada)
//   até uns 1.000 m   a mesma árvore em três dessas fotos, todas elas
//   até uns 2.200 m   (2.800 m no gráfico alto) as de copa redonda, 45% delas (na cidade, 62%) e um pouco mais largas, em duas das fotos: são os bosques, os parques, as praças, as ruas e os quintais
//   até uns 12 km     grupos de árvores: uma foto de até 18 árvores juntas, de 58 m de largura (depois de uns 4,6 km, de 115 m), em pé e deitada sobre a ladeira; o chão embaixo tem as copas vistas de cima
// Nada vira para a câmera, e uma coisa vira a outra aos poucos.
//   MATA.carregar(THREE)   busca as figuras; MATA.criar(o)   o que vai para a cena: { grupo, atualizar(camera), copa }
window.MATA = (() => {
  const PASTA = (((document.currentScript && document.currentScript.src) || '').split('?')[0]).replace(/[^/]*$/, ''), L = 49152, PASSO = 9.6, NC = L / PASSO, V = ((document.currentScript && document.currentScript.src) || '').split('?')[1] || '';
  // forma: a árvore em arvores.js; parte: quanto há dela no meio da mata; perto: até onde fica em 3D (m); cabe: quantas em 3D, no máximo
  const TIPOS = [
    { nome: 'pinheiro de 50 m', forma: 25, parte: 0.709, perto: 95, cabe: 260 }, { nome: 'pinheiro de 40 m', forma: 24, parte: 0.088, perto: 85, cabe: 70 }, { nome: 'pinheiro de 30 m', forma: 23, parte: 0.072, perto: 74, cabe: 70 },
    { nome: 'pinheiro de 20 m', forma: 22, parte: 0.050, perto: 64, cabe: 70 }, { nome: 'árvore 1 de 16 m', forma: 11, parte: 0.044, perto: 60, cabe: 90 }, { nome: 'árvore 3 de 16 m', forma: 17, parte: 0.037, perto: 60, cabe: 90 },
    { nome: 'árvore 2 de 16 m', forma: 14, parte: 0, perto: 60, cabe: 90 }, { nome: 'árvore 4 de 16 m', forma: 20, parte: 0, perto: 60, cabe: 90 },
  ];
  // quanto há de cada árvore de copa redonda nos bosques, e o tamanho de cada uma: o pinheiro varia de 0,90 a 1,06 da medida; a de copa redonda, de 0,70 a 1,30 (11 a 21 m), e a das calçadas e dos quintais da cidade, de 0,42 a 0,70 (7 a 11 m)
  const FOLHAS = [0.30, 0.24, 0.23, 0.23], ate6 = 6, tamDe = (t, q) => (t < 4 ? 0.90 + q * 0.0052 : q < 8 ? 0.42 + q * 0.04 : 0.70 + (q - 8) * 0.0261);
  // as oito pontas do pé de cada tronco, que ficam enterradas: para o lado, para baixo e para a frente (m). Saem das árvores de arvores.js, e o confere_mata.js acusa se elas mudarem
  const PES = [
    [1.098, -0.482, -0.008, 0.542, -0.478, -0.546, 0.005, -0.474, -1.08, -0.677, -0.488, -0.691, -0.799, -0.501, -0.009, -0.8, -0.515, 0.796, 0.005, -0.507, 0.817, 0.665, -0.498, 0.651],
    [0.582, -0.387, 0.006, 0.588, -0.396, -0.577, 0.005, -0.403, -0.603, -0.466, -0.407, -0.465, -0.797, -0.404, 0.006, -0.386, -0.393, 0.397, 0.005, -0.382, 0.775, 0.509, -0.38, 0.51],
    [0.509, -0.292, 0.004, 0.367, -0.299, -0.359, 0.005, -0.305, -0.38, -0.39, -0.311, -0.391, -0.436, -0.307, 0.004, -0.301, -0.301, 0.309, 0.005, -0.293, 0.565, 0.278, -0.292, 0.277],
    [0.273, -0.197, -0.003, 0.27, -0.193, -0.27, 0.002, -0.196, -0.273, -0.221, -0.199, -0.227, -0.357, -0.204, -0.003, -0.176, -0.205, 0.175, 0.002, -0.206, 0.357, 0.224, -0.201, 0.219],
    [0.405, -0.336, -0.019, 0.276, -0.313, -0.31, -0.015, -0.284, -0.579, -0.268, -0.289, -0.271, -0.511, -0.291, -0.017, -0.372, -0.318, 0.339, -0.015, -0.335, 0.336, 0.379, -0.357, 0.375],
    [0.534, -0.274, 0.006, 0.285, -0.301, -0.25, 0.029, -0.33, -0.563, -0.267, -0.352, -0.291, -0.393, -0.359, 0.007, -0.371, -0.349, 0.409, 0.029, -0.314, 0.368, 0.388, -0.281, 0.366],
  ];
  PES.push(PES[4], PES[5]);          // (os outros dois modelos têm o pé do mesmo tamanho)
  TIPOS.forEach((t, k) => { const P = PES[k]; t.raio = 0; t.fundo = 9; for (let i = 0; i < 24; i += 3) { t.raio = Math.max(t.raio, Math.hypot(P[i], P[i + 2])); t.fundo = Math.min(t.fundo, -P[i + 1]); } });
  // GRUPOS: passo = um grupo a cada tantos metros; largo = largura da foto; de/ate = entre que distâncias aparece; N = quantos por lado na quadra
  const A = { TIPOS, ATE_FOTO: 400, ATE_MEIO: 1000, ateFolha: (leve) => (leve ? 2200 : 2800), N_PERTO: 20, N_MEIO: 40, N_FOLHA: 80, PARTE_FOLHA: [0.45, 0.62], GRUPOS: [{ passo: 38.4, largo: 57.6, de: 1000, ate: 4600, N: 48 }, { passo: 76.8, largo: 115.2, de: 4600, ate: 12000, N: 48 }], pronto: false, carga: null };
  const sorte = (x, y, k) => { let h = Math.imul(x + 7919 * k, 374761393) ^ Math.imul(y + 104729 * k, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const roda = (v, n) => ((v % n) + n) % n, chave = (i, j) => (i + 4096) * 8192 + j + 4096;
  A.carregar = (THREE) => A.carga || (A.carga = Promise.all([
    fetch(PASTA + 'mata_fotos.json?' + V).then((r) => r.json()), ...['mata_fotos', 'arvores_altas', 'mata_grupos'].map((n) => new THREE.TextureLoader().loadAsync(PASTA + 'texturas/' + n + '.webp?' + V)),
  ]).then(([dado, fotos, folhas, grupos]) => { for (const t of [fotos, folhas, grupos]) t.anisotropy = 4; Object.assign(A, { pronto: true, dado, fotos, folhas, grupos }); return A; }));

  // ---------- quem planta ----------
  // A árvore de um lugar da grade, se houver uma ali. Ocupa quatro números: x, altura, z (a partir do meio da quadra) e um código: vez x 65536 + fechada x 8192 + tipo x 1024 + tamanho x 32 + rumo
  // (negativo = espelhada). A mesma árvore sai igual na quadra pequena e na grande.
  let lo = 0, hi = 0;
  // as alturas do chão desenhado, guardadas enquanto uma quadra é plantada: as árvores vizinhas pedem quase sempre as mesmas
  let guarda = null, gx = 0, gz = 0, GN = 0, GP = 6;
  const alturaGuardada = (x, z) => { const p = (Math.round(z / GP) - gz) * GN + Math.round(x / GP) - gx; let v = guarda[p]; if (v !== v) v = guarda[p] = window.RELEVO.altura(x, z); return v; };
  // Quanto a árvore entra no chão: 30 cm, e na ladeira o que for preciso para as oito pontas do pé ficarem enterradas (senão o lado de baixo do tronco fica no ar)
  function entra(x, z, y, P, T, g, esp) { const c = Math.cos(g) * T, s = Math.sin(g) * T; let m = 0.3; for (let k = 0; k < 24; k += 3) { const a = P[k] * esp, b = P[k + 2], q = y + P[k + 1] * T - window.RELEVO.malha(x + a * c + b * s, z + b * c - a * s, alturaGuardada) + 0.01; if (q > m) m = q; } return m; }
  function arvoreEm(gi, gj, cx, cz, v, e, vez, exata, soFolha) {
    const R = window.RELEVO, a = roda(gi, NC), b = roda(gj, NC), x = (gi + 0.5 + (sorte(a, b, 1) - 0.5) * 0.72) * PASSO, z = (gj + 0.5 + (sorte(a, b, 2) - 0.5) * 0.72) * PASSO, m = R.mata(x, z);
    let s = sorte(a, b, 4), t = 0, fech = m, baixa = false;
    if (m >= 0.10 + 0.72 * sorte(a, b, 3)) {
      if (soFolha) return false;
      if (R.urbe && R.urbe.naPista(x, z)) return false;          // nenhum pinheiro em cima das pistas dos hangares
      // na beirada da mata há mais árvores baixas (e no meio um pouco menos): no total, 70% são o pinheiro de 50 m
      const beira = Math.max(0, 1 - m) * 0.55; s = s * (1 - beira) + beira * (s < 0.5 ? s : 1 - (1 - s) * 0.4);
      while (t < ate6 - 1 && s >= TIPOS[t].parte) { s -= TIPOS[t].parte; t++; }
    } else {
      // os bosques, as cercas vivas das lavouras e as árvores da cidade: só de copa redonda
      fech = R.folha ? R.folha(x, z, sorte(a, b, 9)) : 0; if (fech < 0) { baixa = true; fech = -fech; } if (fech < 0.06 + 0.80 * sorte(a, b, 8)) return false;
      t = 4; while (t < 7 && s >= FOLHAS[t - 4]) { s -= FOLHAS[t - 4]; t++; }
    }
    const h = sorte(a, b, 5), tam = t < 4 ? Math.floor(sorte(a, b, 6) * 32) : baixa ? Math.floor(sorte(a, b, 6) * 8) : 8 + Math.floor(sorte(a, b, 6) * 24), rumo = Math.floor(h * 32), cod = vez * 65536 + Math.round(Math.min(1, baixa ? 0.2 : fech) * 7) * 8192 + t * 1024 + tam * 32 + rumo, T = tamDe(t, tam), esp = (h * 64) % 2 < 1 ? 1 : -1;
    let y; if (exata) { y = R.malha(x, z, alturaGuardada); y -= entra(x, z, y, PES[t], T, rumo * 0.1963495, esp); }
    else { const g = R.inclina(x, z); y = R.altura(x, z) - Math.max(0.3, (TIPOS[t].raio * Math.sqrt(g[0] * g[0] + g[1] * g[1]) - TIPOS[t].fundo) * T); }          // (de longe basta a inclinação do lugar)
    v[e] = x - cx; v[e + 1] = y; v[e + 2] = z - cz; v[e + 3] = esp * cod; if (y < lo) lo = y; if (y > hi) hi = y; return true;
  }
  const temMata = (cx, cz, r) => { const R = window.RELEVO; for (let a = -r; a <= r; a += 24) for (let b = -r; b <= r; b += 24) if (R.mata(cx + a, cz + b) > 0 || (R.temFolha && R.temFolha(cx + a, cz + b))) return true; return false; };
  // A batida do avião: o ponto (x, y, z) está dentro de uma árvore? O pinheiro é um cone; a de copa redonda, um rolo. Só olha os nove lugares da grade em volta (acrescentado pelo jogo, 29/12/2026)
  const uma = new Float32Array(4), COPA = [6.4, 5.5, 4.6, 3.6, 5.8, 4.9, 5.6, 5.6], ALTO = [50.7, 40.6, 30.4, 20.3, 16, 16, 16, 16];
  A.bate = (x, y, z) => {
    const gi = Math.floor(x / PASSO), gj = Math.floor(z / PASSO);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      if (!arvoreEm(gi + a, gj + b, x, z, uma, 0, 0, false)) continue;
      const c = Math.abs(uma[3]), t = (c >> 10) & 7, T = tamDe(t, (c >> 5) & 31), h = (y - uma[1]) / (ALTO[t] * T); if (h < 0 || h > 1) continue;
      const r = t < 4 ? 0.8 + COPA[t] * T * 0.75 * (1 - h) : COPA[t] * T * 0.7; if (uma[0] * uma[0] + uma[2] * uma[2] < r * r) return true;
    }
    return false;
  };
  // uma quadra de perto (192 m), com todas as árvores
  A.plantar = (bi, bj, saida) => {
    const N = A.N_PERTO, T = N * PASSO, cx = (bi + 0.5) * T, cz = (bj + 0.5) * T; let n = 0; if (!temMata(cx, cz, T / 2)) return { n: 0, lo: 0, hi: 0 }; lo = 1e9; hi = -1e9;
    GP = window.RELEVO.quadradinho; GN = Math.ceil(T / GP) + 5; gx = Math.floor(bi * T / GP) - 2; gz = Math.floor(bj * T / GP) - 2; if (!guarda || guarda.length !== GN * GN) guarda = new Float32Array(GN * GN); guarda.fill(NaN);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (arvoreEm(bi * N + i, bj * N + j, cx, cz, saida, 4 * n, 0, true)) n++;
    return n ? { n, lo, hi } : { n: 0, lo: 0, hi: 0 };
  };
  // quantas das árvores da quadra ainda aparecem a d metros: na camada do meio, de todas a 400 m até metade a 1.000 m; na de longe, de todas as que ela planta a 1.000 m até metade no fim. (as árvores das ruas e dos quintais ficam sempre)
  A.ficam = (camada, d, fim) => (camada === 1 ? 1 - 0.50 * Math.min(1, Math.max(0, (d - 400) / 600)) : 1 - 0.50 * Math.min(1, Math.max(0, (d - 1000) / (fim - 1000))));
  A.embaralha = (v, n) => {
    let s = 20261230; for (let k = n - 1; k > 0; k--) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; const e = (s >>> 7) % (k + 1); if (e === k) continue; for (let c = 0; c < 4; c++) { const q = v[4 * k + c]; v[4 * k + c] = v[4 * e + c]; v[4 * e + c] = q; } }
    let ruas = 0; for (let k = 0; k < n; k++) { const c = v[4 * k + 3], a = Math.abs(c) % 65536, rua = ((a >> 10) & 7) > 3 && ((a >> 5) & 31) < 8; if (rua) ruas++; v[4 * k + 3] = (c < 0 ? -1 : 1) * (a + 65536 * (rua ? 0 : Math.floor(k * 255 / n))); } return ruas;
  };
  // uma quadra de N x N lugares vista de longe
  A.plantarLonge = (bi, bj, N, saida) => {
    const T = N * PASSO, cx = (bi + 0.5) * T, cz = (bj + 0.5) * T; let n = 0; if (!temMata(cx, cz, T / 2)) return { n: 0, lo: 0, hi: 0 }; lo = 1e9; hi = -1e9;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (arvoreEm(bi * N + i, bj * N + j, cx, cz, saida, 4 * n, 0, false)) n++;
    return n ? { n, lo, hi } : { n: 0, lo: 0, hi: 0 };
  };
  // As árvores de copa redonda de uma quadra grande (768 m), para longe: umas linhas por quadro, para não engasgar. O: { i, j, l (linha em que parou), n, lo, hi, v (os números), cabe }; devolve true quando acabou
  A.plantarFolhas = (O, linhas) => {
    const N = A.N_FOLHA, T = N * PASSO, cx = (O.i + 0.5) * T, cz = (O.j + 0.5) * T, R = window.RELEVO, parte = A.PARTE_FOLHA[R.urbe && R.urbe.naBorda(cx, cz) ? 1 : 0];          // (no bosque fechado 45% delas já fecham a mata; na cidade, onde são poucas, vão mais)
    if (!O.l) { let ha = false; for (let a = -T / 2; a <= T / 2 && !ha; a += 24) for (let b = -T / 2; b <= T / 2; b += 24) if (R.temFolha && R.temFolha(cx + a, cz + b)) { ha = true; break; } if (!ha) { O.l = N; return true; } }
    lo = O.lo; hi = O.hi; for (let q = 0; q < linhas && O.l < N; q++, O.l++) for (let i = 0; i < N; i++) { const gi = O.i * N + i, gj = O.j * N + O.l; if (O.n < O.cabe && sorte(roda(gi, NC), roda(gj, NC), 23) < parte && arvoreEm(gi, gj, cx, cz, O.v, 4 * O.n, 0, false, true)) O.n++; }
    O.lo = lo; O.hi = hi; return O.l >= N;
  };
  // Uma quadra de N x N grupos de árvores, para longe. Cada grupo é uma foto em pé, de "largo" metros, que acompanha a ladeira: no morro ela fica atravessada na descida (é o lado que se vê do vale),
  // no plano cada uma está virada para um lado. saida: x, altura do lado esquerdo, z e um código (foto + 16 x tinta + 128 x direção, negativo = espelhada); sobe: quanto o outro lado é mais alto
  // (O: a obra de uma quadra feita aos poucos, "linhas" de cada vez; sem ela, a quadra sai inteira)
  A.plantarGrupos = (bi, bj, G, saida, sobe, O, linhas) => {
    const R = window.RELEVO, { passo, largo, N } = G, T = N * passo, cx = (bi + 0.5) * T, cz = (bj + 0.5) * T, NG = Math.round(L / passo), meio = largo / 2, ate = O ? Math.min(N, O.l + linhas) : N; let n = O ? O.n : 0; lo = O ? O.lo : 1e9; hi = O ? O.hi : -1e9;
    for (let j = O ? O.l : 0; j < ate; j++) for (let i = 0; i < N; i++) {
      const gi = bi * N + i, gj = bj * N + j, a = roda(gi, NG), b = roda(gj, NG), x = (gi + 0.5 + (sorte(a, b, 41) - 0.5) * 0.8) * passo, z = (gj + 0.5 + (sorte(a, b, 42) - 0.5) * 0.8) * passo, m = R.mata(x, z), f = m < 0.45 && R.matinha ? R.matinha(x, z) : 0; if ((m < 0.18 && f < 0.18) || (m >= 0.18 && R.urbe && R.urbe.naPista(x, z))) continue;
      const g = R.inclina(x, z), s = Math.sqrt(g[0] * g[0] + g[1] * g[1]), q = sorte(a, b, 43); let ang = s > 0.10 ? Math.atan2(g[0], -g[1]) + (q - 0.5) * 1.0 : q * Math.PI; ang = roda(Math.round(ang / Math.PI * 64), 64);
      const c = Math.cos(ang * Math.PI / 64) * meio, d = Math.sin(ang * Math.PI / 64) * meio, folha = f > m, de = folha ? R.matinha : R.mata, cheio = (2 * (folha ? f : m) + de(x - c, z - d) + de(x + c, z + d)) / 4; if (cheio < 0.16) continue;
      const v = sorte(a, b, 44), qual = folha ? (cheio > 0.60 ? 10 + Math.floor(v * 3) : cheio > 0.36 ? 13 : 14) : cheio > 0.60 ? Math.floor(v * 4) : cheio > 0.36 ? 4 + Math.floor(v * 3) : 7 + Math.floor(v * 3);
      const y0 = R.alturaLonge(x - c, z - d) - 1.5 - 3 * s, y1 = R.alturaLonge(x + c, z + d) - 1.5 - 3 * s;
      saida[4 * n] = x - cx; saida[4 * n + 1] = y0; saida[4 * n + 2] = z - cz; saida[4 * n + 3] = (v * 64 % 2 < 1 ? 1 : -1) * (qual + 16 * Math.floor(sorte(a, b, 45) * 8) + 128 * ang + 0.25); sobe[n++] = y1 - y0; lo = Math.min(lo, y0, y1); hi = Math.max(hi, y0, y1);
    }
    if (O) { O.l = ate; O.n = n; O.lo = lo; O.hi = hi; return ate >= N; }
    return n ? { n, lo, hi } : { n: 0, lo: 0, hi: 0 };
  };

  A.criar = (o) => {
    const { THREE, ARVORES, uniSombra, GLSL_SOMBRA, solDir, corSol, luzRelevo, normais } = o, D = A.dado, grupo = new THREE.Group(), FOLHA = A.ateFolha(!!o.leve), FORMAS = ARVORES.VERDE.formas, V4 = (n, f) => Array.from({ length: n }, (_, k) => new THREE.Vector4(...f(k)));
    const fotoDe = (k, v) => D.fotos.find((f) => f.tipo === k && f.vista === v), NT = TIPOS.length, m1 = (v) => v.toFixed(1);
    const uniforms = Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), uniSombra, {
      luzRelevo: { value: luzRelevo }, normais: { value: normais }, solDir: { value: solDir }, corSol: { value: corSol },
      medida: { value: V4(NT, (k) => { const f = fotoDe(k, 0); return [f.L, f.y0, f.y1, FORMAS[TIPOS[k].forma].larga]; }) }, tons: { value: V4(NT, (k) => [...FORMAS[TIPOS[k].forma].tom, TIPOS[k].perto]) },
    });
    for (const k of ['horizonte', 'ar']) if (THREE.UniformsLib.fog[k]) uniforms[k] = THREE.UniformsLib.fog[k];
    const GLSL_LUZ = `
      uniform sampler2D luzRelevo; uniform sampler2D normais; uniform vec3 solDir; uniform vec3 corSol;
      // a mesma luz do morro: a sombra das montanhas e das nuvens e o céu que cada lugar enxerga. direto: quanto do sol bate (1 = como num chão plano)
      vec3 luzArvore(vec3 p, float direto) {
        vec4 q = textureLod(luzRelevo, p.xz / ${L}.0 + 0.5, 1.0); float aberto = q.r * 1.275, s = q.g;
        if (nuvensInfo.z > 0.0) s *= 1.0 - nuvensInfo.z * textureLod(mapaNuvens, (p.xz - nuvensSol.xy * p.y - nuvensInfo.xy) / nuvensSol.z, 0.0).r;
        vec3 m = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite);
        return (m * (0.30 + 0.70 * aberto) + (vec3(1.0) - m) * corSol * (max(direto, 0.0) * s)) * luzChao + clarao(p) * 0.5;
      }
      // quanto o lado do morro onde a árvore está fica virado para o sol (1 = como no plano): de longe, o lado da sombra é mais escuro, igual ao da mata pintada no chão
      float encosta(vec3 p) { vec2 n = (textureLod(normais, p.xz / ${L}.0 + 0.5, 1.0).rg * 255.0 - 128.0) / 127.0; return (0.34 + max(dot(vec3(n.x, sqrt(max(0.03, 1.0 - dot(n, n))), n.y), solDir), 0.0)) / (0.34 + max(solDir.y, 0.0)); }`;
    const GLSL_INST = `
      attribute vec4 inst;
      uniform vec4 medida[${NT}]; uniform vec4 tons[${NT}];
      float vez, fechada, tipo, tam, giro, esp, acaso;
      void decifra() {
        float c = abs(inst.w); vez = floor(c / 65536.0); c -= vez * 65536.0; vez /= 256.0; fechada = floor(c / 8192.0); c -= fechada * 8192.0; fechada /= 7.0; tipo = floor(c / 1024.0); c -= tipo * 1024.0;
        float t = floor(c / 32.0), g = c - t * 32.0; giro = g * 0.1963495; tam = tipo < 3.5 ? 0.90 + t * 0.0052 : t < 7.5 ? 0.42 + t * 0.04 : 0.70 + (t - 8.0) * 0.0261; esp = inst.w < 0.0 ? -1.0 : 1.0; acaso = fract(t * 0.6180340 + g * 0.3819660);
      }
      vec3 virado(vec3 q) { float c = cos(giro), s = sin(giro); q.x *= esp; return vec3(q.x * c + q.z * s, q.y, q.z * c - q.x * s); }
      vec3 tomDela() { return tons[int(tipo)].rgb * mix(vec3(0.88, 0.93, 0.95), vec3(1.12, 1.07, 0.98), acaso); }`;
    const GLSL_GRAO = 'float grao() { return fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); }';
    // no meio da mata, embaixo é escuro: a luz fica nas copas
    const GLSL_FUNDO = 'float fundo(float y, float alta) { return mix(0.60, 1.0, smoothstep(0.05, 0.80, y / alta)); }';
    // as fotos da árvore, em três distâncias (camada 0, 1 e 2)
    const matFoto = (camada) => new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, defines: { CAMADA: camada },
      uniforms: Object.assign({}, uniforms, { fotos: { value: A.fotos }, fotoUV: { value: V4(NT * 4, (k) => { const v = k & 3, f = fotoDe(k >> 2, camada && v === 2 ? 1 : v); return f.uv; }) } }), vertexShader: `
      attribute vec3 carta;       // de lado (-1 a 1), de baixo para cima (0 a 1), qual das quatro fotos (3 = a deitada)
      uniform vec4 fotoUV[${NT * 4}];
      varying vec2 vUv; varying vec3 vLuz; varying vec4 vJeito; varying float vAlta;
      const float FOTO = ${m1(A.ATE_FOTO)}, MEIO = ${m1(A.ATE_MEIO)}, FOLHA = ${m1(FOLHA)};
      ${GLSL_SOMBRA} ${GLSL_LUZ} ${GLSL_INST}
      #include <fog_pars_vertex>
      void main() {
        decifra(); vec3 pe = inst.xyz + modelMatrix[3].xyz; vec4 M = medida[int(tipo)]; vec3 olha = cameraPosition - pe - vec3(0.0, (M.y + M.z) * 0.5 * tam, 0.0);
        float d = length(olha), P = tons[int(tipo)].w, largo = 1.0, some;
        #if CAMADA == 0
          some = smoothstep(P * 0.82, P, d) * (1.0 - smoothstep(FOTO * 0.84, FOTO, d));
        #elif CAMADA == 2
          some = smoothstep(MEIO * 0.84, MEIO, d) * (1.0 - smoothstep(FOLHA * 0.84, FOLHA, d)); largo = 1.20 + 0.25 * smoothstep(MEIO, FOLHA, d); some *= 1.0 - smoothstep(-0.07, 0.0, vez - 1.0 + 0.50 * clamp((d - 1000.0) / (FOLHA - 1000.0), 0.0, 1.0));
        #else
          some = smoothstep(FOTO * 0.84, FOTO, d) * (1.0 - smoothstep(MEIO * 0.84, MEIO, d)); largo = 1.0 + 0.30 * smoothstep(FOTO, MEIO, d); some *= 1.0 - smoothstep(-0.07, 0.0, vez - 1.0 + 0.50 * clamp((d - 400.0) / 600.0, 0.0, 1.0));
        #endif
        if (carta.z > 2.5) some *= smoothstep(CAMADA > 0 ? 0.24 : 0.08, CAMADA > 0 ? 0.40 : 0.25, olha.y / d);            // (a foto deitada, vista de lado, seria só um risco)
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = vec2(0.0); vLuz = vec3(0.0); vJeito = vec4(0.0); vAlta = tipo < 3.5 ? 40.0 : 13.0;
        if (some > 0.0) {
          float a = carta.z * (CAMADA > 0 ? 1.5707963 : 1.0471976), c = cos(a), s = -sin(a), y = carta.z > 2.5 ? M.w + 0.02 * M.z : mix(M.y, M.z, carta.y); vec2 k = carta.z > 2.5 ? vec2(carta.x, 1.0 - 2.0 * carta.y) : vec2(c, s) * carta.x;
          vec3 n = virado(normalize(carta.z > 2.5 ? vec3(k.x, 0.7, k.y) : vec3(k.x * 1.3, carta.y > 0.5 ? 1.6 : -0.5, k.y * 1.3))), p = pe + virado(vec3(k.x * M.x * largo, y, k.y * M.x * largo)) * tam;
          vec4 U = fotoUV[int(tipo * 4.0 + carta.z)]; vUv = mix(U.xy, U.zw, vec2(carta.x * 0.5 + 0.5, carta.y));
          vLuz = luzArvore(p, (0.96 + 0.62 * dot(n, solDir)) * mix(1.0, encosta(pe), smoothstep(200.0, 900.0, d))) * tomDela();
          vJeito = vec4(some, mix(0.42, 0.24, smoothstep(P, FOTO * 1.5, d)), y * tam, fechada);
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      }`, fragmentShader: `
      uniform sampler2D fotos;
      varying vec2 vUv; varying vec3 vLuz; varying vec4 vJeito; varying float vAlta;        // quanto aparece, o corte da beirada, a altura (m), quanto a mata é fechada; a altura em que ela deixa de ser escura
      ${GLSL_GRAO} ${GLSL_FUNDO}
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(fotos, vUv);
        if (t.a < vJeito.y || grao() >= vJeito.x) discard;
        gl_FragColor = vec4(t.rgb * vLuz * mix(1.0, fundo(vJeito.z, vAlta), vJeito.w), 1.0);
        #include <fog_fragment>
      }` });
    // os grupos de árvores: uma foto em pé para cada um, com as pontas de baixo presas na ladeira
    const matGrupo = (G, k) => new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: Object.assign({}, uniforms, { fotos: { value: A.grupos }, grupoUV: { value: V4(16, (q) => (D.grupos[q] || D.grupos[0]).uv) } }), vertexShader: `
      attribute vec3 carta; attribute vec4 inst; attribute float sobe;
      uniform vec4 grupoUV[16];
      varying vec2 vUv; varying vec3 vLuz; varying vec2 vJeito;
      const float DE = ${m1(G.de)}, ATE = ${m1(G.ate)}, MEIA = ${m1(G.largo / 2)}, DE_FOLHA = ${m1(k ? G.de : FOLHA)};
      ${GLSL_SOMBRA} ${GLSL_LUZ}
      #include <fog_pars_vertex>
      void main() {
        float c = floor(abs(inst.w)), qual = mod(c, 16.0); c = floor(c / 16.0); float tinta = mod(c, 8.0) / 7.0, ang = floor(c / 8.0) * 0.04908739, alto = qual > 9.5 ? ${m1(D.grupos[10].y1)} : ${m1(D.grupos[0].y1)};
        vec3 pe = inst.xyz + modelMatrix[3].xyz; pe.y += 0.5 * sobe; vec3 olha = cameraPosition - pe; float d = length(olha), de = qual > 9.5 ? DE_FOLHA : DE, some = smoothstep(de * 0.84, de, d) * (1.0 - smoothstep(ATE * ${k ? '0.72' : '0.86'}, ATE, d));
        vec2 u = vec2(cos(ang), sin(ang)); vec3 lado = vec3(-u.y, 0.0, u.x); float f = dot(normalize(olha.xz + 1e-4), lado.xz); if (f < 0.0) { lado = -lado; f = -f; }
        some *= smoothstep(0.06, 0.24, f);                                                     // (de quina ela seria só um risco)
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = vec2(0.0); vLuz = vec3(0.0); vJeito = vec2(0.0);
        if (some > 0.0) {
          vec3 p = pe + vec3(u.x * carta.x * MEIA, 0.5 * sobe * carta.x + alto * carta.y, u.y * carta.x * MEIA), n = normalize(vec3(lado.x * 0.8, carta.y > 0.5 ? 1.5 : 0.1, lado.z * 0.8)); bool folha = qual > 9.5;
          ${k ? '' : 'p.xz += lado.xz * ((0.5 - abs(carta.x)) * MEIA * 0.95 * (fract(c * 0.618) < 0.5 ? 1.0 : -1.0));'}
          vec4 U = grupoUV[int(qual)]; vUv = mix(U.xy, U.zw, vec2(carta.x * (inst.w < 0.0 ? -0.5 : 0.5) + 0.5, carta.y));
          vLuz = luzArvore(p, (0.96 + 0.62 * dot(n, solDir)) * encosta(pe)) * (folha ? mix(vec3(0.74, 0.86, 0.82), vec3(0.94, 0.94, 0.84), tinta) : mix(vec3(0.86, 0.93, 0.95), vec3(1.16, 1.09, 0.98), tinta)) * ${k ? '1.0' : 'mix(1.12, 1.0, smoothstep(DE, DE * 2.0, d))'};
          vJeito = vec2(some, mix(0.42, 0.26, smoothstep(DE, ATE, d)));
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      }`, fragmentShader: `
      uniform sampler2D fotos;
      varying vec2 vUv; varying vec3 vLuz; varying vec2 vJeito;
      ${GLSL_GRAO}
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(fotos, vUv);
        if (t.a < vJeito.y || grao() >= vJeito.x) discard;
        gl_FragColor = vec4(t.rgb * vLuz, 1.0);
        #include <fog_fragment>
      }` });
    // a árvore em 3D
    const matPerto = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: Object.assign({}, uniforms, { folhas: { value: A.folhas } }), vertexShader: `
      attribute float ao; attribute vec3 plano;       // plano: para que lado a folhagem dá (zero no tronco)
      varying vec2 vUv; varying vec3 vLuz; varying vec4 vJeito;
      ${GLSL_SOMBRA} ${GLSL_LUZ} ${GLSL_INST} ${ARVORES.GLSL} ${GLSL_FUNDO}
      #include <fog_pars_vertex>
      void main() {
        decifra(); vec3 pe = inst.xyz; vec4 M = medida[int(tipo)];
        float d = distance(pe + vec3(0.0, (M.y + M.z) * 0.5 * tam, 0.0), cameraPosition), P = tons[int(tipo)].w, foi = smoothstep(P * 0.82, P, d);
        vec3 p = pe + virado(position) * tam, n = virado(normal); vUv = uv;
        float frente = mix(dePerfil(virado(plano), p), 1.0, smoothstep(P * 0.45, P * 0.9, d)) * doAlto(plano, normalize(cameraPosition - p));
        if (dot(plano, plano) > 0.0) frente *= smoothstep(1.5, 6.5, distance(p, cameraPosition));          // (a folhagem colada na câmera se abre: não tapa a tela)
        vLuz = luzArvore(p, 0.92 + 0.57 * dot(n, solDir)) * ao * (dot(plano, plano) > 0.0 ? tomDela() : vec3(1.0)) * mix(1.0, fundo(position.y * tam, tipo < 3.5 ? 40.0 : 13.0), fechada);
        vJeito = vec4(foi, frente, mix(0.45, 0.30, smoothstep(P * 0.3, P, d)), 0.0);
        vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = foi < 1.0 ? projectionMatrix * mvPosition : vec4(2.0, 2.0, 2.0, 1.0);
        #include <fog_vertex>
      }`, fragmentShader: `
      uniform sampler2D folhas;
      varying vec2 vUv; varying vec3 vLuz; varying vec4 vJeito;
      ${GLSL_GRAO} ${ARVORES.RECORTA}
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(folhas, vUv);
        if (some(t, vJeito.y, vJeito.z) || grao() < vJeito.x) discard;
        gl_FragColor = vec4(t.rgb * vLuz, 1.0);
        #include <fog_fragment>
      }` });

    // ---------- as peças ----------
    // (o three.js pede "position"; aqui quem vale é "carta")
    const cartas = (quais) => { const c = [], ind = []; quais.forEach((q, k) => { c.push(-1, 0, q, 1, 0, q, 1, 1, q, -1, 1, q); ind.push(4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3); }); return { pos: new THREE.Float32BufferAttribute(new Float32Array(quais.length * 12), 3), carta: new THREE.Float32BufferAttribute(c, 3), ind: new THREE.Uint16BufferAttribute(ind, 1) }; };
    // Os blocos em uso, por lugar; os que ficam para trás voltam para a fila e são plantados de novo na frente. desde: antes disso a camada não aparece; ate: depois disso também não
    function camada(k, N, limite, quais, desde, ate, folga) {
      const c = cartas(quais), mat = matFoto(k), cabe = Math.ceil(N * N * Math.min(1, limite * 1.12));
      const novo = () => {
        const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', c.pos); g.setAttribute('carta', c.carta); g.setIndex(c.ind); const a = new THREE.InstancedBufferAttribute(new Float32Array(cabe * 4), 4); g.setAttribute('inst', a);
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.visible = m.frustumCulled = false; m.renderOrder = 0.12 + 0.01 * k; grupo.add(m); return { m, a, n: 0 };
      };
      return { T: N * PASSO, novo, desde, ate, folga, sobra: 14, cartas: quais.length, deitada: quais.includes(3), usados: new Map(), livres: [], planta: k ? (b, i, j) => A.plantarLonge(i, j, N, b.a.array) : (b, i, j) => A.plantar(i, j, b.a.array) };
    }
    const perto = camada(0, A.N_PERTO, 1, [0, 1, 2, 3], 0, A.ATE_FOTO, 60), meio = camada(1, A.N_MEIO, 1, [0, 1, 3], A.ATE_FOTO * 0.84, A.ATE_MEIO, 120), folhas = camada(2, A.N_FOLHA, 0.62, [0, 1], A.ATE_MEIO * 0.84, FOLHA, 320); folhas.aosPoucos = true; folhas.obra = null; folhas.vai = A.plantarFolhas; meio.rala = 1; folhas.rala = 2;
    const dobrada = { pos: new THREE.Float32BufferAttribute(new Float32Array(18), 3), carta: new THREE.Float32BufferAttribute([-1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 1, 0, 0, 1, 0, 1, 1, 0], 3), ind: new THREE.Uint16BufferAttribute([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4], 1) }, reta = cartas([0]), grupos = A.GRUPOS.map((G, k) => {
      const carta1 = k ? reta : dobrada;
      const mat = matGrupo(G, k), cabe = G.N * G.N, novo = () => {
        const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', carta1.pos); g.setAttribute('carta', carta1.carta); g.setIndex(carta1.ind); const a = new THREE.InstancedBufferAttribute(new Float32Array(cabe * 4), 4), s = new THREE.InstancedBufferAttribute(new Float32Array(cabe), 1); g.setAttribute('inst', a); g.setAttribute('sobe', s);
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.visible = m.frustumCulled = false; m.renderOrder = 0.15 + 0.01 * k; grupo.add(m); return { m, a, s, ate: null, n: 0 };
      };
      return { T: G.N * G.passo, novo, desde: G.de * 0.84, ate: G.ate, folga: k ? 700 : 260, sobra: G.largo * 0.75, cartas: 1, deitada: false, aosPoucos: true, obra: null, vai: (O, l) => A.plantarGrupos(O.i, O.j, G, O.v, O.b.s.array, O, l), usados: new Map(), livres: [], planta: null };
    });
    const planos = new THREE.Frustum(), tela = new THREE.Matrix4(), bola = new THREE.Sphere(), caixa = new THREE.Box3();
    function arruma(C, p, quantos) {
      const T = C.T, R = C.ate + C.folga, i0 = Math.floor((p.x - R) / T), i1 = Math.floor((p.x + R) / T), j0 = Math.floor((p.z - R) / T), j1 = Math.floor((p.z + R) / T), falta = [];
      const dist = (i, j) => Math.hypot(Math.max(i * T - p.x, 0, p.x - (i + 1) * T), Math.max(j * T - p.z, 0, p.z - (j + 1) * T)), fundo = (i, j) => Math.hypot(Math.max(Math.abs(i * T - p.x), Math.abs((i + 1) * T - p.x)), Math.max(Math.abs(j * T - p.z), Math.abs((j + 1) * T - p.z))), saiu = (b) => dist(b.i, b.j) > R + T * 0.5;
      let algum = false; for (const b of C.usados.values()) if (saiu(b)) { algum = true; break; }
      if (algum) { const ficam = new Map(); for (const [q, b] of C.usados) { if (saiu(b)) { b.m.visible = false; C.livres.push(b); } else ficam.set(q, b); } C.usados = ficam; }
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = dist(i, j); if (d < R && !C.usados.has(chave(i, j)) && !(C.obra && C.obra.i === i && C.obra.j === j)) falta.push([d, i, j]); }
      falta.sort((a, b) => a[0] - b[0]);
      const mostra = (b, i, j, r) => {
        const g = b.m.geometry, ruas = C.rala ? A.embaralha(b.a.array, r.n) : 0; Object.assign(b, { i, j, n: r.n, lo: r.lo, hi: r.hi, rala: !!C.rala && ruas < 0.08 * r.n }); C.usados.set(chave(i, j), b);
        g.instanceCount = r.n; b.m.position.set((i + 0.5) * T, 0, (j + 0.5) * T); b.a.needsUpdate = true; if (b.s) b.s.needsUpdate = true;
        g.boundingSphere.center.set(0, (r.lo + r.hi + 55) / 2, 0); g.boundingSphere.radius = Math.hypot(T * 0.7072 + 20, (r.hi - r.lo + 55) / 2);
      };
      if (C.aosPoucos) {          // (uma quadra grande de cada vez, "quantos" linhas dela por quadro)
        for (let l = quantos; l > 0;) {
          if (!C.obra) { if (!falta.length) break; const [, i, j] = falta.shift(), b = C.livres.pop() || C.novo(); C.obra = { i, j, l: 0, n: 0, lo: 1e9, hi: -1e9, b, v: b.a.array, cabe: b.a.count }; }
          const O = C.obra, antes = O.l, pronta = C.vai(O, l); l -= Math.max(1, O.l - antes); if (pronta) { C.obra = null; mostra(O.b, O.i, O.j, O.n ? { n: O.n, lo: O.lo, hi: O.hi } : { n: 0, lo: 0, hi: 0 }); }
        }
      } else for (const [, i, j] of falta.slice(0, quantos)) { const b = C.livres.pop() || C.novo(); mostra(b, i, j, C.planta(b, i, j)); }
      // o que está perto, alto ou longe demais nem vai para a placa de vídeo; e, das quadras de longe, só vão as árvores que ainda aparecem dali
      for (const b of C.usados.values()) {
        const d = Math.hypot(dist(b.i, b.j), Math.max(0, p.y - b.hi - 55)); let v = b.n > 0 && d < C.ate && Math.hypot(fundo(b.i, b.j) + 6, Math.max(p.y - b.lo, b.hi + 55 - p.y)) > C.desde;
        if (v) { const s = C.sobra; caixa.min.set(b.i * T - s, b.lo - 6, b.j * T - s); caixa.max.set((b.i + 1) * T + s, b.hi + 56, (b.j + 1) * T + s); v = planos.intersectsBox(caixa); }
        // (vista de lado, a foto deitada não aparece: nem vai)
        if (v && C.deitada) b.m.geometry.setDrawRange(0, 6 * (C.cartas - (p.y - b.lo - 8 < (C.rala ? 0.24 : 0.08) * dist(b.i, b.j) ? 1 : 0)));
        if (v && C.rala) b.m.geometry.instanceCount = b.rala ? Math.min(b.n, Math.ceil(b.n * A.ficam(C.rala, d, C.ate)) + 2) : b.n;
        b.m.visible = v;
      }
      return C.aosPoucos ? falta.length + (C.obra ? 1 : 0) : Math.max(0, falta.length - quantos);
    }
    // as árvores em 3D
    const medidas = TIPOS.map((t, k) => { const f = fotoDe(k, 0); return { meio: (f.y0 + f.y1) / 2, raio: Math.hypot(f.L * 1.3, f.y1 * 0.56) + 2, ate2: (t.perto + 0.5) ** 2 }; });
    const tresD = TIPOS.map((t) => { const geo = ARVORES.faz(THREE, FORMAS[t.forma], o.leve ? { lados: 6, galhos: 4, menores: 3 } : {}), g = new THREE.InstancedBufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.index); const a = new THREE.InstancedBufferAttribute(new Float32Array(t.cabe * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('inst', a); g.instanceCount = 0; const m = new THREE.Mesh(g, matPerto); m.frustumCulled = false; m.visible = false; m.renderOrder = 0.1; grupo.add(m); return { m, a, n: 0, faltou: 0, tri: geo.userData.triangulos || geo.index.count / 3 }; });
    const B1 = A.N_PERTO * PASSO;
    function escolhe3D(camera) {
      const p = camera.position; for (const t of tresD) t.n = t.faltou = 0;
      for (const b of perto.usados.values()) {
        if (!b.n) continue; const cx = b.m.position.x, cz = b.m.position.z, a = b.a.array; if (Math.max(Math.abs(cx - p.x), Math.abs(cz - p.z)) > B1 / 2 + 125 || p.y - b.hi > 170) continue;
        for (let k = 0; k < b.n; k++) {
          const cod = Math.abs(a[4 * k + 3]) % 8192, t = Math.floor(cod / 1024), F = medidas[t], T = tresD[t], meio = F.meio * tamDe(t, Math.floor((cod % 1024) / 32)), x = a[4 * k] + cx, y = a[4 * k + 1], z = a[4 * k + 2] + cz, dx = x - p.x, dy = y + meio - p.y, dz = z - p.z;
          if (dx * dx + dy * dy + dz * dz > F.ate2) continue; bola.center.set(x, y + meio, z); bola.radius = F.raio; if (!planos.intersectsSphere(bola)) continue; if (T.n >= TIPOS[t].cabe) { T.faltou++; continue; }
          const v = T.a.array, e = 4 * T.n++; v[e] = x; v[e + 1] = y; v[e + 2] = z; v[e + 3] = a[4 * k + 3];
        }
      }
      for (const t of tresD) { t.m.visible = t.n > 0; t.m.geometry.instanceCount = t.n; if (t.n) { t.a.updateRange.count = t.n * 4; t.a.needsUpdate = true; } }
    }
    const eu = {
      grupo, copa: D.copa, perto, meio, folhas, grupos, tresD, uniforms, faltam: 0, onde: null,
      atualizar(camera) {
        const p = camera.position, pulou = !eu.onde || Math.hypot(p.x - eu.onde.x, p.z - eu.onde.z) > 900;       // (pulou para outro lugar do mapa: planta tudo de uma vez)
        if (!eu.onde) eu.onde = new THREE.Vector3(); eu.onde.copy(p); planos.setFromProjectionMatrix(tela.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
                  // (tudo aos poucos: as quadras de perto uma por quadro; as grandes, umas linhas por quadro)
        eu.faltam = arruma(perto, p, pulou ? 1e9 : 2) + arruma(meio, p, pulou ? 1e9 : 1) + arruma(folhas, p, pulou ? 1e9 : 8) + arruma(grupos[0], p, pulou ? 1e9 : 5) + arruma(grupos[1], p, pulou ? 1e9 : 4);
        escolhe3D(camera);
      },
      conta() { const s = (C) => [...C.usados.values()].reduce((t, b) => t + (b.m.visible ? b.m.geometry.instanceCount : 0), 0); return { em3D: tresD.map((t) => t.n), tri3D: tresD.map((t) => t.tri), naoCoube: tresD.map((t) => t.faltou), fotos: s(perto), meio: s(meio), folhas: s(folhas), grupos: grupos.map(s), blocos: [perto.usados.size, meio.usados.size, folhas.usados.size, ...grupos.map((g) => g.usados.size)], faltam: eu.faltam }; },
    };
    return eu;
  };
  return A;
})();
