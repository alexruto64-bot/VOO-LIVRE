// A cidade do mapa novo: avenidas de 4 faixas no meio, ruas de 2 faixas no resto, bairros de casas, centro de prédios, parques, comércio e aeroporto. Tudo nosso: o traçado sai de conta (sempre o
// mesmo), as casas e os prédios são os do chat das construções. O chão (ruas, calçadas, lotes) é pintado pela placa de vídeo dentro do relevo.js, com a mesma conta daqui; aqui fica quem está onde.
//   CIDADE.em(x, z)       o que há no ponto (quadrão, quadra, rua, lote)
//   CIDADE.urbano(x, z)   1 = cidade, 0 = campo; CIDADE.folha(x, z, q)   árvores da cidade; CIDADE.raio(a, b)   o caminho de a até b encontra um prédio, uma casa ou um hangar? CIDADE.topo(x, z)   o prédio mais alto por perto
window.CIDADE = (() => {
  const PASTA = (((document.currentScript && document.currentScript.src) || '').split('?')[0]).replace(/[^/]*$/, ''), V = ((document.currentScript && document.currentScript.src) || '').split('?')[1] || '', L = 49152;
  // as linhas das ruas grandes (m a partir do meio da cidade), todas de 8 em 8 m: a placa de vídeo acha o quadrão com uma tabela
  const GX = [-7272, -6400, -5544, -4496, -3448, -2400, -1352, -304, 744, 1800, 2952, 4128, 5304, 6104, 6840], GZ = [-6360, -5208, -4104, -3000, -1800, -600, -120, 504, 1504, 2504, 3504, 4504, 5544, 6304];
  const NX = GX.length - 1, NZ = GZ.length - 1, MX = 7456, MZ = 6608, TX = 1864, TZ = 1652;          // (a tabela cobre de -7456 a 7456 e de -6608 a 6608)
  // o que é cada quadrão: . campo · c casas · h casas e prédios pequenos · s prédios pequenos · m prédios médios · C prédios grandes · P parque · g galpões e comércio · A aeroporto
  // (pedido de 30/12/2026: 60% de prédios grandes, 20% de médios, 13% de pequenos e 7% de casas; os grandes só no centro, os outros quase todos na beirada e uns poucos no meio, para ficar sortido)
  const MAPA = ['...csmmsc.....', '..smCCCCCmsmc.', '.cmPCCCCCCPCsc', 'smCCCCcCCCCCCm', 'mCCCCCCCCCCCCm', '.mCCCCCCCCsCCm', '.mCcCCPCCCCCCg', 'cmCCsCCCCCCCms', 'sCCCCCCCCcCCm.', '.mCPCCCCCCCPs.', '..mCCCCmCCCms.', '..ssAACCCCmc..', '....msshm.....'];
  const TIPO = { '.': 0, c: 1, h: 1, s: 2, m: 2, C: 3, P: 4, g: 5, A: 6 }, MEIO = [220, 400];
  // as ruas: meia pista e metade da largura toda, com a calçada (m). 1 = rua de bairro, 2 = rua de 2 faixas, 3 = avenida de 4 faixas com canteiro no meio
  const RUA = [[0, 0], [3.5, 6], [4.5, 7.5], [11.5, 15.5]], CANTEIRO = 2;
  // o mesmo sorteio da placa de vídeo
  const sorteia = (x, y) => { const n = Math.imul(Math.imul(x, 1597334673) ^ Math.imul(y, -482951495), 1597334673); return ((n ^ (n >>> 15)) >>> 8) / 16777216; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // as casas, por largura de lote: estreitas (5,5 m), de 8 m, de 10 m e largas (15 m). Em cada grupo, as de lote curto vêm primeiro
  const CASAS = [[14, 5.45, 16.2], [12, 5, 20], [8, 5, 24.25], [3, 5, 25], [2, 5, 25], [1, 7, 18], [5, 7, 16], [6, 8, 16.5], [7, 8, 20], [9, 8, 20], [16, 6, 20], [18, 7.5, 20], [4, 9, 13], [10, 10, 20], [13, 10, 20], [17, 10, 25], [15, 15, 20], [19, 12, 21], [20, 15, 15]];
  const GRUPOS = [{ de: 0, n: 5, curtas: 2, larg: 5.55 }, { de: 5, n: 7, curtas: 7, larg: 8.15 }, { de: 12, n: 4, curtas: 3, larg: 10.25 }, { de: 16, n: 3, curtas: 3, larg: 15.2 }];
  // os prédios e as peças grandes: número, terreno [x0, z0, x1, z1] e altura (m)
  const OBRAS = { 1: [-42, -42, 42, 42, 541], 2: [-37, -29, 37, 29, 472], 3: [-18, -27, 18, 25, 435], 4: [-39, -41, 39, 41, 427], 5: [-23, -23, 23, 23, 426], 6: [-70, -40, 70, 40, 423], 7: [-43, -38, 43, 38, 387], 8: [-65, -36, 65, 36, 443], 9: [-38, -39, 38, 39, 366], 10: [-37, -47, 37, 47, 329], 11: [-27, -31, 27, 31, 320], 12: [-37, -37, 37, 37, 319], 13: [-30, -30, 30, 36, 157], 14: [-50, -22, 50, 30, 154], 15: [-37, -29, 37, 29, 120], 16: [-21, -34, 21, 34, 94], 17: [-25, -15, 25, 16, 94], 18: [-32, -27, 32, 27, 111], 19: [-13.6, -15.4, 13.6, 20.5, 31.6], 20: [-6.2, -12.35, 6.2, 17, 18.3], 21: [-30, -26, 30, 27, 145], 22: [-16, -19, 16, 20, 103], 23: [-36, -24, 36, 25, 92.7], 24: [-29, -32, 29, 33, 149.7], 25: [-33, -29, 33, 30, 162], 26: [-31, -29, 31, 29, 165], 27: [-34, -27, 34, 27, 93.6], 28: [-39, -18, 39, 15, 79.6], 29: [-28, -20, 28, 21, 130], 30: [-34, -20, 34, 21, 156], 31: [-36, -34, 36, 35, 80], 32: [-53, -23, 53, 22, 78], 33: [-61, -35, 61, 36, 90], 34: [-31, -19, 31, 18, 54.9], 35: [-26, -22, 27, 23, 76], 36: [-14.6, -11, 14.6, 13, 15.6], 37: [-11.5, -16, 12, 18, 27.5], 38: [-19, -18, 19, 21, 33], 39: [-10, -16, 10, 20, 22], 40: [-15, -20, 15, 21, 17], 41: [-18, -14, 21, 17, 21.4], 42: [-21.6, -12, 21.6, 13, 7.9], 43: [-16, -11, 16, 11, 49.5], 44: [-80, -58, 80, 58, 17], 45: [-36, -30, 46, 31, 26.2], 46: [-48, -16, 48, 14, 8.5], 47: [-50, -32, 50, 30, 16.4], 48: [-35, -30, 35, 28, 23.5], 49: [-29, -58, 29, 62, 95], 50: [-28, -44, 28, 46, 63], 51: [-38.2, -19, 38.2, 22, 9.3], 52: [-41, -20, 38, 24, 24], 53: [-46, -32, 46, 36, 50.4], 54: [-22, -17, 22, 18, 7.6], 55: [-50, -51, 50, 46, 11.6], 56: [-61, -37, 61, 82, 15.1], 57: [-124, -106, 124, 106, 41.2], 58: [-40, -40, 40, 40, 7.4], 59: [-33, -26, 33, 26, 17.2], 74: [-18.2, -20, 18.2, 20, 12.5], 75: [-1030, -424, 1030, 30, 148] };

  // ---------- os quadrões ----------
  const tipoDe = (i, j) => (i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : TIPO[MAPA[j][i]]), Q = [];
  // que rua corre em cada linha: 4 faixas em volta de tudo que é de prédio grande, 2 no resto e na beirada; entre dois campos não há rua, nem no meio do aeroporto
  const viaDe = (a, b) => ((!a && !b) || (a === 6 && b === 6) ? 0 : a && b && (a === 3 || b === 3) ? 3 : 2), viaX = (i, j) => viaDe(tipoDe(i - 1, j), tipoDe(i, j)), viaZ = (i, j) => viaDe(tipoDe(i, j - 1), tipoDe(i, j));
  // as ruas de dentro do quadrão, [em pé, deitadas]: ruas de bairro entre as casas; ruas de 2 faixas entre os prédios médios e pequenos; entre os grandes, avenidas de 4 faixas em pé e ruas de 2 deitadas
  const DENTRO = [[1, 1], [1, 1], [2, 2], [3, 2], [2, 2], [2, 2], [2, 2]];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const t = tipoDe(i, j), W = GX[i + 1] - GX[i], H = GZ[j + 1] - GZ[j], s = sorteia(i * 7 + 3, j * 11 + 5), q = { i, j, t, x: GX[i], z: GZ[j], W, H, nx: 1, nz: 1, rumo: 0, ruas: [viaX(i, j), viaX(i + 1, j), viaZ(i, j), viaZ(i, j + 1)], dentro: DENTRO[t], letra: i < NX && j < NZ ? MAPA[j][i] : '.', esp: null, faixas: [0, 0, 0, 0] };
    if (t === 1) {          // bairro: quadras compridas, de casas costas com costas
      const conta = (a, b) => Math.min(Math.abs(a / 71.5 - Math.round(a / 71.5)), 0.5) + 0.4 * Math.abs(b / 200 - Math.round(b / 200)); q.rumo = conta(W, H) + 0.35 * s < conta(H, W) + 0.175 ? 1 : 0;
      const n = (v, p) => Math.max(1, Math.round(v / p)); q.nx = q.rumo ? n(W, 71.5) : n(W, 200); q.nz = q.rumo ? n(H, 200) : n(H, 71.5);
      const p = sorteia(i * 13 + 1, j * 17 + 9); q.faixas = [...(p < 0.38 ? [0.45, 0.85, 1] : p < 0.80 ? [0.15, 0.60, 0.90] : [0, 0.20, 0.65]), q.letra === 'h' ? 0.46 : 0.05];          // que largura de lote é mais comum, e quantas quadras são de prédios
    } else if (t === 2) { q.nx = Math.round(W / 150); q.nz = Math.round(H / 125); q.faixas = [0, 0, 0, 1]; }
    else if (t === 3) { q.nx = Math.round(W / 165); q.nz = Math.round(H / 140); q.faixas = [0, 0, 0, 1]; }          // (cada torre com a sua praça em volta: de uma à outra ficam de 55 a 130 m, para o caça passar)
     else if (t === 5) { q.nx = Math.round(W / 210); q.nz = Math.round(H / 160); q.faixas = [0, 0, 0, 1]; }
    q.px = W / q.nx; q.pz = H / q.nz; Q.push(q);
  }
  const quadrao = (i, j) => Q[j * NX + i];
  // Quadras juntas para o que é grande: praça e escola, igreja, mercado, hospital, colégio, bosque; o estádio pega oito. chao: 1 = gramado com caminhos, 2 = calçadão, 3 = asfalto, 5 = mata
  const ESPECIAIS = {
    praca: { chao: 1, p: [[47, 0], [58, 0]] }, igreja: { chao: 2, p: [[50, 0], [58, 0]] }, mercado: { chao: 3, p: [[55, 0], [54, 0], [42, 2]] }, hospital: { chao: 2, p: [[53, 0], [39, 0], [40, 0]] },
    colegio: { chao: 1, p: [[48, 0], [58, 0]] }, bosque: { chao: 5, p: [] }, estadio: { chao: 3, p: [[57, 0], [51, 0]] }, catedral: { chao: 2, p: [[49, 0]] }, garagem: { chao: 3, p: [[52, 0], [51, 2]] }, largo: { chao: 1, p: [[58, 0]] },
  };
  const VEZ = ['praca', 'igreja', 'mercado', 'bosque', 'colegio', 'hospital', 'praca', 'bosque'], VEZ_ALTA = ['largo', 'igreja', 'bosque', 'hospital', 'largo', 'garagem', 'bosque', 'mercado'];
  for (const q of Q) {
    if (q.t === 1) {
      const kind = VEZ[(q.i * 3 + q.j * 5) % 8], ns = 1, nt = 2, N = q.rumo ? q.nz : q.nx, M = q.rumo ? q.nx : q.nz; if (N < ns || M < nt + 2) continue;
      const a = clamp(Math.floor((N - ns) * (0.25 + 0.6 * sorteia(q.i + 40, q.j + 90))), 0, N - ns), b = clamp(Math.floor((M - nt) * (0.25 + 0.5 * sorteia(q.i + 71, q.j + 33))), 1, M - nt - 1);
      q.esp = { kind, ...ESPECIAIS[kind], a0: q.rumo ? b : a, b0: q.rumo ? a : b, na: q.rumo ? nt : ns, nb: q.rumo ? ns : nt };
    } else if (q.t === 2 || q.t === 3) {
      const est = q.i === 8 && q.j === 2, cat = q.i === 7 && q.j === 6, kind = est ? 'estadio' : cat ? 'catedral' : VEZ_ALTA[(q.i * 3 + q.j * 5) % 8], n = est ? 2 : 1, a = clamp(Math.floor(q.nx * (0.3 + 0.4 * sorteia(q.i + 40, q.j + 90))), 0, q.nx - n), b = clamp(Math.floor(q.nz * (0.3 + 0.4 * sorteia(q.i + 71, q.j + 33))), 0, q.nz - n); q.esp = { kind, ...ESPECIAIS[kind], a0: a, b0: b, na: n, nb: n };
    }
  }
  // o quadrão de um ponto (ou null, fora da cidade)
  const colX = new Int8Array(TX).fill(-1), colZ = new Int8Array(TZ).fill(-1); for (let k = 0; k < TX; k++) { const x = -MX + 8 * k; for (let i = 0; i < NX; i++) if (x >= GX[i] && x < GX[i + 1]) colX[k] = i; } for (let k = 0; k < TZ; k++) { const z = -MZ + 8 * k; for (let j = 0; j < NZ; j++) if (z >= GZ[j] && z < GZ[j + 1]) colZ[k] = j; }
  const dobra = (v) => v - L * Math.round(v / L);
  function qDe(x, z) { const a = Math.floor((x + MX) / 8), b = Math.floor((z + MZ) / 8); if (a < 0 || b < 0 || a >= TX || b >= TZ) return null; const i = colX[a], j = colZ[b]; return i < 0 || j < 0 ? null : quadrao(i, j); }
  // a quadra: o retângulo entre as ruas em volta dela (calçada de fora para dentro), e quem ela é. Quadras juntas contam como uma
  function quadraDe(q, a, b) {
    let na = 1, nb = 1, esp = null; const E = q.esp; if (E && a >= E.a0 && a < E.a0 + E.na && b >= E.b0 && b < E.b0 + E.nb) { a = E.a0; b = E.b0; na = E.na; nb = E.nb; esp = E; }
    const r = [a === 0 ? q.ruas[0] : q.dentro[0], a + na === q.nx ? q.ruas[1] : q.dentro[0], b === 0 ? q.ruas[2] : q.dentro[1], b + nb === q.nz ? q.ruas[3] : q.dentro[1]], X0 = q.x + a * q.px, Z0 = q.z + b * q.pz, X1 = X0 + na * q.px, Z1 = Z0 + nb * q.pz;
    const bx = q.i * 32 + a, bz = q.j * 32 + b, sorte = sorteia(bx * 131 + 77, bz * 131 + 77), predios = q.t >= 2 || sorte < q.faixas[3], casas = !esp && !predios && q.t === 1;
    // o chão da quadra: 1 = gramado com caminhos, 2 = calçadão, 3 = asfalto com vagas, 4 = parque, 5 = mata, 6 = aeroporto, 7 = casas (a placa de vídeo faz a mesma conta)
    const chao = esp ? esp.chao : casas ? 7 : q.t === 3 ? (sorte < 0.44 ? 1 : sorte < 0.86 ? 2 : 3) : q.t <= 2 ? 2 : q.t === 4 ? 4 : q.t === 5 ? 3 : 6;
    return { q, a, b, bx, bz, esp, r, X0, Z0, X1, Z1, x0: X0 + RUA[r[0]][1], x1: X1 - RUA[r[1]][1], z0: Z0 + RUA[r[2]][1], z1: Z1 - RUA[r[3]][1], predios: !esp && predios, casas, chao, sorte };
  }
  const acha = (x, z) => { const q = qDe(x, z); if (!q || !q.t) return null; return quadraDe(q, Math.min(q.nx - 1, Math.floor((x - q.x) / q.px)), Math.min(q.nz - 1, Math.floor((z - q.z) / q.pz))); };
  // ---------- os lotes ----------
  // Uma fila de lotes de uma quadra de casas: fila 0 dá para a rua de trás (−t), fila 1 para a da frente (+t). s corre no comprimento da quadra, t na largura
  function filaDe(k, r) {
    const { q, bx, bz } = k, S = q.rumo ? k.z1 - k.z0 : k.x1 - k.x0, T = q.rumo ? k.x1 - k.x0 : k.z1 - k.z0, h = sorteia(bx * 131 + 120 + r, bz * 131 + 7), g = h < q.faixas[0] ? 0 : h < q.faixas[1] ? 1 : h < q.faixas[2] ? 2 : 3, G = GRUPOS[g], n = Math.max(1, Math.floor(S / G.larg + 0.001));          // (a folga é para a placa de vídeo, que conta com menos casas, chegar sempre ao mesmo número)
    return { S, T, g, n, larg: S / n, curtas: T / 2 < 25.2 };
  }
  // o lote c da fila r: que casa é, onde fica o meio do terreno dela, para que lado olha (quartos de volta) e se está espelhada
  function loteDe(k, r, F, c) {
    const h = sorteia(k.bx * 131 + c, k.bz * 131 + 40 + r), G = GRUPOS[F.g], casa = G.de + Math.floor(h * (F.curtas ? G.curtas : G.n)), D = CASAS[casa][2], s = (c + 0.5) * F.larg, t = r ? F.T - D / 2 : D / 2, esp = (h * 64) % 1 < 0.5 ? 1 : 0;
    return { casa, esp, tom: (h * 1024) % 1, x: k.x0 + (k.q.rumo ? t : s), z: k.z0 + (k.q.rumo ? s : t), g: k.q.rumo ? (r ? 1 : 3) : r ? 0 : 2 };
  }
  // vira um ponto g quartos de volta (a frente, +z: 0 = sul, 1 = leste, 2 = norte, 3 = oeste)
  const vira = (g, x, z) => (g === 0 ? [x, z] : g === 1 ? [z, -x] : g === 2 ? [-x, -z] : [-z, x]), desvira = (g, x, z) => vira((4 - g) & 3, x, z);
  // ---------- quem fica em cada quadra de prédios ----------
  const semente = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const LARG = (n) => OBRAS[n][2] - OBRAS[n][0], FUNDO = (n) => OBRAS[n][3] - OBRAS[n][1], ALTO = (n) => OBRAS[n][4];
  // Três tamanhos: grandes (100 m ou mais, só no centro), médios (35 a 100 m) e pequenos (até 35 m)
  const GRANDES = [1, 2, 3, 4, 5, 7, 9, 11, 12, 13, 14, 15, 18, 21, 22, 24, 25, 26, 29, 30], MEDIOS = [16, 17, 23, 27, 28, 31, 32, 34, 35], PEQUENOS = [19, 20, 36, 37, 38, 40, 41, 42], BAIXOS = [42, 36, 20, 37, 19], COMERCIO = [56, 55, 52, 51, 54, 42, 41, 37, 56, 55];
  // onde se juntam os arranha-céus: o maior grupo bem no meio e outros espalhados pelo centro (x, z, altura no meio do grupo, raio)
  const POLOS = [[220, 400, 640, 1700], [-3700, -2500, 470, 950], [3800, -2500, 500, 1000], [3500, 2900, 470, 950], [-3300, 2500, 440, 900], [700, -4100, 450, 850], [300, 4300, 400, 800], [-5300, 700, 350, 700], [5600, 500, 380, 750]];
  const altoEm = (x, z) => POLOS.reduce((m, [a, b, h, q]) => Math.max(m, h * Math.exp(-0.75 * (Math.hypot(x - a, z - b) / q) ** 2)), 168);
  // que tamanho é a quadra: nos quadrões de prédio grande, uma ou outra é de médios ou de pequenos, para ficar sortido; nos de médios há uns pequenos, e nos de pequenos uns médios
  const MISTURA = { C: [0.914, 0.972], m: [0, 0.95], s: [0, 0.15] };
  const classeDe = (k) => { if (!k.predios) return ''; if (k.q.t === 5) return 'comercio'; const f = MISTURA[k.q.letra]; if (!f) return 'pequeno'; const h = sorteia(k.bx * 131 + 19, k.bz * 131 + 23); return h < f[0] ? 'grande' : h < f[1] ? 'medio' : 'pequeno'; };
  // põe a peça n com o meio do terreno dela em (s, t) da quadra; frente: 0 = para a rua da frente (+t), 2 = para a de trás
  function poe(k, n, s, t, frente, lista) { const v = k.q.rumo, g = v ? (frente ? 3 : 1) : frente, B = OBRAS[n], c = vira(g, (B[0] + B[2]) / 2, (B[1] + B[3]) / 2); lista.push({ n, g, x: k.x0 + (v ? t : s) - c[0], z: k.z0 + (v ? s : t) - c[1] }); anota(n, k.x0 + (v ? t : s), k.z0 + (v ? s : t)); }
  // a mesma coisa, com a frente para qualquer lado (g quartos de volta) e o lugar em metros a partir do canto da quadra
  function poeVirada(k, n, g, x, z, lista) { const B = OBRAS[n], c = vira(g, (B[0] + B[2]) / 2, (B[1] + B[3]) / 2); lista.push({ n, g, x: k.x0 + x - c[0], z: k.z0 + z - c[1] }); anota(n, k.x0 + x, k.z0 + z); }
  // quem já está por perto, para o mesmo prédio não se repetir no vizinho
  const baldes = new Map(), balde = (x, z) => Math.floor((x + 8192) / 512) * 64 + Math.floor((z + 8192) / 512), anota = (n, x, z) => { const c = balde(x, z); if (!baldes.has(c)) baldes.set(c, []); baldes.get(c).push(n, x, z); };
  const vizinhos = (x, z) => { const d = new Map(); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = baldes.get(balde(x + 512 * a, z + 512 * b)); if (l) for (let e = 0; e < l.length; e += 3) { const v = Math.hypot(l[e + 1] - x, l[e + 2] - z); if (v < (d.has(l[e]) ? d.get(l[e]) : 1e9)) d.set(l[e], v); } } return d; };
  function enche(k, lista) {
    const S = k.q.rumo ? k.z1 - k.z0 : k.x1 - k.x0, T = k.q.rumo ? k.x1 - k.x0 : k.z1 - k.z0;
    if (k.esp) {          // o que é grande, lado a lado, com a frente na beira da rua; as praças ficam no meio
      const vai = []; let soma = 0; for (const p of k.esp.p) if (soma + LARG(p[0]) <= S && FUNDO(p[0]) <= T + 0.6) { vai.push(p); soma += LARG(p[0]); }
      const vao = (S - soma) / (vai.length + 1); let s = vao; for (const [n, f] of vai) { const meia = FUNDO(n) / 2, meio = n === 58 || n === 57 || n === 49; poe(k, n, s + LARG(n) / 2, meio ? T / 2 : f ? meia : T - meia, f, lista); s += LARG(n) + vao; } return;
    }
    const r = semente(k.bx * 7919 + k.bz * 104729 + 17), classe = classeDe(k), viz = vizinhos((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2), aqui = new Set();
    // escolhe um que caiba: quanto mais perto da altura do lugar, mais fácil sair; os gigantes são mais raros, e o mesmo quase não se repete por perto. vira2: pode ficar de lado
    const tira = (quais, larg, fundo, E, vira2) => {
      let soma = 0; const op = []; for (const n of quais) for (let g = 0; g < (vira2 ? 2 : 1); g++) {
        const a = g ? FUNDO(n) : LARG(n), b = g ? LARG(n) : FUNDO(n); if (a > larg || b > fundo || ALTO(n) > E) continue;
        let w = (0.06 + (ALTO(n) / E) ** 1.4) * Math.sqrt(LARG(n) * FUNDO(n)) / 40; const p = viz.get(n); if (ALTO(n) > 300) w *= 0.42; if (aqui.has(n)) w *= 0.03; if (p < 270) w *= 0.03; else if (p < 520) w *= 0.25; soma += w; op.push([n, soma, g, a, b]);
      } if (!op.length) return null; const v = r() * soma, o = op.find((e) => v <= e[1]) || op[op.length - 1]; aqui.add(o[0]); return { n: o[0], g: o[2] + (vira2 && r() < 0.5 ? 2 : 0), w: o[3], d: o[4] };
    };
    if (classe === 'grande') {
      // uma torre com a sua praça em volta, ou duas mais finas, uma mais para a frente e outra mais para trás; às vezes um prédio baixo na esquina
      const E = altoEm((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2), RECUO = 10, VAO = 34, postas = []; const a = tira(GRANDES, S - 2 * RECUO, T - 2 * RECUO, E, true), sobra = S - 2 * RECUO - a.w - VAO, b = sobra > 30 && r() < 0.72 ? tira([...GRANDES, 16, 17, 23, 27], sobra, T - 2 * RECUO, Math.min(E, 170), true) : null;
      if (b) {
        const troca = r() < 0.5, [e, d] = troca ? [b, a] : [a, b], folga = S - 2 * RECUO - a.w - b.w - VAO, x1 = RECUO + e.w / 2 + folga * 0.30 * r(), x2 = S - RECUO - d.w / 2 - folga * 0.30 * r(), f = r() < 0.5, z = (o, tras) => { const l = T - 2 * RECUO - o.d, v = l * 0.28 * r(); return RECUO + o.d / 2 + (tras ? l - v : v); };
        postas.push({ ...e, x: x1, z: z(e, f) }, { ...d, x: x2, z: z(d, !f) });
      } else postas.push({ ...a, x: S / 2 + (S - 2 * RECUO - a.w) * 0.6 * (r() - 0.5), z: T / 2 + (T - 2 * RECUO - a.d) * 0.6 * (r() - 0.5) });
      for (const o of postas) poeVirada(k, o.n, o.g, o.x, o.z, lista);
      for (let v = r() < 0.50 ? (r() < 0.45 ? 2 : 1) : 0, q = Math.floor(r() * 4), tenta = 0; v > 0 && tenta < 4; tenta++, q = (q + 1) & 3) {
        const c = tira(BAIXOS, 46, 40, 35, false); if (!c) break; const x = q & 1 ? S - c.w / 2 - 1.5 : c.w / 2 + 1.5, z = q & 2 ? T - c.d / 2 - 1 : c.d / 2 + 1; if (postas.some((o) => Math.abs(o.x - x) < (o.w + c.w) / 2 + 9 && Math.abs(o.z - z) < (o.d + c.d) / 2 + 9)) continue; poeVirada(k, c.n, q & 2 ? 0 : 2, x, z, lista); postas.push({ ...c, x, z }); v--;
      }
      return;
    }
    // os outros: colunas de um prédio com a frente para uma rua e, se couber, outro atrás com a frente para a outra. Entre os médios ficam no mínimo 14 m, e 10 m até a calçada
    const medio = classe === 'medio', rec = medio ? 10 : 0, fs = medio ? 14 : classe === 'comercio' ? 0 : 1.5, ft = medio ? 14 : classe === 'comercio' ? 0 : 8, Si = S - 2 * rec, Ti = T - 2 * rec, colunas = []; let s = 0;
    for (;;) {
      const larg = Si - s, um = (l, f) => (medio ? tira(MEDIOS, l, f, 100, false) || tira(PEQUENOS, l, f, 35, false) : tira(classe === 'comercio' ? COMERCIO : k.sorte < 0.80 || k.q.t === 1 ? PEQUENOS : [...PEQUENOS, 52, 51, 55, 54], l, f, 35, false));
      const a = um(larg, Ti + 0.6); if (!a) break; const b = um(Math.min(larg, a.w + 12), Ti + 0.6 - a.d - ft), w = Math.max(a.w, b ? b.w : 0); colunas.push({ a, b, w, f: r() < 0.5 ? 0 : 2 }); s += w + fs; if (Si - s < 12.4) break;
    }
    // o que sobra vira espaço entre eles
    const vao = (Si - s + fs) / (colunas.length + 1); let p = rec + Math.max(0, vao); for (const c of colunas) { const m = p + c.w / 2, t = (o, f) => (f ? rec + o.d / 2 : T - rec - o.d / 2); poe(k, c.a.n, m, t(c.a, c.f), c.f, lista); if (c.b) poe(k, c.b.n, m, t(c.b, 2 - c.f), 2 - c.f, lista); p += c.w + fs + (Si - s + fs - 2 * Math.max(0, vao)) / Math.max(1, colunas.length - 1) * (colunas.length > 1 ? 1 : 0); }
  }
  // todas as construções grandes da cidade, por quadrão
  const obras = []; let AERO = null;
  for (const q of Q) {
    q.obras = []; if (!q.t || q.t === 4) continue;
    if (q.t === 6) { if (tipoDe(q.i - 1, q.j) === 6) continue; const x = q.x + q.W, z = q.z + 446; AERO = { x, z }; const P = (n, a, b, g = 0) => q.obras.push({ n, g, x: x + a, z: z + b }); P(75, 0, 0); P(46, -205, -340); P(43, -85, -344); P(44, 62, -354); P(45, 176 + 40, -357); for (const [a, b] of [[28, -262], [72, -262], [116, -262]]) P(74, a, b, 2); continue; }
    for (let b = 0; b < q.nz; b++) for (let a = 0; a < q.nx; a++) { const k = quadraDe(q, a, b); if (k.esp ? k.a === a && k.b === b : k.predios) enche(k, q.obras); }
  }
  for (const q of Q) for (const o of q.obras) { const B = OBRAS[o.n], p = vira(o.g, B[0], B[1]), u = vira(o.g, B[2], B[3]); o.x0 = o.x + Math.min(p[0], u[0]); o.x1 = o.x + Math.max(p[0], u[0]); o.z0 = o.z + Math.min(p[1], u[1]); o.z1 = o.z + Math.max(p[1], u[1]); o.alto = B[4]; o.id = obras.length; obras.push(o); }

  // ---------- os 10 hangares de caça ----------
  // Em volta da cidade, cada um com a sua pista de 1.200 x 45 m reta para o centro. A boca do hangar é o ponto 0: ele fica de -36 a 0, o pátio de -48 a 56, a pista de 55 a 1.255
  // (s = metros da boca para o centro da cidade, l = para a direita de quem sai). eq: de que equipe é. Lugares escolhidos por cidade/acha_hangares.js: chão plano, sem estrada, lago nem mata no caminho
  const HANGARES = [{"x":3777,"z":-6581,"rumo":207,"eq":1,"rua":[[3796.4,-6548.7],[3808.9,-6537.9],[3815,-6519],[3805,-6499.4],[3714.2,-6321.2],[3623.4,-6143],[3532.6,-5964.8],[3441.8,-5786.6],[3351,-5608.4],[3260.2,-5430.2],[3149.5,-5212.8]]},{"x":7316.5,"z":-5045.4,"rumo":232.5,"eq":1,"rua":[[7320.2,-5007.8],[7343.8,-4970.5],[7341.2,-4950.8],[7323.7,-4937.4],[7165.1,-4815.7],[7006.4,-4693.9],[6847.7,-4572.2],[6689.1,-4450.4],[6530.4,-4328.7],[6244.8,-4109.5]]},{"x":8343.9,"z":825.8,"rumo":273,"eq":1,"rua":[[8322.2,856.7],[8317.4,872.4],[8302.7,885.7],[8280.7,884.5],[8081,874.1],[7881.2,863.6],[7681.5,853.1],[7481.8,842.7],[7282.1,832.2],[7082.3,821.7],[6844.7,809.3]]},{"x":7173.5,"z":5452,"rumo":306,"eq":1,"rua":[[7176.1,5414.4],[7198.8,5376.4],[7195.7,5356.9],[7177.9,5343.9],[7016.1,5226.4],[6854.3,5108.8],[6692.5,4991.3],[6530.6,4873.7],[6368.8,4756.2],[6207,4638.6],[6029.1,4509.3]]},{"x":4740.8,"z":6737.9,"rumo":324.5,"eq":1,"rua":[[4755.2,6703],[4765.9,6690.5],[4769.2,6670.9],[4756.4,6653],[4640.3,6490.2],[4524.1,6327.4],[4408,6164.6],[4291.8,6001.7],[4175.7,5838.9],[3968.4,5548.3]]},{"x":-4432.3,"z":6803.4,"rumo":36,"eq":2,"rua":[[-4446.5,6768.4],[-4457,6755.7],[-4460.1,6736.2],[-4447.2,6718.4],[-4329.7,6556.6],[-4212.1,6394.8],[-4094.5,6233],[-3977,6071.2],[-3859.4,5909.4],[-3741.9,5747.6],[-3596.7,5547.7]]},{"x":-6885.7,"z":4502.5,"rumo":60,"eq":2,"rua":[[-6852.4,4520.2],[-6841,4532.1],[-6821.8,4537.2],[-6802.8,4526.2],[-6629.6,4426.2],[-6456.4,4326.2],[-6283.2,4226.2],[-6110,4126.2],[-5936.8,4026.2],[-5763.5,3926.2],[-5549.6,3802.7]]},{"x":-7965,"z":-172.4,"rumo":94,"eq":2,"rua":[[-7947.3,-139],[-7944.4,-122.8],[-7931.4,-107.9],[-7909.5,-106.3],[-7710,-92.4],[-7510.5,-78.4],[-7310.9,-64.5],[-7111.4,-50.5],[-6911.9,-36.6],[-6712.4,-22.6],[-6403.2,-1]]},{"x":-7737.1,"z":-4287.1,"rumo":120.5,"eq":2,"rua":[[-7703.7,-4304.5],[-7692.1,-4316.3],[-7672.9,-4321.3],[-7654,-4310.1],[-7481.7,-4208.6],[-7309.3,-4107.1],[-7137,-4005.6],[-6964.7,-3904.1],[-6792.4,-3802.5],[-6620,-3701],[-6404.6,-3574.2]]},{"x":-5447,"z":-6598.2,"rumo":141,"eq":2,"rua":[[-5409.6,-6602.8],[-5372.9,-6627.4],[-5353.2,-6625.3],[-5339.3,-6608.2],[-5213.5,-6452.8],[-5087.6,-6297.4],[-4961.7,-6141.9],[-4835.9,-5986.5],[-4710,-5831.1],[-4500.4,-5572.3]]}], LIGACOES = [[[744,6552],[744,6304]],[[7416,-6360],[7100,-6372],[6840,-6300],[6560,-5930],[6300,-5480],[6104,-5208]],[[6840,-6552],[6840,-6300]],[[7416,-120],[6840,-120]],[[-7416,5544],[-6900,5560],[-6200,5500],[-5544,5544]],[[-7416,-600],[-7272,-600]],[[-5544,-6552],[-5544,-5208]],[[-7416,-5208],[-7100,-5150],[-6760,-4700],[-6400,-4104]],[[5304,6552],[5304,5544]],[[-7272,6552],[-7180,6150],[-6950,5800],[-6900,5560]],[[-4392,-6504],[-4392,-6360]],[[7416,-2568],[6840,-2568]],[[-2232,6504],[-2232,6304]]], PISTA = { de: 55, ate: 1255, meia: 22.5, patioDe: -48, patioAte: 56, patioMeia: 33 };
  for (const h of HANGARES) { const g = h.rumo * Math.PI / 180; h.fx = Math.sin(g); h.fz = -Math.cos(g); h.em = (s, l) => [h.x + h.fx * s - h.fz * l, h.z + h.fz * s + h.fx * l]; }
  // em que hangar (pista, pátio ou a volta deles, com folga) o ponto está: devolve [hangar, s, l] ou null
  const noHangar = (x, z, folga = 0) => { for (const h of HANGARES) { const dx = x - h.x, dz = z - h.z, s = dx * h.fx + dz * h.fz; if (s < PISTA.patioDe - folga || s > PISTA.ate + folga) continue; const l = -dx * h.fz + dz * h.fx; if (Math.abs(l) <= (s < PISTA.patioAte ? PISTA.patioMeia : PISTA.meia + 5) + folga) return [h, s, l]; } return null; };
  // as estradas que ligam a cidade às ruas do mapa e os hangares à cidade: entram na lista das ruas do relevo antes de ele ser desenhado
  const ESTRADAS = [...LIGACOES, ...HANGARES.map((h) => h.rua)].map((pontos) => ({ larg: 7, pontos }));

  // ---------- o chão, pintado pela placa de vídeo ----------
  // A tabela: linha 0 = a coluna de cada 8 m (qual, começo, fim), linha 1 = a linha de cada 8 m, linha 2 = as fichas dos quadrões (4 pontos cada), linha 3 = as casas (frente, fundo, altura)
  // As colunas 14 e 15 e as linhas 13 e 14 são a beirada de fora: lá só entra a metade de fora das últimas ruas
  // a cor média de cada casa vista de cima, medida na foto dela (na ordem de CASAS)
  const COR_CASA = [[0.553, 0.377, 0.267], [0.555, 0.557, 0.506], [0.521, 0.358, 0.258], [0.487, 0.401, 0.293], [0.495, 0.403, 0.27], [0.489, 0.39, 0.287], [0.519, 0.528, 0.46], [0.54, 0.55, 0.489], [0.599, 0.412, 0.286], [0.58, 0.371, 0.258], [0.554, 0.55, 0.506], [0.544, 0.545, 0.5], [0.428, 0.345, 0.232], [0.464, 0.473, 0.401], [0.554, 0.555, 0.507], [0.568, 0.572, 0.52], [0.505, 0.414, 0.273], [0.529, 0.532, 0.473], [0.514, 0.525, 0.453]];
  function tabela(THREE) {
    const d = new Float32Array(2048 * 4 * 4), poe = (x, y, v) => d.set(v, 4 * (y * 2048 + x));
    for (let k = 0; k < TX; k++) { const x = -MX + 8 * k, i = colX[k]; poe(k, 0, i >= 0 ? [i, GX[i], GX[i + 1], 0] : x < GX[0] ? [14, -MX, GX[0], 0] : [15, GX[NX], MX, 0]); }
    for (let k = 0; k < TZ; k++) { const z = -MZ + 8 * k, j = colZ[k]; poe(k, 1, j >= 0 ? [j, GZ[j], GZ[j + 1], 0] : z < GZ[0] ? [13, -MZ, GZ[0], 0] : [14, GZ[NZ], MZ, 0]); }
    const vx = (a, j) => (a < 0 || a > NX ? 0 : viaX(a, j)), vz = (i, b) => (b < 0 || b > NZ ? 0 : viaZ(i, b)), no = (a, b) => Math.max(vx(a, b - 1), vx(a, b), vz(a - 1, b), vz(a, b));
    for (let J = -1; J <= NZ; J++) for (let I = -1; I <= NX; I++) {
      const i = I < 0 ? 14 : I === NX ? 15 : I, j = J < 0 ? 13 : J === NZ ? 14 : J, o = (i + 16 * j) * 4, q = I >= 0 && J >= 0 && I < NX && J < NZ ? quadrao(I, J) : null, E = q && q.esp;
      poe(o, 2, q ? [q.t, q.nx, q.nz, q.rumo] : [0, 1, 1, 0]); poe(o + 1, 2, [vx(I, J), vx(I + 1, J), vz(I, J), vz(I, J + 1)]);
      poe(o + 2, 2, [E ? E.a0 + 32 * (E.a0 + E.na) : 0, E ? E.b0 + 32 * (E.b0 + E.nb) : 0, E ? E.chao : 0, no(I, J) + 4 * no(I + 1, J) + 16 * no(I, J + 1) + 64 * no(I + 1, J + 1)]); poe(o + 3, 2, q ? q.faixas : [0, 0, 0, 0]);
    }
    // linha 3: de 0 a 18 a frente e o fundo de cada casa; de 32 a 50 a cor média dela vista de cima; de 64 a 71 a cor média de cada largura de lote (2 por largura: quadra funda e quadra curta)
    CASAS.forEach((c, k) => { poe(k, 3, [c[1], c[2], 0, 0]); poe(32 + k, 3, [...COR_CASA[k], 0]); });
    GRUPOS.forEach((G, g) => [G.n, G.curtas].forEach((q, m) => poe(64 + 2 * g + m, 3, [0, 1, 2].map((e) => COR_CASA.slice(G.de, G.de + q).reduce((s, c) => s + c[e], 0) / q).concat(CASAS.slice(G.de, G.de + q).reduce((s, c) => s + c[2], 0) / q))));
    poeFileiras(poe);
    const t = new THREE.DataTexture(d, 2048, 4, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
  }
  let tab = null; const aTabela = (THREE) => tab || (tab = tabela(THREE));
  const GLSL_COPA = `const vec3 M_COPA = vec3(0.165, 0.225, 0.090);`;          // a cor média das copas das árvores vistas de cima
  const GLSL_MIUDO = `
        // o granulado da cidade vista de muito longe: telhado claro, telha, telhado cinza, copa e vão escuro, em pedaços presos ao chão que têm sempre uns 2 pontos da tela, compridos para o lado de quem olha.
        // Um tamanho entra no lugar do outro aos poucos, para nada piscar. ol: para que lado está a câmera; predios: 1 nas quadras de prédio e comércio; verde: quanto é copa
        vec3 miudo(vec2 c, vec2 gx, vec2 gy, vec2 ol, bool predios, float verde, vec3 cor, float q) {
          vec2 la = vec2(-ol.y, ol.x); float ff = abs(dot(gx, ol)) + abs(dot(gy, ol)), lf = abs(dot(gx, la)) + abs(dot(gy, la)), giro = atan(ol.y, ol.x) * 5.0929582, g0 = floor(giro), gf = smoothstep(0.2, 0.8, giro - g0);
          vec2 n = max(log2(vec2(2.0 * lf + 0.12 * ff, 1.5 * ff) / vec2(9.0, 18.0)), vec2(0.0)), n0 = floor(n), nf = smoothstep(0.15, 0.85, n - n0); vec3 s = vec3(0.0); float p = 0.0;
          for (int i = 0; i < 8; i++) {
            int ix = i & 1, iy = (i >> 1) & 1, iz = i >> 2; float k = (ix > 0 ? gf : 1.0 - gf) * (iy > 0 ? nf.x : 1.0 - nf.x) * (iz > 0 ? nf.y : 1.0 - nf.y); if (k < 0.03) continue;
            float m = mod(g0 + float(ix), 16.0), a = m * 0.19634954; vec2 f = vec2(cos(a), sin(a)), u = vec2(dot(c, vec2(-f.y, f.x)), dot(c, f)) / (exp2(n0 + vec2(float(iy), float(iz))) * vec2(9.0, 18.0)); u.x += fract(floor(u.y) * 0.618034);
            vec2 j = floor(u), z = abs(u - j - 0.5) * 2.0; float h = sorteia(ivec2(j) * 5 + ivec2((int(n0.x) + iy) * 911 + int(m + 0.5) * 37, (int(n0.y) + iz) * 577)), h1 = fract(h * 97.0), w = k * (1.0 - smoothstep(0.5, 1.0, z.x)) * (1.0 - smoothstep(0.5, 1.0, z.y));
            vec3 v = h < verde ? M_COPA * 1.35 : predios ? (h1 < 0.36 ? vec3(0.58, 0.56, 0.52) : h1 < 0.55 ? vec3(0.45, 0.36, 0.30) : h1 < 0.74 ? vec3(0.31, 0.33, 0.35) : h1 < 0.90 ? vec3(0.66, 0.64, 0.58) : vec3(0.15, 0.16, 0.17)) : (h1 < 0.32 ? vec3(0.64, 0.62, 0.57) : h1 < 0.57 ? vec3(0.53, 0.33, 0.23) : h1 < 0.79 ? vec3(0.43, 0.43, 0.41) : h1 < 0.90 ? vec3(0.53, 0.47, 0.37) : vec3(0.18, 0.19, 0.16)); s += w * v; p += w;
          }
          return p > 0.0 ? mix(cor, s / p, q * min(p * 1.3, 1.0)) : cor;
        }
`;
  const GLSL_CHAO = `
        uniform highp sampler2D cidTab;
        uniform mediump sampler2DArray casasFoto;
        uniform vec4 pistas[10];          // boca do hangar (x, z) e para onde a pista vai
        uniform float pistaNum[10];
        const vec2 MEIO_C = vec2(${MX}.0, ${MZ}.0);
        ${GLSL_COPA}
        const vec3 M_TELHAS = vec3(${[0, 1, 2].map((e) => (COR_CASA.reduce((s, c) => s + c[e], 0) / COR_CASA.length).toFixed(3)).join(', ')});          // a cor média das casas vistas de cima
        float meiaDe(float t) { return t < 0.5 ? 0.0 : t < 1.5 ? ${RUA[1][0].toFixed(1)} : t < 2.5 ? ${RUA[2][0].toFixed(1)} : ${RUA[3][0].toFixed(1)}; }
        float todaDe(float t) { return t < 0.5 ? 0.0 : t < 1.5 ? ${RUA[1][1].toFixed(1)} : t < 2.5 ? ${RUA[2][1].toFixed(1)} : ${RUA[3][1].toFixed(1)}; }
        float uniao(float a, float b) { return a + b - a * b; }
        // um carro visto de cima. m: metros a partir do meio dele (de lado e ao longo); h: o sorteio da cor; w: metros por ponto da tela
        vec3 carro(vec3 c, vec2 m, float h, vec2 w) {
          c *= 1.0 - 0.45 * risco(m.x - 0.22, 1.05, w.x + 0.45) * risco(m.y, 2.30, w.y + 0.45);
          float b = risco(m.x, 0.88 - 0.10 * smoothstep(1.5, 2.15, abs(m.y)), w.x) * risco(m.y, 2.15, w.y); if (b <= 0.0) return c;
          vec3 t = h < 0.36 ? vec3(0.78, 0.78, 0.76) : h < 0.56 ? vec3(0.50, 0.51, 0.53) : h < 0.76 ? vec3(0.09, 0.09, 0.10) : h < 0.86 ? vec3(0.30, 0.31, 0.33) : h < 0.94 ? vec3(0.42, 0.09, 0.08) : vec3(0.11, 0.17, 0.33);
          t = mix(t, vec3(0.06, 0.08, 0.10), 0.92 * min(1.0, risco(m.x, 0.70, w.x) * (risco(m.y + 0.78, 0.34, w.y) + risco(m.y - 1.32, 0.24, w.y)) + 0.8 * (risco(m.x, 0.80, w.x) - risco(m.x, 0.70, w.x)) * risco(m.y - 0.25, 0.95, w.y)));
          return mix(c, t, b);
        }
        // a tinta e os carros de uma rua. t: que rua é (1 a 3); a: metros do meio dela; l: metros ao longo; f: metros até a beira da rua que cruza e tc: qual é ela; ida: 1 na metade que chega no cruzamento
        vec3 pintura(vec3 c, float t, float a, float l, float f, float tc, float ida, vec2 w, ivec2 id, float dist, vec3 grama) {
          const vec3 branco = vec3(0.84, 0.84, 0.82), amarelo = vec3(0.84, 0.64, 0.15); float grande = step(1.5, tc), solta = mix(1.0, smoothstep(7.9, 8.4, f), grande), M = meiaDe(t);
          // onde os pneus passam o asfalto é mais liso e claro; no meio da faixa pinga óleo
          float faixa = t < 1.5 ? 1.75 : t < 2.5 ? 1.95 : a < 5.9 ? 4.15 : 7.65, v = abs(a - faixa), k = abs(v - 0.85); c *= 1.0 + (0.055 * smoothstep(0.42, 0.10, k) - 0.075 * smoothstep(0.55, 0.0, v)) * cabe(0.8, w.x);
          if (t < 1.5) c = mix(c, amarelo, 0.70 * risco(a, 0.05, w.x) * tracos(l, 2.0, 6.0, w.y) * solta);
          else if (t < 2.5) { c = mix(c, amarelo, 0.86 * (risco(a, 0.21, w.x) - risco(a, 0.10, w.x)) * solta); c = mix(c, branco, 0.80 * risco(a - 3.75, 0.055, w.x) * solta); }
          else {
            c = mix(c, branco, (0.86 * risco(a - 5.90, 0.06, w.x) * tracos(l, 3.0, 9.0, w.y) + 0.80 * (risco(a - 9.40, 0.055, w.x) + risco(a - 2.40, 0.055, w.x))) * solta);
            // o canteiro do meio: guia e grama, com a ponta redonda antes do cruzamento
            float d = grande > 0.5 && f < 11.0 ? length(vec2(a, 11.0 - f)) - ${CANTEIRO.toFixed(1)} : a - ${CANTEIRO.toFixed(1)}, q = max(w.x, f < 11.0 ? w.y : 0.0), n = risco(max(d + ${CANTEIRO.toFixed(1)}, 0.0), ${CANTEIRO.toFixed(1)}, q); c = mix(c, M_CONCRETO * 0.98, n); c = mix(c, grama, risco(max(d + ${CANTEIRO.toFixed(1)}, 0.0), ${(CANTEIRO - 0.16).toFixed(2)}, q));
          }
          if (grande > 0.5 && f < 9.0) {          // faixa de pedestre e a linha de parar
            c = mix(c, branco, 0.84 * risco(f - 4.5, 1.8, w.y) * tracos(a, 0.45, 0.90, w.x) * step(a, M - 0.25)); c = mix(c, branco, 0.84 * ida * risco(f - 7.2, 0.22, w.y) * step(a, t > 2.5 ? 9.3 : M - 0.3) * step(t > 2.5 ? 2.4 : 0.3, a));
          }
          // carros parados na guia (rua de bairro e avenida) e andando nas faixas
          float some = 1.0 - smoothstep(1600.0, 3000.0, dist); if (some > 0.0) {
            bool guia = t < 1.5, vaga = !guia && a > 9.3; float P = guia ? 6.4 : vaga ? 6.0 : 11.0, x = t < 2.5 ? 1.95 : a < 5.9 ? 4.15 : 7.65; int n = int(floor(l / P));
            float h = sorteia(id + ivec2(n * 7, guia ? 11 : vaga ? 23 : 31 + int(x))), m = l - (float(n) + 0.5) * P;
            if (h < (guia ? 0.24 : vaga ? 0.46 : t < 2.5 ? 0.16 : 0.26) && f > (guia ? 7.0 : vaga ? 9.0 : 0.0))
              c = mix(c, carro(c, guia ? vec2(a - 2.45, m + 0.7 * (h - 0.12)) : vaga ? vec2(a - 10.45, m) : vec2(a - x - 0.5 * (fract(h * 37.0) - 0.5), m - 5.0 * (fract(h * 53.0) - 0.5)), fract(h * 91.0), w), some);
          }
          return c;
        }
        // caminhos que serpenteiam no parque: a distância até eles
        float trilha(vec2 p) {
          vec2 a = vec2(p.x / 71.0 + 1.7 * sin(p.y / 113.0 + 0.5), p.y / 83.0 + 1.5 * sin(p.x / 131.0 + 2.0));
          float d1 = abs(sin(a.x)) / max(0.004, abs(cos(a.x)) * length(vec2(1.0 / 71.0, 1.7 * cos(p.y / 113.0 + 0.5) / 113.0)) + 0.002), d2 = abs(sin(a.y)) / max(0.004, abs(cos(a.y)) * length(vec2(1.5 * cos(p.x / 131.0 + 2.0) / 131.0, 1.0 / 83.0)) + 0.002); return min(d1, d2);
        }
        // os números da pista (9 x 3 m, traço de 0,8 m)
        float digito(int n, vec2 u, vec2 w) {
          int m = n == 0 ? 63 : n == 1 ? 6 : n == 2 ? 91 : n == 3 ? 79 : n == 4 ? 102 : n == 5 ? 109 : n == 6 ? 125 : n == 7 ? 7 : n == 8 ? 127 : 111; float v = 0.0, esq = risco(u.x - 0.4, 0.4, w.x), dir = risco(u.x - 2.6, 0.4, w.x), tudo = risco(u.x - 1.5, 1.5, w.x), alto = risco(u.y - 6.75, 2.25, w.y), baixo = risco(u.y - 2.25, 2.25, w.y);
          if ((m & 1) > 0) v = max(v, tudo * risco(u.y - 8.5, 0.5, w.y)); if ((m & 2) > 0) v = max(v, dir * alto); if ((m & 4) > 0) v = max(v, dir * baixo); if ((m & 8) > 0) v = max(v, tudo * risco(u.y - 0.5, 0.5, w.y)); if ((m & 16) > 0) v = max(v, esq * baixo); if ((m & 32) > 0) v = max(v, esq * alto); if ((m & 64) > 0) v = max(v, tudo * risco(u.y - 4.5, 0.5, w.y));
          return v;
        }
        float numero(float n, vec2 u, vec2 w) { if (abs(u.x) > 4.0 || u.y < -1.0 || u.y > 10.0) return 0.0; bool dir = u.x > 0.0; return digito(dir ? int(mod(n, 10.0) + 0.5) : int(n / 10.0), u + vec2(dir ? -0.7 : 3.7, 0.0), w); }
        // as pistas dos hangares de caça, com o pátio na frente. Devolve quanto do ponto é pista
        float pistasDeCaca(vec2 c, vec2 gx, vec2 gy, float dist, vec4 g1, vec4 g2, vec4 g3, inout vec3 cor, inout float poste) {
          // (só a procura fica dentro da volta: com a pintura lá dentro, a placa de vídeo montava dez cópias dela)
          int i = -1; float s = 0.0, l = 0.0; for (int k = 0; k < 10; k++) { vec2 d = c - pistas[k].xy, e = pistas[k].zw; float s1 = dot(d, e), l1 = dot(d, vec2(-e.y, e.x)); if (abs(l1) <= 60.0 && s1 >= -80.0 && s1 <= 1300.0) { i = k; s = s1; l = l1; } }
          if (i < 0) return 0.0;
            vec2 f = pistas[i].zw, q = vec2(-f.y, f.x), w = max(vec2(abs(dot(gx, q)) + abs(dot(gy, q)), abs(dot(gx, f)) + abs(dot(gy, f))), vec2(0.004)); float perto = 1.0 - smoothstep(1000.0, 1250.0, dist), s0 = clamp(0.5 + g2.w * 1.2, 0.0, 0.999), a = abs(l), meio = abs(s - 655.0), ponta = 600.0 - meio;
            float acost = risco(meio, 606.0, w.y) * risco(a, 27.5, w.x), pista = risco(meio, 600.0, w.y) * risco(a, 22.5, w.x), patio = risco(s - 4.0, 52.0, w.y) * risco(a, 33.0, w.x), beira = risco(s - 4.0, 58.0, w.y) * risco(a, 39.0, w.x), tudo = max(acost, beira);
            if (tudo <= 0.0) return 0.0;
            vec3 asf = M_ASFALTO, con = M_CONCRETO; if (perto > 0.0) { asf = mix(asf, semRepetir(ASFALTO, c / 1.35, gx / 1.35, gy / 1.35, s0), perto); con = mix(con, semRepetir(CONCRETO, c / 2.0, gx / 2.0, gy / 2.0, s0), perto); }
            vec3 b = mix(asf * 1.22, M_TERRA * 0.8, 0.18 + 0.3 * g3.x); b = mix(b, asf * (0.98 + 0.05 * g2.x + 0.08 * g1.x) * (1.0 - 0.20 * exp(-a * a / 60.0) * (1.0 - smoothstep(200.0, 600.0, ponta))), pista);
            // a pintura: beiradas, linha do meio (30 m sim, 20 m não), a zebra, o número e o alvo de cada ponta
            const vec3 branco = vec3(0.84, 0.84, 0.82); float t = risco(a - 21.4, 0.45, w.x) * pista, u = s < 655.0 ? -l : l;
            t = max(t, risco(a, 0.40, w.x) * tracos(meio, 30.0, 50.0, w.y) * step(62.0, ponta));
            t = max(t, risco(ponta - 21.0, 15.0, w.y) * tracos(a - 1.75, 1.75, 3.5, w.x) * step(1.7, a) * step(a, 19.8));
            t = max(t, risco(ponta - 270.0, 22.5, w.y) * risco(a - 9.0, 3.0, w.x));
            if (dist < 1600.0) t = max(t, numero(s < 655.0 ? pistaNum[i] : mod(pistaNum[i] + 17.0, 36.0) + 1.0, vec2(-u, ponta - 47.0), w));
            b = mix(b, branco * (0.92 + 0.2 * g3.y), 0.88 * t * pista);
            // o pátio, em placas de concreto de 6 m, e a linha amarela que leva da boca do hangar ao meio da pista
            vec3 pl = con * (1.0 + 0.10 * g2.y + 0.10 * g3.z) * (1.0 - 0.38 * max(risco(abs(fract(l / 6.0) - 0.5) * 6.0, 0.03, w.x), risco(abs(fract(s / 6.0) - 0.5) * 6.0, 0.03, w.y))) * (1.0 - 0.22 * exp(-(a * a) / 40.0) * step(-2.0, s));
            b = mix(b, mix(asf * 1.22, M_TERRA * 0.8, 0.2), beira * (1.0 - acost)); b = mix(b, pl, patio * (1.0 - pista)); b = mix(b, vec3(0.80, 0.60, 0.13), 0.86 * risco(a, 0.12, w.x) * risco(s - 22.0, 62.0, w.y));
            cor = mix(cor, b, tudo);
            // à noite, as luzes pequenas da beirada da pista, a cada 60 m, e a luz da porta do hangar
            float n = abs(fract(s / 60.0) - 0.5) * 60.0, z = a - 23.6; poste = max(poste, step(55.0, s) * exp(-(n * n + z * z) / 5.0)); poste = max(poste, 0.9 * exp(-(a * a + (s - 4.0) * (s - 4.0)) / 500.0));
            return tudo;
        }
        // O aeroporto. p: metros a partir do meio da pista (x ao longo dela; os prédios ficam para o lado do z negativo). Pista 09/27 de 1.940 x 45 m com a pintura oficial, faixa de táxi de 23 m, quatro ligações, o pátio
        // em placas de concreto e, atrás dos prédios, a rua e o estacionamento. As medidas são as do desenho do chat das construções (PISTA, na peça 75)
        vec3 aeroporto(vec2 p, vec2 w, vec3 cor, vec3 asf, vec3 con, vec4 g1, vec4 g2, vec4 g3, float dist, inout float poste, out float duroA) {
          duroA = 0.0; vec2 a = abs(p); if (a.x > 1045.0 || p.y < -432.0 || p.y > 40.0) return cor;
          const vec3 branco = vec3(0.84, 0.84, 0.82), amarelo = vec3(0.80, 0.60, 0.13); float wm = max(w.x, w.y), xi = a.x > 644.0 ? 958.5 : 330.0, dx = abs(a.x - xi);
          float acost = risco(a.x, 1030.0, w.x) * risco(a.y, 30.0, w.y), pista = risco(a.x, 970.0, w.x) * risco(a.y, 22.5, w.y), taxi = risco(a.x, 970.0, w.x) * risco(p.y + 180.0, 11.5, w.y), liga = risco(dx, 11.5, w.x) * risco(p.y + 99.25, 69.75, w.y);
          // os cantos arredondados (18 m) das ligações
          float e = min(p.y + 168.5, -30.0 - p.y); if (e > -1.0 && e < 18.0 && dx < 29.5 && a.x < 970.0) liga = max(liga, clamp((length(vec2(dx - 29.5, e - 18.0)) - 18.0) / wm + 0.5, 0.0, 1.0));
          float patio = risco(p.x, 250.0, w.x) * risco(p.y + 262.25, 70.75, w.y), rua = risco(p.x, 250.0, w.x) * risco(p.y + 380.0, 47.0, w.y), tudo = max(max(max(acost, taxi), liga), max(patio, rua)); if (tudo <= 0.0) return cor; duroA = tudo;
          vec3 b = mix(asf * 1.22, M_TERRA * 0.8, 0.15 + 0.25 * g3.x), liso = asf * (1.0 + 0.05 * g2.x + 0.08 * g1.x);
          float y = a.y, ponta = 970.0 - a.x, pneu = exp(-pow((ponta - 400.0) / 190.0, 2.0)) * (1.0 - smoothstep(2.5, 9.5, y)); b = mix(b, liso * 0.98 * (1.0 - 0.40 * pneu * (0.75 + 0.5 * g3.y)), pista);
          b = mix(b, liso * 1.08 * (1.0 - 0.10 * exp(-pow((p.y + 180.0) / 4.0, 2.0))), max(taxi, liga * (1.0 - acost)));
          // a tinta da pista: beiradas, zebra, números, linha do meio, alvo e as marcas de toque
          float k = risco(y - 21.75, 0.45, w.y) * step(6.0, ponta); k = max(k, risco(ponta - 28.85, 22.85, w.x) * tracos(y - 2.625, 1.75, 3.5, w.y) * step(1.75, y) * step(y, 21.0));
          k = max(k, risco(y, 0.45, w.y) * tracos(ponta - 112.25, 36.5, 60.8, w.x) * step(94.0, ponta)); k = max(k, risco(ponta - 333.85, 22.85, w.x) * risco(y - 15.5, 4.55, w.y));
          k = max(k, (risco(ponta - 163.45, 11.45, w.x) * step(y, 19.4) + risco(ponta - 468.45, 11.45, w.x) * step(y, 16.1) + risco(ponta - 621.45, 11.45, w.x) * step(y, 12.8)) * tracos(y - 11.85, 1.8, 3.3, w.y) * step(10.9, y));
          if (dist < 3000.0 && ponta < 90.0) k = max(k, numero(p.x < 0.0 ? 9.0 : 27.0, vec2(p.x < 0.0 ? p.y : -p.y, ponta - 63.0) * 0.5, w.yx * 0.5));
          b = mix(b, branco * (0.92 + 0.2 * g3.y), 0.88 * min(k, 1.0) * pista);
          // o pátio, em placas de 7,5 m, com o risco amarelo que leva cada avião à vaga; na frente, a rua das cargas
          vec2 j = abs(fract(p / 7.5) - 0.5) * 7.5; vec3 pl = con * (1.0 + 0.10 * g2.y + 0.10 * g3.z) * (1.0 - 0.36 * max(risco(j.x, 0.03, w.x), risco(j.y, 0.03, w.y))) * (1.0 - 0.12 * smoothstep(0.0, 0.3, g2.z)); b = mix(b, pl, patio * (1.0 - taxi));
          float vaga = p.x > 6.0 && p.x < 138.0 ? abs(fract((p.x - 6.0) / 44.0) - 0.5) * 44.0 : 1e3, am = max(risco(p.y + 225.0, 0.20, w.y) * risco(p.x, 238.0, w.x), risco(vaga, 0.20, w.x) * risco(p.y + 254.0, 29.0, w.y));
          am = max(am, max(risco(p.y + 180.0, 0.20, w.y) * risco(a.x, 958.0, w.x), risco(dx, 0.20, w.x) * risco(p.y + 103.0, 77.0, w.y))); am = max(am, risco(dx, 11.0, w.x) * (risco(p.y + 89.3, 0.7, w.y) + tracos(p.x, 0.9, 1.8, w.x) * risco(p.y + 86.5, 0.7, w.y)));
          b = mix(b, amarelo, 0.86 * min(am, 1.0) * max(max(taxi, liga), patio)); b = mix(b, branco, 0.72 * (risco(p.y + 288.0, 0.15, w.y) + risco(p.y + 296.0, 0.15, w.y)) * patio);
          // atrás dos prédios: a rua de chegada e o estacionamento, com os carros
          vec3 r = liso * 1.10; vec2 q = vec2(p.x + 246.0, p.y + 418.0); float v = mod(q.y, 16.0), dentroE = step(0.0, q.x) * step(q.x, 220.0) * step(0.0, q.y) * step(q.y, 48.0);
          if (dentroE > 0.0 && wm < 6.0) { float n = floor(q.x / 2.5), vg = step(3.0, abs(v - 8.0)); r = mix(r, vec3(0.82), 0.75 * vg * risco(abs(fract(q.x / 2.5 + 0.5) - 0.5) * 2.5, 0.05, w.x)); float h = sorteia(ivec2(int(n) + 4001, int(floor(q.y / 16.0)) * 2 + (v > 8.0 ? 1 : 0) + 733)); if (h < 0.62) r = mix(r, carro(r, vec2(q.x - (n + 0.5) * 2.5, v > 8.0 ? v - 13.5 : v - 2.5), fract(h * 91.0), w), vg * (1.0 - smoothstep(1600.0, 3000.0, dist))); }
          b = mix(b, r, rua * (1.0 - patio));
          // à noite: a beirada da pista a cada 60 m, e os refletores do pátio
          float nx = abs(fract(p.x / 60.0) - 0.5) * 60.0, nz = y - 23.6; poste = max(poste, step(a.x, 970.0) * exp(-(nx * nx + nz * nz) / 5.0)); poste = max(poste, 0.62 * exp(-pow(max(a.x - 200.0, 0.0) / 60.0, 2.0) - pow(max(abs(p.y + 330.0) - 60.0, 0.0) / 34.0, 2.0)));
          return mix(cor, b, tudo);
        }
        ${GLSL_MIUDO}        // O chão da cidade no ponto c. cor: entra a do campo e sai a da cidade; coado: a sombra das casas; poste: a luz dos postes à noite. Devolve quanto do ponto é cidade (0 a 1)
        bool ehCidade(vec2 c) { if (abs(c.x) >= MEIO_C.x || abs(c.y) >= MEIO_C.y) return false; ivec2 kc = ivec2((c + MEIO_C) / 8.0); return texelFetch(cidTab, ivec2((int(texelFetch(cidTab, ivec2(kc.x, 0), 0).x) + 16 * int(texelFetch(cidTab, ivec2(kc.y, 1), 0).x)) * 4, 2), 0).x > 0.5; }
        float cidadeEm(vec2 c, vec2 gx, vec2 gy, float dist, vec4 g0, vec4 g1, vec4 g2, vec4 g3, inout vec3 cor, inout float coado, inout float poste, out float duro) {
          duro = 0.0; if (abs(c.x) >= MEIO_C.x || abs(c.y) >= MEIO_C.y) return 0.0;
          vec2 wd = max(abs(gx) + abs(gy), vec2(0.004)); float w = max(wd.x, wd.y), perto = 1.0 - smoothstep(1000.0, 1250.0, dist), s0 = clamp(0.5 + g2.w * 1.2, 0.0, 0.999);
          ivec2 kc = ivec2((c + MEIO_C) / 8.0); vec4 cx = texelFetch(cidTab, ivec2(kc.x, 0), 0), cz = texelFetch(cidTab, ivec2(kc.y, 1), 0); int o = (int(cx.x) + 16 * int(cz.x)) * 4;
          vec4 A = texelFetch(cidTab, ivec2(o, 2), 0), B = texelFetch(cidTab, ivec2(o + 1, 2), 0), C = texelFetch(cidTab, ivec2(o + 2, 2), 0), D = texelFetch(cidTab, ivec2(o + 3, 2), 0);
          // a quadra do ponto (as quadras juntas contam como uma)
          vec2 passo = vec2(cx.z - cx.y, cz.z - cz.y) / A.yz, u = c - vec2(cx.y, cz.y), ab = min(floor(u / passo), A.yz - 1.0), q1 = vec2(1.0); bool esp = false;
          if (C.x > 0.5) { vec2 fim = floor(C.xy / 32.0), ini = C.xy - 32.0 * fim; if (all(greaterThan(ab, ini - 0.5)) && all(lessThan(ab, fim - 0.5))) { ab = ini; q1 = fim - ini; esp = true; } }
          vec2 dentro = A.x < 1.5 ? vec2(1.0) : A.x > 2.5 && A.x < 3.5 ? vec2(3.0, 2.0) : vec2(2.0);          // (a mesma tabela DENTRO do traçado)
          vec4 r = vec4(ab.x < 0.5 ? B.x : dentro.x, ab.x + q1.x > A.y - 0.5 ? B.y : dentro.x, ab.y < 0.5 ? B.z : dentro.y, ab.y + q1.y > A.z - 0.5 ? B.w : dentro.y);
          vec2 v = u - ab * passo, V = q1 * passo; bool les = v.x > V.x * 0.5, sul = v.y > V.y * 0.5;
          float tV = les ? r.y : r.x, tH = sul ? r.w : r.z, dV = les ? V.x - v.x : v.x, dH = sul ? V.y - v.y : v.y;          // a rua em pé (norte a sul) e a deitada mais perto, e os metros até o meio delas
          vec2 M = vec2(meiaDe(tV), meiaDe(tH)), T = vec2(todaDe(tV), todaDe(tH)); float bV = tV > 0.5 ? dV - M.x : 1e4, bH = tH > 0.5 ? dH - M.y : 1e4;
          float redonda = bV < 4.0 && bH < 4.0 ? 4.0 - length(vec2(4.0 - bV, 4.0 - bH)) : min(bV, bH), nitido = 1.0 - smoothstep(1.0, 2.5, w), wr = bV < bH ? wd.x : wd.y;
          float asfalto = mix(uniao(risco(dV, M.x, wd.x), risco(dH, M.y, wd.y)), clamp(0.5 - redonda / (bV < 4.0 && bH < 4.0 ? w : wr), 0.0, 1.0), nitido), toda = uniao(risco(dV, T.x, wd.x), risco(dH, T.y, wd.y));
          if (tV < 0.5 && tH < 0.5) { float cod = floor(C.w / ((les ? 4.0 : 1.0) * (sul ? 16.0 : 1.0))), t = mod(cod, 4.0); if (t > 0.5) { float d = length(vec2(dV, dH)); asfalto = clamp(0.5 - (d - meiaDe(t)) / w, 0.0, 1.0); toda = clamp(0.5 - (d - todaDe(t)) / w, 0.0, 1.0); redonda = d - meiaDe(t); } }
          bool campo = A.x < 0.5; if (campo && toda <= 0.0) return 0.0;
          vec3 grama = M_VERDE * 1.02 * (1.0 + 0.18 * g2.y + 0.10 * g3.y); if (perto > 0.0) grama = mix(grama, semRepetir(VERDE, c / 3.0, gx / 3.0, gy / 3.0, s0) * (1.0 + 0.18 * g2.y), perto);
          vec3 concreto = M_CONCRETO; if (perto > 0.0) concreto = mix(concreto, semRepetir(CONCRETO, c / 2.0, gx / 2.0, gy / 2.0, s0), perto);
          vec3 negro = M_ASFALTO * 1.14; if (perto > 0.0) negro = mix(negro, semRepetir(ASFALTO, c / 1.35, gx / 1.35, gy / 1.35, s0) * 1.14, perto); negro *= 1.0 + 0.05 * g2.x + 0.10 * g1.x;
          ivec2 b = ivec2(int(cx.x) * 32 + int(ab.x), int(cz.x) * 32 + int(ab.y));
          // de longe e de lado não se vê o chão: as casas escondem as ruas atrás delas, e o que aparece são telhados, frentes de casa e copas. subida: o quanto a vista desce; claraF: a luz na frente das casas
          float some3 = smoothstep(4200.0, 5400.0, dist), subida = 1.0, claraF = 1.0; vec2 ol = vec2(0.0, 1.0);
          if (some3 > 0.0) { float cy = abs(cameraPosition.y); subida = max(cy / sqrt(max(dist * dist - cy * cy, 1.0)), 0.02); ol = normalize(cameraPosition.xz - vP.xz + 1.0e-3); claraF = 0.36 + 0.56 * min(max(dot(ol, solDir.xz), 0.0) / max(solDir.y, 0.30), 1.12); }

          // ---- por dentro da quadra ----
          float grao = 0.0, graoV = 0.12; bool graoP = false;          // (o granulado de longe: quanto, quanto dele é copa e se é de prédio)
          if (!campo && toda < 1.0) {
            vec2 T0 = vec2(todaDe(r.x), todaDe(r.z)), I = V - T0 - vec2(todaDe(r.y), todaDe(r.w)), i0 = v - T0, mm = i0 - I * 0.5; float dq = min(min(i0.x, I.x - i0.x), min(i0.y, I.y - i0.y));
            float sorte = sorteia(b * 131 + 77); int chao = esp ? int(C.z + 0.5) : A.x < 1.5 ? (sorte < D.w ? 2 : 7) : A.x < 2.5 ? 2 : A.x < 3.5 ? (sorte < 0.44 ? 1 : sorte < 0.86 ? 2 : 3) : A.x < 4.5 ? 4 : A.x < 5.5 ? 3 : 6;
            graoP = chao != 7; grao = chao == 7 ? 0.66 : chao == 2 ? 0.80 : chao == 3 ? 0.55 : chao == 1 && !esp ? 0.45 : 0.0; graoV = chao == 7 ? 0.08 + 0.24 * sorteia(ivec2(b.x * 131 + 60, b.y * 131 + 61)) : 0.07;
            if (chao == 7) {
              // as casas: duas filas de lotes, costas com costas. Cada lote é a foto de cima da casa dele
              bool deita = A.w < 0.5; float S = deita ? I.x : I.y, Tt = deita ? I.y : I.x, s = deita ? i0.x : i0.y, t = deita ? i0.y : i0.x; int fila = t > Tt * 0.5 ? 1 : 0;
              float h = sorteia(ivec2(b.x * 131 + 120 + fila, b.y * 131 + 7)); int g = h < D.x ? 0 : h < D.y ? 1 : h < D.z ? 2 : 3; float larguraG = g == 0 ? 5.55 : g == 1 ? 8.15 : g == 2 ? 10.25 : 15.2; int de = g == 0 ? 0 : g == 1 ? 5 : g == 2 ? 12 : 16, quantas = Tt * 0.5 < 25.2 ? (g == 0 ? 2 : g == 1 ? 7 : 3) : (g == 0 ? 5 : g == 1 ? 7 : g == 2 ? 4 : 3);
              float n = max(1.0, floor(S / larguraG + 0.001)), larg = S / n, k = clamp(floor(s / larg), 0.0, n - 1.0), h2 = sorteia(ivec2(b.x * 131 + int(k), b.y * 131 + 40 + fila)); int casa = de + int(floor(h2 * float(quantas)));
              vec2 F = texelFetch(cidTab, ivec2(casa, 3), 0).xy; float sg = (deita == (fila == 1) ? 1.0 : -1.0) * (fract(h2 * 64.0) < 0.5 ? -1.0 : 1.0), sd = fila == 1 ? -1.0 : 1.0, e = sg * (s - (k + 0.5) * larg), d = fila == 1 ? Tt - t : t, longe = smoothstep(3.5, 9.0, sqrt(wd.x * wd.y) * 0.6 + 0.4 * w);
              #define NO_LOTE(z) vec2(sg * (deita ? (z).x : (z).y) / F.x, sd * (deita ? (z).y : (z).x) / F.y)
              vec2 uc = vec2(e / F.x + 0.5, d / F.y), ux = NO_LOTE(gx), uy = NO_LOTE(gy); vec3 a = vec3(0.0); float wt = deita ? wd.y : wd.x, wsS = deita ? wd.x : wd.y;
              if (longe > 0.0) {
                // de longe: a cor média de cada casa; depois a de cada quatro casas; depois a da fila toda. Assim o bairro continua com telhados de cores diferentes, sem virar uma mancha só nem piscar
                vec4 cg = texelFetch(cidTab, ivec2(64 + 2 * g + (Tt * 0.5 < 25.2 ? 1 : 0), 3), 0); float c1 = cabe(larg * 1.7, wsS) * cabe(40.0, wt), c4 = cabe(larg * 7.0, wsS) * cabe(52.0, wt); vec3 md = cg.rgb;
                if (c4 > 0.0) { vec3 m4 = vec3(0.0); float k4 = floor(k * 0.25) * 4.0; for (int i = 0; i < 4; i++) m4 += texelFetch(cidTab, ivec2(32 + de + int(floor(sorteia(ivec2(b.x * 131 + int(min(k4 + float(i), n - 1.0)), b.y * 131 + 40 + fila)) * float(quantas))), 3), 0).rgb; md = mix(md, m4 * 0.25, c4); }
                if (c1 > 0.0) md = mix(md, texelFetch(cidTab, ivec2(32 + casa, 3), 0).rgb, c1);
                // o quintal de trás e as copas das árvores, com cada quadra mais ou menos arborizada
                float vq = sorteia(ivec2(b.x * 131 + 60, b.y * 131 + 61)), lote = clamp(cg.w / (Tt * 0.5), 0.0, 1.0), qt = mix(1.0 - lote, smoothstep(-0.5, 0.5, (d - cg.w) / max(wt, 0.5)), cabe(34.0, wt));
                a = mix(md * (0.97 + 0.06 * g2.x), mix(M_VERDE * 0.96, M_TERRA * 1.05, 0.30), qt); a = mix(a, M_COPA, (0.05 + 0.20 * vq) * mix(0.75, 1.5, qt) * (1.0 + 1.2 * g2.z)); coado *= 1.0 - 0.16 * longe;
                if (some3 > 0.0) { a = mix(a, texelFetch(cidTab, ivec2(192 + 2 * g + (Tt * 0.5 < 25.2 ? 1 : 0), 3), 0).rgb * claraF, some3 * min(9.0 / subida * abs(deita ? ol.y : ol.x) / 71.5, 0.50)); a = mix(a, M_COPA * 1.30, some3 * min(9.0 / subida * (0.15 + 0.55 * vq) / 71.5, 0.36)); }
              }
              if (longe < 1.0) {
                vec3 lo; float tom = 0.93 + 0.14 * fract(h2 * 1024.0);
                if (uc.y < 1.0 && abs(uc.x - 0.5) < 0.5) {
                  vec4 f = textureGrad(casasFoto, vec3(uc, float(casa)), ux, uy); lo = f.rgb * tom;
                  // a sombra que a casa e os muros fazem no próprio quintal
                  if (dist < 1200.0) { vec2 z = NO_LOTE(solDir.xz / max(solDir.y, 0.30)); float h0 = f.a * 10.0, so = 0.0; for (int i = 0; i < 4; i++) { float dh = 0.8 + 1.3 * float(i); vec2 y = uc + z * dh; if (abs(y.x - 0.5) < 0.5 && abs(y.y - 0.5) < 0.5) so = max(so, smoothstep(0.0, 0.6, textureGrad(casasFoto, vec3(y, float(casa)), ux, uy).a * 10.0 - h0 - dh)); } coado *= 1.0 - 0.94 * so * (1.0 - longe) * (1.0 - smoothstep(900.0, 1200.0, dist)); }
                } else {
                  // o que sobra atrás da casa: quintal de grama, de terra ou de cimento, com o muro entre os lotes
                  float f = fract(h2 * 4096.0); lo = f < 0.55 ? grama * 0.98 : f < 0.75 ? mix(M_TERRA * 1.08, grama, 0.35 + 0.6 * g3.x) : concreto * 0.90; lo *= 0.94 + 0.12 * fract(h2 * 777.0);
                  lo = mix(lo, M_CONCRETO * 0.86, max(risco(larg * 0.5 - abs(e), 0.09, wsS), risco(Tt * 0.5 - d, 0.09, wt)));
                }
                a = mix(lo, a, longe);
              }
              cor = a;
            } else if (chao == 2) {
              // calçadão: placas de 2,4 m com gramados no meio
              vec3 a = concreto * 0.95 * (1.0 + 0.10 * g2.y + 0.08 * g3.y) * (1.0 - 0.30 * max(risco(abs(fract(i0.x / 2.4) - 0.5) * 2.4, 0.02, wd.x), risco(abs(fract(i0.y / 2.4) - 0.5) * 2.4, 0.02, wd.y)));
              vec2 z = i0 / 13.0, j = floor(z), f = abs((z - j - 0.5) * 13.0); float h = sorteia(b * 97 + ivec2(j)), longe = smoothstep(2.0, 8.0, w); a = mix(a, grama, mix(h < 0.40 && dq > 3.0 ? clamp(0.5 - (max(f.x, f.y) - 4.9) / w, 0.0, 1.0) : 0.0, 0.22, longe)); if (longe > 0.0) { vec2 y = i0 / 31.0; float p = sorteia(b * 97 + ivec2(floor(y)) * 7 + 3), z4 = cabe(46.0, w); vec3 te = mix(vec3(0.44, 0.42, 0.38), p < 0.30 ? vec3(0.27, 0.27, 0.28) : p < 0.55 ? vec3(0.56, 0.55, 0.52) : p < 0.78 ? vec3(0.40, 0.31, 0.25) : vec3(0.47, 0.44, 0.38), z4); a = mix(a, te, 0.55 * longe); } cor = a; duro = 1.0;
            } else if (chao == 3) {
              // pátio e estacionamento: vagas de 2,5 x 5 m dos dois lados de um corredor de 6 m
              vec3 a = mix(negro * 1.08, concreto * 0.72, 0.12 + 0.26 * smoothstep(-0.22, 0.22, g2.z)) * (1.0 + 0.10 * g3.y); vec2 z = i0 - 4.0; float y = mod(z.y, 16.0), vaga = step(3.0, abs(y - 8.0)); if (dq > 4.0 && w < 6.0) {
                float n = floor(z.x / 2.5); a = mix(a, vec3(0.82), 0.75 * vaga * risco(abs(fract(z.x / 2.5 + 0.5) - 0.5) * 2.5, 0.05, wd.x)); float h = sorteia(b * 61 + ivec2(int(n), int(floor(z.y / 16.0)) * 2 + (y > 8.0 ? 1 : 0))); if (h < 0.34) a = mix(a, carro(a, vec2(z.x - (n + 0.5) * 2.5, y > 8.0 ? y - 13.5 : y - 2.5), fract(h * 91.0), wd), vaga * (1.0 - smoothstep(1600.0, 3000.0, dist))); }
              cor = a; duro = 1.0;
            } else {
              // gramados: praça, parque, bosque e a volta do aeroporto
              vec3 a = gramado(c, gx, gy, dist, chao == 6 ? 0.06 : -0.10, g0, g1, g2);
              if (chao == 5) a = mix(a, M_TERRA * 0.80, 0.35 + 0.5 * g3.x);
              if (chao != 6) {
                float cam = 1e4; if (chao == 1) { float li = length(I), rr = length(mm); cam = min(min(abs(mm.x * I.y - mm.y * I.x), abs(mm.x * I.y + mm.y * I.x)) / li - 1.7, min(abs(rr - 0.30 * min(I.x, I.y)) - 2.0, rr - 9.0)); cam = min(cam, abs(dq - 1.6) - 1.6); } else cam = min(trilha(c) - (chao == 4 ? 2.4 : 1.4), chao == 4 ? abs(dq - 24.0) - 2.0 : 1e4);
                float q = clamp(0.5 - cam / w, 0.0, 1.0) * (1.0 - smoothstep(5.0, 14.0, w)); a = mix(a, mix(concreto * 1.02, M_TERRA * 1.28, chao == 1 ? 0.10 : 0.55) * (1.0 + 0.14 * g3.y), 0.94 * q);
              }
              if (chao == 6) { float da; a = aeroporto(c - ${AERO ? `vec2(${AERO.x.toFixed(1)}, ${AERO.z.toFixed(1)})` : 'vec2(1.0e5)'}, wd, a, negro, concreto, g1, g2, g3, dist, poste, da); duro = max(duro, da); }
              cor = a;
            }
          }

          // ---- a calçada: guia, placas de 1,20 m ----
          if (toda > 0.0) {
            bool eV = bV < bH; float a = eV ? bV : bH, l = eV ? c.y : c.x; vec2 ww = eV ? wd : wd.yx;
            float junta = max(risco(abs(fract(l / 1.2) - 0.5) * 1.2, 0.012, ww.y), risco(abs(fract((redonda - 0.15) / 1.175 + 0.5) - 0.5) * 1.175, 0.012, ww.x)) * step(0.3, redonda);
            vec3 k = concreto * (1.0 - 0.42 * junta) * (1.0 + 0.10 * g3.y) * (1.0 - 0.35 * risco(redonda - 0.02, 0.05, w)); cor = mix(cor, k, toda);
          }
          // ---- o asfalto ----
          if (asfalto > 0.0) {
            vec3 k = negro; bool cruza = bV < 0.0 && bH < 0.0;
            if (!cruza && (tV > 0.5 || tH > 0.5)) {
              bool eV = bV < bH; float ida = (les != sul) == eV ? 0.0 : 1.0;
              k = pintura(k, eV ? tV : tH, eV ? dV : dH, eV ? c.y : c.x, eV ? bH : bV, eV ? tH : tV, ida, eV ? wd : wd.yx, ivec2(b.x * 977 + (eV ? (les ? 5 : 0) : (sul ? 507 : 502)), b.y * 613 + (eV ? 0 : 77)), dist, grama);
            }
            k = mix(k, M_CONCRETO * 0.86, clamp((redonda + 0.30) / w + 0.5, 0.0, 1.0) * nitido);          // a sarjeta
            cor = mix(cor, k, asfalto); duro = max(duro, asfalto);
          }
          if (some3 > 0.0 && toda > 0.0) {
            bool eV = bV < bH; float t1 = eV ? tV : tH, some4 = some3 * toda; if (t1 < 1.5 && A.x < 1.5) cor = mix(cor, mix(mix(M_TELHAS, texelFetch(cidTab, ivec2(194, 3), 0).rgb * claraF, 0.42), M_COPA * 1.30, 0.22), some4 * (1.0 - clamp((16.0 - 4.5 / subida * abs(eV ? ol.x : ol.y)) / 12.0, 0.0, 1.0)));
            else if (t1 > 1.5) cor = mix(cor, M_COPA * 1.30, some4 * min(0.20 + 0.16 / subida, 0.62));          // (as ruas grandes têm árvores dos dois lados)
          }
          if (some3 > 0.0) { float t1 = bV < bH ? tV : tH; grao = mix(grao, campo ? 0.0 : t1 < 1.5 ? 0.62 : 0.30, toda); if (grao > 0.01) cor = miudo(c, gx, gy, ol, graoP, graoV, cor, some3 * grao); }
          duro = max(duro, 0.9 * toda);
          // à noite: a luz dos postes, de 32 em 32 m, trocando de lado; de longe, a rua toda clareada por igual
          if (noite > 0.01) {
            vec2 pV = vec2(dV - max(M.x - 0.8, 0.0), (fract(c.y / 32.0 + (les ? 0.5 : 0.0)) - 0.5) * 32.0), pH = vec2(dH - max(M.y - 0.8, 0.0), (fract(c.x / 32.0 + (sul ? 0.5 : 0.0)) - 0.5) * 32.0);
            float l = max(tV > 0.5 ? exp(-dot(pV, pV) / 95.0) : 0.0, tH > 0.5 ? exp(-dot(pH, pH) / 95.0) : 0.0), m = max(tV > 0.5 ? exp(-pV.x * pV.x / 150.0) : 0.0, tH > 0.5 ? exp(-pH.x * pH.x / 150.0) : 0.0) * 0.42; poste = max(poste, mix(l + 0.10 * m, m, smoothstep(5.0, 16.0, w)));
          }
          return campo ? toda : 1.0;
        }`;
  // as fotos das casas (estudio/junta_obras.py): 19 casas x 3 vistas (de cima; frente e fundo; lados), cada uma de 128 x 256, com a quarta conta (altura ou vidro) na metade de baixo da folha
  function fotosDasCasas(THREE, img, menor) {
    const N = CASAS.length, k = menor ? 2 : 1, w = 128 / k, h = 256 / k, tela = document.createElement('canvas'); tela.width = 128 * N / k; tela.height = 1536 / k; const lapis = tela.getContext('2d', { willReadFrequently: true }); lapis.drawImage(img, 0, 0, tela.width, tela.height);
    const px = lapis.getImageData(0, 0, tela.width, tela.height).data, d = new Uint8Array(w * h * 4 * N * 3), W = tela.width, meia = tela.height / 2;
    for (let c = 0; c < 3; c++) for (let n = 0; n < N; n++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = 4 * ((c * N + n) * w * h + y * w + x), i = 4 * ((c * h + y) * W + n * w + x), j = 4 * ((meia + c * h + y) * W + n * w + x); d[o] = px[i]; d[o + 1] = px[i + 1]; d[o + 2] = px[i + 2]; d[o + 3] = px[j]; }
    const t = new THREE.DataArrayTexture(d, w, h, N * 3); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.userData = { d, w, h, N }; return t;
  }
  // o que o relevo.js precisa para pintar a cidade: { glsl, uniforms, toca(x0, z0, t) = este ladrilho encosta na cidade ou numa pista? }
  const imagem = (a) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error(a)); i.src = PASTA + 'texturas/' + a + '?' + V; });
  const X_MIN = GX[0] - 18, X_MAX = GX[NX] + 18, Z_MIN = GZ[0] - 18, Z_MAX = GZ[NZ] + 18;
  const toca = (x0, z0, t) => {
    const mx = x0 + t / 2 - L * Math.round((x0 + t / 2) / L), mz = z0 + t / 2 - L * Math.round((z0 + t / 2) / L), m = t / 2; if (mx + m > X_MIN && mx - m < X_MAX && mz + m > Z_MIN && mz - m < Z_MAX) return true;
    for (const h of HANGARES) { const dx = mx - (h.x + h.fx * 600), dz = mz - (h.z + h.fz * 600); if (Math.abs(dx) > m + 700 || Math.abs(dz) > m + 700) continue; const s = Math.abs(dx * h.fx + dz * h.fz), l = Math.abs(-dx * h.fz + dz * h.fx), q = m * (Math.abs(h.fx) + Math.abs(h.fz)); if (s < 700 + q && l < 42 + q) return true; }
    return false;
  };

  // ---------- as casas e os prédios em pé ----------
  // Uma malha só para todas as casas e outra para todos os prédios: a placa de vídeo busca a forma de cada um numa tabela (pecas.bin), e cada cópia leva só o lugar, qual é, para que lado olha e um sorteio.
  // Até 4 km em volta do caça (pedido de 30/12/2026) cada casa e cada prédio aparece inteiro, com a foto de cada parede. As faces vêm na ordem da silhueta (gera/faz_pecas.js): com a distância saem só as que ficaram menores que um ponto da tela.
  // De 4 km em diante as casas viram fileiras (6_fileiras) e os prédios continuam, os mais altos até 10 km.
  const LEVES = [];          // os prédios com forma leve, na ordem da tabela; qualP[n] = a linha do prédio número n
  const qualP = new Int8Array(80).fill(-1);
  const abreJSON = (a) => fetch(PASTA + a + '?' + V).then((r) => { if (!r.ok) throw new Error(a + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json(); });
  // a tabela das formas: cada linha é um modelo; por face, 4 cantos (x, y, z e a posição na foto) e um ponto com a normal e o tipo (-1 = não tem face)
  function tabelaDeFormas(THREE, modelos, porFace, base, faces) {
    const lado = faces * 5, d = new Float32Array(lado * modelos.length * 4); d.fill(-1);
    modelos.forEach((m, k) => { for (let f = 0; f < m.f.length / porFace && f < faces; f++) {
      const o = f * porFace, i = 4 * (k * lado + f * 5), v = []; for (let c = 0; c < 4; c++) { const [x, y, z, a, b] = m.f.slice(o + 5 * c, o + 5 * c + 5); v.push([x / 100, y / 100, z / 100]); d.set([x / 100, y / 100, z / 100, a + base * b + (porFace === 22 ? 1048576 * m.f[o + 20] : 0)], i + 4 * c); }
      // a normal: da diagonal das faces (os cantos vão em volta, vistos de fora)
      const p = [0, 1, 2].map((q) => v[2][q] - v[0][q]), q = [0, 1, 2].map((e) => v[3][e] - v[1][e]); let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const l = Math.hypot(...n) || 1; n = n.map((e) => e / l); const tipo = m.f[o + porFace - 1]; if (tipo === (porFace === 22 ? 0 : 1) || (porFace === 21 && tipo === 2)) { if (n[1] < 0) n = n.map((e) => -e); } d.set([...n, tipo], i + 16);
    } });
    const t = new THREE.DataTexture(d, lado, modelos.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
  }
  function malhaDeFaces(THREE, faces, cabe) {
    const g = new THREE.InstancedBufferGeometry(), c = new Float32Array(faces * 8), i = new Uint16Array(faces * 6); for (let f = 0; f < faces; f++) { for (let k = 0; k < 4; k++) c.set([f, k], 8 * f + 2 * k); i.set([4 * f, 4 * f + 1, 4 * f + 2, 4 * f, 4 * f + 2, 4 * f + 3], 6 * f); }
    g.setAttribute('canto', new THREE.BufferAttribute(c, 2)); g.setIndex(new THREE.BufferAttribute(i, 1)); const a = new THREE.InstancedBufferAttribute(new Float32Array(cabe * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('inst', a); g.instanceCount = 0; return g;
  }
  const GLSL_PECA_V = `
      attribute vec2 canto; attribute vec4 inst;          // inst: lugar (x, z), qual + 64 x lado + 256 x espelhada, sorteio
      #ifdef SOLTA
      attribute vec4 solo;          // casa fora da cidade: a altura do piso e para onde é a frente (cosseno e seno), em qualquer rumo
      #endif
      uniform highp sampler2D formas;
      vec2 vira(float g, vec2 p) { return g < 0.5 ? p : g < 1.5 ? vec2(p.y, -p.x) : g < 2.5 ? -p : vec2(-p.y, p.x); }
      vec4 A, F; vec3 base, P, Nn; float qual, dist;
      bool monta() {
        float cod = inst.z, g = mod(floor(cod / 64.0), 4.0); qual = mod(cod, 64.0); ivec2 t = ivec2(int(canto.x + 0.5) * 5, int(qual + 0.5));
        A = texelFetch(formas, t + ivec2(int(canto.y + 0.5), 0), 0); F = texelFetch(formas, t + ivec2(4, 0), 0); base = modelMatrix[3].xyz + vec3(inst.x, 0.0, inst.y);
        #ifdef SOLTA
        base.y += solo.x;
        #endif
        dist = distance(cameraPosition, base);
        if (F.w < -0.5) return false; vec2 p = A.xz, q = F.xz; if (cod > 255.5) { p.x = -p.x; q.x = -q.x; } p = vira(g, p); q = vira(g, q);
        #ifdef SOLTA
        p = vec2(p.x * solo.y + p.y * solo.z, p.y * solo.y - p.x * solo.z); q = vec2(q.x * solo.y + q.y * solo.z, q.y * solo.y - q.x * solo.z);
        #endif
        P = vec3(p.x, A.y, p.y); Nn = vec3(q.x, F.y, q.y); return true;
      }`;
  // a luz das peças: a mesma do chão e das árvores do mapa
  const GLSL_LUZ_PECA = `
      uniform vec3 solDir; uniform vec3 corSol; uniform sampler2D luzRelevo;
      vec3 luzPeca(vec3 N, float s, float aberto) {
        vec3 m = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite); float d = min(max(dot(N, solDir), 0.0) / max(solDir.y, 0.30), 1.12);
        return m * (0.20 + 0.80 * aberto) * (0.78 + 0.22 * N.y) + (vec3(1.0) - m) * corSol * (d * s + 0.13 * aberto * (1.0 - abs(N.y)) * (1.0 - noite));          // (0,13: o sol que bate no chão e nas casas em frente e volta para a parede que está na sombra)
      }`;

  // o que vai para a cena: { grupo, atualizar(camera, vista), sombra(luz) }
  function criar(o) {
    const { THREE, uniSombra, GLSL_SOMBRA, solDir, corSol, luzRelevo, agua, matProfundidade } = o, grupo = new THREE.Group(), leve = !!o.leve, D = eu.dado;
    const LONGE_CASA = 4000, FACES_CASA = [38, 24, 16, 12, 8, 6], CORTES = leve ? [260, 600, 1050, 1750, 2600] : [450, 900, 1600, 2400, 3200], F_CASA = 38, PONTO = leve ? 0.0026 : 0.0016;          // PONTO: a cada metro de distância, quantos metros cabem num ponto da tela
    const mar = agua || {}, doMar = (k, v) => mar[k] || { value: v }, comum = () => { const u = Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), uniSombra, { solDir: { value: solDir }, corSol: { value: corSol }, luzRelevo: { value: luzRelevo } }); for (const k of ['horizonte', 'ar']) if (THREE.UniformsLib.fog[k]) u[k] = THREE.UniformsLib.fog[k]; return u; };
    const formasC = tabelaDeFormas(THREE, D.pecas.casas, 22, 1024, F_CASA), formasP = tabelaDeFormas(THREE, D.pecas.predios, 21, 4096, 164);
    // ---- casas ----
    const uC = Object.assign(comum(), { formas: { value: formasC }, casasFoto: { value: D.casas }, cortes: { value: CORTES }, some: { value: new THREE.Vector2(LONGE_CASA * 0.90, LONGE_CASA) } });
    const vertCasa = (sombra) => (sombra ? `
      ${GLSL_PECA_V}
      void main() { if (!monta()) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } gl_Position = projectionMatrix * viewMatrix * vec4(base + P, 1.0); }` : `
      uniform vec2 some; uniform float cortes[${CORTES.length}]; varying highp vec3 vP; varying vec3 vUv; varying vec3 vN; varying vec3 vD;
      #include <fog_pars_vertex>
      ${GLSL_PECA_V}
      void main() {
        vP = vUv = vN = vD = vec3(0.0); if (!monta()) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        // de longe ela cresce do chão aos poucos, em vez de aparecer de repente; as faces pequenas somem do mesmo jeito
        
        #ifdef SOLTA
        float k = 1.0 - smoothstep(some.x * 1.9, some.y * 1.9, dist),
        #else
        float k = 1.0 - smoothstep(some.x, some.y, dist),
        #endif
         c1 = canto.x > 23.5 ? cortes[0] : canto.x > 15.5 ? cortes[1] : canto.x > 11.5 ? cortes[2] : canto.x > 7.5 ? cortes[3] : canto.x > 5.5 ? cortes[4] : 0.0; if (c1 > 0.0) k *= 1.0 - smoothstep(c1 * 0.80, c1 * 0.97, dist);
        if (k <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        P.y *= k; vP = base + P; vN = Nn; float c = floor(A.w / 1048576.0), r = A.w - 1048576.0 * c, v = floor(r / 1024.0); vUv = vec3((r - 1024.0 * v) / 1023.0, v / 1023.0, qual + ${CASAS.length}.0 * c); vD = vec3(inst.w, F.w, P.y);
        vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`), matCasa = (defines, u = uC) => new THREE.ShaderMaterial({ uniforms: u, defines, fog: true, side: THREE.DoubleSide, vertexShader: vertCasa(false),
      fragmentShader: `
      varying highp vec3 vP; varying vec3 vUv; varying vec3 vN; varying vec3 vD; uniform mediump sampler2DArray casasFoto;
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      void main() {
        vec4 f = texture(casasFoto, vec3(vUv.xy, floor(vUv.z + 0.5))); vec3 N = normalize(vN); if (vD.y > 0.5 && dot(N, cameraPosition - vP) < 0.0) N = -N;
        vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float s = q.g * solNoPonto(vP + N * 0.8 + vec3(0.0, 0.6, 0.0));
        vec3 cor = f.rgb * (0.93 + 0.14 * vD.x), luz = luzPeca(N, s, min(q.r * 1.275, 1.0)); gl_FragColor = vec4(cor * luz * luzChao + cor * clarao(vP) * 0.5, 1.0);
        if (noite > 0.01 && vD.y > 0.5) gl_FragColor.rgb += noite * f.a * step(fract(vD.x * 37.0), 0.62) * vec3(1.0, 0.70, 0.38) * 0.85 + cor * noite * vec3(1.0, 0.70, 0.40) * 0.16 * exp(-vD.z / 3.0);
        #include <fog_fragment>
      }` }), matC = matCasa({});
    const geosC = FACES_CASA.map((n, k) => malhaDeFaces(THREE, n, (leve ? [1300, 1900, 2600, 4300, 4600, 8000] : [2200, 2600, 3900, 4600, 5600, 6400])[k])), casas = geosC.map((g) => new THREE.Mesh(g, matC));
    // ---- prédios ----
    const uP = Object.assign(comum(), { formas: { value: formasP }, prediosFoto: { value: D.predios }, prediosVidro: { value: D.vidro }, ceuPeq: doMar('ceuPeq', null), temCeu: doMar('temCeu', 0), corte: doMar('corte', 0.5625) });
    const vertP = (sombra) => `
      ${sombra ? '' : 'varying highp vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vD;\n#include <fog_pars_vertex>'}
      ${GLSL_PECA_V}
      void main() {
        ${sombra ? '' : 'vP = vN = vD = vec3(0.0); vUv = vec2(0.0);'} if (!monta()${sombra ? ' || F.w > 1.5' : ''}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        ${sombra ? 'gl_Position = projectionMatrix * viewMatrix * vec4(base + P, 1.0);' : `float ate = inst.w; P.y *= 1.0 - smoothstep(ate * 0.90, ate, dist); vP = base + P; vN = Nn; float v = floor(A.w / 4096.0); vUv = vec2((A.w - 4096.0 * v) / 4095.0, v / 4095.0); vD = vec3(fract(inst.x * 0.137 + inst.y * 0.071), F.w, P.y);
        vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition; if (F.w > 1.5) gl_Position.z -= 2.0e-6 * gl_Position.w;
        #include <fog_vertex>`}
      }`;
    const matP = new THREE.ShaderMaterial({ uniforms: uP, fog: true, side: THREE.DoubleSide, vertexShader: vertP(false),
      fragmentShader: `
      varying highp vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vD; uniform sampler2D prediosFoto; uniform sampler2D prediosVidro; uniform sampler2D ceuPeq; uniform float temCeu; uniform float corte;
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      void main() {
        vec4 f = texture2D(prediosFoto, vUv); vec3 N = normalize(vN), olha = normalize(cameraPosition - vP); if (vD.y < 0.5 && dot(N, olha) < 0.0) N = -N;
        vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float s = q.g * solNoPonto(vP + N * 2.5 + vec3(0.0, 1.0, 0.0));
        vec3 cor = f.rgb, luz = luzPeca(N, s, min(q.r * 1.275, 1.0) * mix(0.80, 1.0, smoothstep(0.0, 40.0, vD.z))); vec3 c = cor * luz * luzChao + cor * clarao(vP) * 0.5;
        // o vidro espelha o céu; o que está para baixo, a cidade
        float v = vD.y < 0.5 ? texture2D(prediosVidro, vUv).r : 0.0;
        if (v > 0.02) {
          vec3 r = reflect(-olha, N); float fr = 0.16 + 0.84 * pow(1.0 - max(dot(N, olha), 0.0), 3.0); vec3 ceuR = corHorizonte(vec3(r.x, abs(r.y), r.z));
          if (temCeu > 0.5) { float a = asin(clamp(abs(r.y), 0.0, 1.0)) * 0.31830989 + 0.5; ceuR = textureLod(ceuPeq, vec2(atan(r.z, r.x) * 0.15915494 + 0.5, max((a - 1.0 + corte) / corte, 0.01)), 2.0).rgb; }
          ceuR = mix(vec3(0.36, 0.34, 0.31) * luzChao, ceuR, smoothstep(-0.12, 0.02, r.y)); c = mix(c, ceuR, min(v * 1.5, 1.0) * fr);
        }
        if (noite > 0.01) c += noite * (f.a * vec3(1.0, 0.76, 0.48) * 0.95 + cor * vec3(1.0, 0.70, 0.40) * 0.30 * exp(-vD.z / 9.0));
        gl_FragColor = vec4(c, 1.0);
        #include <fog_fragment>
      }` });
    const CLASSES = [6, 10, 16, 24, 32, 48, 64, 164], CABEM = [3400, 900, 900, 1400, 900, 900, 1000, 40], geosP = CLASSES.map((n, k) => malhaDeFaces(THREE, n, CABEM[k])), prediosP = geosP.map((g) => new THREE.Mesh(g, matP));
    // de cada modelo, a partir de que distância basta cada malha: quando a maior face que falta nela já é menor que um ponto da tela
    const BASTA = D.pecas.predios.map((m) => { const n = m.f.length / 21, lado = Array.from({ length: n }, (_, f) => { if (m.f[f * 21 + 20] === 2) return 0; const v = [0, 1, 2, 3].map((c) => m.f.slice(f * 21 + 5 * c, f * 21 + 5 * c + 3)), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 100; return Math.min(Math.max(d(v[0], v[1]), d(v[2], v[3])), Math.max(d(v[1], v[2]), d(v[3], v[0]))); }); return CLASSES.map((c) => Math.max(0, ...lado.slice(c)) / PONTO); });
    for (const m of [...casas, ...prediosP]) { m.frustumCulled = false; m.renderOrder = 0.05; grupo.add(m); }
    // a sombra dos prédios no chão: as mesmas formas, só com a profundidade
    const FACES_S = [6, 16, 32], geosS = [], sombraP = matProfundidade ? new THREE.Group() : null; if (sombraP) { const m = matProfundidade(vertP(true), { formas: { value: formasP } }); m.side = THREE.DoubleSide; sombraP.visible = false; grupo.add(sombraP); FACES_S.forEach((n, k) => { const g = malhaDeFaces(THREE, n, [3200, 1500, 1900][k]), s = new THREE.Mesh(g, m); s.customDepthMaterial = m; s.castShadow = true; s.frustumCulled = false; geosS.push(g); sombraP.add(s); }); }

    // ---- quem aparece ----
    // os prédios, em listas corridas por quadrão: lugar, raio, altura, de quão longe se vê e a classe da malha
    const PX = new Float32Array(obras.length), PZ = new Float32Array(obras.length), PR = new Float32Array(obras.length), PH = new Float32Array(obras.length), PA = new Float32Array(obras.length), PC = new Uint16Array(obras.length), PK = new Int8Array(obras.length).fill(-1);
    obras.forEach((b, i) => { const k = qualP[b.n]; if (k < 0) return; const m = D.pecas.predios[k], n = m.f.length / 21; PX[i] = b.x; PZ[i] = b.z; PR[i] = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2 + Math.hypot((b.x0 + b.x1) / 2 - b.x, (b.z0 + b.z1) / 2 - b.z); PH[i] = m.alto; PA[i] = m.alto < 30 ? (leve ? 4800 : 5600) : m.alto < 100 ? (leve ? 6400 : 7600) : 10000; PC[i] = k + 64 * b.g; PK[i] = k; });
    let vez = 0; for (const q of Q) { q.o0 = q.obras.length ? q.obras[0].id : 0; q.o1 = q.o0 + q.obras.length; q.alto = q.obras.reduce((a, b) => Math.max(a, b.alto), 8); q.cx = q.x + q.W / 2; q.cz = q.z + q.H / 2; q.raio = Math.hypot(q.W, q.H) / 2; q.casas = []; if (q.t === 1) for (let b = 0; b < q.nz; b++) for (let a = 0; a < q.nx; a++) { const k = quadraDe(q, a, b); if (k.casas) q.casas.push({ k, x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, raio: Math.hypot(k.x1 - k.x0, k.z1 - k.z0) / 2, d: null }); } vez += q.casas.length; }
    const longas = fileiras({ THREE, uC, GLSL_SOMBRA, copas: o.copas, leve, grupo, longe: LONGE_CASA, arvores: o.arvores || 2200 });          // as fileiras de casas de longe
    const casasDa = (c) => { const k = c.k, l = []; for (const r of [0, 1]) { const F = filaDe(k, r); for (let n = 0; n < F.n; n++) { const t = loteDe(k, r, F, n); l.push(t.x, t.z, t.casa + 64 * t.g + 256 * t.esp, t.tom); } } return (c.d = new Float32Array(l)); };
    if (o.R) lotear(o.R, D.pecas); const fora = o.R ? deFora({ THREE, R: o.R, formasC, matCasa, vertCasa, comum, casasFoto: D.casas, solos: o.solos, GLSL_SOMBRA, matProfundidade, grupo, leve, CORTES }) : null; if (fora && fora.sombra && sombraP) sombraP.add(fora.sombra);          // as casas dos bairros e os hangares
    const ve = (vista, x, y, z, r) => { for (const p of vista.planes) { const n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < -r) return false; } return true; }, todoNaTela = (vista, x, y, z, r) => { for (const p of vista.planes) { const n = p.normal; if (n.x * x + n.y * y + n.z * z + p.constant < r) return false; } return true; };
    const ordem = Q.filter((q) => q.t), guarda = { x: 1e9, y: 0, z: 0, fx: 0, fy: 0, fz: 0 }, frente = new THREE.Vector3();
    const self = {
      grupo, casas, longas, fora, prediosP, sombraP, uC, uP, alcance: LONGE_CASA, conta: { casas: [], predios: [], sombra: 0, faltou: 0 },
      atualizar(camera, vista) {
        const p = camera.position, bx = L * Math.round(p.x / L), bz = L * Math.round(p.z / L), cx = p.x - bx, cz = p.z - bz; grupo.position.set(bx, 0, bz); grupo.updateMatrixWorld(true);
        const longe = Math.max(Math.abs(cx) - MX, Math.abs(cz) - MZ) > 10200; if (fora) fora.atualizar(cx, cz, longe); for (const m of [...casas, ...prediosP, ...longas.malhas]) m.visible = !longe; if (longe) { guarda.x = 1e9; return; }
        // refaz a lista só quando a câmera anda ou vira um pouco (a folga na conta do que aparece cobre a diferença)
        camera.getWorldDirection(frente); if (Math.abs(p.x - guarda.x) + Math.abs(p.y - guarda.y) + Math.abs(p.z - guarda.z) < 14 && frente.x * guarda.fx + frente.y * guarda.fy + frente.z * guarda.fz > 0.9995) return;
        Object.assign(guarda, { x: p.x, y: p.y, z: p.z, fx: frente.x, fy: frente.y, fz: frente.z });
        const y2 = p.y * p.y, aC = geosC.map((g) => g.attributes.inst.array), nC = geosC.map(() => 0), lP = geosP.map((g) => g.attributes.inst.array), nP = geosP.map(() => 0), NC = geosC.length, NP = CLASSES.length; let faltou = 0; longas.comeca();
        for (const q of ordem) q.dist = Math.hypot(Math.max(0, Math.abs(q.cx - cx) - q.W / 2), Math.max(0, Math.abs(q.cz - cz) - q.H / 2)); ordem.sort((a, b) => a.dist - b.dist);
        for (const q of ordem) {
          if (q.dist > 10000) break; if (!ve(vista, bx + q.cx, q.alto / 2, bz + q.cz, q.raio + q.alto / 2 + 40)) continue; const inteiro = todoNaTela(vista, bx + q.cx, q.alto / 2, bz + q.cz, q.raio + q.alto / 2 + 40);          // (o quadrão todo na tela: não precisa perguntar de um por um)
          if (q.dist < LONGE_CASA) for (const c of q.casas) {
            const dx = c.x - cx, dz = c.z - cz, d = Math.sqrt(dx * dx + dz * dz + y2) - c.raio; if (d > LONGE_CASA || (!inteiro && !ve(vista, bx + c.x, 4, bz + c.z, c.raio + 24))) continue; const v = c.d || casasDa(c);
            let e = 0; while (e < NC - 1 && d >= CORTES[e]) e++; while (e < NC && nC[e] + v.length > aC[e].length) e++; if (e === NC) { faltou++; continue; } aC[e].set(v, nC[e]); nC[e] += v.length;
          }
          if (q.dist < longas.ate) longas.quadrao(q, q.dist, cx, cz, y2);
          for (let i = q.o0; i < q.o1; i++) {
            const k = PK[i]; if (k < 0) continue; const dx = PX[i] - cx, dz = PZ[i] - cz, d = Math.sqrt(dx * dx + dz * dz + y2); if (d > PA[i]) continue; if (!inteiro) { const h = PH[i] / 2; if (!ve(vista, bx + PX[i], h, bz + PZ[i], PR[i] + h * 0.96 + 24)) continue; }
            const B = BASTA[k], r0 = d - PR[i], r = r0 > 4000 ? r0 + (r0 - 4000) * 1.6 : r0; let e = 0;          // (depois dos 4 km podem faltar partes de até 2 pontos da tela)
             while (e < NP - 1 && r < B[e]) e++; while (e < NP && nP[e] + 4 > lP[e].length) e++; if (e === NP) { faltou++; continue; }
            const a = lP[e], n = nP[e]; a[n] = PX[i]; a[n + 1] = PZ[i]; a[n + 2] = PC[i]; a[n + 3] = PA[i]; nP[e] = n + 4;
          }
        }
        const sobe = (g, m, n) => { const a = g.attributes.inst; a.updateRange.count = n; a.needsUpdate = n > 0; g.instanceCount = n / 4; m.visible = n > 0; }; geosC.forEach((g, k) => sobe(g, casas[k], nC[k])); geosP.forEach((g, k) => sobe(g, prediosP[k], nP[k]));
        Object.assign(self.conta, longas.acaba(sobe)); faltou += self.conta.faltou;
        Object.assign(self.conta, { casas: nC.map((v) => v / 4), predios: nP.map((v) => v / 4), faltou });
      },
      // quem faz sombra: só os prédios dentro do que o mapa das sombras cobre
      sombra(luz) {
        if (!sombraP || !grupo.visible) return; const bx = grupo.position.x, bz = grupo.position.z, a = geosS.map((g) => g.attributes.inst.array), n = geosS.map(() => 0);
        for (const q of ordem) { if (q.o1 === q.o0 || !ve(luz, bx + q.cx, q.alto / 2, bz + q.cz, q.raio + q.alto / 2)) continue; for (let i = q.o0; i < q.o1; i++) { if (PK[i] < 0) continue; const h = PH[i] / 2; if (!ve(luz, bx + PX[i], h, bz + PZ[i], PR[i] + h)) continue; const F = D.pecas.predios[PK[i]].chao, e = F <= FACES_S[0] ? 0 : F <= FACES_S[1] ? 1 : 2, A = a[e], c = n[e]; if (c + 4 > A.length) continue; A[c] = PX[i]; A[c + 1] = PZ[i]; A[c + 2] = PC[i]; A[c + 3] = 0; n[e] = c + 4; } }
        let s = 0; geosS.forEach((g, e) => { const q = g.attributes.inst; q.updateRange.count = n[e]; q.needsUpdate = n[e] > 0; g.instanceCount = n[e] / 4; sombraP.children[e].visible = n[e] > 0; s += n[e] / 4; }); if (fora) s += fora.fazSombra(luz, bx, bz, ve); sombraP.userData.temSombra = s > 0; self.conta.sombra = s;
      },
    };
    return self;
  }
  // as fotos dos prédios: a cor com as janelas que acendem na quarta conta, e o vidro que espelha numa figura à parte
  function fotosDosPredios(THREE, foto, luz, menor) {
    const n = menor ? 1024 : 2048, tela = document.createElement('canvas'); tela.width = tela.height = n; const lapis = tela.getContext('2d', { willReadFrequently: true }), pega = (img, y0, h0) => { lapis.clearRect(0, 0, n, n); lapis.drawImage(img, 0, y0, 2048, h0, 0, 0, n, n); return lapis.getImageData(0, 0, n, n).data; };
    const cor = new Uint8Array(pega(foto, 0, 2048).buffer.slice(0)), acesa = pega(luz, 0, 2048); for (let i = 0; i < n * n; i++) cor[4 * i + 3] = acesa[4 * i]; const v = pega(luz, 2048, 2048), vidro = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) vidro[i] = v[4 * i];
    const faz = (d, f) => { const t = new THREE.DataTexture(d, n, n, f, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }; return [faz(cor, THREE.RGBAFormat), faz(vidro, THREE.RedFormat)];
  }

  // ---------- as árvores da cidade ----------
  // folha(x, z): quanto há de árvore no ponto. null = vale a regra do campo; positivo = árvore grande (parque, praça, bosque); negativo = árvore baixa, de 7 a 11 m (calçada, canteiro e quintal)
  // livreDeMato(x, z): aqui não cresce capim (cidade, pistas e pátios). O traçado é o mesmo que a placa de vídeo pinta no chão
  const trilha = (x, z) => { const ax = x / 71 + 1.7 * Math.sin(z / 113 + 0.5), ay = z / 83 + 1.5 * Math.sin(x / 131 + 2), d1 = Math.abs(Math.sin(ax)) / Math.max(0.004, Math.abs(Math.cos(ax)) * Math.hypot(1 / 71, 1.7 * Math.cos(z / 113 + 0.5) / 113) + 0.002), d2 = Math.abs(Math.sin(ay)) / Math.max(0.004, Math.abs(Math.cos(ay)) * Math.hypot(1.5 * Math.cos(x / 131 + 2) / 131, 1 / 83) + 0.002); return Math.min(d1, d2); };
  let guardaK = null; const quadraEm = (q, x, z) => { const a = Math.min(q.nx - 1, Math.floor((x - q.x) / q.px)), b = Math.min(q.nz - 1, Math.floor((z - q.z) / q.pz)), g = guardaK; if (g && g.q === q && a >= g.a && a < g.a + g.na && b >= g.b && b < g.b + g.nb) return g; const k = quadraDe(q, a, b); k.na = k.esp ? k.esp.na : 1; k.nb = k.esp ? k.esp.nb : 1; k.verde = sorteia(k.bx * 131 + 60, k.bz * 131 + 61); k.filas = null; return (guardaK = k); };
  const noTerreno = (q, x, z, f) => { for (const b of q.obras) if (x > b.x0 - f && x < b.x1 + f && z > b.z0 - f && z < b.z1 + f) return true; return false; };
  // a calçada e o canteiro. a = metros do meio da rua; f = metros até a beira da rua que cruza
  const naCalcada = (t, a, f) => { const M = RUA[t][0], T = RUA[t][1]; if (f < 9) return 0; if (t === 3 && a < 1.3) return f > 15 ? -0.95 : 0; if (a < M + 0.7 || a > T - 0.2) return 0; return t > 1 ? -0.95 : -0.30; };
  const naBorda = (x, z) => x > X_MIN && x < X_MAX && z > Z_MIN && z < Z_MAX;
  // perto do fim da pista não há árvore: é por ali que o caça sobe
  const naCabeceira = (x, z) => { for (const h of HANGARES) { const dx = x - h.x, dz = z - h.z, s = dx * h.fx + dz * h.fz; if (s > PISTA.ate && s < PISTA.ate + 170 && Math.abs(-dx * h.fz + dz * h.fx) < 36) return true; } return false; };
  const naPista = (x0, z0) => { if (noQuintal(x0, z0, 5)) return true; const x = dobra(x0), z = dobra(z0), a = Math.abs(x), b = Math.abs(z); return a < 9400 && b < 8600 && (a > 4200 || b > 5000) && (!!noHangar(x, z, 14) || naCabeceira(x, z)); };
  function folha(x0, z0) {
    if (noQuintal(x0, z0, 4)) return 0;          // (as casas dos bairros: 8_fora)
    const x = dobra(x0), z = dobra(z0); if (Math.abs(x) > 9400 || Math.abs(z) > 8600) return null; if (noHangar(x, z, 14) || naCabeceira(x, z)) return 0; if (!naBorda(x, z)) return null;
    const q = qDe(x, z); if (!q || !q.t) {          // campo dentro do quadro: só a metade de fora da rua da beirada é da cidade
      for (let i = 0; i <= NX; i++) { const a = Math.abs(x - GX[i]); if (a < 18) { const j = colZ[Math.floor((z + MZ) / 8)]; const t = j >= 0 ? viaX(i, j) : 0; if (t && a < RUA[t][1] + 3) return naCalcada(t, a, 99); } }
      for (let j = 0; j <= NZ; j++) { const a = Math.abs(z - GZ[j]); if (a < 18) { const i = colX[Math.floor((x + MX) / 8)]; const t = i >= 0 ? viaZ(i, j) : 0; if (t && a < RUA[t][1] + 3) return naCalcada(t, a, 99); } } return null;
    }
    const k = quadraEm(q, x, z), les = x - k.X0 > (k.X1 - k.X0) / 2, sul = z - k.Z0 > (k.Z1 - k.Z0) / 2, tV = les ? k.r[1] : k.r[0], tH = sul ? k.r[3] : k.r[2], dV = les ? k.X1 - x : x - k.X0, dH = sul ? k.Z1 - z : z - k.Z0, emV = dV < RUA[tV][1], emH = dH < RUA[tH][1];
    if (emV && emH) return 0; if (emV) return naCalcada(tV, dV, dH - RUA[tH][0]); if (emH) return naCalcada(tH, dH, dV - RUA[tV][0]);
    const ix = x - k.x0, iz = z - k.z0, W = k.x1 - k.x0, H = k.z1 - k.z0, dq = Math.min(ix, W - ix, iz, H - iz), chao = k.chao;
    if (chao === 7) {          // no fundo dos quintais, atrás das casas
      const T = q.rumo ? W : H, t = q.rumo ? ix : iz, s = q.rumo ? iz : ix, r = t > T / 2 ? 1 : 0, d = r ? T - t : t; if (T / 2 - d < 0.9 || d < 16.6) return 0; const F = (k.filas = k.filas || [filaDe(k, 0), filaDe(k, 1)])[r], l = loteDe(k, r, F, Math.min(F.n - 1, Math.max(0, Math.floor(s / F.larg)))); return d > CASAS[l.casa][2] + 1.6 ? -(0.22 + 0.62 * k.verde) : 0;
    }
    if (chao === 2) { const a = ix / 13, b = iz / 13, i = Math.floor(a), j = Math.floor(b); return dq > 4 && sorteia(k.bx * 97 + i, k.bz * 97 + j) < 0.40 && Math.max(Math.abs(a - i - 0.5), Math.abs(b - j - 0.5)) * 13 < 3.9 && !noTerreno(q, x, z, 2) ? -0.95 : 0; }
    if (chao === 3 || chao === 6) return 0;
    if (chao === 1) { const mx = ix - W / 2, mz = iz - H / 2, li = Math.hypot(W, H), rr = Math.hypot(mx, mz), cam = Math.min(Math.min(Math.abs(mx * H - mz * W), Math.abs(mx * H + mz * W)) / li - 1.7, Math.abs(rr - 0.30 * Math.min(W, H)) - 2, rr - 9, Math.abs(dq - 1.6) - 1.6); return cam > 1.2 && !noTerreno(q, x, z, 3) ? (k.esp ? 0.62 : 0.34) : 0; }
    // parque e bosque, fora dos caminhos; no parque há gramados abertos
    if (dq < 5 || trilha(x, z) < (chao === 4 ? 3.8 : 2.6) || (chao === 4 && Math.abs(dq - 24) < 3.4)) return 0; if (chao === 5) return 0.86; const v = Math.sin(x / 57 + 1.3) * Math.sin(z / 49 + 0.4) + 0.6 * Math.sin(x / 23 + 2) * Math.sin(z / 27); return v > 0.05 ? 0.80 : v > -0.35 ? 0.30 : 0.08;
  }
  // para os grupos de longe: só onde há árvore de verdade junta (parques, praças e bosques). null = vale a regra do campo
  function matinha(x0, z0) {
    if (noQuintal(x0, z0, 12)) return 0; const x = dobra(x0), z = dobra(z0); if (Math.abs(x) > 9400 || Math.abs(z) > 8600) return null; if (noHangar(x, z, 34) || naCabeceira(x, z)) return 0; if (!naBorda(x, z)) return null; const q = qDe(x, z); if (!q || !q.t) return null; if (q.t === 4) return 0.62; const e = q.esp; if (!e || (e.chao !== 5 && e.chao !== 1)) return 0;
    const X0 = q.x + e.a0 * q.px + 16, Z0 = q.z + e.b0 * q.pz + 16; return x > X0 && z > Z0 && x < X0 + e.na * q.px - 32 && z < Z0 + e.nb * q.pz - 32 ? (e.chao === 5 ? 0.80 : 0.35) : 0;
  }
  const livreDeMato = (x0, z0) => { if (noQuintal(x0, z0, 1.5)) return true; const x = dobra(x0), z = dobra(z0); if (Math.abs(x) > 9400 || Math.abs(z) > 8600) return false; if (noHangar(x, z, 8)) return true; if (!naBorda(x, z)) return false; const q = qDe(x, z); if (q && q.t) return true; for (const i of GX) if (Math.abs(x - i) < 18) return true; for (const j of GZ) if (Math.abs(z - j) < 18) return true; return false; };

  // ---------- as fileiras: as casas de 4 km para longe ----------
  // Longe não cabe uma casa por vez. Cada fila de lotes (uns 200 m) vira um bloco comprido em pé, com a frente, a ponta e o telhado das mesmas casas que estão ali (o mesmo sorteio do chão e das casas de
  // perto), e cada fundo de quintal e cada avenida, uma faixa de árvores. Assim o bairro continua em pé até uns 6 km, com 3 faces por fila; dali em diante as casas têm menos de um ponto de altura na tela.
  // As faixas de árvores começam onde as árvores uma por uma acabam (mata.js) e também vão nas quadras de prédios: a calçada e a praça em volta de cada torre.
  const FRENTE_F = 4.2, FUNDO_F = 16, LARGO_COPA = 27.6, ALTO_COPA = 11;
  // onde fica o telhado de cada casa na foto de cima [u0, v0, u1, v1] e a altura média dele (m), tirados das alturas de pecas.bin
  function telhadoDe(c) {
    const nz = c.g.length / c.nx, col = new Float32Array(c.nx), lin = new Float32Array(nz); let s = 0, n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < c.nx; i++) { const h = c.g[j * c.nx + i] / 20; if (h > 2.35) { s += h; n++; col[i] += 1 / nz; lin[j] += 1 / c.nx; } }
    const pontas = (l, m) => { let a = 0, b = l.length; while (a < b - 1 && l[a] <= m) a++; while (b > a + 1 && l[b - 1] <= m) b--; return [a, b]; }, u = pontas(col, 0.25), v = pontas(lin, 0.35);
    return { r: [u[0] / c.nx + 0.01, v[0] / nz + 0.02, u[1] / c.nx - 0.01, v[1] / nz - 0.02], h: n ? s / n : 3.5 };
  }
  // a cor média da frente e do telhado de cada casa, lida nas fotos (de longe, cada ponto da tela pega várias casas)
  function mediasDe(k, r) {
    const { d, w, h, N } = eu.dado.casas.userData, media = (cam, u0, v0, u1, v1) => { const s = [0, 0, 0]; let n = 0; for (let y = Math.floor(v0 * h); y < v1 * h; y++) for (let x = Math.floor(u0 * w); x < u1 * w; x++, n++) for (let e = 0; e < 3; e++) s[e] += d[4 * ((cam * N + k) * w * h + y * w + x) + e]; return s.map((v) => v / Math.max(1, n) / 255); };
    return [media(1, 0.02, 0.01, 0.98, 0.25), media(0, ...r)];
  }
  // a parte da tabela da cidade que as fileiras usam (linha 3): 96 = o telhado na foto; 128 = a cor da frente e a altura; 160 = a cor do telhado; 192 e 208 = as médias de cada largura de lote
  function poeFileiras(poe) {
    const T = eu.dado.pecas.casas.map(telhadoDe), M = T.map((t, k) => mediasDe(k, t.r)); T.forEach((t, k) => { poe(96 + k, 3, t.r); poe(128 + k, 3, [...M[k][0], t.h]); poe(160 + k, 3, [...M[k][1], 0]); });
    GRUPOS.forEach((G, g) => [G.n, G.curtas].forEach((q, m) => { const l = Array.from({ length: q }, (_, e) => G.de + e), med = (f) => l.reduce((s, k) => s + f(k), 0) / q; for (const c of [0, 1]) poe(192 + 16 * c + 2 * g + m, 3, [...[0, 1, 2].map((e) => med((k) => M[k][c][e])), med((k) => T[k].h)]); }));
  }
  // as fileiras e as faixas de árvores de um quadrão. l: x, z do começo da frente, comprimento, quadra; largura da quadra, código, sorteio, quanto é arborizada. v: x, z, comprimento e código
  function linhasDe(q) {
    const l = [], v = [], r = q.rumo;
    for (const c of q.casas) {
      const k = c.k, S = r ? k.z1 - k.z0 : k.x1 - k.x0, T = r ? k.x1 - k.x0 : k.z1 - k.z0, verde = sorteia(k.bx * 131 + 60, k.bz * 131 + 61); c.l0 = l.length;
      for (const f of [0, 1]) { const F = filaDe(k, f); l.push(r ? (f ? k.x1 : k.x0) : k.x0, r ? k.z0 : f ? k.z1 : k.z0, S, k.bx + 512 * k.bz, T, F.g + 4 * f + 8 * r + 16 * (F.curtas ? 1 : 0), sorteia(k.bx * 131 + 90 + f, k.bz * 131 + 17), verde); }
      v.push(r ? (k.x0 + k.x1) / 2 : k.x0, r ? k.z0 : (k.z0 + k.z1) / 2, S, r + 2 * (verde < 0.45 ? 0 : verde < 0.85 ? 1 : 2) + 8 * Math.floor(sorteia(k.bx * 7 + 3, k.bz * 11 + 9) * 255));
    }
    // as árvores das calçadas das ruas grandes e do canteiro das avenidas
    if (q.t && q.t !== 6) q.ruas.forEach((t, e) => { if (t < 2) return; const a = (RUA[t][0] + RUA[t][1]) / 2, h = Math.floor(sorteia(q.i * 31 + e, q.j * 17 + 5) * 255); for (const [m, s] of t === 3 && !(e & 1) ? [[a, 0], [0, 77]] : [[a, 0]]) v.push(e < 2 ? (e ? q.x + q.W - m : q.x + m) : q.x + 15, e < 2 ? q.z + 15 : e === 3 ? q.z + q.H - m : q.z + m, (e < 2 ? q.H : q.W) - 30, (e < 2 ? 1 : 0) + 2 + 8 * ((h + s) % 255)); });
    // em volta de cada prédio: as árvores da calçada e da praça, uma faixa de cada lado do terreno (3 = as árvores grandes do gramado; 0 = poucas, no calçadão)
    if (q.t === 2 || q.t === 3 || q.t === 5) for (let b = 0; b < q.nz; b++) for (let a = 0; a < q.nx; a++) {
      const k = quadraDe(q, a, b); if ((k.esp && (k.a !== a || k.b !== b)) || k.chao === 5) continue; const h = Math.floor(sorteia(k.bx * 7 + 3, k.bz * 11 + 9) * 255), g = k.chao === 1 ? 3 : 0, m = k.chao === 1 ? 9 : 1.5, W = k.x1 - k.x0 - 2 * m, H = k.z1 - k.z0 - 2 * m;
      [[k.x0 + m, k.z0 + m, W, 0], [k.x0 + m, k.z1 - m, W, 0], [k.x0 + m, k.z0 + m, H, 1], [k.x1 - m, k.z0 + m, H, 1]].forEach(([x, z, S, u], e) => v.push(x, z, S, u + 2 * g + 8 * ((h + 61 * e) % 255)));
    }
    q.l = new Float32Array(l); q.v = new Float32Array(v);
  }
  function fileiras(o) {
    const { THREE, uC, GLSL_SOMBRA, copas, leve, grupo } = o, DE = [o.longe * 0.78, o.longe * 0.90], ATE = leve ? [4900, 5900] : [5300, 6500], CABE_L = 1600, CABE_V = leve ? 10000 : 11000, DE_V = [o.arvores * 0.84, o.arvores];
    const GLSL_CONTA = `
      float sorteia(ivec2 q) { uvec2 u = uvec2(q) * uvec2(1597334673u, 3812015801u); uint n = (u.x ^ u.y) * 1597334673u; return float((n ^ (n >> 15)) >> 8) / 16777216.0; }
      float cabe(float t, float w) { return 1.0 - smoothstep(0.18, 0.55, w / t); }
      float risco(float d, float h, float w) { return clamp((min(d + 0.5 * w, h) - max(d - 0.5 * w, -h)) / w, 0.0, 1.0); }`;
    const uL = Object.assign({}, uC, { cidTab: { value: aTabela(THREE) }, faixa: { value: new THREE.Vector4(...DE, ...ATE) } });
    const matL = new THREE.ShaderMaterial({ uniforms: uL, fog: true,
      vertexShader: `
      attribute vec2 canto; attribute vec4 inst; attribute vec4 mais;
      uniform vec4 faixa; uniform highp sampler2D cidTab;
      varying highp vec3 vP; varying highp vec4 vA; varying highp vec4 vB; varying highp vec4 vL; varying vec3 vN; varying highp vec3 vC;          // vC: o lugar na cidade e o quanto já virou granulado; vA: metros ao longo, para o fundo e de altura, e a face; vB: a quadra, a fila e o lado
      #include <fog_pars_vertex>
      void main() {
        float c = mais.y, g = mod(c, 4.0), r = mod(floor(c / 4.0), 2.0), rumo = mod(floor(c / 8.0), 2.0), curta = floor(c / 16.0), S = inst.z; vec2 es = rumo < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0), ed = es.yx * (r < 0.5 ? 1.0 : -1.0), oo = modelMatrix[3].xz + inst.xy, olho = cameraPosition.xz - oo;
        float A = ${FRENTE_F.toFixed(1)}, B = min(${FUNDO_F.toFixed(1)}, mais.x * 0.5 - 2.0), H = texelFetch(cidTab, ivec2(192 + 2 * int(g + 0.5) + int(curta + 0.5), 3), 0).w + 0.9 * (mais.z - 0.35), u = canto.y > 0.5 && canto.y < 2.5 ? 1.0 : 0.0, v = canto.y > 1.5 ? 1.0 : 0.0, s = u * S, d, y = v * H, lado = 0.0;
        if (canto.x < 0.5) { bool frente = dot(olho, ed) < (A + B) * 0.5; d = frente ? A : B; lado = frente ? 0.0 : 1.0; vN = vec3(ed.x, 0.0, ed.y) * (frente ? -1.0 : 1.0); }
        else if (canto.x < 1.5) { bool ini = dot(olho, es) < S * 0.5; s = ini ? 0.6 : S - 0.6; d = mix(A, B, u); lado = ini ? 0.0 : 1.0; vN = vec3(es.x, 0.0, es.y) * (ini ? -1.0 : 1.0); }
        else { d = mix(A, B, v); y = H; vN = vec3(0.0, 1.0, 0.0); }
        vec2 p = oo + es * s + ed * d; float dist = distance(cameraPosition, vec3(p.x, 0.0, p.y)), k = smoothstep(faixa.x, faixa.y, dist) * (1.0 - smoothstep(faixa.z, faixa.w, dist));
        vC = vec3(inst.xy + es * s + ed * d, smoothstep(faixa.z - 1100.0, faixa.z, dist)); vP = vec3(p.x, y * k - 0.4 * (1.0 - k), p.y); vA = vec4(s, d, y, canto.x); float bz = floor(inst.w / 512.0); vB = vec4(inst.w - 512.0 * bz, bz, r, lado);
        float larguraG = g < 0.5 ? ${GRUPOS[0].larg.toFixed(2)} : g < 1.5 ? ${GRUPOS[1].larg.toFixed(2)} : g < 2.5 ? ${GRUPOS[2].larg.toFixed(2)} : ${GRUPOS[3].larg.toFixed(2)}, n = max(1.0, floor(S / larguraG + 0.001)); vL = vec4(S / n, n, g * 2.0 + curta, (rumo < 0.5) == (r > 0.5) ? 1.0 : -1.0);
        vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
      fragmentShader: `
      varying highp vec3 vP; varying highp vec4 vA; varying highp vec4 vB; varying highp vec4 vL; varying vec3 vN; varying highp vec3 vC; uniform mediump sampler2DArray casasFoto; uniform highp sampler2D cidTab;
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      ${GLSL_CONTA}
      ${GLSL_COPA}
      ${GLSL_MIUDO}
      void main() {
        highp vec3 dx = dFdx(vA.xyz), dy = dFdy(vA.xyz); highp float ws = max(abs(dx.x) + abs(dy.x), 0.004), wt = max(abs(dx.y) + abs(dy.y), 0.004); int face = int(vA.w + 0.5), gm = int(vL.z + 0.5), g = gm / 2, r = int(vB.z + 0.5); ivec2 b = ivec2(vB.xy + 0.5);
        int de = g == 0 ? 0 : g == 1 ? 5 : g == 2 ? 12 : 16; float quantas = (gm & 1) == 1 ? (g == 0 ? 2.0 : g == 1 ? 7.0 : 3.0) : (g == 0 ? 5.0 : g == 1 ? 7.0 : g == 2 ? 4.0 : 3.0);
        float larg = vL.x, n = vL.y, k = clamp(floor(vA.x / larg), 0.0, n - 1.0), h2 = sorteia(ivec2(b.x * 131 + int(k), b.y * 131 + 40 + r)); int casa = de + int(floor(h2 * quantas));
        vec2 F = texelFetch(cidTab, ivec2(casa, 3), 0).xy; vec4 R = texelFetch(cidTab, ivec2(96 + casa, 3), 0); float sg = vL.w * (fract(h2 * 64.0) < 0.5 ? -1.0 : 1.0), e = sg * (vA.x - (k + 0.5) * larg), u = clamp(e / F.x + 0.5, 0.005, 0.995), noite1 = 0.0; vec3 cor, media;
        // de longe, a cor média: primeiro a de cada casa, depois a da fila
        float c1 = cabe(larg * 1.6, ws); int qual = face == 2 ? 160 : 128; media = mix(texelFetch(cidTab, ivec2((face == 2 ? 208 : 192) + gm, 3), 0).rgb, texelFetch(cidTab, ivec2(qual + casa, 3), 0).rgb, c1);
        if (face == 2) {
          float A = ${FRENTE_F.toFixed(1)}, B = ${FUNDO_F.toFixed(1)}, q = (R.w - R.y) / (B - A); vec2 z = vec2(clamp(u, R.x, R.z), R.y + clamp(vA.y - A, 0.0, B - A) * q); cor = textureGrad(casasFoto, vec3(z, float(casa)), vec2(dx.x / F.x, dx.y * q), vec2(dy.x / F.x, dy.y * q)).rgb;
          cor = mix(cor, vec3(0.13, 0.15, 0.09), 0.85 * (1.0 - risco(e - ((R.x + R.z) * 0.5 - 0.5) * F.x, (R.z - R.x) * 0.5 * F.x, ws)));          // (o vão escuro entre uma casa e outra)
        } else {
          vec4 f; if (face == 0) f = textureGrad(casasFoto, vec3(u, (vB.w + clamp(vA.z / 8.25, 0.01, 0.98) * 0.8125) * 0.5, float(casa + ${CASAS.length})), vec2(dx.x / F.x, dx.z / 20.3), vec2(dy.x / F.x, dy.z / 20.3)); else f = textureGrad(casasFoto, vec3((vB.w + clamp(vA.z / 8.25, 0.02, 0.98)) * 0.5, clamp(vA.y / F.y, 0.0, 1.0), float(casa + ${2 * CASAS.length})), vec2(dx.z / 16.5, dx.y / F.y), vec2(dy.z / 16.5, dy.y / F.y));
          cor = f.rgb; noite1 = f.a * step(fract(h2 * 1024.0 * 37.0), 0.62); if (face == 0) cor = mix(cor, vec3(0.16, 0.17, 0.12), 0.8 * (1.0 - risco(e, F.x * 0.48, ws))); cor *= mix(0.72, 1.0, smoothstep(0.0, 2.2, vA.z));
        }
        cor = mix(media, cor, clamp(1.0 - 0.75 * smoothstep(0.35, 1.1, ws / larg), 0.0, 1.0)) * (0.93 + 0.14 * fract(h2 * 1024.0) * c1);
        // perto do fim das fileiras, o mesmo granulado do chão que vem depois delas, para não se ver a emenda
        if (vC.z > 0.01) cor = miudo(vC.xy, dFdx(vC.xy), dFdy(vC.xy), normalize(cameraPosition.xz - vP.xz + 1.0e-3), false, 0.16, cor, 0.66 * vC.z);
        vec3 N = normalize(vN); vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float s = q.g * solNoPonto(vP + N * 0.8 + vec3(0.0, 0.6, 0.0)); vec3 luz = luzPeca(N, s, min(q.r * 1.275, 1.0)); gl_FragColor = vec4(cor * luz * luzChao + cor * clarao(vP) * 0.5, 1.0);
        if (noite > 0.01 && face < 2) gl_FragColor.rgb += noite * noite1 * vec3(1.0, 0.70, 0.38) * 0.85 + cor * noite * vec3(1.0, 0.70, 0.40) * 0.16 * exp(-vA.z / 3.0);
        #include <fog_fragment>
      }` });
    // as faixas de árvores: a foto dos grupos de árvores (as mesmas dos bosques de longe), pela metade do tamanho: são as árvores de 7 a 11 m dos quintais e das calçadas
    const uV = Object.assign({}, uC, { copas: { value: copas.tex }, copasUV: { value: copas.uv.map((v) => new THREE.Vector4(...v)) }, faixa: { value: new THREE.Vector4(...DE_V, ...ATE) } });
    const matV = new THREE.ShaderMaterial({ uniforms: uV, fog: true, side: THREE.DoubleSide,
      vertexShader: `
      attribute vec2 canto; attribute vec4 inst; uniform vec4 faixa; varying highp vec3 vP; varying highp vec4 vA; varying vec3 vN; varying float vD;
      #include <fog_pars_vertex>
      void main() {
        float rumo = mod(inst.w, 2.0), h = floor(inst.w / 8.0), g = mod(floor(inst.w / 2.0), 4.0), porte = g > 2.5 ? 1.45 : 1.0, u = canto.y > 0.5 && canto.y < 2.5 ? 1.0 : 0.0, v = canto.y > 1.5 ? 1.0 : 0.0; vec2 es = rumo < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0), p = modelMatrix[3].xz + inst.xy + es * u * inst.z; float dist = distance(cameraPosition, vec3(p.x, 0.0, p.y)), k = smoothstep(faixa.x, faixa.y, dist) * (1.0 - smoothstep(faixa.z, faixa.w, dist));
        vP = vec3(p.x, v * ${ALTO_COPA.toFixed(1)} * porte * (0.86 + 0.24 * fract(h * 0.618)) * k - 0.4 * (1.0 - k), p.y); vA = vec4(u * inst.z / (${LARGO_COPA.toFixed(1)} * porte) + h * 0.37, v, h, g); vD = dist; vec3 o = normalize(cameraPosition - vP); vN = normalize(vec3(o.x * 0.7, 0.9, o.z * 0.7));
        vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
      fragmentShader: `
      varying highp vec3 vP; varying highp vec4 vA; varying vec3 vN; varying float vD; uniform sampler2D copas; uniform vec4 copasUV[5];
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      ${GLSL_CONTA}
      void main() {
        highp vec2 dx = dFdx(vA.xy), dy = dFdy(vA.xy); float i = floor(vA.x), f = vA.x - i, h = sorteia(ivec2(int(i) + 40, int(vA.z + 0.5) * 13 + 7)); if (h < 0.5) f = 1.0 - f; if ((vA.w < 0.5 && fract(h * 7.0) < 0.45) || (vA.w > 2.5 && fract(h * 7.0) < 0.30)) discard; int e = vA.w < 1.5 || vA.w > 2.5 ? 4 : 3; vec4 U = copasUV[e]; vec2 t = U.zw - U.xy;
        vec4 c = textureGrad(copas, U.xy + t * vec2(f, vA.y), dx * t, dy * t); if (c.a < mix(0.40, 0.24, smoothstep(1000.0, 3500.0, vD))) discard;
        vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float s = q.g * solNoPonto(vP + vec3(0.0, 2.0, 0.0)); vec3 cor = c.rgb * mix(vec3(0.84, 0.94, 0.86), vec3(1.06, 1.04, 0.92), fract(h * 91.0)), m = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite);          // (a mesma luz das árvores de mata.js)
        gl_FragColor = vec4(cor * (m * (0.30 + 0.70 * min(q.r * 1.275, 1.0)) + (vec3(1.0) - m) * corSol * (s * max(0.96 + 0.62 * dot(normalize(vN), solDir), 0.0))) * mix(0.78, 1.05, smoothstep(0.2, 0.8, vA.y)) * luzChao + cor * clarao(vP) * 0.5, 1.0);
        #include <fog_fragment>
      }` });
    const geoL = malhaDeFaces(THREE, 3, CABE_L), mais = new THREE.InstancedBufferAttribute(new Float32Array(CABE_L * 4), 4); mais.setUsage(THREE.DynamicDrawUsage); geoL.setAttribute('mais', mais); const geoV = malhaDeFaces(THREE, 1, CABE_V), ml = new THREE.Mesh(geoL, matL), mv = new THREE.Mesh(geoV, matV);
    ml.name = 'fileiras'; mv.name = 'faixas'; ml.frustumCulled = mv.frustumCulled = false; ml.renderOrder = 0.06; mv.renderOrder = 0.07; grupo.add(ml, mv); for (const q of Q) linhasDe(q); let nL = 0, nV = 0, faltou = 0; const aL = geoL.attributes.inst.array, aM = mais.array, aV = geoV.attributes.inst.array;
    const poe = (l, a, b) => { for (let i = a; i < b; i += 8) { if (nL + 4 > aL.length) { faltou++; return; } aL[nL] = l[i]; aL[nL + 1] = l[i + 1]; aL[nL + 2] = l[i + 2]; aL[nL + 3] = l[i + 3]; aM[nL] = l[i + 4]; aM[nL + 1] = l[i + 5]; aM[nL + 2] = l[i + 6]; aM[nL + 3] = l[i + 7]; nL += 4; } };
    return {
      ate: ATE[1], malhas: [ml, mv], comeca() { nL = nV = faltou = 0; },
      // um quadrão que está na tela, a "dist" metros; perto, quadra por quadra
      quadrao(q, dist, cx, cz, y2) {
        if (nV + q.v.length <= aV.length) { if (Math.hypot(q.cx - cx, q.cz - cz) + q.raio > DE_V[0]) { aV.set(q.v, nV); nV += q.v.length; } } else faltou++;
        if (dist > DE[0]) { poe(q.l, 0, q.l.length); return; }
        for (const c of q.casas) { const dx = c.x - cx, dz = c.z - cz; if (Math.sqrt(dx * dx + dz * dz + y2) + c.raio > DE[0]) poe(q.l, c.l0, c.l0 + 16); }
      },
      acaba(sobe) { sobe(geoL, ml, nL); mais.updateRange.count = nL; mais.needsUpdate = nL > 0; sobe(geoV, mv, nV); return { filas: nL / 4, faixas: nV / 4, faltou }; },
    };
  }

  // ---------- o que é duro: prédio e casa param o caça, o míssil, o foguete e o tiro (pedido de 30/12/2026) ----------
  // A conta usa as mesmas faces que aparecem na tela: bate exatamente onde se vê a parede, e dá para passar no vão entre duas torres. Os prédios ficam anotados numa grade de 32 m, com a
  // altura do mais alto de cada pedaço, para quem voa por cima (ou longe) quase não gastar conta. A casa sai do próprio lote.
  const CEL = 32, BX = Math.ceil(2 * MX / CEL), BZ = Math.ceil(2 * MZ / CEL), LARGO = 8, LX = Math.ceil(BX / LARGO), LZ = Math.ceil(BZ / LARGO);
  let duro = null;
  // as faces de uma forma, em triângulos: a caixa da face (6 números) e, para cada um dos dois triângulos, um canto e as duas beiradas (18 números). O chão da peça não conta
  function facesDuras(m, porFace) {
    const l = []; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9, alto = 0;
    for (let o = 0; o < m.f.length; o += porFace) {
      const v = [0, 1, 2, 3].map((c) => [m.f[o + 5 * c] / 100, m.f[o + 5 * c + 1] / 100, m.f[o + 5 * c + 2] / 100]), lim = (q) => [Math.min(...v.map((e) => e[q])), Math.max(...v.map((e) => e[q]))], X = lim(0), Y = lim(1), Z = lim(2);
      if (Y[1] < 0.4) continue; x0 = Math.min(x0, X[0]); x1 = Math.max(x1, X[1]); z0 = Math.min(z0, Z[0]); z1 = Math.max(z1, Z[1]); alto = Math.max(alto, Y[1]); l.push(...X, ...Y, ...Z); for (const [b, c] of [[1, 2], [2, 3]]) for (const w of [v[0], v[b].map((e, q) => e - v[0][q]), v[c].map((e, q) => e - v[0][q])]) l.push(...w);
    }
    return { f: new Float32Array(l), n: l.length / 24, x0, z0, x1, z1, alto };
  }
  function fazDuro() {
    const D = eu.dado.pecas, predios = D.predios.map((m) => facesDuras(m, 21)), casas = D.casas.map((m) => facesDuras(m, 22)), quais = obras.filter((o) => qualP[o.n] >= 0 && predios[qualP[o.n]].n), N = quais.length;
    const d = { predios, casas, N, x: new Float32Array(N), z: new Float32Array(N), g: new Uint8Array(N), k: new Uint8Array(N), cx: new Float32Array(4 * N), alto: new Float32Array(N), visto: new Uint32Array(N), vez: 0, ini: new Uint32Array(BX * BZ + 1), topo: new Float32Array(BX * BZ), largo: new Float32Array(LX * LZ), quem: null, teto: 0, casaAlta: Math.max(...casas.map((c) => c.alto)) };
    const porCelula = (faz) => { for (let i = 0; i < N; i++) { const a0 = clamp(Math.floor((d.cx[4 * i] + MX) / CEL), 0, BX - 1), a1 = clamp(Math.floor((d.cx[4 * i + 2] + MX) / CEL), 0, BX - 1), b0 = clamp(Math.floor((d.cx[4 * i + 1] + MZ) / CEL), 0, BZ - 1), b1 = clamp(Math.floor((d.cx[4 * i + 3] + MZ) / CEL), 0, BZ - 1); for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) faz(b * BX + a, i, a, b); } };
    quais.forEach((o, i) => { const k = qualP[o.n], F = predios[k], p = vira(o.g, F.x0, F.z0), u = vira(o.g, F.x1, F.z1); d.x[i] = o.x; d.z[i] = o.z; d.g[i] = o.g; d.k[i] = k; d.alto[i] = F.alto; d.cx.set([o.x + Math.min(p[0], u[0]), o.z + Math.min(p[1], u[1]), o.x + Math.max(p[0], u[0]), o.z + Math.max(p[1], u[1])], 4 * i); d.teto = Math.max(d.teto, F.alto); });
    porCelula((c, i, a, b) => { d.ini[c + 1]++; d.topo[c] = Math.max(d.topo[c], d.alto[i]); const w = Math.floor(b / LARGO) * LX + Math.floor(a / LARGO); d.largo[w] = Math.max(d.largo[w], d.alto[i]); });
    for (let c = 0; c < BX * BZ; c++) d.ini[c + 1] += d.ini[c]; const cheio = d.ini.slice(0, BX * BZ); d.quem = new Uint16Array(d.ini[BX * BZ]); porCelula((c, i) => { d.quem[cheio[c]++] = i; }); duro = d;
  }
  // o segmento a→b (já no jeito da peça) contra as faces dela: a parte do caminho (0 a 1) até a primeira que ele encontra, ou "antes" se nenhuma
  function nasFaces(F, ax, ay, az, bx, by, bz, antes) {
    const f = F.f, X0 = Math.min(ax, bx), X1 = Math.max(ax, bx), Y0 = Math.min(ay, by), Y1 = Math.max(ay, by), Z0 = Math.min(az, bz), Z1 = Math.max(az, bz), dx = bx - ax, dy = by - ay, dz = bz - az;
    for (let o = 0; o < f.length; o += 24) {
      if (f[o] > X1 || f[o + 1] < X0 || f[o + 2] > Y1 || f[o + 3] < Y0 || f[o + 4] > Z1 || f[o + 5] < Z0) continue;
      for (let q = o + 6; q < o + 24; q += 9) {
        const e1 = f[q + 3], e2 = f[q + 4], e3 = f[q + 5], g1 = f[q + 6], g2 = f[q + 7], g3 = f[q + 8], hx = dy * g3 - dz * g2, hy = dz * g1 - dx * g3, hz = dx * g2 - dy * g1, det = e1 * hx + e2 * hy + e3 * hz; if (det > -1e-9 && det < 1e-9) continue;
        const i = 1 / det, sx = ax - f[q], sy = ay - f[q + 1], sz = az - f[q + 2], u = (sx * hx + sy * hy + sz * hz) * i; if (u < -1e-4 || u > 1.0001) continue; const qx = sy * e3 - sz * e2, qy = sz * e1 - sx * e3, qz = sx * e2 - sy * e1, v = (dx * qx + dy * qy + dz * qz) * i; if (v < -1e-4 || u + v > 1.0001) continue;
        const t = (g1 * qx + g2 * qy + g3 * qz) * i; if (t >= 0 && t < antes) antes = t;
      }
    }
    return antes;
  }
  function noPredio(i, ax, ay, az, bx, by, bz, antes) {
    const c = duro.cx, o = 4 * i; if (Math.min(ay, by) > duro.alto[i] || Math.min(ax, bx) > c[o + 2] || Math.max(ax, bx) < c[o] || Math.min(az, bz) > c[o + 3] || Math.max(az, bz) < c[o + 1]) return antes;
    const g = duro.g[i], x = duro.x[i], z = duro.z[i], p = desvira(g, ax - x, az - z), u = desvira(g, bx - x, bz - z); return nasFaces(duro.predios[duro.k[i]], p[0], ay, p[1], u[0], by, u[1], antes);
  }
  // a casa do lote em que o ponto está
  function naCasa(x, z, ax, ay, az, bx, by, bz, antes) {
    const k = acha(x, z); if (!k || !k.casas || x < k.x0 || x > k.x1 || z < k.z0 || z > k.z1) return antes; const s = k.q.rumo ? z - k.z0 : x - k.x0, t = k.q.rumo ? x - k.x0 : z - k.z0;
    const r = t < (k.q.rumo ? k.x1 - k.x0 : k.z1 - k.z0) / 2 ? 0 : 1, F = filaDe(k, r), c = Math.floor(s / F.larg); if (c < 0 || c >= F.n) return antes; const l = loteDe(k, r, F, c), p = desvira(l.g, ax - l.x, az - l.z), u = desvira(l.g, bx - l.x, bz - l.z), m = l.esp ? -1 : 1;
    return nasFaces(duro.casas[l.casa], m * p[0], ay, p[1], m * u[0], by, u[1], antes);
  }
  // O caminho reto de a até b encontra um prédio, uma casa ou um hangar? Devolve em que parte dele (0 = a, 1 = b), ou -1 se está livre
  function raio(ax, ay, az, bx, by, bz) {
    if (!duro || Math.min(ay, by) > duro.teto) return -1; const ox = L * Math.round(ax / L), oz = L * Math.round(az / L); ax -= ox; bx -= ox; az -= oz; bz -= oz;
    const dx = bx - ax, dy = by - ay, dz = bz - az; let t0 = 0, t1 = 1, melhor = 2; for (const h of HANGARES) if (h.bate) melhor = h.bate(ax, ay, az, bx, by, bz, melhor); melhor = noLote(ax, ay, az, bx, by, bz, melhor);          // (os hangares e as casas dos bairros)
    // só o pedaço que passa por cima da cidade
    for (const [a, d, m] of [[ax, dx, MX - 0.01], [az, dz, MZ - 0.01]]) { if (Math.abs(d) < 1e-9) { if (a < -m || a > m) t1 = -1; continue; } const u = (-m - a) / d, v = (m - a) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
    if (t0 <= t1) {
      const D = duro, vez = ++D.vez, px = (ax + dx * t0 + MX) / CEL, pz = (az + dz * t0 + MZ) / CEL, sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, tx = dx ? CEL / Math.abs(dx) : 1e9, tz = dz ? CEL / Math.abs(dz) : 1e9; let i = clamp(Math.floor(px), 0, BX - 1), j = clamp(Math.floor(pz), 0, BZ - 1), t = t0, nx = dx ? t0 + (dx > 0 ? i + 1 - px : px - i) * tx : 1e9, nz = dz ? t0 + (dz > 0 ? j + 1 - pz : pz - j) * tz : 1e9;
      for (;;) {
        const fim = Math.min(nx, nz, t1), c = j * BX + i, baixo = Math.min(ay + dy * t, ay + dy * fim);
        if (baixo < D.topo[c]) for (let e = D.ini[c]; e < D.ini[c + 1]; e++) { const q = D.quem[e]; if (D.visto[q] !== vez) { D.visto[q] = vez; melhor = noPredio(q, ax, ay, az, bx, by, bz, melhor); } }
        if (baixo < D.casaAlta) { const n = Math.max(1, Math.ceil((fim - t) * Math.hypot(dx, dz) / 4)); for (let e = 0; e <= n; e++) { const w = t + (fim - t) * e / n; if (w > melhor) break; melhor = naCasa(ax + dx * w, az + dz * w, ax, ay, az, bx, by, bz, melhor); } }
        if (melhor <= fim || fim >= t1) break; t = fim; if (nx < nz) { i += sx; nx += tx; } else { j += sz; nz += tz; } if (i < 0 || j < 0 || i >= BX || j >= BZ) break;
      }
    }
    return melhor <= 1 ? melhor : -1;
  }
  // Para quem só precisa desviar: o caminho passa a menos de "folga" metros da caixa de um prédio? (as beiradas da caixa, sem olhar as faces) Devolve a parte do caminho, ou -1
  function perto(ax, ay, az, bx, by, bz, folga) {
    if (!duro || Math.min(ay, by) > duro.teto + folga) return -1; const ox = L * Math.round(ax / L), oz = L * Math.round(az / L); ax -= ox; bx -= ox; az -= oz; bz -= oz; const D = duro, vez = ++D.vez, dx = bx - ax, dy = by - ay, dz = bz - az; let melhor = 2;
    const a0 = Math.max(0, Math.floor((Math.min(ax, bx) - folga + MX) / CEL)), a1 = Math.min(BX - 1, Math.floor((Math.max(ax, bx) + folga + MX) / CEL)), b0 = Math.max(0, Math.floor((Math.min(az, bz) - folga + MZ) / CEL)), b1 = Math.min(BZ - 1, Math.floor((Math.max(az, bz) + folga + MZ) / CEL)), baixo = Math.min(ay, by) - folga;
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const c = j * BX + i; if (baixo > D.topo[c]) continue; for (let e = D.ini[c]; e < D.ini[c + 1]; e++) {
      const q = D.quem[e]; if (D.visto[q] === vez) continue; D.visto[q] = vez; const o = 4 * q; let u = 0, v = 1; const corta = (p, d, m0, m1) => { if (Math.abs(d) < 1e-9) { if (p < m0 || p > m1) v = -1; return; } const s = (m0 - p) / d, w = (m1 - p) / d; u = Math.max(u, Math.min(s, w)); v = Math.min(v, Math.max(s, w)); };
      corta(ax, dx, D.cx[o] - folga, D.cx[o + 2] + folga); corta(az, dz, D.cx[o + 1] - folga, D.cx[o + 3] + folga); corta(ay, dy, -1e6, D.alto[q] + folga); if (u <= v && u < melhor) melhor = u;
    } }
    return melhor <= 1 ? melhor : -1;
  }
  // o prédio mais alto em volta de um ponto: "topo", num raio de uns 48 m; "topoLargo", de uns 400 m (0 fora da cidade)
  function topo(x, z) { if (!duro) return 0; const i = Math.floor((dobra(x) + MX) / CEL), j = Math.floor((dobra(z) + MZ) / CEL); let m = 0; for (let b = Math.max(0, j - 1); b <= Math.min(BZ - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(BX - 1, i + 1); a++) m = Math.max(m, duro.topo[b * BX + a]); return m; }
  function topoLargo(x, z) { if (!duro) return 0; const i = Math.floor((dobra(x) + MX) / CEL / LARGO), j = Math.floor((dobra(z) + MZ) / CEL / LARGO); let m = 0; for (let b = Math.max(0, j - 1); b <= Math.min(LZ - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(LX - 1, i + 1); a++) m = Math.max(m, duro.largo[b * LX + a]); return m; }

  // ---------- fora da cidade: as casas dos bairros e dos sítios, e os 10 hangares ----------
  // As 456 casas dos bairros usam as mesmas 19 formas das casas da cidade. Cada lote fica com a frente na calçada da rua mais perto e sobre uma base de pedra, porque ali o chão não é plano.
  // Lote = { x, y, z (meio do lote e altura do piso), co, si (para onde é a frente: o +z da casa vai para (si, co)), casa, esp (espelhada), tom, larg, fundo, alto, raio }
  let lotes = null;
  const ESCOLHE = [[1, 5, 6, 3, 2, 8], [7, 9, 18, 16, 4, 10, 13], [17, 15, 19, 20, 10, 13]];          // que casa vai no lugar de uma marca pequena, média ou grande
  function lotear(R, pecas) {
    if (lotes) return lotes; const g = R.grade, linha = new Map(pecas.casas.map((c, k) => [c.n, k])), l = [], perto = new Map(), chave = (x, z) => Math.floor((g(x) + L / 2) / 256) * 512 + Math.floor((g(z) + L / 2) / 256);
    // as ruas em pedaços, por quadrado de 256 m
    const ruas = new Map(); for (const r of R.ruas) for (let k = 1; k < r.pontos.length; k++) { const a = r.pontos[k - 1], b = r.pontos[k], c = chave((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (!ruas.has(c)) ruas.set(c, []); ruas.get(c).push([a[0], a[1], b[0] - a[0], b[1] - a[1], r.larg]); }
    const rua = (x, z) => { let m = 1e9, q = null; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const s of ruas.get(chave(x + 256 * i, z + 256 * j)) || []) { const ax = g(s[0] - x), az = g(s[1] - z), t = clamp(-(ax * s[2] + az * s[3]) / (s[2] * s[2] + s[3] * s[3] || 1), 0, 1), dx = ax + s[2] * t, dz = az + s[3] * t, d = Math.hypot(dx, dz) - s[4] / 2; if (d < m) { m = d; q = [dx, dz, s[4]]; } } return [m, q]; };
    const cantos = (o, f) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * (o.larg / 2 + f), z = b * (o.fundo / 2 + f); return [o.x + x * o.co + z * o.si, o.z + z * o.co - x * o.si]; });
    // dois lotes se encostam? (separados por um dos quatro lados = não)
    const encosta = (a, b) => { const A = cantos(a, 0.4), B = cantos(b, 0.4).map((p) => [a.x + g(p[0] - a.x), a.z + g(p[1] - a.z)]); for (const o of [a, b]) for (const [ex, ez] of [[o.co, -o.si], [o.si, o.co]]) { const p = A.map((v) => v[0] * ex + v[1] * ez), q = B.map((v) => v[0] * ex + v[1] * ez); if (Math.max(...p) < Math.min(...q) || Math.max(...q) < Math.min(...p)) return false; } return true; };
    let n = 0; for (const c of [...R.bairros, ...R.sitios].flatMap((b) => b.casas)) {
      const [, q] = rua(c.x, c.z); n++; if (!q) continue; const D = Math.hypot(q[0], q[1]) || 1, si = q[0] / D, co = q[1] / D, A = c.largura * c.comprimento, t = A < 60 ? 0 : A < 112 ? 1 : 2, s = Math.floor(sorteia(n, 9173) * 997), ordem = [...ESCOLHE[t].map((_, k) => ESCOLHE[t][(k + s) % ESCOLHE[t].length]), ...(t ? ESCOLHE[t - 1] : []), ...ESCOLHE[0]];
      for (const [num, recuo] of [0, 5, 10].flatMap((r) => ordem.map((v) => [v, r]))) {
        const casa = linha.get(num), m = pecas.casas[casa], frente = Math.max(q[2] / 2 + 2.6, D - m.d / 2 - 2) + recuo, o = { x: c.x + q[0] - si * (frente + m.d / 2), z: c.z + q[1] - co * (frente + m.d / 2), co, si, casa, esp: sorteia(n, 77) < 0.5 ? 1 : 0, tom: sorteia(n, 5), larg: m.w, fundo: m.d, alto: m.alto, raio: Math.hypot(m.w, m.d) / 2 };
        // o piso fica na altura do canto mais alto do chão; ladeira forte demais não serve
        let lo = 1e9, hi = -1e9; for (const [x, z] of [...cantos(o, 0), ...cantos(o, -m.w / 2 + 0.1), [o.x, o.z]]) { const h = R.altura(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > 2.6) continue; o.y = hi + 0.06; o.baixo = lo - 0.5;
        if (cantos(o, 0).some(([x, z]) => rua(x, z)[0] < 1.9)) continue; let livre = true; for (let i = -1; i <= 1 && livre; i++) for (let j = -1; j <= 1 && livre; j++) for (const e of perto.get(chave(o.x + 256 * i, o.z + 256 * j)) || []) if (Math.hypot(g(e.x - o.x), g(e.z - o.z)) < e.raio + o.raio + 1 && encosta(o, e)) { livre = false; break; }
        if (!livre) continue; o.x = g(o.x); o.z = g(o.z); const k = chave(o.x, o.z); if (!perto.has(k)) perto.set(k, []); perto.get(k).push(o); l.push(o); break;
      }
    }
    // em que lotes cada quadrado de 64 m encosta (com 6 m de folga), para as árvores e o capim perguntarem depressa
    const areas = new Map(); l.forEach((o) => { const r = o.raio + 6; for (let i = Math.floor((o.x - r) / 64); i <= Math.floor((o.x + r) / 64); i++) for (let j = Math.floor((o.z - r) / 64); j <= Math.floor((o.z + r) / 64); j++) { const k = i * 4096 + j; if (!areas.has(k)) areas.set(k, []); areas.get(k).push(o); } });
    lotes = { l, perto, areas, teto: Math.max(...l.map((o) => o.y + o.alto)), marcas: n, chave }; return lotes;
  }
  // o ponto está num lote dos bairros (ou a menos de "folga" metros dele)?
  const noQuintal = (x0, z0, folga) => { if (!lotes) return false; const x = dobra(x0), z = dobra(z0), c = lotes.areas.get(Math.floor(x / 64) * 4096 + Math.floor(z / 64)); if (c) for (const o of c) { const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.co - dz * o.si) < o.larg / 2 + folga && Math.abs(dx * o.si + dz * o.co) < o.fundo / 2 + folga) return true; } return false; };
  // o pedaço de caminho a→b encontra uma casa dos bairros? (só vale para passos curtos: tiro, míssil e caça)
  function noLote(ax, ay, az, bx, by, bz, melhor) {
    if (!lotes || Math.min(ay, by) > lotes.teto || Math.abs(bx - ax) + Math.abs(bz - az) > 400) return melhor; const i0 = Math.floor((Math.min(ax, bx) - 16 + L / 2) / 256), i1 = Math.floor((Math.max(ax, bx) + 16 + L / 2) / 256), j0 = Math.floor((Math.min(az, bz) - 16 + L / 2) / 256), j1 = Math.floor((Math.max(az, bz) + 16 + L / 2) / 256);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const o of lotes.perto.get(i * 512 + j) || []) {
      if (Math.min(ay, by) > o.y + o.alto || Math.min(ax, bx) > o.x + o.raio || Math.max(ax, bx) < o.x - o.raio || Math.min(az, bz) > o.z + o.raio || Math.max(az, bz) < o.z - o.raio) continue;
      const m = o.esp ? -1 : 1, px = ax - o.x, pz = az - o.z, ux = bx - o.x, uz = bz - o.z; melhor = nasFaces(duro.casas[o.casa], m * (px * o.co - pz * o.si), ay - o.y, px * o.si + pz * o.co, m * (ux * o.co - uz * o.si), by - o.y, ux * o.si + uz * o.co, melhor);
    }
    return melhor;
  }

  // ---- o hangar de caça ----
  // Um abrigo de concreto em arco, como os de base aérea de verdade: 22,8 m de vão livre por 8,7 de altura e 36 de fundo, com duas portas de aço de correr, abertas. No jeito dele: x para os lados, y para cima, +z para a pista.
  // face: [4 cantos, 4 lugares na figura (em metros), que material é (0 concreto, 1 porta, 2 por dentro, 3 piso, 4 casinha), quanto cada canto vê do céu]
  const HANGAR = (() => {
    const F = [], N = 14, arco = (a, b, z) => Array.from({ length: N + 1 }, (_, k) => [a * Math.cos(Math.PI * k / N), b * Math.sin(Math.PI * k / N), z]), poe = (v, uv, tipo, ceu) => F.push({ v, uv, tipo, ceu: typeof ceu === 'number' ? [ceu, ceu, ceu, ceu] : ceu });
    const fora = [12.2, 9.4], dentro = [11.4, 8.7], aro = [13.0, 10.2], anda = (p, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
    const casca = ([a, b], z0, z1, tipo, ceu, vira) => { const A = arco(a, b, z0), B = arco(a, b, z1); for (let k = 0; k < N; k++) { const u0 = anda(A, k), u1 = anda(A, k + 1), v = [A[k], B[k], B[k + 1], A[k + 1]], uv = [[z0, u0], [z1, u0], [z1, u1], [z0, u1]], c = [ceu[0], ceu[1], ceu[1], ceu[0]]; vira ? poe(v.reverse(), uv.reverse(), tipo, c.reverse()) : poe(v, uv, tipo, c); } };
    const anel = ([a, b], [c, d], z, frente, tipo) => { const A = arco(a, b, z), B = arco(c, d, z); for (let k = 0; k < N; k++) { const v = [A[k], B[k], B[k + 1], A[k + 1]]; poe(frente ? v : v.reverse(), v.map((p) => [p[0], p[1]]), tipo, 0.95); } };
    const parede = ([a, b], z, frente, tipo, ceu) => { const A = arco(a, b, z); for (let k = 0; k < N / 2; k++) { const v = [A[N - k], A[k], A[k + 1], A[N - 1 - k]]; if (k === N / 2 - 1) v[3] = v[2]; const w = frente ? v : [v[1], v[0], v[3], v[2]]; poe(w, w.map((p) => [p[0], p[1]]), tipo, ceu); } };
    // uma caixa; tira as faces que ninguém vê (letras: x, X, y, Y, z, Z = lado menor e maior)
    const caixa = (x0, y0, z0, x1, y1, z1, tipo, ceu, sem = 'y') => { const q = { z: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], Z: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], x: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], X: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], Y: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], y: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] }; for (const k of 'zZxXYy') if (!sem.includes(k)) poe(q[k], q[k].map((p) => ('zZ'.includes(k) ? [k === 'z' ? -p[0] : p[0], p[1]] : 'xX'.includes(k) ? [p[2], p[1]] : [p[0], p[2]])), tipo, ceu); };
    casca(aro, 1, -1.4, 0, [1, 1]); anel(dentro, aro, 1, true, 0); anel(fora, aro, -1.4, false, 0); casca(fora, -1.4, -36, 0, [1, 1]); casca(dentro, 1, -35.2, 2, [0.88, 0.24], true); parede(fora, -36, false, 0, 0.95); parede(dentro, -35.2, true, 2, 0.24);
    poe([[-11.4, 0.12, 1], [11.4, 0.12, 1], [11.4, 0.12, -35.2], [-11.4, 0.12, -35.2]], [[-11.4, 1], [11.4, 1], [11.4, -35.2], [-11.4, -35.2]], 3, [0.9, 0.9, 0.24, 0.24]);
    // as portas abertas, a viga em cima delas e o pilar da ponta
    for (const s of [-1, 1]) { const x = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)], [p0, p1] = x(11.9, 23.7), [v0, v1] = x(11, 24.5), [c0, c1] = x(23.9, 24.6); caixa(p0, 0, 1.3, p1, 8.7, 2.1, 1, 0.9, 'yY'); caixa(v0, 8.7, 0.9, v1, 9.3, 2.5, 0, 0.95, s < 0 ? 'X' : 'x'); caixa(c0, 0, 0.9, c1, 8.7, 2.5, 0, 0.95, 'yY'); }
    // atrás, a saída do ar quente do motor; do lado, a casinha do gerador
    caixa(-3.2, 0, -41, 3.2, 3.6, -36, 0, 0.95, 'yZ'); caixa(15, 0, -17, 21, 3, -12, 4, 0.95);
    return F;
  })();
  // cada hangar: a altura do piso, e a batida
  function levantarHangares(R) {
    const m = { f: HANGAR.flatMap((f) => [...f.v.flatMap((p) => [...p.map((v) => v * 100), 0, 0]), 0]) }, F = facesDuras(m, 21); F.alto = 10.2;
    HANGARES.forEach((h) => { let y = -1e9; for (let s = -42; s <= 4; s += 4) for (const l of [-24, -12, 0, 12, 24]) y = Math.max(y, R.altura(...h.em(s, l))); h.y = Math.max(0, y); h.co = h.fz; h.si = h.fx;
      h.bate = (ax, ay, az, bx, by, bz, melhor) => { if (Math.min(ay, by) > h.y + F.alto) return melhor; const px = ax - h.x, pz = az - h.z, ux = bx - h.x, uz = bz - h.z; if (Math.min(px, ux) > 60 || Math.max(px, ux) < -60 || Math.min(pz, uz) > 60 || Math.max(pz, uz) < -60) return melhor; return nasFaces(F, px * h.co - pz * h.si, ay - h.y, px * h.si + pz * h.co, ux * h.co - uz * h.si, by - h.y, ux * h.si + uz * h.co, melhor); }; });
  }

  // as malhas: { grupo de malhas, atualizar(cx, cz) = refaz a lista das casas em volta da câmera (metros a partir do meio da cidade), sombra(luz, bx, bz, ve) }
  function deFora(o) {
    const { THREE, R, formasC, matCasa, vertCasa, comum, casasFoto, solos, GLSL_SOMBRA, matProfundidade, grupo, leve, CORTES } = o, T = lotear(R, eu.dado.pecas), ALCANCE = 8000, FACES = [38, 16, 6], ATE = [CORTES[1], CORTES[4], ALCANCE], medidas = eu.dado.pecas.casas.map((c) => new THREE.Vector2(c.w, c.d));
    const comSolo = (g, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('solo', a); return g; }, geos = FACES.map((n) => comSolo(malhaDeFaces(THREE, n, T.l.length), T.l.length)), mat = matCasa({ SOLTA: 1 }), casas = geos.map((g) => new THREE.Mesh(g, mat));
    // a base do lote: em cima, a foto dele visto de cima (o quintal, o piso); dos lados, pedra
    const base = new THREE.InstancedBufferGeometry(), P = [], I = []; [[[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], 0, 1, 0], [[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1], 0, 0, 1], [[1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1], 0, 0, -1], [[1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1], 1, 0, 0], [[-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1], -1, 0, 0]].forEach((f, k) => { for (let c = 0; c < 4; c++) P.push(...f[c]); I.push(4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3); });
    const n3 = [[0, 1, 0], [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]].flatMap((n) => [...n, ...n, ...n, ...n]); base.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); base.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n3), 3)); base.setIndex(I); const iB = new THREE.InstancedBufferAttribute(new Float32Array(T.l.length * 4), 4); iB.setUsage(THREE.DynamicDrawUsage); base.setAttribute('inst', iB); comSolo(base, T.l.length); base.instanceCount = 0;
    const matB = new THREE.ShaderMaterial({ fog: true, uniforms: Object.assign(comum(), { casasFoto: { value: casasFoto }, medidas: { value: medidas } }), vertexShader: `
      attribute vec4 inst; attribute vec4 solo; uniform vec2 medidas[${medidas.length}]; varying highp vec3 vP; varying vec3 vN; varying vec3 vU; varying vec2 vM;
      #include <fog_pars_vertex>
      void main() {
        float cod = inst.z, casa = mod(cod, 64.0); vec2 m = medidas[int(casa + 0.5)], p = position.xz * m * 0.5, n = normal.xz; vU = vec3(position.x * (cod > 255.5 ? -0.5 : 0.5) + 0.5, 0.5 - position.z * 0.5, casa); vM = vec2(normal.x != 0.0 ? p.y : p.x, position.y);
        vec3 base = modelMatrix[3].xyz + vec3(inst.x, 0.0, inst.y); vP = base + vec3(p.x * solo.y + p.y * solo.z, position.y > 0.5 ? solo.x : solo.w, p.y * solo.y - p.x * solo.z); vN = vec3(n.x * solo.y + n.y * solo.z, normal.y, n.y * solo.y - n.x * solo.z);
        vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`, fragmentShader: `
      varying highp vec3 vP; varying vec3 vN; varying vec3 vU; varying vec2 vM; uniform mediump sampler2DArray casasFoto;
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      void main() {
        vec3 N = normalize(vN), cor; if (N.y > 0.5) cor = texture(casasFoto, vec3(vU.xy, floor(vU.z + 0.5))).rgb; else { vec2 q = vec2(vP.x + vP.z, vP.y) / vec2(0.62, 0.34); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 j = abs(fract(q) - 0.5), w = fwidth(q); float h = fract(sin(dot(floor(q), vec2(12.99, 78.23))) * 437.5); cor = vec3(0.47, 0.44, 0.39) * (0.86 + 0.26 * h) * (1.0 - 0.35 * smoothstep(0.42, 0.48, max(j.x, j.y)) * (1.0 - smoothstep(0.2, 0.6, max(w.x, w.y)))); }
        vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float s = q.g * solNoPonto(vP + N * 0.4 + vec3(0.0, 0.3, 0.0)); vec3 luz = luzPeca(N, s, min(q.r * 1.275, 1.0)); gl_FragColor = vec4(cor * luz * luzChao + cor * clarao(vP) * 0.5, 1.0);
        if (noite > 0.01) gl_FragColor.rgb += cor * noite * vec3(1.0, 0.72, 0.42) * 0.10;
        #include <fog_fragment>
      }` }), malhaB = new THREE.Mesh(base, matB);
    // ---- os hangares: uma malha só, com os dez ----
    const gH = new THREE.BufferGeometry(), pos = [], nor = [], fig = [], dado = [], idx = []; HANGARES.forEach((h, k) => { for (const f of HANGAR) {
      const v = f.v, u = [0, 1, 2].map((e) => v[1][e] - v[0][e]), w = [0, 1, 2].map((e) => v[3][e] - v[0][e]), d = [0, 1, 2].map((e) => v[2][e] - v[0][e]), z = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let n = z(u, d); if (Math.hypot(...n) < 1e-6) n = z(d, w); const t = Math.hypot(...n); n = n.map((e) => e / t); const i = pos.length / 3;
      for (let c = 0; c < 4; c++) { const [x, y, s] = v[c]; pos.push(h.x + x * h.co + s * h.si, h.y + y, h.z + s * h.co - x * h.si); nor.push(n[0] * h.co + n[2] * h.si, n[1], n[2] * h.co - n[0] * h.si); fig.push(...f.uv[c]); dado.push(f.tipo, f.ceu[c], k + 1, s); } idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    } });
    gH.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); gH.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); gH.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(fig), 2)); gH.setAttribute('dado', new THREE.BufferAttribute(new Float32Array(dado), 4)); gH.setIndex(idx);
    const matH = new THREE.ShaderMaterial({ fog: true, uniforms: Object.assign(comum(), { solos: { value: solos } }), vertexShader: `
      attribute vec4 dado; varying highp vec3 vP; varying vec3 vN; varying vec2 vF; varying vec4 vD;
      #include <fog_pars_vertex>
      void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = normal; vF = uv; vD = dado; vec4 mvPosition = viewMatrix * vec4(vP, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`, fragmentShader: `
      varying highp vec3 vP; varying vec3 vN; varying vec2 vF; varying vec4 vD; uniform mediump sampler2DArray solos;
      #include <fog_pars_fragment>
      ${GLSL_SOMBRA}
      ${GLSL_LUZ_PECA}
      float risco(float d, float h, float w) { return clamp((min(d + 0.5 * w, h) - max(d - 0.5 * w, -h)) / w, 0.0, 1.0); }
      // um algarismo de 3 x 9, em traços de 0,9
      float digito(int n, vec2 u, vec2 w) {
        int m = n == 0 ? 63 : n == 1 ? 6 : n == 2 ? 91 : n == 3 ? 79 : n == 4 ? 102 : n == 5 ? 109 : n == 6 ? 125 : n == 7 ? 7 : n == 8 ? 127 : 111; float v = 0.0, esq = risco(u.x - 0.45, 0.45, w.x), dir = risco(u.x - 2.55, 0.45, w.x), tudo = risco(u.x - 1.5, 1.5, w.x), alto = risco(u.y - 6.75, 2.25, w.y), baixo = risco(u.y - 2.25, 2.25, w.y);
        if ((m & 1) > 0) v = max(v, tudo * risco(u.y - 8.55, 0.45, w.y)); if ((m & 2) > 0) v = max(v, dir * alto); if ((m & 4) > 0) v = max(v, dir * baixo); if ((m & 8) > 0) v = max(v, tudo * risco(u.y - 0.45, 0.45, w.y)); if ((m & 16) > 0) v = max(v, esq * baixo); if ((m & 32) > 0) v = max(v, esq * alto); if ((m & 64) > 0) v = max(v, tudo * risco(u.y - 4.5, 0.45, w.y));
        return v;
      }
      void main() {
        vec3 N = normalize(vN); vec2 w = max(fwidth(vF), vec2(1.0e-4)); float t = floor(vD.x + 0.5), brilha = 0.0, wm = max(w.x, w.y);
        // concreto: a nossa figura, as emendas das formas a cada 2,4 m e o escorrido escuro da chuva
        vec3 con = texture(solos, vec3(vF / 2.0, 8.0)).rgb, manchas = texture(solos, vec3(vF * vec2(0.031, 0.013) + 0.37, 8.0)).rgb; float emenda = risco(abs(fract(vF.x / 2.4) - 0.5) * 2.4, 0.03, w.x) * (1.0 - smoothstep(0.3, 1.2, w.x)); vec3 cor = con * (0.72 + 0.62 * manchas.g) * (1.0 - 0.30 * emenda);
        if (t < 0.5) cor *= vec3(0.96, 0.95, 0.90) * (1.0 - 0.22 * exp(-max(vP.y, 0.0) / 0.8));
        else if (t < 1.5) {          // a porta de aço: nervuras em pé, a faixa amarela e preta na beira que fecha e o número do hangar
          float a = abs(vF.x), nerv = abs(fract(vF.x / 1.45) - 0.5) * 1.45; cor = vec3(0.255, 0.290, 0.262) * (0.86 + 0.30 * manchas.g) * (1.0 - 0.34 * risco(nerv, 0.05, w.x)) * (1.0 - 0.28 * risco(vF.y - 4.35, 0.09, w.y));
          if (N.y < 0.5 && abs(vF.x) > 3.0) { float f = risco(a - 12.2, 0.3, w.x), g = smoothstep(-0.12, 0.12, sin((vF.x + vF.y) * 5.2) / max(1.0, wm * 9.0)); cor = mix(cor, mix(vec3(0.07), vec3(0.72, 0.52, 0.10), g), 0.85 * f);
            float n = floor(vD.z + 0.5), lado = vF.x > 0.0 ? 1.0 : -1.0; vec2 u = vec2(vF.x - lado * 17.8, vF.y - 2.5) / 0.42, wu = w / 0.42; float z = n > 9.5 ? max(digito(1, u + vec2(3.6, 0.0), wu), digito(0, u + vec2(-0.6, 0.0), wu)) : digito(int(n), u + vec2(1.5, 0.0), wu); cor = mix(cor, vec3(0.80, 0.79, 0.74), 0.88 * z); }
        } else if (t < 2.5) {          // por dentro: concreto pintado de claro, com duas filas de lâmpadas no teto
          cor = mix(cor, vec3(0.66, 0.66, 0.62), 0.55); float l = abs(N.y) > 0.3 ? risco(abs(fract(vF.x / 5.0) - 0.5) * 5.0, 0.75, w.x) * risco(abs(vF.y - 15.82) - 4.4, 0.16, w.y) : 0.0; cor = mix(cor, vec3(0.86), l); brilha = l;
        } else if (t < 3.5) { cor = cor * 0.80; cor = mix(cor, vec3(0.80, 0.60, 0.13), 0.85 * risco(vF.x, 0.10, w.x)); }
        else cor = mix(cor, vec3(0.60, 0.58, 0.52), 0.6) * (N.y > 0.5 ? 0.8 : 1.0);
        vec4 q = texture2D(luzRelevo, vP.xz / ${L}.0 + 0.5); float ceu = vD.y, fora = smoothstep(0.62, 0.84, ceu), s = q.g * solNoPonto(vP + N * 0.35 + vec3(0.0, 0.15, 0.0)) * fora; vec3 luz = luzPeca(N, s, min(q.r * 1.275, 1.0) * ceu); vec3 c = cor * luz * luzChao + cor * clarao(vP) * 0.5;
        // as lâmpadas de dentro ficam acesas de dia também (31/12/2026): sem elas a partida começava num hangar quase preto. De dia a luz é mais branca, e onde o sol bate ela quase não conta
        if (t > 1.5 && t < 3.5) c += cor * mix(vec3(0.36, 0.35, 0.32), vec3(0.42, 0.353, 0.26), noite) * (1.0 - 0.8 * (1.0 - noite) * s * min(max(dot(N, solDir), 0.0) * 3.0, 1.0)) + brilha * mix(vec3(0.60, 0.59, 0.54), vec3(0.62, 0.56, 0.44), noite);
        else if (noite > 0.01) c += noite * cor * vec3(1.0, 0.84, 0.62) * 0.16 * exp(-max(-vD.w, 0.0) / 6.0);
        gl_FragColor = vec4(c, 1.0);
        #include <fog_fragment>
      }` }), hangares = new THREE.Mesh(gH, matH); hangares.castShadow = true;
    for (const m of [...casas, malhaB, hangares]) { m.frustumCulled = false; m.renderOrder = 0.05; grupo.add(m); }
    // a sombra das casas dos bairros
    let sombra = null, gS = null; if (matProfundidade) { gS = comSolo(malhaDeFaces(THREE, 16, 90), 90); const m = matProfundidade('#define SOLTA\n' + vertCasa(true), { formas: { value: formasC } }); m.side = THREE.DoubleSide; sombra = new THREE.Mesh(gS, m); sombra.customDepthMaterial = m; sombra.castShadow = true; sombra.frustumCulled = false; }
    const guarda = { x: 1e9, z: 0 }, g = R.grade, poe = (i, s, n, l, x, z) => { i[n] = x; i[n + 1] = z; i[n + 2] = l.casa + 256 * l.esp; i[n + 3] = l.tom; s[n] = l.y; s[n + 1] = l.co; s[n + 2] = l.si; s[n + 3] = l.baixo; };
    const sobe = (geo, m, n) => { for (const k of ['inst', 'solo']) { const a = geo.attributes[k]; a.updateRange.count = n; a.needsUpdate = n > 0; } geo.instanceCount = n / 4; m.visible = n > 0; };
    return {
      casas, base: malhaB, hangares, sombra, conta: { casas: 0, perto: 0 }, lotes: T,
      atualizar(cx, cz, longe) {
        hangares.visible = !longe; if (Math.abs(cx - guarda.x) + Math.abs(cz - guarda.z) < 40) return; guarda.x = cx; guarda.z = cz; const n = [0, 0, 0]; let b = 0;
        for (const l of T.l) { const dx = g(l.x - cx), dz = g(l.z - cz), d = Math.hypot(dx, dz); if (d > ALCANCE) continue; const e = d < ATE[0] ? 0 : d < ATE[1] ? 1 : 2, a = geos[e].attributes; poe(a.inst.array, a.solo.array, n[e], l, cx + dx, cz + dz); n[e] += 4; poe(iB.array, base.attributes.solo.array, b, l, cx + dx, cz + dz); b += 4; }
        geos.forEach((q, k) => sobe(q, casas[k], n[k])); sobe(base, malhaB, b); this.conta.casas = b / 4; this.conta.perto = n[0] / 4;
      },
      fazSombra(luz, bx, bz, ve) {
        if (!sombra) return 0; let n = 0; const a = gS.attributes, i = casas[0].geometry.attributes, q = casas[1].geometry.attributes; for (const f of [i, q]) { const c = f === i ? casas[0].geometry.instanceCount : casas[1].geometry.instanceCount; for (let k = 0; k < c && n < 360; k++) { const o = 4 * k, x = f.inst.array[o], z = f.inst.array[o + 1]; if (!ve(luz, bx + x, f.solo.array[o] + 3, bz + z, 15)) continue; for (let e = 0; e < 4; e++) { a.inst.array[n + e] = f.inst.array[o + e]; a.solo.array[n + e] = f.solo.array[o + e]; } n += 4; } }
        sobe(gS, sombra, n); return n / 4;
      },
    };
  }

  // ---------- o que os outros usam ----------
  const eu = {
    GX, GZ, NX, NZ, Q, RUA, CANTEIRO, CASAS, GRUPOS, OBRAS, obras, quadraDe, acha, filaDe, loteDe, qDe, vira, desvira, sorteia, AERO, quadrao, MAPA, HANGARES, PISTA, noHangar, folha, matinha, livreDeMato, naBorda, naPista, estradas: ESTRADAS, glsl: GLSL_CHAO, toca, carga: null, dado: {},
    carregar: (THREE, menor) => eu.carga || (eu.carga = Promise.all([imagem('casas_fotos.webp'), imagem('predios_fotos.webp'), imagem('predios_luz.webp'), abreJSON('pecas.bin')]).then(([casas, foto, luz, pecas]) => { eu.dado.casas = fotosDasCasas(THREE, casas, menor); [eu.dado.predios, eu.dado.vidro] = fotosDosPredios(THREE, foto, luz, menor); eu.aprontar(pecas); return eu; })), criar,
    // a forma de cada casa e de cada prédio chegou: anota o que é duro
    aprontar: (pecas) => { eu.dado.pecas = pecas; pecas.predios.forEach((p, k) => { qualP[p.n] = k; }); fazDuro(); return eu; }, aprontarFora: (R) => { levantarHangares(R); return lotear(R, eu.dado.pecas); }, lotes: () => lotes, raio, perto, topo, topoLargo, duros: () => duro,
    uniforms: (THREE) => ({ cidTab: { value: aTabela(THREE) }, casasFoto: { value: eu.dado.casas }, pistas: { value: HANGARES.map((h) => new THREE.Vector4(h.x, h.z, h.fx, h.fz)) }, pistaNum: { value: HANGARES.map((h) => Math.round(h.rumo / 10) || 36) } }),
  };
  return eu;
})();
