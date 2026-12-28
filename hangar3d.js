// O hangar em 3D (versão 12.0): a sala, o chão, a luz, as sombras do caça e a câmera. Tudo desenhado por nós, por código, em metros.
// O caça fica na origem, apoiado no chão, de nariz para +Z; a porta aberta para o pôr do sol fica em -Z.
//
// A luz da sala é calculada uma vez, no computador de quem faz o jogo (ferramenta "assa"): cada ponto solta raios que batem nas paredes,
// nas lâmpadas e no céu. O resultado vem em dois arquivos: modelos/hangar_12.bin (a luz de cada ponto da sala) e texturas/hangar_chao_12.webp
// (a luz do chão). MUDOU ALGUMA PEÇA EM construir()? Tem de refazer os dois. Ao mudar este arquivo, suba o ?v= dele no index.html.
globalThis.VOO_SALA = (() => {
'use strict';
// ---------- as peças da sala ----------
// Cada ponto tem: lugar, para onde olha, cor da tinta e um "detalhe" [u, v, tipo] que o desenho usa: 0 liso, 1 telha de aço, 2 faixa amarela e
// preta, 3 frente de armário, 4 janela acesa, 5 lâmpada, 6 madeira, 7 chapa com rebites.
const SALA = { X: 25, Z: 31, BEIRA: 10.6, CUME: 14.6, PORTA: 13.5, ALTO: 9.8 };
const teto = (x) => SALA.CUME - (SALA.CUME - SALA.BEIRA) * Math.abs(x) / SALA.X;
function construir() {
  const P = [], N = [], C = [], D = [], I = [], caixas = [], lampadas = [];
  // uma face com furos de quadriculado de "passo" metros. o: canto, u e v: os dois lados
  function face(o, u, v, n, cor, tipo, passo, esc) {
    const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.max(1, Math.round(lu / (passo || 1.4))), nv = Math.max(1, Math.round(lv / (passo || 1.4))), b = P.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu, c = j / nv; for (let e = 0; e < 3; e++) { P.push(o[e] + u[e] * a + v[e] * c); N.push(n[e]); C.push(cor[e]); } D.push(esc ? a * esc[0] : a * lu, esc ? c * esc[1] : c * lv, tipo || 0); }
    const f = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + j * (nu + 1) + i, r = q + 1, s = q + nu + 1, t = s + 1; if (f) I.push(q, r, t, q, t, s); else I.push(q, t, r, q, s, t); }
  }
  // caixa [x0, y0, z0, x1, y1, z1]; op: tipo, passo, sombra (entra na conta da luz), sem (faces que não aparecem: 'x-','x+','y-','y+','z-','z+')
  function caixa(k, cor, op) {
    op = op || {}; const [x0, y0, z0, x1, y1, z1] = k, s = op.sem || '', L = x1 - x0, A = y1 - y0, F = z1 - z0, tem = (q) => !s.includes(q), tp = op.tipo || 0, ps = op.passo || 1.6, tz = op.frente && op.frente.includes('z') ? op.tf : tp, tx = op.frente && op.frente.includes('x') ? op.tf : tp;
    if (tem('z+')) face([x0, y0, z1], [L, 0, 0], [0, A, 0], [0, 0, 1], cor, tz, ps, op.esc); if (tem('z-')) face([x1, y0, z0], [-L, 0, 0], [0, A, 0], [0, 0, -1], cor, tz, ps, op.esc);
    if (tem('x+')) face([x1, y0, z1], [0, 0, -F], [0, A, 0], [1, 0, 0], cor, tx, ps, op.esc); if (tem('x-')) face([x0, y0, z0], [0, 0, F], [0, A, 0], [-1, 0, 0], cor, tx, ps, op.esc);
    if (tem('y+')) face([x0, y1, z1], [L, 0, 0], [0, 0, -F], [0, 1, 0], cor, tp === 2 ? 2 : 0, ps); if (tem('y-')) face([x0, y0, z0], [L, 0, 0], [0, 0, F], [0, -1, 0], cor, tp === 2 ? 2 : 0, ps);
    if (op.sombra !== false) caixas.push({ k, cor });
  }
  // barra fina entre dois pontos (treliças): quatro faces
  function barra(a, b, g, cor) {
    const d = [0, 1, 2].map((e) => b[e] - a[e]), l = Math.hypot(...d), t = d.map((x) => x / l), z = [0, 0, 1], w = [t[1] * z[2] - t[2] * z[1], t[2] * z[0] - t[0] * z[2], t[0] * z[1] - t[1] * z[0]], h = g / 2;
    for (const [n, q] of [[w, z], [w.map((x) => -x), z], [z, w], [[0, 0, -1], w]]) face([0, 1, 2].map((e) => a[e] + n[e] * h - q[e] * h), d, q.map((x) => x * g), n, cor, 0, 3);
  }
  function cilindro(x, z, y0, y1, r, cor, n, topo) { const b = P.length / 3; n = n || 12; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(x + Math.cos(a) * r, j ? y1 : y0, z + Math.sin(a) * r); N.push(Math.cos(a), 0, Math.sin(a)); C.push(...cor); D.push(0, 0, 0); } for (let i = 0; i < n; i++) I.push(b + i, b + i + n + 1, b + i + 1, b + i + 1, b + i + n + 1, b + i + n + 2); const c = P.length / 3; P.push(x, y1 + (topo || 0), z); N.push(0, 1, 0); C.push(...cor); D.push(0, 0, 0); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; P.push(x + Math.cos(a) * r, y1, z + Math.sin(a) * r); N.push(topo ? Math.cos(a) * 0.7 : 0, topo ? 0.7 : 1, topo ? Math.sin(a) * 0.7 : 0); C.push(...cor); D.push(0, 0, 0); } for (let i = 0; i < n; i++) I.push(c, c + i + 2, c + i + 1); caixas.push({ k: [x - r, y0, z - r, x + r, y1, z + r], cor }); }
  const { X, Z, BEIRA, CUME, PORTA, ALTO } = SALA, parede = [0.21, 0.235, 0.26], rodape = [0.085, 0.13, 0.18], aco = [0.16, 0.175, 0.19], telha = [0.13, 0.145, 0.16], laranja = [0.62, 0.25, 0.05], amarelo = [0.62, 0.42, 0.05], preto = [0.03, 0.032, 0.035], branco = [0.62, 0.64, 0.65];
  // ---- paredes: rodapé pintado, uma faixa laranja e telha de aço
  for (const s of [-1, 1]) {
    face([s * X, 0, s * -Z], [0, 0, s * 2 * Z], [0, 2.7, 0], [-s, 0, 0], rodape, 7, 1.3); face([s * X, 2.7, s * -Z], [0, 0, s * 2 * Z], [0, 0.22, 0], [-s, 0, 0], laranja, 0, 1.6); face([s * X, 2.92, s * -Z], [0, 0, s * 2 * Z], [0, BEIRA - 2.92, 0], [-s, 0, 0], parede, 1, 1.3);
    // telhado: por dentro
    face([0, CUME, s * Z], [s * X, BEIRA - CUME, 0], [0, 0, -s * 2 * Z], [-s * 0.158, -0.987, 0], telha, 1, 2.2);
  }
  face([X, 0, Z], [-2 * X, 0, 0], [0, 2.7, 0], [0, 0, -1], rodape, 7, 1.3); face([X, 2.7, Z], [-2 * X, 0, 0], [0, 0.22, 0], [0, 0, -1], laranja, 0, 1.6); face([X, 2.92, Z], [-2 * X, 0, 0], [0, BEIRA - 2.92, 0], [0, 0, -1], parede, 1, 1.3);
  for (const z of [Z, -Z]) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i / 6 * X, b = (i + 1) / 6 * X, n = z > 0 ? -1 : 1; const q = P.length / 3; for (const [x, y] of [[a, BEIRA], [b, BEIRA], [b, teto(b)], [a, teto(a)]]) { P.push(s * x, y, z); N.push(0, 0, n); C.push(...parede); D.push(s * x, y, 1); } if (s * n > 0) I.push(q, q + 1, q + 2, q, q + 2, q + 3); else I.push(q, q + 2, q + 1, q, q + 3, q + 2); }
  // parede da frente, dos dois lados da porta e em cima dela
  for (const s of [-1, 1]) { const x0 = s < 0 ? -X : PORTA, L = X - PORTA; face([x0, 0, -Z], [L, 0, 0], [0, 2.7, 0], [0, 0, 1], rodape, 7, 1.3); face([x0, 2.7, -Z], [L, 0, 0], [0, 0.22, 0], [0, 0, 1], laranja, 0, 1.6); face([x0, 2.92, -Z], [L, 0, 0], [0, BEIRA - 2.92, 0], [0, 0, 1], parede, 1, 1.3); }
  face([-PORTA, ALTO, -Z], [2 * PORTA, 0, 0], [0, BEIRA - ALTO, 0], [0, 0, 1], parede, 1, 1.3);
  // as folhas da porta de correr, abertas para os lados, com a beirada listrada; o trilho em cima
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const a = s * (PORTA + 0.1 + k * 0.5), b = s * (PORTA + 6.2 + k * 1.2), z = -Z + 0.35 + k * 0.32; caixa([Math.min(a, b), 0.06, z, Math.max(a, b), ALTO + 0.3, z + 0.14], [0.25, 0.285, 0.31], { tipo: 1, sem: 'y-', passo: 1.5 }); if (!k) caixa([s * PORTA - 0.17, 0.06, z - 0.05, s * PORTA + 0.17, 3.2, z + 0.24], amarelo, { tipo: 2, sem: 'y-', passo: 1.4 }); }
  caixa([-X, ALTO + 0.32, -Z + 0.2, X, ALTO + 0.66, -Z + 1.05], aco, { passo: 3 });
  // ---- estrutura: colunas em I, travessas e treliças a cada 6,2 m
  for (let k = 0; k <= 10; k++) {
    const z = -Z + 0.3 + k * (2 * Z - 0.6) / 10;
    for (const s of [-1, 1]) { const x = s * (X - 0.05); caixa([Math.min(x, x - s * 0.62), 0, z - 0.2, Math.max(x, x - s * 0.62), BEIRA, z - 0.15], aco, { passo: 1.5, sem: 'y+y-' + (s < 0 ? 'x-' : 'x+') }); caixa([Math.min(x - s * 0.55, x - s * 0.62), 0, z - 0.24, Math.max(x - s * 0.55, x - s * 0.62), BEIRA, z + 0.24], aco, { passo: 1.5, sem: 'y+y-' }); caixa([Math.min(x - s * 0.52, x - s * 0.72), 0, z - 0.3, Math.max(x - s * 0.52, x - s * 0.72), 1.25, z + 0.3], amarelo, { tipo: 2, sem: 'y-', passo: 0.7, sombra: false }); }
    if (k === 0 || k === 10) continue;
    const base = BEIRA - 0.15, h = (x) => teto(x) - 0.22, cor = [0.2, 0.215, 0.23]; barra([-X, base, z], [X, base, z], 0.2, cor); for (const s of [-1, 1]) barra([0, h(0), z], [s * X, h(X), z], 0.2, cor);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const a = i / 8 * X, b = (i + 1) / 8 * X; if (i) barra([s * a, base, z], [s * a, h(a), z], 0.09, cor); if (i < 7) barra(i % 2 ? [s * a, base, z] : [s * a, h(a), z], i % 2 ? [s * b, h(b), z] : [s * b, base, z], 0.09, cor); }
  }
  for (const s of [-1, 1]) { for (const y of [3.7, 6.3, 8.8]) caixa([s < 0 ? -X : X - 0.24, y, -Z, s < 0 ? -X + 0.24 : X, y + 0.18, Z], aco, { passo: 2, sombra: false, sem: s < 0 ? 'x-z-z+' : 'x+z-z+' }); for (let i = 1; i < 6; i++) { const x = s * i / 6 * X; caixa([x - 0.07, teto(x) - 0.2, -Z, x + 0.07, teto(x) - 0.02, Z], aco, { passo: 3, sombra: false, sem: 'y+z-z+' }); } }
  // ---- lâmpadas: quatro fileiras ao comprido
  for (const [x, y] of [[-17, 9.3], [-6, 10.0], [6, 10.0], [17, 9.3]]) for (let k = 0; k < 14; k++) { const z = -Z + 3.2 + k * 4.28; caixa([x - 0.2, y + 0.07, z - 1.55, x + 0.2, y + 0.2, z + 1.55], [0.5, 0.52, 0.54], { sombra: false, passo: 4 }); face([x - 0.15, y + 0.06, z - 1.5], [0.3, 0, 0], [0, 0, 3.0], [0, -1, 0], [1, 1, 1], 5, 4); for (const e of [-1, 1]) caixa([x + e * 0.15 - 0.02, y + 0.02, z - 1.5, x + e * 0.15 + 0.02, y + 0.07, z + 1.5], [1, 1, 1], { tipo: 5, sombra: false, passo: 4, sem: 'y+' }); lampadas.push([x, y + 0.05, z, 0.15, 1.5]); for (const e of [-1.2, 1.2]) barra([x, y + 0.2, z + e], [x, Math.min(teto(x), y + 3.6), z + e], 0.03, aco); }
  // ---- o mezanino dos escritórios, no fundo à direita, com janelas acesas e escada
  caixa([9, 3.1, Z - 4.2, X - 0.7, 3.35, Z], aco, { passo: 1.4 }); caixa([9, 3.35, Z - 3.6, X - 0.7, 6.5, Z], [0.33, 0.35, 0.36], { passo: 1.2, sem: 'y-' }); face([9.5, 4.2, Z - 3.63], [14.3, 0, 0], [0, 1.6, 0], [0, 0, -1], [0.05, 0.06, 0.07], 4, 1.2, [7, 1]); caixa([9, 0, Z - 3.6, 9.25, 3.1, Z], [0.33, 0.35, 0.36], { passo: 1.4, sem: 'y+y-' }); caixa([9.25, 0, Z - 0.25, X, 3.1, Z], [0.3, 0.32, 0.34], { passo: 1.4, sem: 'y-z+' });
  for (let i = 0; i <= 16; i++) barra([9 + i, 3.35, Z - 4.15], [9 + i, 4.35, Z - 4.15], 0.045, amarelo); for (const y of [3.85, 4.35]) barra([9, y, Z - 4.15], [X - 0.8, y, Z - 4.15], 0.05, amarelo);
  for (let i = 0; i < 12; i++) caixa([3.6 + i * 0.45, i * 0.262, Z - 4.1, 4.1 + i * 0.45, i * 0.262 + 0.05, Z - 2.9], aco, { sombra: false, passo: 2 }); for (const z of [Z - 4.1, Z - 2.9]) { barra([3.6, 0.1, z], [9, 3.25, z], 0.16, amarelo); barra([3.6, 1.1, z], [9, 4.3, z], 0.05, amarelo); for (let i = 0; i < 5; i++) barra([3.9 + i * 1.2, 0.2 + i * 0.7, z], [3.9 + i * 1.2, 1.25 + i * 0.7, z], 0.04, amarelo); }
  // ---- armários, bancadas e o resto da oficina, encostados nas paredes
  const armario = (x, z, s, n, cor, alto) => { for (let i = 0; i < n; i++) caixa([Math.min(x, x + s * 0.72), 0.08, z + i * 1.06, Math.max(x, x + s * 0.72), alto || 2.05, z + i * 1.06 + 1.02], cor, { frente: 'x', tf: 3, esc: [2, 4], sem: 'y-', passo: 1.1 }); };
  const azul = [0.075, 0.12, 0.17], cinza = [0.24, 0.255, 0.27], verm = [0.42, 0.045, 0.035], verde = [0.12, 0.15, 0.08];
  armario(-X + 0.75, -20, 1, 5, azul); armario(-X + 0.75, -13.4, 1, 4, cinza); armario(-X + 0.75, 4.2, 1, 5, azul); armario(-X + 0.75, 17, 1, 4, cinza); armario(X - 0.75, -22, -1, 6, cinza); armario(X - 0.75, -8.6, -1, 5, azul); armario(X - 0.75, 9.6, -1, 5, cinza);
  // carrinhos de ferramenta vermelhos
  for (const [x, z] of [[-X + 1.9, -7.2], [-X + 1.8, 11.6], [X - 1.9, 1.6], [X - 2.0, 16.4], [-11.4, Z - 2.2]]) { caixa([x - 0.42, 0.16, z - 0.7, x + 0.42, 1.02, z + 0.7], verm, { tipo: 0, frente: 'xz', tf: 3, esc: [1, 5], passo: 0.7 }); caixa([x - 0.46, 1.02, z - 0.74, x + 0.46, 1.08, z + 0.74], preto, { passo: 1 }); for (const a of [-0.3, 0.3]) for (const b of [-0.55, 0.55]) caixa([x + a - 0.05, 0, z + b - 0.08, x + a + 0.05, 0.16, z + b + 0.08], preto, { sombra: false, sem: 'y+y-' }); }
  // bancadas
  for (const [x, z, L] of [[-X + 1.5, -1.6, 4.4], [X - 1.5, 5.0, 3.6]]) { caixa([x - 0.55, 0.86, z - L / 2, x + 0.55, 0.95, z + L / 2], [0.34, 0.22, 0.12], { tipo: 6, passo: 0.9 }); for (const a of [-0.45, 0.45]) for (const b of [-L / 2 + 0.15, L / 2 - 0.15]) caixa([x + a - 0.05, 0, z + b - 0.05, x + a + 0.05, 0.86, z + b + 0.05], aco, { sombra: false, sem: 'y+y-' }); caixa([x - 0.3, 0.95, z - 0.9, x + 0.1, 1.3, z - 0.3], [0.1, 0.28, 0.14], { passo: 1 }); caixa([x - 0.2, 0.95, z + 0.4, x + 0.25, 1.14, z + 1.0], verm, { passo: 1 }); }
  // caixotes, tambores e cilindros de gás
  for (const [x, z, l, a, f, c] of [[-19.5, 26.6, 1.7, 1.2, 1.3, verde], [-17.4, 27.4, 1.5, 1.0, 1.2, verde], [-19.3, 26.7, 1.3, 2.15, 1.0, verde], [-22.4, 26.4, 1.6, 1.5, 1.7, [0.33, 0.22, 0.12]], [19.6, -26.8, 1.8, 1.3, 1.4, verde], [21.7, -26.4, 1.4, 1.0, 1.4, [0.33, 0.22, 0.12]], [19.7, -26.7, 1.3, 2.2, 1.0, verde], [-20.2, -26.6, 1.8, 1.3, 1.4, [0.33, 0.22, 0.12]]]) caixa([x - l / 2, a > 1.6 ? 1.25 : 0.1, z - f / 2, x + l / 2, a > 1.6 ? a : a, z + f / 2], c, { tipo: 6, passo: 0.8, sem: 'y-' });
  for (const [x, z] of [[-23.2, 13.4], [-22.6, 13.9], [-23.3, 14.2], [22.9, -2.6], [23.3, -3.3]]) cilindro(x, z, 0, 0.9, 0.3, [0.06, 0.16, 0.3], 14);
  for (let i = 0; i < 5; i++) cilindro(23.6, 12.9 + i * 0.42 + 2.2, 0, 1.45, 0.12, i % 2 ? [0.45, 0.46, 0.47] : [0.08, 0.3, 0.13], 10, 0.13);
  // o gerador de energia amarelo e o extintor de roda
  const G = [20.4, 11.6]; caixa([G[0] - 0.75, 0.32, G[1] - 1.3, G[0] + 0.75, 1.42, G[1] + 1.3], [0.6, 0.38, 0.03], { frente: 'x', tf: 3, esc: [3, 2], passo: 0.7 }); caixa([G[0] - 0.55, 1.42, G[1] - 1.0, G[0] + 0.55, 1.56, G[1] + 0.2], preto, { passo: 1 }); for (const a of [-0.72, 0.72]) for (const b of [-0.85, 0.85]) caixa([G[0] + a - 0.09, 0, G[1] + b - 0.27, G[0] + a + 0.09, 0.5, G[1] + b + 0.27], preto, { sombra: false }); barra([G[0], 0.42, G[1] - 1.3], [G[0], 0.2, G[1] - 2.3], 0.07, amarelo);
  cilindro(-20.2, 1.6, 0.12, 1.15, 0.2, verm, 14, 0.12); caixa([-20.45, 0, 1.3, -19.95, 0.1, 1.9], preto, { sombra: false });
  return { P, N, C, D, I, caixas, lampadas };
}

// ---------- a cena ----------
// LUZES do pôr do sol e das lâmpadas: as mesmas da conta da luz (assa.mjs)
const SOL = [0.20, 0.125, -1.0], COR_SOL = [15, 7.4, 2.5], COR_LAMPADA = [25, 28, 31], EXPO = 1.5;
const ESCALA_LUZ = 6;                                             // luz guardada = (v / 255)² × ESCALA_LUZ
const NEVOA = `
  vec3 comNevoa(vec3 c, vec3 d, float dist) {                      // o ar da sala: um véu dourado do lado da porta
    float q = max(dot(d, SOL), 0.0);
    vec3 v = (vec3(1.0, 0.47, 0.14) * (0.055 * pow(q, 3.0) + 0.42 * pow(q, 14.0)) + vec3(0.010, 0.013, 0.018)) * expo;
    return mix(c, v, 1.0 - exp(-dist * 0.0085));
  }`;
const VERT_SALA = `
  attribute vec3 cor; attribute vec3 det; attribute vec3 luz;
  varying vec3 vCor; varying vec3 vLuz; varying vec3 vDet; varying vec3 vP; varying vec3 vN; varying vec3 vCam;
  void main() {
    vCor = cor; vDet = det; vP = position; vN = normal; vLuz = luz * luz * float(${ESCALA_LUZ});
    vCam = cameraPosition - modelMatrix[3].xyz;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;
const FRAG_SALA = `
  uniform sampler2D tRuido; uniform sampler2D tLetras; uniform float expo; uniform float lampada; uniform float luzTotal;
  varying vec3 vCor; varying vec3 vLuz; varying vec3 vDet; varying vec3 vP; varying vec3 vN; varying vec3 vCam;
  const vec3 SOL = vec3(__SOL__);
  float linha(float x, float l) { float w = fwidth(x); return (1.0 - smoothstep(l, l + w, abs(x))) * min(1.0, l / max(w, 1e-5) + 0.15); }
  ${NEVOA}
  void main() {
    int tipo = int(vDet.z + 0.5);
    vec3 d = vP - vCam; float dist = length(d); d /= dist;
    if (tipo == 5) { gl_FragColor = vec4(vec3(0.93, 1.0, 1.08) * lampada, 2.0 + vP.y); return; }
    // sujeira: manchas grandes e escorridos
    vec2 q = abs(vN.y) > 0.7 ? vP.xz : abs(vN.x) > 0.5 ? vP.zy : vP.xy;
    vec4 r1 = texture2D(tRuido, q * 0.031), r2 = texture2D(tRuido, q * vec2(0.6, 0.045)), r3 = texture2D(tRuido, q * 0.42);
    float suja = 0.78 + 0.30 * r1.r + 0.20 * (r2.g - 0.5) + 0.14 * (r3.b - 0.5);
    vec3 c = vCor, l = vLuz; float brilha = 0.0; vec2 u = vDet.xy, w = fwidth(u);
    if (tipo == 1) {                                               // telha de aço: ondas de 25 cm e emendas a cada 3,1 m
      float x = u.x / 0.25, perto = 1.0 - smoothstep(0.18, 0.55, w.x / 0.25), f = fract(x), vao = smoothstep(0.0, 0.14, f) * (1.0 - smoothstep(0.52, 0.66, f)), borda = smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(0.07, 0.16, f)) - smoothstep(0.50, 0.58, f) * (1.0 - smoothstep(0.58, 0.68, f));
      c *= mix(0.86, 0.66 + 0.36 * vao + 0.34 * borda, perto); c *= 1.0 - 0.4 * linha(fract(u.y / 3.1 + 0.5) * 3.1 - 1.55, 0.02);
    } else if (tipo == 2) { float k = (u.x + u.y + vP.x) / 0.42, fw = fwidth(k), f = abs(fract(k) - 0.5) * 2.0; c = mix(vec3(0.03), vec3(0.72, 0.47, 0.03), smoothstep(0.5 - fw, 0.5 + fw, f)); }
    else if (tipo == 3) { vec2 g = fract(u), fw = fwidth(u); float m = min(min(g.x, 1.0 - g.x) / max(fw.x, 0.018), min(g.y, 1.0 - g.y) / max(fw.y, 0.018)); c *= mix(0.35, 1.0, clamp(m, 0.0, 1.0)); c *= 0.92 + 0.12 * g.y; vec2 p = (g - vec2(0.82, 0.5)) / vec2(0.035, 0.16); if (max(abs(p.x), abs(p.y)) < 1.0) c = c * 0.4 + 0.10; }
    else if (tipo == 4) { vec2 g = fract(u); float m = smoothstep(0.02, 0.04, g.x) * smoothstep(0.98, 0.96, g.x) * smoothstep(0.03, 0.06, g.y) * smoothstep(0.97, 0.94, g.y); float pers = 0.55 + 0.45 * smoothstep(0.35, 0.65, abs(fract(g.y * 13.0) - 0.5) * 2.0); float ac = step(0.3, fract(sin(floor(u.x) * 91.7) * 437.5)); brilha = m * pers * mix(0.10, 1.0, ac); }
    else if (tipo == 6) { float t = fract(u.y / 0.2); c *= (0.72 + 0.28 * smoothstep(0.0, 0.08, t)) * (0.75 + 0.5 * texture2D(tRuido, vec2(u.x * 0.12, floor(u.y / 0.2) * 0.37 + u.y * 1.6)).r); }
    else if (tipo == 7) { vec2 a = vec2(fract(u.x / 1.24) * 1.24, u.y); c *= 1.0 - 0.45 * linha(a.x - 0.02, 0.012); vec2 b = vec2(fract(u.x / 0.155) - 0.5, (u.y - 2.6) / 0.155); c *= 1.0 + 0.5 * (1.0 - smoothstep(0.12, 0.2, length(b))) * (1.0 - smoothstep(0.2, 0.6, w.x / 0.155)); c *= mix(0.55, 1.0, smoothstep(0.0, 0.5, u.y)); }
    if (vN.z > 0.5 && vP.z < -30.9) { vec2 e = vec2((abs(vP.x) - 16.6) / 5.4, (vP.y - 4.2) / 3.4); if (e.x > 0.0 && e.x < 1.0 && e.y > 0.0 && e.y < 1.0) c = mix(c, vec3(0.62, 0.63, 0.62), texture2D(tLetras, vec2((vP.x < 0.0 ? 1.0 - e.x : e.x) * 0.5, e.y * 0.5)).r * 0.72 * smoothstep(0.12, 0.3, r3.g)); }
    vec3 s = c * suja * l * expo * luzTotal + vec3(1.0, 0.72, 0.38) * brilha * 1.5 * expo * luzTotal;
    // tinta esmaltada: um brilho leve da porta
    s += vec3(1.0, 0.5, 0.16) * pow(max(dot(reflect(d, vN), SOL), 0.0), 9.0) * 0.10 * expo * (vCor.r + 0.1);
    gl_FragColor = vec4(comNevoa(s, d, dist), 2.0 + vP.y);
    #include <encodings_fragment>
  }`;
// O que se vê pela porta: o céu (foto do pôr do sol), o pátio molhado e a pista
const FRAG_FORA = `
  uniform sampler2D tCeu; uniform sampler2D tRuido; uniform float expo; uniform float ganho; uniform float tempo;
  varying vec3 vP; varying vec3 vCam;
  const vec3 SOL = vec3(__SOL__);
  vec3 ceu(vec3 d, float borra) {
    float az = degrees(atan(d.x, -d.z)) - 11.3, el = degrees(asin(clamp(d.y, -1.0, 1.0)));
    vec3 c = texture2D(tCeu, vec2(clamp(az / 124.0 + 0.5, 0.002, 0.998), clamp(el / 27.0, 0.004, 0.996)), borra).rgb;
    c *= vec3(1.06, 0.86, 0.92) * (1.0 + 0.7 * smoothstep(0.62, 1.0, c.g));
    return c + vec3(2.6, 1.25, 0.42) * exp(-(az * az * 0.35 + (el - 2.2) * (el - 2.2) * 0.8) * 0.16);
  }
  void main() {
    vec3 d = normalize(vP - vCam), c;
    // as silhuetas ao longe: a mata, dois hangares e a torre de controle, a 420 m
    float t0 = (-420.0 - vCam.z) / d.z; vec3 s = vCam + d * t0;
    float mata = 7.0 + 5.0 * texture2D(tRuido, vec2(s.x * 0.0031, 0.3)).r + 2.4 * texture2D(tRuido, vec2(s.x * 0.021, 0.7)).g, alto = mata;
    alto = max(alto, abs(s.x + 96.0) < 34.0 ? 13.5 + 3.5 * sqrt(max(0.0, 1.0 - pow((s.x + 96.0) / 34.0, 2.0))) : 0.0);
    alto = max(alto, abs(s.x - 118.0) < 26.0 ? 12.0 + 3.0 * sqrt(max(0.0, 1.0 - pow((s.x - 118.0) / 26.0, 2.0))) : 0.0);
    alto = max(alto, abs(s.x + 34.0) < 2.6 ? 27.0 : 0.0); alto = max(alto, (abs(s.x + 34.0) < 5.2 && s.y > 25.0) ? 33.0 : 0.0); alto = max(alto, abs(s.x + 34.0) < 0.35 ? 40.0 : 0.0);
    float t1 = -vCam.y / d.y;
    if (d.y < 0.0 && t1 < t0) {
      vec3 p = vCam + d * t1; float n = texture2D(tRuido, p.xz * 0.021).r, n2 = texture2D(tRuido, p.xz * vec2(0.13, 0.09)).g, w = fwidth(p.x);
      vec3 a = mix(vec3(0.05, 0.043, 0.040), vec3(0.105, 0.088, 0.078), n * 0.7 + n2 * 0.3);
      a = mix(a, vec3(0.62, 0.42, 0.07), (1.0 - smoothstep(0.09, 0.09 + w, abs(p.x))) * step(-150.0, p.z));                                  // a linha amarela segue até a pista
      vec2 k = abs(fract(p.xz / vec2(7.5, 7.5) + 0.5) - 0.5) * 7.5; a *= 1.0 - 0.35 * (1.0 - smoothstep(0.02, 0.05 + w, min(k.x, k.y)));
      if (p.z < -168.0 && p.z > -214.0) { a = mix(vec3(0.030, 0.028, 0.028), vec3(0.06, 0.05, 0.046), n); if (abs(p.z + 191.0) < 0.5 && fract(p.x / 60.0) < 0.5) a = vec3(0.7, 0.62, 0.5); if (abs(p.z + 169.5) < 0.4 || abs(p.z + 212.5) < 0.4) a = vec3(0.6, 0.53, 0.42); }
      if (p.z < -214.0) a = mix(vec3(0.030, 0.030, 0.014), vec3(0.060, 0.050, 0.022), n2);
      float f = pow(1.0 - clamp(-d.y, 0.0, 1.0), 9.0), poca = smoothstep(0.46, 0.60, n + 0.25 * (n2 - 0.5));
      vec3 r = ceu(normalize(vec3(d.x + (n2 - 0.5) * 0.02, -d.y + 0.015, d.z)), 1.5);
      c = a * vec3(1.15, 0.72, 0.52) * 1.25 + r * f * (p.z < -214.0 ? 0.10 : mix(0.38, 0.95, poca));
      // luzes da pista e do pátio
      vec2 e = vec2(mod(p.x + 15.0, 30.0) - 15.0, p.z + 166.0); float q = exp(-dot(e, e) * 0.9 / (1.0 + w * w * 8.0)); c += vec3(1.0, 0.86, 0.6) * q * 2.2;
      vec2 e2 = vec2(abs(p.x) - 11.5, mod(p.z + 6.0, 12.0) - 6.0); q = exp(-dot(e2, e2) * 9.0 / (1.0 + w * w * 60.0)) * step(-160.0, p.z); c += vec3(0.10, 0.30, 1.2) * q * 1.6 / (1.0 + w * w * 90.0);
      c = mix(c, vec3(1.0, 0.52, 0.2) * 0.9, 1.0 - exp(-t1 * 0.0016));
    } else if (s.y < alto && s.y > -1.0) {
      c = mix(vec3(0.030, 0.024, 0.026), vec3(1.0, 0.52, 0.2) * 0.62, 0.42 + 0.2 * exp(-s.y * 0.09));
      if (abs(s.x + 34.0) < 4.9 && s.y > 27.5 && s.y < 30.5) c = vec3(1.0, 0.78, 0.45) * 0.9;
      if (abs(s.x + 34.0) < 0.9 && abs(s.y - 39.6) < 0.9) c += vec3(3.0, 0.15, 0.08) * (0.25 + 0.75 * smoothstep(0.2, 0.8, sin(tempo * 2.6)));
    } else c = ceu(d, 0.0);
    gl_FragColor = vec4(c * ganho * expo, 9.0);
    #include <encodings_fragment>
  }`;
// O chão: concreto polido com a tinta das marcações, a luz calculada, a sombra do caça e o reflexo da sala
const FRAG_CHAO = `
  uniform sampler2D tLuz; uniform sampler2D tReflexo; uniform sampler2D tSombra; uniform sampler2D tRuido; uniform sampler2D tLetras;
  uniform vec3 telaR; uniform float expo; uniform float luzTotal; uniform float sombra; uniform float reflete; uniform float faixaZ;
  varying vec3 vP; varying vec3 vCam;
  const vec3 SOL = vec3(__SOL__), CSOL = vec3(__CSOL__), CLAMP = vec3(__CLAMP__);
  ${NEVOA}
  // d: distância até o meio da linha; l: meia largura. A beirada é macia no tamanho de um ponto da tela
  float traco(float d, float l) { float w = fwidth(d) * 0.75 + 1e-4; return clamp((l - abs(d)) / w + 0.5, 0.0, 1.0) * min(1.0, 2.0 * l / w); }
  float entre(float x, float a, float b) { float w = fwidth(x) * 0.75 + 1e-4; return clamp((x - a) / w + 0.5, 0.0, 1.0) * clamp((b - x) / w + 0.5, 0.0, 1.0); }
  float porta(vec3 p) {                                             // quanto do sol da porta chega neste ponto do chão
    float t = (-31.0 - p.z) / SOL.z, x = p.x + SOL.x * t, y = SOL.y * t, m = 0.03 + 0.008 * t;
    return smoothstep(-m, m, 13.45 - abs(x)) * smoothstep(-m, m, 9.8 - y);
  }
  void main() {
    vec2 p = vP.xz; vec3 d = vP - vCam; float dist = length(d); d /= dist;
    vec4 n1 = texture2D(tRuido, p * 0.037), n2 = texture2D(tRuido, p.yx * 0.23), n3 = texture2D(tRuido, p * 1.35);
    float mancha = n1.r * 0.55 + n2.g * 0.3 + n3.b * 0.15; vec2 placa = p / vec2(6.25, 6.2), qual = floor(placa + 0.5);
    float tom = fract(sin(dot(qual, vec2(12.99, 78.23))) * 43758.5);
    vec3 a = mix(vec3(0.050, 0.054, 0.060), vec3(0.118, 0.121, 0.125), mancha) * (0.93 + 0.14 * tom);
    float polido = 0.72 + 0.5 * (n1.g - 0.5) + 0.35 * (n2.r - 0.5);
    // óleo e marcas de pneu
    float oleo = smoothstep(0.62, 0.74, n1.b * 0.7 + n2.b * 0.3); a *= 1.0 - 0.38 * oleo; polido += 0.15 * oleo;
    float pneu = (traco(abs(p.x) - 1.55, 0.24) + 0.7 * traco(p.x - 0.03, 0.17)) * smoothstep(6.0, -14.0, p.y) * (0.35 + 0.65 * n2.g); a *= 1.0 - 0.30 * pneu;
    // as emendas das placas
    vec2 j = abs(fract(placa) - 0.5) * vec2(6.25, 6.2); float junta = max(traco(0.0 + j.x - 3.125 + 0.0, 0.012), traco(j.y - 3.1, 0.012)); a *= 1.0 - 0.6 * junta; polido *= 1.0 - 0.6 * junta;
    // a tinta: gasta onde passam as rodas
    float gasta = smoothstep(0.20, 0.36, n2.r * 0.55 + n3.g * 0.45) * (1.0 - 0.5 * pneu); vec3 amarelo = vec3(0.66, 0.40, 0.035), branco = vec3(0.60, 0.61, 0.60); float t;
    t = traco(p.x, 0.19) * step(p.y, faixaZ); a = mix(a, vec3(0.022), t * gasta); t = traco(p.x, 0.095) * step(p.y, faixaZ); a = mix(a, amarelo, t * gasta); polido -= t * 0.1;
    t = traco(p.y - faixaZ, 0.095) * entre(p.x, -1.3, 1.3); a = mix(a, amarelo, t * gasta);
    // cantos da vaga do caça
    vec2 v = abs(p - vec2(0.0, -0.4)); t = max(traco(v.x - 9.3, 0.07) * entre(v.y, 9.6, 12.6), traco(v.y - 12.53, 0.07) * entre(v.x, 6.3, 9.37)); a = mix(a, branco, t * gasta * 0.9);
    // corredor de quem anda a pé, junto das paredes, e a faixa de perigo na porta
    float ax = abs(p.x); t = entre(ax, 20.6, 23.0); a = mix(a, vec3(0.030, 0.085, 0.070), t * gasta * 0.8); t = max(traco(ax - 20.6, 0.05), traco(ax - 23.0, 0.05)); a = mix(a, amarelo, t * gasta);
    t = entre(p.y, -29.9, -28.9) * step(ax, 13.4); { float k = (p.x + p.y) / 1.1, w = fwidth(k); a = mix(a, mix(vec3(0.025), amarelo, smoothstep(0.5 - w, 0.5 + w, abs(fract(k) - 0.5) * 2.0)), t * gasta); }
    // o nome pintado no chão
    vec2 u = vec2((abs(p.x) - 11.2) / 8.4, (5.6 - p.y) / 2.1); if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) a = mix(a, branco * 0.9, texture2D(tLetras, vec2(p.x < 0.0 ? 1.0 - u.x : u.x, 0.5 + 0.5 * u.y)).r * gasta * 0.8);
    // a luz
    vec2 lu = vec2((p.x + 25.0) / 50.0, 1.0 - (p.y + 31.0) / 62.0); vec3 l = texture2D(tLuz, lu).rgb; l = l * l * float(${ESCALA_LUZ});
    vec3 s = texture2D(tSombra, vec2((p.x + 25.0) / 50.0, (p.y + 31.0) / 62.0)).rgb * sombra;
    l = max(l - CLAMP * s.r, l * 0.10) * (1.0 - 0.85 * s.g);
    float sol = porta(vP) * SOL.y * (1.0 - s.b); l += CSOL * sol / 3.14159 * 0.62 * (1.0 - 0.6 * s.g);
    vec3 c = a * l * expo * luzTotal;
    // o reflexo
    float cosv = clamp(-d.y, 0.0, 1.0), f = 0.035 + 0.965 * pow(1.0 - cosv, 5.0); polido = clamp(polido, 0.1, 1.2);
    if (reflete > 0.0) {
      vec2 uv = vec2(1.0 - gl_FragCoord.x * telaR.x, gl_FragCoord.y * telaR.y); uv += (n3.rg - 0.5) * vec2(0.0035, 0.007) + (n2.rg - 0.5) * vec2(0.002, 0.006);
      float alt = texture2DLodEXT(tReflexo, uv, 2.5).a, h = max(vCam.y, 0.2), y = alt < 1.6 ? 0.22 : max(alt - 2.0, 0.3), t = y * dist / h, rug = mix(0.105, 0.045, clamp(polido, 0.0, 1.0));
      float px = rug * t / (dist + t) * telaR.z, lod = log2(max(px * 0.62, 1.0)), pv = px / (telaR.z * 0.72) * 0.55;
      vec3 r = texture2DLodEXT(tReflexo, uv, lod).rgb * 0.30 + (texture2DLodEXT(tReflexo, uv + vec2(0.0, pv), lod).rgb + texture2DLodEXT(tReflexo, uv - vec2(0.0, pv), lod).rgb) * 0.22 + (texture2DLodEXT(tReflexo, uv + vec2(pv * 0.5, pv * 2.1), lod).rgb + texture2DLodEXT(tReflexo, uv - vec2(pv * 0.5, pv * 2.1), lod).rgb) * 0.13;
      c += min(r, vec3(7.0)) * f * polido * 1.05 * (1.0 - 0.35 * s.g);
    } else c += vec3(0.05, 0.055, 0.06) * f * expo;
    gl_FragColor = vec4(comNevoa(c, d, dist), 1.0);
    #include <encodings_fragment>
  }`;

const troca = (t) => t.replace(/__SOL__/g, () => { const l = Math.hypot(...SOL); return SOL.map((x) => (x / l).toFixed(6)).join(', '); }).replace(/__CSOL__/g, COR_SOL.map((x) => x.toFixed(3)).join(', ')).replace(/__CLAMP__/g, COR_LAMPADA.map((x) => x.toFixed(3)).join(', '));

// manchas que se repetem sem emenda: quatro desenhos, um em cada canal
function texturaDeRuido() {
  const L = 256, D = new Uint8Array(L * L * 4); let s = 918273; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) {
    const v = new Float32Array(L * L); let menor = 9, maior = -9;
    for (let o = 0; o < 5; o++) {
      const n = 4 << o, a = 0.62 ** o, g = Float32Array.from({ length: n * n }, r), p = L / n;
      for (let y = 0; y < L; y++) { const Y = y / p, j = Y | 0, k = (j + 1) % n, f = Y - j, w = f * f * (3 - 2 * f); for (let x = 0; x < L; x++) { const X = x / p, i = X | 0, q = (i + 1) % n, e = X - i, u = e * e * (3 - 2 * e); v[y * L + x] += a * ((g[j * n + i] * (1 - u) + g[j * n + q] * u) * (1 - w) + (g[k * n + i] * (1 - u) + g[k * n + q] * u) * w); } }
    }
    for (const x of v) { if (x < menor) menor = x; if (x > maior) maior = x; }
    for (let i = 0; i < v.length; i++) D[i * 4 + c] = (v[i] - menor) / (maior - menor) * 255;
  }
  const t = new THREE.DataTexture(D, L, L, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// as letras pintadas: em cima "HANGAR 07" (chão); embaixo "07" (parede)
function texturaDeLetras() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  const faz = () => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 262px Teko, "Arial Narrow", sans-serif'; g.save(); g.translate(512, 142); g.scale(1.12, 1); g.fillText('HANGAR 07', 0, 0); g.restore(); g.font = '700 300px Teko, "Arial Narrow", sans-serif'; g.save(); g.translate(256, 402); g.scale(1.5, 1); g.fillText('07', 0, 0); g.restore(); g.fillStyle = '#000'; for (const x of [0, 3]) g.fillRect(0, 0, x, 512); t.needsUpdate = true; };
  faz(); if (document.fonts && document.fonts.load) (window.VOO_LETRAS || Promise.resolve()).then(() => document.fonts.load('700 100px Teko')).then(faz, () => {});      // (pinta de novo quando as letras chegam)
  t.anisotropy = 8; return t;
}

function montar(renderer, op) {
  const { LEVE, BAIXO } = op, B = op.base || '', cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 2, 0.2, 1200), G2 = renderer.capabilities.isWebGL2, esp = [];
  const flutua = G2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')), tipoRT = flutua ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const preta = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); preta.needsUpdate = true; const meia = new THREE.DataTexture(new Uint8Array([70, 70, 74, 255]), 1, 1); meia.needsUpdate = true;
  const u = { tRuido: { value: texturaDeRuido() }, tLetras: { value: texturaDeLetras() }, tCeu: { value: meia }, tLuz: { value: meia }, tReflexo: { value: preta }, tSombra: { value: preta }, expo: { value: EXPO }, luzTotal: { value: 1 }, lampada: { value: 2.3 }, ganho: { value: 0.46 }, tempo: { value: 0 }, telaR: { value: new THREE.Vector3(1, 1, 400) }, sombra: { value: 0 }, reflete: { value: 0 }, faixaZ: { value: 8 } };
  const pega = (...n) => Object.fromEntries(n.map((k) => [k, u[k]]));
  // ----- a sala
  const Q = construir(), nv = Q.P.length / 3, geo = new THREE.BufferGeometry(), luz = new Uint8Array(nv * 3).fill(64);
  geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(Q.P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(Q.N, (x) => Math.round(x * 127)), 3, true)); geo.setAttribute('cor', new THREE.BufferAttribute(Uint8Array.from(Q.C, (x) => Math.round(Math.min(1, x) * 255)), 3, true)); geo.setAttribute('det', new THREE.BufferAttribute(Float32Array.from(Q.D), 3)); geo.setAttribute('luz', new THREE.BufferAttribute(luz, 3, true)); geo.setIndex(new THREE.BufferAttribute(nv > 65535 ? Uint32Array.from(Q.I) : Uint16Array.from(Q.I), 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 7, 0), 45);
  const mSala = new THREE.ShaderMaterial({ uniforms: pega('tRuido', 'tLetras', 'expo', 'lampada', 'luzTotal'), vertexShader: VERT_SALA, fragmentShader: troca(FRAG_SALA), extensions: { derivatives: true } }), sala = new THREE.Mesh(geo, mSala);
  const VS = 'varying vec3 vP; varying vec3 vCam; void main() { vP = position; vCam = cameraPosition - modelMatrix[3].xyz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }';
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(2 * SALA.PORTA + 0.2, SALA.ALTO + 0.6).translate(0, SALA.ALTO / 2 - 0.1, -SALA.Z - 0.02), new THREE.ShaderMaterial({ uniforms: pega('tCeu', 'tRuido', 'expo', 'ganho', 'tempo'), vertexShader: VS, fragmentShader: troca(FRAG_FORA), extensions: { derivatives: true } }));
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(2 * SALA.X, 2 * SALA.Z).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: pega('tLuz', 'tReflexo', 'tSombra', 'tRuido', 'tLetras', 'telaR', 'expo', 'luzTotal', 'sombra', 'reflete', 'faixaZ'), vertexShader: VS, fragmentShader: troca(FRAG_CHAO), extensions: { derivatives: true, shaderTextureLOD: true } }));
  sala.renderOrder = -3; fora.renderOrder = -4; chao.renderOrder = -2; for (const m of [sala, fora, chao]) { m.matrixAutoUpdate = false; m.frustumCulled = false; }
  cena.add(sala, fora, chao);
  const textura = (n, f) => esp.push(new Promise((ok) => new THREE.TextureLoader().load(B + n, (t) => { f(t); ok(); }, undefined, ok)));
  textura('texturas/hangar_ceu_12.webp', (t) => { t.encoding = THREE.sRGBEncoding; t.minFilter = THREE.LinearMipmapLinearFilter; u.tCeu.value = t; });
  textura('texturas/hangar_chao_12.webp', (t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; u.tLuz.value = t; });
  esp.push(fetch(B + 'modelos/hangar_12.bin').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (!b || b.byteLength !== nv * 3) return; luz.set(new Uint8Array(b)); geo.attributes.luz.needsUpdate = true; }).catch(() => {}));

  // ----- a luz que bate no caça: a própria sala, vista de onde ele está, e o sol rasante que entra pela porta
  let ambienteRT = null;
  function ambiente() {
    const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), g = new THREE.Group(), guarda = [u.lampada.value, u.ganho.value, u.luzTotal.value, u.reflete.value, u.sombra.value], copias = [sala, fora, chao].map((m) => { const c = new THREE.Mesh(m.geometry, m.material); c.frustumCulled = false; return c; });
    g.position.y = -2.3; g.add(...copias); s.add(g); u.lampada.value = COR_LAMPADA[1] * EXPO * 0.9; u.ganho.value = 2.6; u.luzTotal.value = 1; u.reflete.value = 0; u.sombra.value = 0;
    const antes = renderer.getRenderTarget(), novo = pm.fromScene(s, 0.012, 0.1, 900); pm.dispose(); renderer.setRenderTarget(antes);
    [u.lampada.value, u.ganho.value, u.luzTotal.value, u.reflete.value, u.sombra.value] = guarda; if (ambienteRT) ambienteRT.dispose(); ambienteRT = novo; cena.environment = novo.texture;
  }
  const ls = Math.hypot(...SOL), sol = new THREE.DirectionalLight(new THREE.Color(COR_SOL[0] / 15, COR_SOL[1] / 15, COR_SOL[2] / 15), 15 / Math.PI * EXPO * 0.34), refletor = new THREE.DirectionalLight(0xdfeaff, 0.62 * EXPO), refletor2 = new THREE.DirectionalLight(0xcfe0ff, 0.26 * EXPO);
  const FORCA_SOL = sol.intensity, FORCA_REF = refletor.intensity, FORCA_REF2 = refletor2.intensity;
  sol.position.set(SOL[0] / ls * 40, SOL[1] / ls * 40 + 1, SOL[2] / ls * 40); sol.target.position.set(0, 1, 0); sol.castShadow = true; sol.shadow.mapSize.set(LEVE ? 1024 : 2048, LEVE ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 6.5, bottom: -4.5, near: 22, far: 58 }); sol.shadow.normalBias = 0.045; sol.shadow.bias = -0.0006; sol.shadow.autoUpdate = false;
  refletor.position.set(-9, 12, 15); refletor2.position.set(15, 8, 6);
  cena.add(sol, sol.target, refletor, refletor.target, refletor2, refletor2.target);

  // ----- a sombra do caça no chão: o caça é achatado no chão uma vez para cada lâmpada, para cada pedaço do céu da sala e para o sol, e tudo se soma
  let rtSombra = null; const mAchata = new THREE.ShaderMaterial({
    uniforms: { foco: { value: new THREE.Vector4() }, camada: { value: 0 }, canal: { value: new THREE.Vector3() } }, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: true, depthWrite: true, depthFunc: THREE.LessDepth,
    vertexShader: 'uniform vec4 foco; uniform float camada; varying vec2 vQ; void main() { vec3 p = (modelMatrix * vec4(position, 1.0)).xyz; p.y = max(p.y, 0.0); vQ = foco.w > 0.5 ? p.xz + (p.xz - foco.xz) * (p.y / max(foco.y - p.y, 0.05)) : p.xz - foco.xz * (p.y / foco.y); gl_Position = vec4((vQ + vec2(25.0, 31.0)) / vec2(50.0, 62.0) * 2.0 - 1.0, camada, 1.0); }',
    fragmentShader: 'uniform vec4 foco; uniform vec3 canal; varying vec2 vQ; void main() { float e = 1.0; if (foco.w > 0.5) { vec2 v = foco.xz - vQ; float d2 = dot(v, v) + foco.y * foco.y; e = 0.9 * foco.y * foco.y / (d2 * d2) / 3.14159; } gl_FragColor = vec4(canal * e, 1.0); }' });
  function assarSombra(grupo) {
    if (!flutua) return;
    const L = LEVE ? 640 : 1024; if (!rtSombra) rtSombra = new THREE.WebGLRenderTarget(L, L, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    const s = new THREE.Scene(), pai = grupo.parent, antes = renderer.getRenderTarget(), limpa = renderer.autoClear, somb = renderer.shadowMap.autoUpdate, ns = renderer.shadowMap.needsUpdate, cor = new THREE.Color(), al = renderer.getClearAlpha(); renderer.getClearColor(cor); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
    s.add(grupo); s.overrideMaterial = mAchata; s.updateMatrixWorld(true); renderer.setRenderTarget(rtSombra); renderer.setClearColor(0, 0); renderer.clear(); renderer.autoClear = false;
    const luzes = []; for (const l of Q.lampadas) if (Math.hypot(l[0], l[2]) < 24) luzes.push([[l[0], l[1], l[2], 1], [1, 0, 0]]);
    const N = LEVE ? 28 : 40; for (let i = 0; i < N; i++) { const a = i * 2.39996, q = (i + 0.5) / N, w = Math.sqrt(q), y = Math.sqrt(1 - q); luzes.push([[Math.cos(a) * w, Math.max(y, 0.12), Math.sin(a) * w, 0], [0, 1 / N, 0]]); }
    const M = LEVE ? 7 : 12; for (let i = 0; i < M; i++) { const a = i * 2.39996, w = 0.0085 * Math.sqrt((i + 0.5) / M); luzes.push([[SOL[0] / ls + Math.cos(a) * w, SOL[1] / ls + Math.sin(a) * w, SOL[2] / ls, 0], [0, 0, 1 / M]]); }
    luzes.forEach(([f, c], i) => { mAchata.uniforms.foco.value.set(...f); mAchata.uniforms.canal.value.set(...c); mAchata.uniforms.camada.value = 0.98 - i * 1.9 / luzes.length; mAchata.uniformsNeedUpdate = true; renderer.render(s, cam); });
    s.overrideMaterial = null; if (pai) pai.add(grupo); else s.remove(grupo); renderer.setClearColor(cor, al); renderer.autoClear = limpa; renderer.shadowMap.autoUpdate = somb; renderer.shadowMap.needsUpdate = ns; renderer.setRenderTarget(antes); u.tSombra.value = rtSombra.texture;
  }

  // ----- o reflexo: a sala e o caça vistos por uma câmera espelhada embaixo do chão, numa imagem pequena que o chão borra
  let rtR = null; const camR = new THREE.PerspectiveCamera(), ESPELHO = new THREE.Matrix4().makeScale(1, -1, 1), TROCA_X = new THREE.Matrix4().makeScale(-1, 1, 1), quer = flutua && !op.semReflexo; camR.matrixAutoUpdate = false;
  function refletir() {
    if (!quer) return; const forma = cam.aspect, h = BAIXO ? 160 : LEVE ? 256 : 384, w = Math.round(h * forma);
    if (!rtR || rtR.width !== w || rtR.height !== h) { if (rtR) rtR.dispose(); rtR = new THREE.WebGLRenderTarget(w, h, { type: tipoRT, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); u.tReflexo.value = preta; }
    camR.matrix.multiplyMatrices(ESPELHO, cam.matrixWorld); camR.matrixWorld.copy(camR.matrix); camR.projectionMatrix.multiplyMatrices(TROCA_X, cam.projectionMatrix); camR.projectionMatrixInverse.copy(camR.projectionMatrix).invert();
    const antes = renderer.getRenderTarget(); chao.visible = false; u.tReflexo.value = preta; renderer.setRenderTarget(rtR); renderer.clear(); renderer.render(cena, camR); renderer.setRenderTarget(antes); chao.visible = true;
    u.tReflexo.value = rtR.texture; u.reflete.value = 1; u.telaR.value.set(1 / tamanho.x, 1 / tamanho.y, h / (2 * Math.tan(cam.fov * Math.PI / 360)));
  }
  const tamanho = new THREE.Vector2(780, 360);

  // ----- a câmera
  // medir: { az (0 = de frente para o nariz; cresce para +X), alto (m), fov, forma, alvo [x, z], x, y (o meio do lugar livre na tela, de -1 a 1),
  // lx, ly (metade do tamanho desse lugar), pontos (os extremos do que aparece, em metros), perto, longe (limites da distância), D (distância já
  // escolhida) } devolve { D, sx, sy }: a distância em que tudo cabe e quanto o quadro anda para ficar no meio do lugar livre.
  // por: { az, alto, fov, forma, alvo, D, sx, sy } põe a câmera. Ela olha sempre reto (as colunas da sala ficam em pé).
  function medir(o) {
    const ty = Math.tan((o.fov || 38) * Math.PI / 360), tx = ty * o.forma, sa = Math.sin(o.az), ca = Math.cos(o.az), P = o.pontos;
    const mede = (D) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const cx = o.alvo[0] + sa * D, cz = o.alvo[1] + ca * D; for (const p of P) { const dx = p[0] - cx, dz = p[2] - cz, f = Math.max(-(dx * sa + dz * ca), 0.5), x = (dx * ca - dz * sa) / f / tx, y = (p[1] - o.alto) / f / ty; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, x1, y0, y1]; };
    let D = o.D; if (!D) { let a = o.perto || 7, b = o.longe || 30; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, q = mede(m); if (q[1] - q[0] > 2 * o.lx || q[3] - q[2] > 2 * o.ly) a = m; else b = m; } D = b; }
    const lim = (v, c, l) => { if (Math.abs(v) < 1e-4) return 99; const t = ((v > 0 ? l : -l) - c) / v; return t > 0 ? t : 99; }; D = Math.min(D, lim(sa, o.alvo[0], SALA.X - 1.6), lim(ca, o.alvo[1], SALA.Z - 1.6));
    const q = mede(D); return { D, sx: o.x - (q[0] + q[1]) / 2, sy: o.y - (q[2] + q[3]) / 2 };
  }
  function por(o) {
    cam.fov = o.fov || 38; cam.aspect = o.forma; cam.position.set(o.alvo[0] + Math.sin(o.az) * o.D, o.alto, o.alvo[1] + Math.cos(o.az) * o.D); cam.rotation.set(0, o.az, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = -o.sx; cam.projectionMatrix.elements[9] = -o.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  const olhar = (o) => { const m = medir(o); por(Object.assign({}, o, m)); return m.D; };
  // a força de todas as luzes de uma vez (1 = normal)
  function acender(k) { u.luzTotal.value = k; u.lampada.value = 2.3 * k; sol.intensity = FORCA_SOL * (0.35 + 0.65 * k); refletor.intensity = FORCA_REF * k; refletor2.intensity = FORCA_REF2 * k; cena.traverse((o) => { if (o.isMesh && o.material.envMapIntensity !== undefined) { const m = o.material; if (m.userData.envCheio === undefined) m.userData.envCheio = m.envMapIntensity; m.envMapIntensity = m.userData.envCheio * (0.12 + 0.88 * k); } }); }
  return { cena, camera: cam, u, SALA, tamanho, sol, refletor, refletor2, medir, por, olhar, refletir, assarSombra, ambiente, acender, chao, sala, pronto: Promise.all(esp), solta() { if (rtR) rtR.dispose(); } };
}
return { SALA, SOL, COR_SOL, COR_LAMPADA, ESCALA_LUZ, EXPO, construir, montar };
})();
