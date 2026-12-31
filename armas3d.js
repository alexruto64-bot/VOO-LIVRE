// Os mísseis, os casulos de foguete e os cabides dos caças (versão 12.0), feitos por código e desenhados por nós. Cada caça tem o míssil
// dele, com nome, tamanho, aletas e cores próprios. Ficam pendurados embaixo da asa, no voo e no hangar, e somem quando são lançados.
// Lugares em metros, no caça: nariz em -Z, cima em +Y. CABIDES vem medido na malha de cada caça (ferramenta "armas/cabides.mjs").
// Precisa do trem.js (a oficina de peças). Ao mudar este arquivo, suba o ?v= dele no index.html.
globalThis.VOO_ARMAS = (() => {
'use strict';
// tintas: [vermelho, verde, azul, metal, aspereza]
const T = { branco: [0.70, 0.71, 0.71, 0.05, 0.42], gelo: [0.50, 0.53, 0.55, 0.05, 0.42], cinza: [0.33, 0.35, 0.36, 0.05, 0.45], chumbo: [0.15, 0.16, 0.175, 0.1, 0.45], grafite: [0.055, 0.058, 0.065, 0.15, 0.42], preto: [0.020, 0.021, 0.023, 0, 0.5], aco: [0.40, 0.41, 0.43, 0.9, 0.35], vermelho: [0.52, 0.025, 0.018, 0, 0.42], amarelo: [0.78, 0.46, 0.02, 0, 0.42], laranja: [0.70, 0.20, 0.02, 0, 0.42], marrom: [0.13, 0.055, 0.025, 0, 0.5], azul: [0.02, 0.11, 0.36, 0, 0.42], verde: [0.06, 0.16, 0.07, 0, 0.5], oliva: [0.13, 0.145, 0.08, 0, 0.6], areia: [0.46, 0.37, 0.24, 0, 0.55], marfim: [0.66, 0.61, 0.48, 0, 0.36], vidro: [0.02, 0.035, 0.05, 0.3, 0.08], bocal: [0.045, 0.04, 0.038, 0.6, 0.5] };
// L e R: comprimento e raio (um pouco mais grossos que os de verdade, para dar para ver na tela do celular). ponta: vidro (cabeça de calor), ogiva
// (radar) ou agulha. faixas: [onde, do nariz à cauda (0 a 1), largura em m, cor]. aletas: [onde começa (0 a 1), raiz, ponta (m), para fora (m), recuo (m), cor, ângulo]
const MISSEIS = {
  f16: { nome: 'Vespa', L: 2.9, R: 0.085, cor: 'branco', nariz: 'gelo', ponta: 'vidro', faixas: [[0.24, 0.05, 'amarelo'], [0.62, 0.05, 'marrom']], aletas: [[0.11, 0.30, 0.10, 0.19, 0.17, 'cinza', 45], [0.80, 0.52, 0.34, 0.24, 0.18, 'branco', 45]] },
  f5: { nome: 'Ferrão', L: 2.8, R: 0.085, cor: 'marfim', nariz: 'grafite', ponta: 'vidro', faixas: [[0.20, 0.06, 'vermelho'], [0.55, 0.05, 'verde']], aletas: [[0.13, 0.26, 0.02, 0.17, 0.24, 'marfim', 45], [0.78, 0.60, 0.40, 0.24, 0.20, 'marfim', 45]] },
  f4: { nome: 'Marimbondo', L: 3.4, R: 0.115, cor: 'branco', nariz: 'preto', ponta: 'ogiva', faixas: [[0.34, 0.06, 'amarelo'], [0.72, 0.06, 'marrom']], aletas: [[0.42, 0.55, 0.04, 0.36, 0.50, 'branco', 45], [0.86, 0.36, 0.05, 0.28, 0.30, 'branco', 45]] },
  viper: { nome: 'Jararaca', L: 3.0, R: 0.088, cor: 'chumbo', nariz: 'chumbo', ponta: 'vidro', faixas: [[0.22, 0.05, 'amarelo'], [0.50, 0.05, 'laranja']], aletas: [[0.10, 0.20, 0.12, 0.15, 0.08, 'chumbo', 45], [0.90, 0.24, 0.16, 0.19, 0.08, 'chumbo', 45]] },
  gripen: { nome: 'Harpia', L: 3.1, R: 0.092, cor: 'gelo', nariz: 'cinza', ponta: 'vidro', faixas: [[0.27, 0.05, 'azul'], [0.58, 0.05, 'amarelo']], aletas: [[0.46, 1.05, 0.95, 0.09, 0.08, 'gelo', 45], [0.88, 0.32, 0.18, 0.23, 0.14, 'cinza', 45]] },
  f18: { nome: 'Mamangava', L: 3.6, R: 0.105, cor: 'gelo', nariz: 'branco', ponta: 'agulha', faixas: [[0.30, 0.06, 'amarelo'], [0.66, 0.06, 'marrom']], aletas: [[0.47, 0.42, 0.06, 0.20, 0.36, 'gelo', 45], [0.89, 0.34, 0.14, 0.24, 0.20, 'gelo', 45]] },
  f14: { nome: 'Sucuri', L: 4.0, R: 0.19, cor: 'branco', nariz: 'marfim', ponta: 'ogiva', faixas: [[0.32, 0.09, 'preto'], [0.56, 0.05, 'marrom'], [0.74, 0.05, 'amarelo']], aletas: [[0.55, 1.10, 0.62, 0.27, 0.46, 'branco', 45], [0.88, 0.40, 0.34, 0.27, 0.06, 'cinza', 45]] },
  rafale: { nome: 'Raio', L: 3.2, R: 0.092, cor: 'gelo', nariz: 'chumbo', ponta: 'vidro', faixas: [[0.18, 0.05, 'laranja'], [0.40, 0.05, 'chumbo']], aletas: [[0.26, 1.55, 1.40, 0.10, 0.12, 'gelo', 45], [0.82, 0.30, 0.26, 0.25, 0.10, 'gelo', 45], [0.93, 0.18, 0.12, 0.13, 0.06, 'chumbo', 0]] },
  typhoon: { nome: 'Ventania', L: 3.7, R: 0.10, cor: 'branco', nariz: 'gelo', ponta: 'agulha', faixas: [[0.33, 0.05, 'azul'], [0.50, 0.05, 'vermelho']], entradas: [0.52, 1.55, 'gelo'], aletas: [[0.90, 0.34, 0.16, 0.25, 0.18, 'gelo', 45]] },
  f15: { nome: 'Gavião', L: 3.7, R: 0.11, cor: 'cinza', nariz: 'branco', ponta: 'agulha', faixas: [[0.28, 0.06, 'vermelho'], [0.62, 0.06, 'amarelo']], aletas: [[0.36, 0.60, 0.10, 0.24, 0.45, 'cinza', 45], [0.87, 0.42, 0.20, 0.27, 0.24, 'cinza', 45]] },
  su35: { nome: 'Cascavel', L: 3.6, R: 0.12, cor: 'branco', nariz: 'azul', ponta: 'ogiva', faixas: [[0.36, 0.05, 'preto'], [0.41, 0.05, 'preto'], [0.46, 0.05, 'preto']], aletas: [[0.50, 0.95, 0.80, 0.16, 0.10, 'branco', 45]], grades: [0.93, 0.20, 'chumbo'] },
  f22: { nome: 'Fantasma', L: 3.6, R: 0.108, cor: 'grafite', nariz: 'chumbo', ponta: 'agulha', faixas: [[0.24, 0.035, 'laranja']], aletas: [[0.52, 0.70, 0.16, 0.16, 0.50, 'grafite', 45], [0.88, 0.40, 0.10, 0.22, 0.30, 'grafite', 45]] },
  su57: { nome: 'Trovão', L: 4.2, R: 0.13, cor: 'gelo', nariz: 'grafite', ponta: 'agulha', faixas: [[0.26, 0.07, 'vermelho'], [0.44, 0.05, 'grafite'], [0.80, 0.05, 'vermelho']], entradas: [0.46, 2.0, 'cinza'], aletas: [[0.90, 0.38, 0.22, 0.28, 0.16, 'grafite', 45]] },
};
// o que os lançadores do chão e os navios usam
const SOLO = { nome: 'Lança', L: 4.8, R: 0.17, cor: 'oliva', nariz: 'gelo', ponta: 'agulha', faixas: [[0.30, 0.07, 'amarelo']], aletas: [[0.45, 0.80, 0.30, 0.24, 0.42, 'oliva', 45], [0.88, 0.46, 0.24, 0.34, 0.22, 'chumbo', 45]] };
const FOGUETE = { L: 1.7, R: 0.075, cor: 'oliva', nariz: 'amarelo', ponta: 'ogiva', faixas: [], aletas: [[0.90, 0.17, 0.14, 0.15, 0.04, 'aco', 45]] };
// m: mísseis, na ordem em que saem [x, y, z, como: 0 cai do cabide, 1 desliza da ponta da asa]; c: chapas [x, em cima, embaixo]; t: trilhos; x: braços de lado; f: casulos; b: de onde sai o foguete em quem não tem casulo
const CABIDES = {
  f16: {m:[[3.99,-1.186,2.62,0],[-3.99,-1.186,2.62,0],[4.87,-0.815,2.3,1],[-4.87,-0.815,2.3,1]],c:[[3.99,[[2.076,-0.803],[2.801,-0.812],[3.345,-0.792]],-1.046],[3.05,[[1.175,-0.797],[2.05,-0.832],[2.925,-0.809]],-1.102]],t:[[3.99,-1.076,2.62,1.667]],f:[[3.05,-1.302,2.05]]},
  f5: {m:[[3,-1.553,2.2,0],[-3,-1.553,2.2,0],[4.03,-1.2,2.3,1],[-4.03,-1.2,2.3,1]],c:[[3,[[1.95,-1.155],[2.325,-1.163],[2.7,-1.154]],-1.413],[2.35,[[1.6,-1.16],[2.05,-1.173],[2.35,-1.169]],-1.423]],t:[[3,-1.443,2.2,1.15],[3.915,-1.2,2.3,1.6]],f:[[2.35,-1.623,1.75]]},
  f4: {m:[[2.48,-1.62,-1.1,0],[-2.48,-1.62,-1.1,0],[1.74,-1.62,-1.1,0],[-1.74,-1.62,-1.1,0],[0.92,-1.475,2.4,0],[-0.92,-1.475,2.4,0]],c:[],t:[[2.335,-1.62,-0.75,1.5],[1.885,-1.62,-0.75,1.5]],f:[[2.11,-2.03,-0.45]],x:[[2.11,2.315,-1.62,-0.75],[2.11,1.905,-1.62,-0.75]]},
  viper: {m:[[3.99,-1.189,2.62,0],[-3.99,-1.189,2.62,0],[4.87,-0.815,2.3,1],[-4.87,-0.815,2.3,1]],c:[[3.99,[[2.076,-0.803],[2.801,-0.812],[3.345,-0.792]],-1.046],[3.05,[[1.175,-0.797],[2.05,-0.832],[2.925,-0.809]],-1.102]],t:[[3.99,-1.076,2.62,1.667]],f:[[3.05,-1.302,2.05]]},
  gripen: {m:[[2.7,-1.566,2.2,0],[-2.7,-1.566,2.2,0],[4.2,-0.98,3.4,1],[-4.2,-0.98,3.4,1]],c:[],t:[[2.7,-1.449,2.2,1.705]],f:[[1.78,-1.629,1.5]]},
  f18: {m:[[4.8,-1.378,2.5,0],[-4.8,-1.378,2.5,0],[6.7,-1,2.9,1],[-6.7,-1,2.9,1],[0,-1.815,0.6,0]],c:[[4.8,[[1.65,-0.908],[2.5,-0.885],[3.35,-0.866]],-1.218],[3.5,[[1.2,-0.852],[2.1,-0.834],[3,-0.822]],-1.182]],t:[[4.8,-1.248,2.5,1.9549999999999998],[6.565,-1,2.9,1.8]],f:[[3.5,-1.382,2.1]]},
  f14: {m:[[3,-1.138,1.5,0],[-3,-1.138,1.5,0],[0.39,-1.507,3.6,0],[-0.39,-1.507,3.6,0],[0.39,-1.511,-0.8,0],[-0.39,-1.511,-0.8,0]],c:[[3,[[0.75,-0.521],[1.75,-0.553],[2.5,-0.563]],-0.893],[2.3,[[-0.8,-0.605],[-0.1,-0.652],[0.6,-0.684]],-0.934]],t:[[3,-0.923,1.5,2.3]],f:[[2.3,-1.134,-0.1]]},
  rafale: {m:[[3.75,-1.908,3,0],[-3.75,-1.908,3,0],[5.15,-1.724,3.4,1],[-5.15,-1.724,3.4,1],[0,-2.058,1.6,0]],c:[[3.75,[[2.1,-1.451],[3,-1.438],[3.9,-1.425]],-1.761],[2.75,[[1.6,-1.417],[2.5,-1.404],[3.4,-1.391]],-1.747]],t:[[3.75,-1.791,3,1.984],[5.15,-1.612,3.4,1.8]],f:[[2.75,-1.947,2.5]]},
  typhoon: {m:[[4.55,-1.914,3.1,0],[-4.55,-1.914,3.1,0],[3.7,-1.921,2.5,0],[-3.7,-1.921,2.5,0],[0,-1.883,0.6,0]],c:[[4.55,[[2.675,-1.449],[3.313,-1.444],[3.95,-1.435]],-1.759],[3.7,[[1.5,-1.436],[2.5,-1.428],[3.5,-1.42]],-1.766],[1.72,[[-0.9,-1.325],[0,-1.334],[0.9,-1.338]],-1.649]],t:[[4.55,-1.789,3.1,1.9549999999999998],[3.7,-1.796,2.5,2.294]],f:[[1.72,-1.849,0]]},
  f15: {m:[[4.25,-1.109,3.5,0],[-4.25,-1.109,3.5,0],[5.15,-1.089,4,0],[-5.15,-1.089,4,0],[1.45,-1.822,-1.9,0],[-1.45,-1.822,-1.9,0]],c:[[4.25,[[2.55,-0.625],[3.5,-0.634],[4.45,-0.632]],-0.944],[5.15,[[3.2,-0.601],[4,-0.634],[4.8,-0.634]],-0.924]],t:[[4.25,-0.974,3.5,2.1849999999999996],[5.15,-0.954,4,1.8399999999999999]],f:[[0,-1.935,2.6]]},
  su35: {m:[[4.75,-1.184,3.7,0],[-4.75,-1.184,3.7,0],[5.85,-1.164,4.4,0],[-5.85,-1.164,4.4,0],[7.44,-1.03,4.6,1],[-7.44,-1.03,4.6,1]],c:[[4.75,[[2.75,-0.679],[3.7,-0.677],[4.65,-0.677]],-1.009],[5.85,[[3.55,-0.679],[4.4,-0.679],[5.25,-0.679]],-0.989],[3.45,[[1.9,-0.689],[2.9,-0.68],[3.9,-0.674]],-1.039]],t:[[4.75,-1.039,3.7,2.1849999999999996],[5.85,-1.019,4.4,1.9549999999999998],[7.44,-0.89,4.6,1.8]],f:[[3.45,-1.239,2.9]]},
  f22: {m:[[4.15,-1.593,2.9,0],[-4.15,-1.593,2.9,0],[5.25,-1.592,3.5,0],[-5.25,-1.592,3.5,0],[3.1,-1.577,2.1,0],[-3.1,-1.577,2.1,0]],c:[[4.15,[[1.9,-1.089],[2.9,-1.114],[3.9,-1.07]],-1.43],[5.25,[[2.65,-1.123],[3.5,-1.124],[4.35,-1.048]],-1.429],[3.1,[[1.1,-1.082],[2.1,-1.1],[3.1,-1.104]],-1.414]],t:[[4.15,-1.46,2.9,2.232],[5.25,-1.459,3.5,1.9549999999999998],[3.1,-1.444,2.1,2.232]],f:[],b:[1.55,-1.35,-2.6]},
  su57: {m:[[4.55,-1.287,3.5,0],[-4.55,-1.287,3.5,0],[5.65,-1.245,4.2,0],[-5.65,-1.245,4.2,0],[3.45,-1.265,2,0],[-3.45,-1.265,2,0]],c:[[4.55,[[2.5,-0.75],[3.5,-0.75],[4.5,-0.772]],-1.102],[5.65,[[3.35,-0.75],[4.2,-0.75],[5.05,-0.75]],-1.06],[3.45,[[1,-0.75],[2,-0.75],[3,-0.75]],-1.08]],t:[[4.55,-1.132,3.5,2.3],[5.65,-1.09,4.2,1.9549999999999998],[3.45,-1.11,2,2.3]],f:[],b:[1,-1.2,-3]},
};
// um míssil com o meio no ponto c; lados: quantas faces tem o tubo
function missil(g, M, c, lados) {
  const { L, R } = M, cor = T[M.cor], nariz = T[M.nariz], q = c[2] + L / 2, P = [[0, 0, T.bocal], [0.02, R * 0.62, T.bocal], [0, R * 0.9, T.aco], [0, R, cor]], perfil = [];
  // as faixas, da cauda ao nariz
  const F = M.faixas.map(([o, l, k]) => [L * (1 - o) - l / 2, l, T[k]]).sort((a, b) => a[0] - b[0]); for (const [a, l, k] of F) perfil.push([a, R * 1.004, k], [a + l, R * 1.004, cor]);
  const n0 = L * (M.ponta === 'vidro' ? 0.93 : M.ponta === 'ogiva' ? 0.82 : 0.84); perfil.push([n0, R, nariz]);
  if (M.ponta === 'vidro') perfil.push([L - R * 1.1, R * 0.86, T.vidro], [L - R * 0.35, R * 0.52, T.vidro], [L, 0, T.vidro]);
  else if (M.ponta === 'ogiva') perfil.push([n0 + (L - n0) * 0.45, R * 0.80, nariz], [n0 + (L - n0) * 0.80, R * 0.42, nariz], [L, 0, nariz]);
  else perfil.push([n0 + (L - n0) * 0.55, R * 0.58, nariz], [n0 + (L - n0) * 0.93, R * 0.14, T.aco], [L, 0, T.aco]);
  g.torno([c[0], c[1], q], [0, 0, -1], P.concat(perfil), lados);
  // as aletas, quatro de cada: chapas finas (a tinta aparece dos dois lados)
  for (const [o, raiz, ponta, fora, recuo, k, ang] of M.aletas) for (let i = 0; i < 4; i++) {
    const a = (ang + i * 90) * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], z = c[2] - L / 2 + o * L, r0 = R * 0.9, r1 = R + fora;
    const n = [-u[1], u[0], 0], v = [[r0, z], [r0, z + raiz], [r1, z + recuo + ponta], [r1, z + recuo]].map(([r, zz]) => g.poe([c[0] + u[0] * r, c[1] + u[1] * r, zz], n, T[k])); g.I.push(v[0], v[1], v[2], v[0], v[2], v[3]);
  }
  if (M.entradas) { const [o, comp, k] = M.entradas, z = c[2] - L / 2 + o * L + comp / 2; for (const s of [1, -1]) { const w = R * 0.42, x = c[0] + s * (R + w * 0.55), y = c[1] - R * 0.45; g.bloco([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, R * 0.5, comp / 2, T[k]); g.bloco([x, y, z - comp / 2 - 0.004], [1, 0, 0], [0, 1, 0], [0, 0, 1], w * 0.8, R * 0.4, 0.004, T.preto); } }
  if (M.grades) { const [o, l, k] = M.grades, z = c[2] - L / 2 + o * L; for (let i = 0; i < 4; i++) { const a = (45 + i * 90) * Math.PI / 180, u = [Math.cos(a), Math.sin(a), 0], w = [-u[1], u[0], 0], m = R + l / 2 + 0.01; g.bloco([c[0] + u[0] * m, c[1] + u[1] * m, z], u, w, [0, 0, 1], l / 2, R * 0.72, 0.035, T[k]); } }
}
// a chapa que segura o míssil: em cima acompanha a asa (topo: [[z, y], …]), embaixo é reta na altura yb
function chapa(g, x, topo, yb, cor) {
  const z0 = topo[0][0], z1 = topo[topo.length - 1][0], l = z1 - z0, h = 0.045, base = [[z1 - l * 0.06, yb], [z0 + l * 0.16, yb]], V = topo.map(([z, y]) => [z, y]).concat(base);
  for (const s of [1, -1]) { const i = V.map(([z, y]) => g.poe([x + h * s, y, z], [s, 0, 0], cor)); for (let k = 1; k + 1 < i.length; k++) g.I.push(i[0], i[k], i[k + 1]); }
  for (let k = topo.length - 1; k < V.length; k++) { const a = V[k], b = V[(k + 1) % V.length], n = [0, a[0] - b[0], b[1] - a[1]], t = Math.hypot(n[1], n[2]) || 1, v = [[-h, a], [h, a], [h, b], [-h, b]].map(([e, p]) => g.poe([x + e, p[1], p[0]], [0, -Math.abs(n[1] / t), n[2] / t * (n[1] < 0 ? -1 : 1)], cor)); g.I.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
}
const trilho = (g, x, y, z, comp) => g.bloco([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.035, 0.032, comp / 2, T.chumbo);
// o casulo dos foguetes: tubo com sete bocas na frente
const RC = 0.21, LC = 1.7;
function casulo(g, x, y, z) {
  const f = z - LC / 2; g.torno([x, y, z + LC / 2], [0, 0, -1], [[0, 0, T.chumbo], [0, RC * 0.72, T.chumbo], [0.22, RC, T.oliva], [LC - 0.28, RC, T.amarelo], [LC - 0.23, RC, T.oliva], [LC - 0.05, RC * 0.96, T.aco], [LC, RC * 0.86, T.chumbo], [LC, 0, T.chumbo]], 14);
  for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, r = i ? RC * 0.56 : 0, c = [x + Math.cos(a) * r, y + Math.sin(a) * r, f - 0.004], v = []; for (let k = 0; k < 7; k++) v.push(g.poe([c[0] + Math.cos(k / 7 * 6.283) * 0.05, c[1] + Math.sin(k / 7 * 6.283) * 0.05, c[2]], [0, 0, -1], T.preto)); for (let k = 1; k < 6; k++) g.I.push(v[0], v[k + 1], v[k]); }
}
const geo = (g) => { const e = new THREE.BufferGeometry(), n = g.P.length / 3; e.setAttribute('position', new THREE.Float32BufferAttribute(g.P, 3)); e.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(g.N, (x) => Math.round(x * 127)), 3, true)); e.setAttribute('color', new THREE.Float32BufferAttribute(g.C, 3)); e.setAttribute('mr', new THREE.BufferAttribute(Uint8Array.from(g.M, (x) => Math.round(x * 255)), 4, true)); e.setIndex(new THREE.BufferAttribute(n > 65535 ? Uint32Array.from(g.I) : Uint16Array.from(g.I), 1)); e.computeBoundingSphere(); return e; };
const guardado = {};
const ficha = (id) => (id === 'foguete' ? FOGUETE : id === 'solo' ? SOLO : MISSEIS[id] || MISSEIS.f16);
// a forma de um míssil sozinho, com o meio na origem (id do caça, 'foguete' ou 'solo')
function forma(id) { const k = 'm' + id; if (guardado[k]) return guardado[k]; const g = VOO_TREM.oficina([0, 0, 0], () => 0.85); missil(g, ficha(id), [0, 0, 0], 10); return (guardado[k] = geo(g)); }
// os lugares usados quando o caça leva n mísseis: os debaixo da asa primeiro (é a ordem em que eles saem)
const lugares = (id, n) => (CABIDES[id] || CABIDES.f16).m.slice(0, n);
// tudo que vai pendurado num caça que leva n mísseis, numa malha só. fixo: quantos índices são dos cabides; cada: quantos são de cada míssil
function carga(id, n) {
  const C = CABIDES[id] || CABIDES.f16, L = lugares(id, n), k = 'c' + id + L.length; if (guardado[k]) return guardado[k];
  const M = ficha(id), F = VOO_TREM.TREM[id], barriga = ((F && F.barriga) || [0.30, 0.32, 0.34]).concat([0.05, 0.5]), g = VOO_TREM.oficina([0, 0, 0], () => 0.8);
  for (const [x, topo, yb] of C.c) for (const s of x ? [1, -1] : [1]) chapa(g, x * s, topo, yb, barriga);
  for (const [x, y, z, comp] of C.t) for (const s of x ? [1, -1] : [1]) trilho(g, x * s, y, z, comp);
  for (const [a, b, y, z] of C.x || []) for (const s of [1, -1]) for (const q of [-0.4, 0.4]) g.bloco([(a + b) / 2 * s, y, z + q], [1, 0, 0], [0, 1, 0], [0, 0, 1], Math.abs(b - a) / 2, 0.03, 0.09, T.chumbo);
  for (const [x, y, z] of C.f) for (const s of x ? [1, -1] : [1]) casulo(g, x * s, y, z);
  const fixo = g.I.length; for (const [x, y, z] of L.slice().reverse()) missil(g, M, [x, y, z], 10);
  return (guardado[k] = { geo: geo(g), fixo, cada: L.length ? (g.I.length - fixo) / L.length : 0, n: L.length });
}
// a tinta das armas (com uma cor por cima, para as da outra equipe). Os caças repartem a mesma
function material(cor) { const a = VOO_TREM.material(), m = a.clone(); m.onBeforeCompile = a.onBeforeCompile; m.customProgramCacheKey = a.customProgramCacheKey; if (cor) m.color.set(cor); return m; }
// uma malha com a carga de um caça; mostrar(q) deixa à vista q mísseis (os que ainda não saíram). A forma é uma só para todos os caças iguais:
// quantos aparecem é acertado na hora de desenhar cada um
function pendurar(id, n, tinta) {
  const c = carga(id, n), m = new THREE.Mesh(c.geo, tinta || VOO_TREM.material()); let q = c.n;
  m.onBeforeRender = () => { c.geo.setDrawRange(0, c.fixo + q * c.cada); };
  m.userData = { id, n: c.n, leva: n, mostrar(k) { q = Math.max(0, Math.min(c.n, k)); c.geo.setDrawRange(0, c.fixo + q * c.cada); } };
  return m;
}
// de onde sai o próximo míssil, para quem tinha q (de n) antes do tiro: [x, y, z, como sai]. como: 0 cai do cabide, 1 desliza do trilho da ponta
const saida = (id, n, q) => { const L = lugares(id, n); return L.length ? L[(L.length - Math.min(L.length, Math.max(1, q))) % L.length] : [2.2, -1.3, -1, 0]; };
// a boca do casulo de um lado (1 direita, -1 esquerda)
const boca = (id, lado) => { const C = CABIDES[id] || CABIDES.f16, b = C.b || C.f[0]; return [b[0] * lado || 0.12 * lado, b[1], C.b ? b[2] : b[2] - LC / 2 - 0.5]; };
return { MISSEIS, CABIDES, forma, carga, material, pendurar, saida, boca, lugares, nome: (id) => ficha(id).nome, cauda: (id) => ficha(id).L / 2, raio: (id) => ficha(id).R };
})();
