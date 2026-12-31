// O relevo do mapa novo: montanhas, vales e lagos, mais as marcas de onde vão ficar a cidade, os bairros e as ruas. Tudo nosso, feito do zero
// (ferramentas/gera_relevo.js e ferramentas/faz_ruas.js). Medidas em metros: x cresce para leste, z para o sul, y é a altura. O ponto 0, 0 é o
// meio da cidade, que fica na altura 0. O mapa tem 49.152 m de lado e se repete: a borda de um lado emenda na do outro, sem fim de mapa.
//   RELEVO.carregar()     busca os dados, uma vez só (relevo.bin, marcas.json, mapa.json), e devolve uma promessa
//   RELEVO.altura(x, z)   a altura do chão naquele ponto, sempre a mesma resposta: é com ela que a câmera (e no jogo o avião) encontra o morro
//   RELEVO.agua(x, z)     quantos metros para dentro de um lago (negativo = em terra)
//   RELEVO.chao(x, y, z)  o chão embaixo de quem está na altura y: dentro de um túnel é o piso dele, no resto é a altura(x, z)
//   RELEVO.bate(x, y, z, raio)     se uma bola desse raio encosta no morro ou na parede de um túnel: é a batida do avião
//   RELEVO.mata(x, z)     quanta floresta tem ali (0 = nada, 1 = fechada); RELEVO.inclina(x, z) = quanto o chão sobe por metro, para leste e para o sul
//   RELEVO.bosque(x, z)   quanto bosque de árvores de folha tem ali; RELEVO.talhao(x, z) = em que talhão de lavoura o ponto está; RELEVO.folha(x, z, sorte) = se nasce árvore de copa redonda ali
//   RELEVO.noTunel(x, y, z, folga) em que túnel o ponto está (null = nenhum); RELEVO.tuneis = os três
//   RELEVO.cidade, .bairros, .sitios, .ruas, .tuneis, .lagos, .picos     onde fica cada coisa
//   RELEVO.criar(o)       o que vai para a cena: { grupo, atualizar(camera, vista, dt), sol(direção) }; com o.cidade = CIDADE (cidade.js), o chão da cidade e as pistas dos hangares também
window.RELEVO = (() => {
  const PASTA = (((document.currentScript && document.currentScript.src) || '').split('?')[0]).replace(/[^/]*$/, ''), L = 49152, N = 2048, M = N - 1, C = L / N, N1 = 1024, M1 = N1 - 1, C1 = L / N1, UN = 0.06;
  const GRADE = 8, S0 = 6, NIVEIS = 9, ORG = C / 2 - L / 2;                                    // ladrilhos de 8 x 8 quadradinhos; o menor quadradinho tem 6 m, e a cada nível dobra
  const V = ((document.currentScript && document.currentScript.src) || '').split('?')[1] || '', grade = (v) => v - L * Math.round(v / L), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const R = { lado: L, pronto: false, carga: null, cidade: { lx: 14900, lz: 13200 }, bairros: [], sitios: [], ruas: [], tuneis: [], lagos: [], picos: [], grade };
  const PEDRA = 1536, NP = 256, FORCA = 30;                                                     // a pedra de perto: pedaço de 1.536 m que se repete, até uns 30 m de relevo nas encostas mais íngremes
  let alt = null, nor = null, pedra = null, margem = null, ceu = null, alto1 = null, menor = [], maior = [], teto = null, mata = null, bosque = null, idsF = null, talF = null, tabF = null;

  // ---------- a altura do chão ----------
  // curva macia que passa por todos os pontos e nunca inventa um pico nem um buraco entre eles
  function mono(a, b, c, d, t) {
    const e = b - a, f = c - b, g = d - c, m = e * f > 0 ? 2 * e * f / (e + f) : 0, n = f * g > 0 ? 2 * f * g / (f + g) : 0;
    return b + t * (m + t * (3 * f - 2 * m - n + t * (m + n - 2 * f)));
  }
  // quanto da pedra de perto entra num lugar: nada no plano, tudo nas encostas íngremes
  const quantoPedra = (gx, gz) => { const s = Math.sqrt((gx * gx + gz * gz) / Math.max(0.03, 1 - gx * gx - gz * gz)), t = clamp((s - 0.42) / 0.78, 0, 1); return FORCA * t * t * (3 - 2 * t); };
  function relevoPedra(x, z) {
    const u = (x + L / 2) / C - 0.5, v = (z + L / 2) / C - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, n = (a, b, k) => nor[2 * ((b & M) * N + (a & M)) + k], b2 = (k) => (((n(i, j, k) * (1 - s) + n(i + 1, j, k) * s) * (1 - t) + (n(i, j + 1, k) * (1 - s) + n(i + 1, j + 1, k) * s) * t) - 128) / 127;
    const q = quantoPedra(b2(0), b2(1)); if (q <= 0) return 0;
    const a = (x + L / 2) / PEDRA * NP - 0.5, c = (z + L / 2) / PEDRA * NP - 0.5, e = Math.floor(a), f = Math.floor(c), g = a - e, h = c - f, p = (y, w) => pedra[(w & (NP - 1)) * NP + (y & (NP - 1))];
    return q * ((p(e, f) * (1 - g) + p(e + 1, f) * g) * (1 - h) + (p(e, f + 1) * (1 - g) + p(e + 1, f + 1) * g) * h - 128) / 100;
  }
  R.altura = (x, z) => {
    if (!alt) return 0;
    const u = (x + L / 2) / C - 0.5, v = (z + L / 2) / C - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, a = (i - 1) & M, b = i & M, c = (i + 1) & M, d = (i + 2) & M;
    const l0 = ((j - 1) & M) * N, l1 = (j & M) * N, l2 = ((j + 1) & M) * N, l3 = ((j + 2) & M) * N;
    return mono(mono(alt[l0 + a], alt[l0 + b], alt[l0 + c], alt[l0 + d], s), mono(alt[l1 + a], alt[l1 + b], alt[l1 + c], alt[l1 + d], s),
      mono(alt[l2 + a], alt[l2 + b], alt[l2 + c], alt[l2 + d], s), mono(alt[l3 + a], alt[l3 + b], alt[l3 + c], alt[l3 + d], s), v - j) * UN + relevoPedra(x, z);
  };
  R.agua = (x, z) => {
    if (!margem) return -999;
    const u = (x + L / 2) / C1 - 0.5, v = (z + L / 2) / C1 - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, p = (a, b) => margem[(b & M1) * N1 + (a & M1)];
    return ((p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) + (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t - 128) * 1.5;
  };

  R.mata = (x, z) => {
    if (!mata) return 0;
    const u = (x + L / 2) / C - 0.5, v = (z + L / 2) / C - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, p = (a, b) => mata[(b & M) * N + (a & M)];
    return ((p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) + (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t) / 7;
  };

  // ---------- os bosques e as lavouras (terras.bin, feito por gera/faz_terras.js) ----------
  R.bosque = (x, z) => {
    if (!bosque) return 0;
    const u = (x + L / 2) / C - 0.5, v = (z + L / 2) / C - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, p = (a, b) => bosque[(b & M) * N + (a & M)];
    return ((p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) + (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t) / 7;
  };
  // o talhão de um ponto. tipo: 0 nenhum, 1 soja, 2 milho, 3 trigo, 4 café, 5 terra arada, 6 pasto, 7 palha; u, v: metros dentro dele (a faixa e o comprimento); cod: com as cercas vivas (256 na
  // beira da faixa, 512 na ponta). A mesma conta está no desenho do chão: as duas têm de dar igual
  const TAL = { tipo: 0, f: 0, i: 0, j: 0, u: 0, v: 0, wu: 0, lv: 0, cod: 0 };
  R.talhao = (x, z) => {
    TAL.tipo = 0; if (!idsF) return TAL; const f = idsF[(Math.floor((z + L / 2) / C1) & M1) * N1 + (Math.floor((x + L / 2) / C1) & M1)]; if (!f) return TAL;
    const q = 8 * f, dx = grade(x - tabF[q]), dz = grade(z - tabF[q + 1]), c = tabF[q + 2], s = tabF[q + 3], wu = tabF[q + 4], lv = tabF[q + 5], u = dx * c + dz * s, v = dz * c - dx * s, i = Math.floor(u / wu); if (i < 0 || i > 15) return TAL;
    const w = v / lv + (talF[256 * f + i] >>> 12) / 256, j = Math.floor(w); if (j < 0 || j > 15) return TAL;
    const cod = talF[256 * f + i + 16 * j]; TAL.tipo = cod & 15; TAL.f = f; TAL.i = i; TAL.j = j; TAL.u = u - i * wu; TAL.v = (w - j) * lv; TAL.wu = wu; TAL.lv = lv; TAL.cod = cod; return TAL;
  };
  // árvore de copa redonda: nos bosques, longe do asfalto; na lavoura, só na cerca viva
  R.folha = (x, z, s) => {
    if (R.urbe) { const v = R.urbe.folha(x, z); if (v !== null) return v; }          // as árvores da cidade e as faixas das pistas têm regra própria (cidade.js)
    const t = R.talhao(x, z); if (t.tipo) return ((t.cod & 256) && t.u > 3 && t.u < 11) || ((t.cod & 512) && t.v > 2 && t.v < 10) ? (s < 0.8 ? 0.9 : 0) : 0;
    const d = R.bosque(x, z); if (d <= 0) return 0; const r = R.rua && R.rua(x, z); return r && r[0] < 8 ? 0 : d;
  };
  R.matinha = (x, z) => { if (R.urbe) { const v = R.urbe.matinha(x, z); if (v !== null) return v; } return R.talhao(x, z).tipo ? 0 : R.bosque(x, z); };
  R.temFolha = (x, z) => !!bosque && ((R.urbe && R.urbe.naBorda(x, z)) || bosque[(Math.floor((z + L / 2) / C) & M) * N + (Math.floor((x + L / 2) / C) & M)] > 0 || idsF[(Math.floor((z + L / 2) / C1) & M1) * N1 + (Math.floor((x + L / 2) / C1) & M1)] > 0);
  // a altura do chão sem os detalhes finos, para o que fica longe
  R.alturaLonge = (x, z) => { const u = (x + L / 2) / C - 0.5, v = (z + L / 2) / C - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, p = (a, b) => alt[(b & M) * N + (a & M)]; return ((p(i, j) * (1 - s) + p(i + 1, j) * s) * (1 - t) + (p(i, j + 1) * (1 - s) + p(i + 1, j + 1) * s) * t) * UN; };

  R.inclina = (x, z) => { if (!nor) return [0, 0]; const p = 2 * ((Math.floor((z + L / 2) / C) & M) * N + (Math.floor((x + L / 2) / C) & M)), a = (nor[p] - 128) / 127, b = (nor[p + 1] - 128) / 127, y = Math.sqrt(Math.max(0.03, 1 - a * a - b * b)); return [-a / y, -b / y]; };

  // ---------- os túneis: retos, com piso plano, parede reta até t.reta e, dali, a curva do teto ----------
  const VEZES = 3, ESP = 5, NV = 22, LUZ = Math.cos(Math.PI * 7 / NV);                                     // grossura da casca (m), pontos da curva do teto, e onde ficam as linhas de luz (parte da meia largura)
  const noEixo = (t, x, z) => { const u = grade(x - t.x), v = grade(z - t.z), c = Math.cos(t.giro), s = Math.sin(t.giro); return [u * c + v * s, v * c - u * s]; };      // ao longo (0 = meio) e de lado
  const pisoEm = (t, s) => t.piso0 + (t.piso1 - t.piso0) * clamp(s / t.comp + 0.5, 0, 1), tetoEm = (t, l) => { const q = l / (t.larg / 2); return Math.abs(q) >= 1 ? 0 : t.reta + (t.alt - t.reta) * Math.sqrt(1 - q * q); };
  // o contorno: pontos [de lado, altura, x e y da direção de dentro]; e, em cada ponto, quantos metros a casca sai do morro nas duas bocas
  function contorno(t) {
    if (t.per) return t;
    const a = t.larg / 2, b = t.alt - t.reta, co = Math.cos(t.giro), si = Math.sin(t.giro), per = [];
    for (const y of [0, 0.5]) per.push([-a, y * t.reta, 1, 0]);
    for (let k = 0; k <= NV; k++) { const g = Math.PI * (1 - k / NV), c = Math.cos(g), s = Math.sin(g), m = Math.hypot(c / a, s / b); per.push([a * c, t.reta + b * s, -c / a / m, -s / b / m]); }
    for (const y of [0.5, 0]) per.push([a, y * t.reta, -1, 0]);
    const K = per.length; t.arco = [0]; for (let k = 1; k < K; k++) t.arco.push(t.arco[k - 1] + Math.hypot(per[k][0] - per[k - 1][0], per[k][1] - per[k - 1][1]));
    t.pontas = [0, 1].map((q) => {
      const ld = q ? 1 : -1, piso = q ? t.piso1 : t.piso0; let e = per.map(([l, y, nx, ny]) => { const L1 = l - nx * ESP, y1 = y - ny * ESP; for (let o = 110; o > -190; o -= 3) { const s = ld * (t.comp / 2 + o); if (R.altura(t.x + s * co - L1 * si, t.z + s * si + L1 * co) > piso + y1 + 1) return o + 9; } return -180; });
      e = e.map((v, k) => Math.max(v, k ? e[k - 1] : -999, k < K - 1 ? e[k + 1] : -999)); e[0] = e[1] = Math.max(e[0], e[1], 8); e[K - 1] = e[K - 2] = Math.max(e[K - 1], e[K - 2], 8); for (let v = 0; v < 3; v++) e = e.map((w, k) => (w * 2 + e[Math.max(0, k - 1)] + e[Math.min(K - 1, k + 1)]) / 4);
      return e;
    });
    t.per = per; return t;
  }
  // até onde vai o túnel de cada lado: a linha entre os dois pés da moldura
  // quanto a casca sai (ou entra) na boca, no ponto do contorno mais perto de (l, h)
  const pontaEm = (t, s, l, h) => { const c = contorno(t); let m = 1e9, k = 0; for (let i = 0; i < c.per.length; i++) { const p = c.per[i], d = (p[0] - l) ** 2 + (p[1] - h) ** 2; if (d < m) { m = d; k = i; } } return c.pontas[s > 0 ? 1 : 0][k]; };
  // há teto de verdade em cima deste ponto? (perto da boca o vão fica a céu aberto)
  R.coberto = (t, x, z) => { const [s, l] = noEixo(t, x, z); return Math.abs(s) < t.comp / 2 + pontaEm(t, s, l, tetoEm(t, l)); };
  const fimEm = (t, s, l) => { const p = contorno(t).pontas[s > 0 ? 1 : 0], f = clamp(l / t.larg + 0.5, 0, 1); return t.comp / 2 + p[0] * (1 - f) + p[p.length - 1] * f; };
  R.noTunel = (x, y, z, folga = 0) => {
    for (const t of R.tuneis) { const [s, l] = noEixo(t, x, z), f = Math.abs(l) + folga; if (f >= t.larg / 2 || Math.abs(s) > t.comp / 2 + 130 || Math.abs(s) > fimEm(t, s, l)) continue; const h = y - pisoEm(t, s); if (h > -3 && h < tetoEm(t, f) - folga) return t; }
    return null;
  };
  R.chao = (x, y, z) => { const t = R.noTunel(x, y, z); return t ? pisoEm(t, noEixo(t, x, z)[0]) : R.altura(x, z); };
  R.quadradinho = S0;
  R.malha = (x, z, H = R.altura) => { const i = Math.floor(x / S0), j = Math.floor(z / S0), u = x / S0 - i, w = z / S0 - j, h = (a, b) => H((i + a) * S0, (j + b) * S0), A = h(0, 0), D = h(1, 1); if (w > u) { const C = h(0, 1); return A + (D - C) * u + (C - A) * w; } const B = h(1, 0); return A + (B - A) * u + (D - B) * w; };
  R.tetoLivre = (t, x, z, folga) => { const [s, l] = noEixo(t, x, z); return pisoEm(t, s) + tetoEm(t, Math.min(Math.abs(l) + folga, t.larg / 2 - 0.01)) - folga; };      // (o ponto mais alto que mantém essa folga do teto e das paredes)
  R.piso = (t, x, z) => pisoEm(t, noEixo(t, x, z)[0]);
  R.teto = (x, y, z) => { const t = R.noTunel(x, y, z); if (!t) return Infinity; const [s, l] = noEixo(t, x, z); return pisoEm(t, s) + tetoEm(t, l); };
  // a moldura e a casca que saem do morro também são duras
  function naMoldura(x, y, z, raio) {
    for (const t of R.tuneis) {
      const [s, l] = noEixo(t, x, z), fora = Math.abs(s) - t.comp / 2; if (fora < -200 || fora > 130 + raio || Math.abs(l) > t.larg / 2 + ESP + raio) continue;
      const h = y - pisoEm(t, s); if (h > t.alt + ESP + raio || h < -raio) continue;
      const c = contorno(t); let m = 1e9, k = 0; c.per.forEach((p, i) => { const d = (p[0] - l) ** 2 + (p[1] - h) ** 2; if (d < m) { m = d; k = i; } });
      if (fora > c.pontas[s > 0 ? 1 : 0][k] + raio) continue;
      const p = c.per[k], d = (l - p[0]) * p[2] + (h - p[1]) * p[3]; if (d < raio && d > -ESP - raio) return true;
    }
    return false;
  }
  R.bate = (x, y, z, raio = 0) => {
    const t = R.noTunel(x, y, z);
    if (t) { const [s, l] = noEixo(t, x, z), h = y - pisoEm(t, s); if (h >= raio && R.noTunel(x, y, z, raio)) return false; if (Math.abs(s) < t.comp / 2 + pontaEm(t, s, l, h)) return true; }
    return y - raio < R.altura(x, z) || naMoldura(x, y, z, raio);
  };

  // ---------- os dados ----------
  const abreApertado = (a) => fetch(a + '?' + V).then((r) => { if (!r.ok) throw new Error(a + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); });
  R.carregar = () => R.carga || (R.carga = Promise.all([
    abreApertado(PASTA + 'relevo.bin'),
    fetch(PASTA + 'marcas.json?' + V).then((r) => r.json()), fetch(PASTA + 'mapa.json?' + V).then((r) => r.json()), fetch(PASTA + 'rocha.bin?' + V).then((r) => r.arrayBuffer()), abreApertado(PASTA + 'mata.bin'), abreApertado(PASTA + 'terras.bin'),
  ]).then(([dados, marcas, mapa, rocha, pinhos, terras]) => {
    const b = new Uint8Array(dados), NN = N * N, a = new Uint16Array(NN);
    // cada altura foi guardada como a diferença para as vizinhas já lidas
    for (let j = 0, p = 0; j < N; j++) for (let i = 0; i < N; i++, p++) {
      const c = b[p] | (b[NN + p] << 8), r = c & 1 ? 65535 - (c >> 1) : c >> 1;
      a[p] = r + (i ? a[p - 1] : 0) + (j ? a[p - N] : 0) - (i && j ? a[p - N - 1] : 0);
    }
    alt = a; margem = b.slice(2 * NN, 2 * NN + N1 * N1); ceu = b.slice(2 * NN + N1 * N1, 2 * NN + 2 * N1 * N1);
    pedra = new Uint8Array(rocha); mata = new Uint8Array(pinhos);
    bosque = new Uint8Array(terras, 0, NN); idsF = new Uint8Array(terras, NN, N1 * N1); talF = new Uint32Array(terras, NN + N1 * N1, 65536); tabF = new Float32Array(terras, NN + N1 * N1 + 262144, 2048);
    // Os lagos de montanha ficam entre paredões, e a pedra nascia dentro da água: a água pintada subia por ela em dentes, até uns 90 m. Aqui o lago fica todo no mesmo nível, com uma beira quase
    // plana em volta, e o paredão sobe (ou o morro desce) a partir dela, aos poucos. Vai até 150 m da margem; o arquivo do relevo não muda. (29/12/2026; quem confere é o ferramentas/confere_lagos.js)
    for (const g of mapa.lagos) if (g.tipo === 'alto') {
      const q0 = (Math.floor((g.z + L / 2) / C) & M) * N + (Math.floor((g.x + L / 2) / C) & M), nivel = a[q0], fila = [q0], visto = new Set(fila);
      for (let n = 0; n < fila.length && n < 60000; n++) {
        const p = fila[n], i = p % N, j = (p - i) / N, d = -R.agua((i + 0.5) * C - L / 2, (j + 0.5) * C - L / 2); if (d >= 150) continue;
        a[p] = d <= 0 ? nivel : Math.round(clamp(a[p], nivel + (0.3 * Math.min(1, d / 12) - 0.7 * Math.max(0, d - 24)) / UN, nivel + (0.06 * d + 0.022 * Math.max(0, d - 20) ** 2) / UN));
        for (const v of [j * N + ((i + 1) & M), j * N + ((i - 1) & M), ((j + 1) & M) * N + i, ((j - 1) & M) * N + i]) if (!visto.has(v)) { visto.add(v); fila.push(v); }
      }
    }
    // os túneis: ${VEZES} vezes mais largos e mais altos que os do desenho do relevo. O morro sobe onde o teto ficaria de fora, e desce na frente das bocas
    for (const t of marcas.tuneis || []) {
      t.larg *= VEZES; t.alt *= VEZES; t.reta *= VEZES; const meia = t.larg / 2, meio = t.comp / 2, R0 = meio + 560, q0 = Math.floor((t.x - R0 + L / 2) / C), q1 = Math.ceil((t.x + R0 + L / 2) / C), w0 = Math.floor((t.z - R0 + L / 2) / C), w1 = Math.ceil((t.z + R0 + L / 2) / C), macia = (x, y, v) => { const g = clamp((v - x) / (y - x), 0, 1); return g * g * (3 - 2 * g); };
      for (let j = w0; j <= w1; j++) for (let i = q0; i <= q1; i++) {
        const x = (i + 0.5) * C - L / 2, z = (j + 0.5) * C - L / 2, [s, l] = noEixo(t, x, z), al = Math.abs(l), fora = Math.abs(s) - meio; if (fora > 520 || al > meia + 330) continue; const p = (j & M) * N + (i & M), piso = pisoEm(t, s); let h = a[p] * UN - piso;
        // por dentro: pelo menos 14 m de morro em cima do teto, descendo aos poucos para os lados
        if (fora < -90) { const quer = al < meia + 20 ? tetoEm(t, Math.min(al, meia - 1)) + 14 : t.reta + 14 - (al - meia - 20) * 0.8, k = macia(90, 190, -fora); if (al < meia + 20 || quer > 0) h = Math.max(h, quer * k + Math.min(h, 0) * (1 - k)); }
        // por fora: chão plano, um palmo abaixo do piso, com barranco dos lados onde o morro é mais alto e rampa onde ele é mais baixo; acaba aos poucos a partir de 130 m
        if (fora > -38) { h = Math.min(h, -0.3 + Math.max(0, al - meia - 16) * 0.75 + Math.max(0, fora - 160) * 0.40 + Math.max(0, -14 - fora) * 4); if (fora > -14) h = Math.max(h, -0.3 - Math.max(0, al - meia - 14) * 0.45 - Math.max(0, fora - 130) * 0.22); }
        a[p] = clamp(Math.round((h + piso) / UN), 0, 65535);
        // sem árvore onde o chão abre nem no caminho de quem chega; sem lavoura na frente
        if (al < meia + 34 && ((fora > -210 && h < tetoEm(t, Math.min(al, meia - 1)) + 6) || (fora > -34 && fora < 420))) { mata[p] = 0; bosque[p] = 0; if (fora > -34) idsF[((j & M) >> 1) * N1 + ((i & M) >> 1)] = 0; }
      }
    }
    // para que lado cada pedacinho do chão está virado
    nor = new Uint8Array(NN * 2);
    for (let j = 0, p = 0, k = UN / (2 * C); j < N; j++) { const c = ((j - 1) & M) * N, l = j * N, d = ((j + 1) & M) * N; for (let i = 0; i < N; i++, p++) { const gx = (a[l + ((i + 1) & M)] - a[l + ((i - 1) & M)]) * k, gz = (a[d + i] - a[c + i]) * k, y = 127 / Math.sqrt(1 + gx * gx + gz * gz); nor[2 * p] = 128.5 - gx * y; nor[2 * p + 1] = 128.5 - gz * y; } }
    alto1 = new Float32Array(N1 * N1);
    for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) { const p = 2 * j * N + 2 * i; alto1[j * N1 + i] = (a[p] + a[p + 1] + a[p + N] + a[p + N + 1]) * UN / 4; }
    // a menor e a maior altura de cada ladrilho, para não desenhar o que está fora da tela
    for (let k = 2, n = N / GRADE; k < NIVEIS; k++, n >>= 1) {
      const lo = menor[k] = new Float32Array(n * n), hi = maior[k] = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        let m = 1e9, x = -1e9;
        if (k === 2) for (let v = 0; v <= GRADE; v++) { const l = ((j * GRADE + v) & M) * N; for (let u = 0; u <= GRADE; u++) { const h = a[l + ((i * GRADE + u) & M)] * UN; if (h < m) m = h; if (h > x) x = h; } }
        else for (const q of [2 * j * 2 * n + 2 * i, 2 * j * 2 * n + 2 * i + 1, (2 * j + 1) * 2 * n + 2 * i, (2 * j + 1) * 2 * n + 2 * i + 1]) { m = Math.min(m, menor[k - 1][q]); x = Math.max(x, maior[k - 1][q]); }
        lo[j * n + i] = m; hi[j * n + i] = x;
      }
    }
    teto = new Float32Array(64 * 64);
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let x = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) x = Math.max(x, maior[4][((j + v) & 63) * 64 + ((i + u) & 63)]); teto[j * 64 + i] = x; }
    const casas = (q) => ({ nome: q.nome, x: q.x, z: q.z, casas: q.casas.map((c) => ({ x: c[0], z: c[1], largura: c[2], comprimento: c[3], altura: c[4], giro: c[5] })) });
    Object.assign(R, { pronto: true, cidade: marcas.cidade, ruas: marcas.ruas, tuneis: marcas.tuneis || [], bairros: marcas.bairros.map(casas), sitios: marcas.sitios.map(casas), lagos: mapa.lagos, picos: mapa.picos });
    return R;
  }));

  // Onde o morro acaba em ponta ou em crista fina: o alto é quase plano, mas em volta é tudo paredão, e a pedra aparece ali também. Um número por quadro de 48 m: quanto as encostas em volta
  // estão em pé (0 = plano, 255 = parede), só onde o lugar é mais alto que a média dos vizinhos (a até uns 120 m)
  function pontas() {
    const media = (a) => { let e = a; for (const passo of [1, N1]) { const s = new Float32Array(N1 * N1), outro = passo === 1 ? N1 : 1; for (let l = 0; l < N1; l++) { const o = l * outro; let v = 0; for (let k = -2; k <= 2; k++) v += e[o + (k & M1) * passo]; for (let k = 0; k < N1; k++) { s[o + k * passo] = v / 5; v += e[o + ((k + 3) & M1) * passo] - e[o + ((k - 2) & M1) * passo]; } } e = s; } return e; };
    const s = new Float32Array(N1 * N1), k = 1 / (2 * C1); for (let j = 0; j < N1; j++) { const l = j * N1, c = ((j - 1) & M1) * N1, d = ((j + 1) & M1) * N1; for (let i = 0; i < N1; i++) s[l + i] = Math.hypot(alto1[l + ((i + 1) & M1)] - alto1[l + ((i - 1) & M1)], alto1[d + i] - alto1[c + i]) * k; }
    const mh = media(alto1), ms = media(s), o = new Uint8Array(N1 * N1); for (let p = 0; p < N1 * N1; p++) { const t = clamp((alto1[p] - mh[p] - 3) / 11, 0, 1); if (t > 0) o[p] = 255 * t * t * (3 - 2 * t) * (1 - 1 / Math.sqrt(1 + ms[p] * ms[p])); }
    return o;
  }

  // ---------- as figuras que a placa de vídeo lê ----------
  function texturas(THREE) {
    const t = (dados, n, formato, macia) => { const x = new THREE.DataTexture(dados, n, n, formato, THREE.UnsignedByteType); x.wrapS = x.wrapT = THREE.RepeatWrapping; if (macia) { x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.anisotropy = 4; } x.needsUpdate = true; return x; };
    // Para longe, o mapa de alturas com metade dos pontos, e metade de novo... Ao jogar um ponto fora, os vizinhos dele sobem um pouco se ali passava uma crista: as
    // montanhas de longe continuam pontudas.
    const menores = [{ data: new Uint8Array(alt.buffer), width: N, height: N }];
    for (let n = N, f = alt; n > 32;) {
      const m = n >> 1, w = n - 1, g = new Uint16Array(m * m);
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
        const X = 2 * x, Y = 2 * y, h = (u, v) => f[((Y + v) & w) * n + ((X + u) & w)], c = h(0, 0); let sobe = 0, desce = 0;
        for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const d = h(u, v) - (c + h(2 * u, 2 * v)) / 2; if (d > sobe) sobe = d; if (d < desce) desce = d; }
        g[y * m + x] = clamp(c + 0.55 * sobe + (sobe > -desce * 0.5 ? 0 : 0.12 * desce), 0, 65535);
      }
      menores.push({ data: new Uint8Array(g.buffer), width: m, height: m }); f = g; n = m;
    }
    const tAlt = t(menores[0].data, N, THREE.RGFormat, false); tAlt.mipmaps = menores; tAlt.minFilter = THREE.NearestMipmapNearestFilter;
    // a pedra de perto: altura, inclinação (x, z) e o fundo dos sulcos, mais escuro
    const pe = new Uint8Array(NP * NP * 4); for (let y = 0; y < NP; y++) for (let x = 0; x < NP; x++) { const w = NP - 1, h = (u, v) => pedra[((y + v) & w) * NP + ((x + u) & w)], p = y * NP + x, k = 1 / (2 * PEDRA / NP * 100) * 1270; pe[4 * p] = h(0, 0); pe[4 * p + 1] = clamp(128 + (h(1, 0) - h(-1, 0)) * k, 0, 255); pe[4 * p + 2] = clamp(128 + (h(0, 1) - h(0, -1)) * k, 0, 255); pe[4 * p + 3] = clamp(200 + ((h(0, 0) * 4 - h(3, 0) - h(-3, 0) - h(0, 3) - h(0, -3)) / 4) * 2.2, 0, 255); }
    const tPe = new THREE.DataTexture(pe, NP, NP, THREE.RGBAFormat, THREE.UnsignedByteType); tPe.wrapS = tPe.wrapT = THREE.RepeatWrapping; tPe.magFilter = THREE.LinearFilter; tPe.minFilter = THREE.LinearMipmapLinearFilter; tPe.generateMipmaps = true; tPe.anisotropy = 4; tPe.needsUpdate = true;
    const T = 256, co = new Uint8Array(T * T * 4), sorte = (x, y, k) => { let h = Math.imul(x + 7919 * k, 374761393) ^ Math.imul(y + 104729 * k, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const PI2 = 2 * Math.PI, lasca = (x, y, G, k) => { const w = 0.09 / 6 * G, u = x / T * G + w * (Math.sin(PI2 * (3 * y / T + 0.13 * k)) + 0.6 * Math.sin(PI2 * (7 * y / T + 2 * x / T)) + 0.35 * Math.sin(PI2 * (13 * x / T - 5 * y / T))) * 0.5, v = y / T * G + w * (Math.sin(PI2 * (2 * x / T + 0.4)) + 0.6 * Math.sin(PI2 * (9 * x / T - 3 * y / T)) + 0.35 * Math.sin(PI2 * (11 * y / T + 6 * x / T))) * 0.5, i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9, ci = 0, cj = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = (i + a + 4 * G) % G, q = (j + b + 4 * G) % G, dx = i + a + 0.5 + 0.86 * (sorte(p, q, k) - 0.5) - u, dy = (j + b + 0.5 + 0.86 * (sorte(p, q, k + 1) - 0.5) - v) * 1.25, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; ci = p; cj = q; } else if (d < d2) d2 = d; } return [d2 - d1, sorte(ci, cj, k + 2) - 0.5, sorte(ci, cj, k + 3) - 0.5, sorte(ci, cj, k + 4)]; };
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const g = lasca(x, y, 6, 1), m = lasca(x, y, 15, 11), f = lasca(x, y, 37, 21), p = 4 * (y * T + x); co[p] = 255 * clamp(0.5 * g[3] + 0.32 * m[3] + 0.18 * f[3], 0, 1); co[p + 1] = clamp(128 + 127 * (0.95 * g[1] + 0.75 * m[1] + 0.45 * f[1]), 0, 255); co[p + 2] = clamp(128 + 127 * (0.95 * g[2] + 0.75 * m[2] + 0.45 * f[2]), 0, 255); co[p + 3] = 255 * clamp((0.80 + 0.20 * clamp(g[0] / 0.05, 0, 1)) * (0.90 + 0.10 * clamp(m[0] / 0.08, 0, 1)), 0, 1); }
    const tCo = t(co, T, THREE.RGBAFormat, true);
    // para que lado o chão está virado (r, g), quanta floresta tem em cima (b) e onde o morro acaba em ponta (a)
    const pt = pontas(), nm = new Uint8Array(N * N * 4);
    for (let j = 0, p = 0; j < N; j++) { const v = j >> 1, w = (j & 1 ? v + 1 : v - 1) & M1; for (let i = 0; i < N; i++, p++) { const u = i >> 1, x = (i & 1 ? u + 1 : u - 1) & M1; nm[4 * p] = nor[2 * p]; nm[4 * p + 1] = nor[2 * p + 1]; nm[4 * p + 2] = Math.round(mata[p] * 255 / 7); nm[4 * p + 3] = (9 * pt[v * N1 + u] + 3 * pt[v * N1 + x] + 3 * pt[w * N1 + u] + pt[w * N1 + x]) >> 4; } }
    const luz = new Uint8Array(N1 * N1 * 4);
    for (let p = 0; p < N1 * N1; p++) { luz[4 * p] = ceu[p]; luz[4 * p + 1] = 255; luz[4 * p + 2] = margem[p]; const i = p & M1, q = 2 * ((p - i) / N1) * N + 2 * i; luz[4 * p + 3] = (bosque[q] + bosque[q + 1] + bosque[q + N] + bosque[q + N + 1]) * 255 / 28; }
    // o que os lagos espelham: a altura dos morros com as árvores em cima, em pontos de 48 m. Para longe, metade dos pontos e metade de novo, puxando para o mais alto: nenhum pico some do reflexo
    const F16 = THREE.DataUtils.toHalfFloat, degraus = []; let g = new Float32Array(N1 * N1);
    for (let j = 0, p = 0; j < N1; j++) for (let i = 0; i < N1; i++, p++) { const q = 2 * j * N + 2 * i; g[p] = alto1[p] + 1.2 * (mata[q] + mata[q + 1] + mata[q + N] + mata[q + N + 1]); }
    for (let n = N1; ; n >>= 1) {
      const h = new Uint16Array(n * n); for (let p = 0; p < h.length; p++) h[p] = F16(g[p]); degraus.push({ data: h, width: n, height: n }); if (n <= 32) break;
      const m = n >> 1, w = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const p = 2 * y * n + 2 * x, a = g[p], b = g[p + 1], c = g[p + n], d = g[p + n + 1]; w[y * m + x] = 0.6 * Math.max(a, b, c, d) + 0.1 * (a + b + c + d); } g = w;
    }
    const tMo = new THREE.DataTexture(degraus[0].data, N1, N1, THREE.RedFormat, THREE.HalfFloatType); tMo.mipmaps = degraus; tMo.wrapS = tMo.wrapT = THREE.RepeatWrapping; tMo.magFilter = THREE.LinearFilter; tMo.minFilter = THREE.LinearMipmapLinearFilter; tMo.needsUpdate = true;
    return { morros: tMo, alturas: tAlt, normais: t(nm, N, THREE.RGBAFormat, true), luz: t(luz, N1, THREE.RGBAFormat, true), pedra: tPe, corte: tCo };
  }
  // A sombra das montanhas: a luz do sol "desce" de coluna em coluna, e cada morro tapa o que está atrás dele. Refeita quando o céu muda.
  function sombrear(luz, dir) {
    const emX = Math.abs(dir.x) >= Math.abs(dir.z), maiorD = emX ? dir.x : dir.z, outro = emX ? dir.z : dir.x, passo = maiorD > 0 ? 1 : -1, r = outro / Math.max(1e-5, Math.abs(maiorD));
    const cai = C1 * Math.sqrt(1 + r * r) * Math.max(0.02, dir.y) / Math.max(1e-4, Math.hypot(dir.x, dir.z)), dado = luz.image.data, onde = (a, b) => (emX ? b * N1 + a : a * N1 + b), r0 = Math.floor(r), rf = r - r0;
    let antes = new Float32Array(N1).fill(-1e6), agora = new Float32Array(N1);
    for (let v = 0; v < 2 * N1; v++) {
      const a = (passo > 0 ? -v : v) & M1;
      for (let b = 0; b < N1; b++) {
        const h = alto1[onde(a, b)], s = antes[(b + r0) & M1] * (1 - rf) + antes[(b + r0 + 1) & M1] * rf - cai;
        agora[b] = s > h ? s : h;
        if (v >= N1) { const t = clamp((s - h + 3) / 20, 0, 1); dado[4 * onde(a, b) + 1] = 255 * (1 - t * t * (3 - 2 * t)); }
      }
      const g = antes; antes = agora; agora = g;
    }
    luz.needsUpdate = true;
  }
  // As ruas são desenhadas no próprio chão, com conta de distância até a linha: nunca piscam nem flutuam. O mapa é dividido em quadros de 96 m, e
  // cada quadro sabe quais pedaços de rua passam por ele.
  function linhas(THREE) {
    const Q = 512, T = L / Q, pontos = [], celulas = new Float32Array(Q * Q * 12), quais = new Map(), casas = R.bairros.flatMap((b) => b.casas);
    R.ruas.forEach((u, n) => { let anda = 0; const v = u.pontos, tem = v.map((p, k) => { const f = v[k + 1]; if (!f) return false; const x = (p[0] + f[0]) / 2, z = (p[1] + f[1]) / 2; return casas.some((c) => Math.abs(grade(c.x - x)) < 48 && Math.abs(grade(c.z - z)) < 48); });
      // calçada só onde tem casa de bairro na beira (e sem buracos pequenos no meio)
      tem.forEach((s, k) => { if (!s && tem.slice(Math.max(0, k - 2), k).includes(true) && tem.slice(k + 1, k + 3).includes(true)) tem[k] = true; });
      u.calcada = tem; u.dados = v.map((p, k) => { const f = v[k + 1], a = anda; if (f) anda += Math.hypot(f[0] - p[0], f[1] - p[1]); return [p[0], p[1], f ? u.larg + 100 * n + (tem[k] ? 50 : 0) : 0, a]; }); });
    for (const u of R.ruas) u.pontos.forEach((p, k) => {
      const i = pontos.length, fim = u.pontos[k + 1]; pontos.push(u.dados[k]);
      if (!fim) return;
      const n = Math.ceil(Math.hypot(fim[0] - p[0], fim[1] - p[1]) / 24);
      for (let s = 0; s <= n; s++) { const x = p[0] + (fim[0] - p[0]) * s / n, z = p[1] + (fim[1] - p[1]) * s / n; for (const a of [-58, 0, 58]) for (const b of [-58, 0, 58]) { const c = (Math.floor((z + b + L / 2) / T) & (Q - 1)) * Q + (Math.floor((x + a + L / 2) / T) & (Q - 1)); const l = quais.get(c) || quais.set(c, new Set()).get(c); l.add(i); } }
    });
    let faltou = 0;
    for (const [c, l] of quais) { let k = 0, ate = -1; for (const i of [...l].sort((a, b) => a - b)) { if (i <= ate) continue; if (k > 7) { faltou++; break; } celulas[4 * (c + (k > 3 ? Q * Q : 0)) + (k++ & 3)] = i + 1; ate = i + 4; } }
    // depois das ruas: de que fazenda é cada quadro de 48 m (quatro por quadro de 96 m), a tabela das fazendas (uma linha) e os talhões (16 linhas)
    for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) celulas[4 * (2 * Q * Q + (j >> 1) * Q + (i >> 1)) + (i & 1) + 2 * (j & 1)] = idsF[j * N1 + i];
    const alturaT = Math.ceil((pontos.length + 8) / 1024) + 17, d = new Float32Array(1024 * alturaT * 4); pontos.forEach((p, i) => d.set(p, 4 * i)); const LF = R.linhaFazendas = alturaT - 17;
    for (let f = 0; f < 256; f++) { d.set(tabF.subarray(8 * f, 8 * f + 4), 4 * (LF * 1024 + f)); d.set(tabF.subarray(8 * f + 4, 8 * f + 8), 4 * (LF * 1024 + 256 + f)); } d.set(talF, 4 * (LF + 1) * 1024);
    const t = (dados, w, h) => { const x = new THREE.DataTexture(dados, w, h, THREE.RGBAFormat, THREE.FloatType); x.needsUpdate = true; return x; };
    R.quadrosCheios = faltou;
    // a rua mais perto de um ponto (até uns 58 m): metros até a beira, a direção que se afasta dela e a que distância o capim começa (depois da calçada, ou do acostamento)
    R.rua = (x, z) => {
      const l = quais.get((Math.floor((z + L / 2) / T) & (Q - 1)) * Q + (Math.floor((x + L / 2) / T) & (Q - 1))); let m = null; if (!l) return m;
      for (const i of l) { const a = pontos[i], b = pontos[i + 1], ux = grade(x - a[0]), uz = grade(z - a[1]), dx = b[0] - a[0], dz = b[1] - a[1], t = clamp((ux * dx + uz * dz) / (dx * dx + dz * dz || 1), 0, 1), px = ux - dx * t, pz = uz - dz * t, h = Math.hypot(px, pz) || 1e-6, cod = a[2] % 100, e = h - (cod % 50) / 2; if (!m || e < m[0]) m = [e, px / h, pz / h, cod >= 50 ? 2.6 : 0.5]; }
      return m;
    };
    return { celulas: t(celulas, Q, 3 * Q), pontos: t(d, 1024, alturaT) };
  }

  // ---------- a forma de um túnel: a casca por dentro (rocha cortada, um pouco irregular, sempre para fora do vão livre), o piso, e a moldura que sai do morro nas duas bocas ----------
  // simples = a versão para quando a câmera está longe: a mesma moldura, com o lado de dentro em poucos pedaços
  function formaTunel(THREE, t, simples) {
    const { per, arco, pontas } = contorno(t), a = t.larg / 2, b = t.alt - t.reta, co = Math.cos(t.giro), si = Math.sin(t.giro), meio = t.comp / 2, K = per.length;
    const pos = [], nor = [], dado = [], tipo = [], ind = [], hLuz = t.reta + b * Math.sqrt(1 - LUZ * LUZ) - 0.4;
    const ponto = (s, l, y, n, qual, arc) => { const f = clamp(s / t.comp + 0.5, 0, 1); pos.push(s * co - l * si, t.piso0 + (t.piso1 - t.piso0) * f + y, s * si + l * co); nor.push(n[0] * co - n[1] * si, n[2], n[0] * si + n[1] * co); dado.push(l, y, s, arc); tipo.push(qual, meio - Math.abs(s), a, hLuz); return pos.length / 3 - 1; };
    // por dentro (lisa onde passam as duas linhas de luz, para elas ficarem retas)
    const F = Math.max(8, Math.round((t.comp + 40) / (simples ? 70 : 8))), fora = (s, k, d) => { const u = arco[k] / arco[K - 1]; return k === 9 || k === K - 10 ? 0 : clamp(d / 14, 0, 1) * clamp(0.75 + 0.6 * Math.sin(s / 19 + 9 * u) + 0.5 * Math.sin(s / 11 - 14 * u + 1.3) + 0.4 * Math.sin(s / 5.3 + 23 * u + 2.1), 0, 1.9) * 2.1; };
    const lin = []; for (let i = 0; i <= F; i++) { const o = []; for (let k = 0; k < K; k++) { const s0 = -meio - pontas[0][k], s1 = meio + pontas[1][k], s = s0 + (s1 - s0) * i / F, d = fora(s, k, Math.min(s - s0, s1 - s)); o.push([s, per[k][0] - per[k][2] * d, per[k][1] - per[k][3] * d]); } lin.push(o); }
    const em = (i, k) => lin[clamp(i, 0, F)][clamp(k, 0, K - 1)];
    const i0 = pos.length / 3; for (let i = 0; i <= F; i++) for (let k = 0; k < K; k++) { const [s, l, y] = em(i, k), A = em(i + 1, k), B = em(i - 1, k), P = em(i, k + 1), Q = em(i, k - 1), u = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], v = [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const m = Math.hypot(...n) || 1, sinal = n[1] * per[k][2] + n[2] * per[k][3] < 0 ? -1 : 1; n = n.map((w) => w * sinal / m); ponto(s, l, y, n, 0, arco[k]); }
    for (let i = 0; i < F; i++) for (let k = 0; k < K - 1; k++) { const p = i0 + i * K + k, q = p + K; ind.push(p, q, q + 1, p, q + 1, p + 1); }
    // o piso, um dedo acima do pátio: acaba na linha entre os dois pés da moldura, e ali desce para dentro do chão
    const p0 = pos.length / 3; for (let i = 0; i <= F; i++) for (const k of [0, K - 1]) { const ponta = i === 0 || i === F, s = em(i, k)[0]; ponto(ponta ? s + (i ? 0.3 : -0.3) : s, Math.sign(per[k][0]) * (ponta ? a + 0.5 : a + ESP - 0.1), 0.12, [0, 0, 1], 1, 0); } for (let i = 0; i < F; i++) { const p = p0 + 2 * i; ind.push(p, p + 1, p + 3, p, p + 3, p + 2); }
    for (const i of [0, F]) { const p = p0 + 2 * i, q = pos.length / 3; for (const k of [0, K - 1]) { const [s] = em(i, k); ponto(s + (i ? 0.3 : -0.3), Math.sign(per[k][0]) * (a + 0.5), -8, [0, 0, 1], 1, 0); } if (i) ind.push(p, p + 1, q + 1, p, q + 1, q); else ind.push(p, q + 1, p + 1, p, q, q + 1); }
    // a moldura: a frente da casca e o lado de fora dela, que entra no morro
    for (const q of [0, 1]) {
      const ld = q ? 1 : -1, e = pontas[q], r0 = pos.length / 3; for (let k = 0; k < K; k++) { const [l, y, nx, ny] = per[k]; ponto(ld * (meio + e[k]), l, y, [ld, 0, 0], 2, arco[k]); ponto(ld * (meio + e[k]), l - nx * ESP, y - ny * ESP, [ld, 0, 0], 2, arco[k]); }
      const f0 = pos.length / 3; for (const w of [0, 40, 140]) for (let k = 0; k < K; k++) { const [l, y, nx, ny] = per[k]; ponto(ld * (meio + e[k] - w), l - nx * ESP, y - ny * ESP, [0, -nx, -ny], 2, arco[k]); }
      const face = (i, j, k, l) => (q ? ind.push(i, k, j, i, l, k) : ind.push(i, j, k, i, k, l)); for (let k = 0; k < K - 1; k++) { const p = r0 + 2 * k; face(p, p + 2, p + 3, p + 1); for (const w of [0, 1]) { const g = f0 + w * K + k; face(g, g + 1, g + 1 + K, g + K); } }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('dado', new THREE.Float32BufferAttribute(dado, 4)); geo.setAttribute('tipo', new THREE.Float32BufferAttribute(tipo, 4));
    geo.setIndex(ind); geo.computeBoundingSphere(); return geo;
  }
  // ---------- o desenho do chão ----------
  const GLSL_ALTURA = `
    uniform highp sampler2D alturas;
    const float LADO = ${L}.0;
    float ponto(ivec2 q) { vec2 c = texelFetch(alturas, q & ${M}, 0).rg; return floor(c.r * 255.0 + c.g * 65280.0 + 0.5) * ${UN}; }
    float mono(float a, float b, float c, float d, float t) {
      float e = b - a, f = c - b, g = d - c, m = e * f > 0.0 ? 2.0 * e * f / (e + f) : 0.0, n = f * g > 0.0 ? 2.0 * f * g / (f + g) : 0.0;
      return b + t * (m + t * (3.0 * f - 2.0 * m - n + t * (m + n - 2.0 * f)));
    }
    float linhaDe(ivec2 q, float t) { return mono(ponto(q + ivec2(-1, 0)), ponto(q), ponto(q + ivec2(1, 0)), ponto(q + ivec2(2, 0)), t); }
    uniform sampler2D normais;
    uniform sampler2D pedraTex;
    float quantoPedra(vec2 n) { return ${FORCA}.0 * smoothstep(0.42, 1.20, sqrt(dot(n, n) / max(0.03, 1.0 - dot(n, n)))); }
    // a altura do ponto p num nível de detalhe (0 = 6 m, 1 = 12 m, 2 = 24 m, 3 = 48 m...)
    float alturaEm(vec2 p, float k) {
      vec2 u = (p + LADO * 0.5) / ${C}.0 - 0.5, i = floor(u + 0.001), t = u - i; ivec2 q = ivec2(i);
      float h;
      if (k > 2.5) { int l = int(k + 0.5) - 2; vec2 c = texelFetch(alturas, (q & ${M}) >> l, l).rg; h = floor(c.r * 255.0 + c.g * 65280.0 + 0.5) * ${UN}; }
      else if (k > 1.5) h = ponto(q);
      else h = mono(linhaDe(q + ivec2(0, -1), t.x), linhaDe(q, t.x), linhaDe(q + ivec2(0, 1), t.x), linhaDe(q + ivec2(0, 2), t.x), t.y);
      float w = k < 1.5 ? 1.0 : k < 2.5 ? 0.7 : k < 3.5 ? 0.25 : 0.0;
      if (w > 0.0) { float f = quantoPedra((textureLod(normais, p / LADO + 0.5, 0.0).rg * 255.0 - 128.0) / 127.0); if (f > 0.0) h += w * f * (textureLod(pedraTex, (p + LADO * 0.5) / ${PEDRA}.0, 0.0).r * 255.0 - 128.0) / 100.0; }
      return h;
        }`;
  // ---------- os solos ----------
  // As figuras são nossas, feitas no chat da vegetação (gramado, capim seco, pedra, folhas secas, mata, areia, terra, asfalto e concreto), com as medidas de lá. Aqui elas vão numa pilha
  // só: a placa de vídeo do celular lê poucas figuras por vez, e a pilha inteira conta como uma.
  const SOLOS = ['chao_verde', 'chao_seco', 'solo_rocha', 'solo_folhas', 'solo_mata', 'solo_areia', 'solo_terra', 'solo_asfalto', 'solo_concreto', 'copas_pinho', 'copas_folha'];
  const MEDIAS = [[89, 106.1, 51], [126, 123.9, 71.9], [122, 116, 106], [104, 80, 56], [74, 92, 42], [205, 182, 142], [128, 94, 66], [88, 88, 90], [166, 163, 156]].map((c) => c.map((v) => v / 255));
  R.mediasSolo = MEDIAS;
  const COPA_FOLHA = [0.205, 0.290, 0.105];                                                     // a cor média das copas dos bosques (sai de estudio/junta.py)
  const COPA = [0.098, 0.150, 0.098];                                                           // a floresta vista de longe: a cor média das copas (sai de ferramentas/foto_mata.ts)
  R.carregarSolos = async (THREE, lado = 512) => {
    const tela = document.createElement('canvas'), n = SOLOS.length, dado = new Uint8Array(lado * lado * 4 * n); tela.width = tela.height = lado;
    const lapis = tela.getContext('2d', { willReadFrequently: true });
    const figuras = await Promise.all(SOLOS.map((s) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('texturas/' + s)); i.src = PASTA + 'texturas/' + s + (lado > 512 || s.startsWith('copas') ? '' : '_peq') + '.webp?' + V; })));
    figuras.forEach((f, k) => { lapis.drawImage(f, 0, 0, lado, lado); dado.set(lapis.getImageData(0, 0, lado, lado).data, k * lado * lado * 4); });
    const t = new THREE.DataArrayTexture(dado, lado, lado, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  // quatro sorteios macios numa figura só (cada mancha tem 16 pontos): de longe a própria placa de vídeo mistura tudo e as manchas somem, sem piscar
  function ruido(THREE) {
    const T = 256, d = new Uint8Array(T * T * 4), sorte = (x, y, k) => { let h = Math.imul(x + 7919 * k, 374761393) ^ Math.imul(y + 104729 * k, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const uma = (x, y, G, k) => { const u = x / T * G, v = y / T * G, i = Math.floor(u), j = Math.floor(v), m = (t) => t * t * t * (t * (6 * t - 15) + 10), s = m(u - i), t = m(v - j), p = (a, b) => sorte((i + a) % G, (j + b) % G, k); return (p(0, 0) * (1 - s) + p(1, 0) * s) * (1 - t) + (p(0, 1) * (1 - s) + p(1, 1) * s) * t; };
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) for (let k = 0; k < 4; k++) d[4 * (y * T + x) + k] = 255 * clamp(0.5 + (0.78 * (uma(x, y, 16, k) - 0.5) + 0.36 * (uma(x, y, 37, k + 9) - 0.5)) * 1.15, 0, 1);
    const t = new THREE.DataTexture(d, T, T, THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  const n4 = (v) => v.toFixed(4), corGLSL = (c) => 'vec3(' + c.map(n4) + ')';
  const GLSL_SOLOS = `
    uniform mediump sampler2DArray solos;
    uniform sampler2D ruido;
    uniform vec3 copa;
    const float COPAS_P = 9.0, COPAS_F = 10.0;
    const float VERDE = 0.0, SECO = 1.0, PEDRA = 2.0, FOLHAS = 3.0, MATO = 4.0, AREIA = 5.0, TERRA = 6.0, ASFALTO = 7.0, CONCRETO = 8.0;
    const vec3 M_VERDE = ${corGLSL(MEDIAS[0])}, M_SECO = ${corGLSL(MEDIAS[1])}, M_PEDRA = ${corGLSL(MEDIAS[2])}, M_AREIA = ${corGLSL(MEDIAS[5])}, M_TERRA = ${corGLSL(MEDIAS[6])}, M_ASFALTO = ${corGLSL(MEDIAS[7])}, M_CONCRETO = ${corGLSL(MEDIAS[8])};
    const mat2 VIRA = mat2(0.8, 0.6, -0.6, 0.8), VOLTA = mat2(0.6, -0.8, 0.8, 0.6);
    // (o tamanho do ponto da tela vai junto em cada leitura: assim ela pode ficar dentro de um "se" sem deixar riscos)
    vec3 le(float k, vec2 u, vec2 dx, vec2 dy) { return textureGrad(solos, vec3(u, k), dx, dy).rgb; }
    vec4 manchas(vec2 u, vec2 dx, vec2 dy) { return textureGrad(ruido, u, dx, dy) - 0.5; }
    float sorteia(ivec2 q) { uvec2 u = uvec2(q) * uvec2(1597334673u, 3812015801u); uint n = (u.x ^ u.y) * 1597334673u; return float((n ^ (n >> 15)) >> 8) / 16777216.0; }
    // duas leituras em pedaços diferentes da figura, trocadas aos poucos: ela nunca cai duas vezes igual
    vec3 semRepetir(float k, vec2 u, vec2 dx, vec2 dy, float n) {
      float l = n * 7.0, i = floor(l), f = l - i; ivec2 q = ivec2(int(i), 3);
      vec3 a = le(k, u + vec2(sorteia(q), sorteia(q + ivec2(0, 5))), dx, dy), b = le(k, u + vec2(sorteia(q + ivec2(1, 0)), sorteia(q + ivec2(1, 5))), dx, dy);
      return mix(a, b, smoothstep(0.30, 0.70, f + 0.8 * (b.g - a.g)));
    }
    // A mata vista de longe: o quadrado de 153,6 m de copas. Quanto mais longe, maior ele é lido, e duas medidas se misturam aos poucos: a mata nunca vira um verde liso. Devolve para que lado a copa
    // cai (x, z, de -1 a 1) e quanto ela é clara (meio = 0,5). w: metros por ponto da tela
    vec3 copas(float k, vec2 p, vec2 gx, vec2 gy, float w) {
      float o = max(log2(w / 1.7), 0.0), i = floor(o), f = smoothstep(0.15, 0.85, o - i), e = 1.0 / (153.6 * exp2(i)), par = 1.0 - mod(i, 2.0); mat2 A = par > 0.5 ? mat2(1.0) : VIRA, B = par > 0.5 ? VIRA : mat2(1.0);
      vec3 a = le(k, A * p * e, A * gx * e, A * gy * e), b = le(k, B * p * e * 0.5, B * gx * e * 0.5, B * gy * e * 0.5); a.xy = (a.xy * 2.0 - 1.0) * A; b.xy = (b.xy * 2.0 - 1.0) * B; return mix(a, b, f);
    }
    float cabe(float t, float w) { return 1.0 - smoothstep(0.18, 0.55, w / t); }
    // um risco de meia largura h, visto por um ponto da tela que cobre w metros: nem serrilha de perto, nem pisca de longe
    float risco(float d, float h, float w) { return clamp((min(d + 0.5 * w, h) - max(d - 0.5 * w, -h)) / w, 0.0, 1.0); }
    float tracos(float u, float T, float P, float w) { return risco(abs(fract(u / P + 0.5) - 0.5) * P, T * 0.5, w); }
    // a grama: verde e, em manchas, meio seca (as mesmas medidas do gramado aprovado: 3,0 m e 3,6 m por figura). seca: puxa para o capim seco, como nas pastagens do alto
    vec3 gramado(vec2 p, vec2 gx, vec2 gy, float dist, float seca, vec4 g0, vec4 g1, vec4 g2) {
      float n = seca + 0.40 * g0.x + 0.26 * g1.x + 0.16 * g2.x;
      if (dist < 3200.0) {
        vec3 a = le(SECO, VIRA * p / 71.0 + 0.31, VIRA * gx / 71.0, VIRA * gy / 71.0), b = le(SECO, VOLTA * p / 29.0 + 0.67, VOLTA * gx / 29.0, VOLTA * gy / 29.0);
        n += 3.4 * (a.r - a.g - 0.008) + 2.4 * (b.r - b.g - 0.008);
      }
      float s = smoothstep(-0.02, 0.21, n);
      vec3 c = mix(M_VERDE, M_SECO, s * 0.85);
      if (dist < 1250.0) {
        float q = clamp(0.5 + g2.w * 1.2 + 0.5 * g2.z, 0.0, 0.999);
        vec3 v = M_VERDE, k = M_SECO;
        if (s < 0.97) v = semRepetir(VERDE, p / 3.0, gx / 3.0, gy / 3.0, q);
        if (s > 0.03) k = semRepetir(SECO, VIRA * p / 3.6, VIRA * gx / 3.6, VIRA * gy / 3.6, 0.999 - q);
        vec3 d = mix(v, k, smoothstep(0.18, 0.82, s + 0.7 * (k.g - M_SECO.g + M_VERDE.g - v.g) * smoothstep(0.0, 0.15, s)) * 0.95);
        // a mesma foto bem maior: as touceiras ainda aparecem de longe
        float g = dot(le(SECO, VOLTA * p / 15.7, VOLTA * gx / 15.7, VOLTA * gy / 15.7), vec3(1.0)) / dot(M_SECO, vec3(1.0)) - 1.0;
        c = mix(d, c, smoothstep(1000.0, 1250.0, dist)) * (1.0 + g * (0.20 + 0.45 * smoothstep(10.0, 50.0, dist)) * (1.0 - smoothstep(1000.0, 1250.0, dist)));
      }
      return c * (1.0 + 0.20 * g0.y + 0.17 * g1.y + 0.15 * g2.y) * (vec3(1.0) + vec3(0.16, 0.03, -0.05) * (g0.y + g1.y - 0.6 * g2.y));
    }
    // a pedra: a figura pelos lados que mais aparecem (não estica no paredão), em três tamanhos, cada um na sua distância: de perto as rachaduras, de longe as fendas da montanha
    vec3 rochedo(vec3 q, vec3 b, float m, vec3 gx, vec3 gy) {
      vec3 c = vec3(0.0);
      if (b.y > 0.0) c += le(PEDRA, q.xz / m, gx.xz / m, gy.xz / m) * b.y;
      if (b.x > 0.0) c += le(PEDRA, q.zy / m + 0.37, gx.zy / m, gy.zy / m) * b.x;
      if (b.z > 0.0) c += le(PEDRA, q.xy / m + 0.71, gx.xy / m, gy.xy / m) * b.z;
      return c / M_PEDRA;
    }`;
  R.criar = (o) => {
    const CID = o.cidade || null; if (CID && !R.ruas.includes(CID.estradas[0])) R.ruas.push(...CID.estradas);          // a cidade (cidade.js): ruas, lotes e pistas pintados no chão, e as estradas que ligam tudo
    if (CID) R.urbe = CID;
    const { THREE, uniSombra, GLSL_SOMBRA, solos, corSol, solDir } = o, RR = o.detalhe || (o.leve ? 80 : 112), A = RR / 2 + 1.45 * GRADE, FAIXA = RR - A, tex = texturas(THREE), rua = linhas(THREE), grupo = new THREE.Group();
    // um ladrilho só, repetido em volta da câmera: pequeno e detalhado perto, grande e simples longe
    const geo = new THREE.InstancedBufferGeometry(), pos = [], ind = [], G1 = GRADE + 1, MAX = 3000;
    for (let j = 0; j < G1; j++) for (let i = 0; i < G1; i++) pos.push(i, 0, j);
    for (let j = 0; j < GRADE; j++) for (let i = 0; i < GRADE; i++) { const a = j * G1 + i, b = a + 1, c = a + G1, d = c + 1; ind.push(a, c, d, a, d, b); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ind);
    const lugar = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); lugar.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('lugar', lugar);
    const uniforms = Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), uniSombra, {
      alturas: { value: tex.alturas }, normais: { value: tex.normais }, pedraTex: { value: tex.pedra }, corteTex: { value: tex.corte }, luzRelevo: { value: tex.luz }, ruaCel: { value: rua.celulas }, ruaPts: { value: rua.pontos }, solos: { value: solos }, ruido: { value: ruido(THREE) }, copa: { value: new THREE.Vector3(...(o.copa || COPA)) }, olho: { value: new THREE.Vector3() },
      solDir: { value: solDir }, corSol: { value: corSol }, cidade: { value: new THREE.Vector2(R.cidade.lx / 2, R.cidade.lz / 2) },
    });
    // a água dos lagos usa as ondas, o céu e as luzes do mar do jogo (o.agua = uniIlha)
    const mar = o.agua || {}, doMar = (k, v) => mar[k] || { value: v };
    Object.assign(uniforms, { morros: { value: tex.morros }, tempo: { value: 0 }, ondas: doMar('ondas', null), ceuPeq: doMar('ceuPeq', null), temCeu: doMar('temCeu', 0), corte: doMar('corte', 0.5625), mare: doMar('mare', 1), luzSol: doMar('luzSol', 1), luzCeuF: doMar('luzCeuF', 1), solCor: doMar('corSol', new THREE.Color(1, 1, 1)), corCeu: doMar('corCeu', new THREE.Color(1, 1, 1)) });
    for (const k of ['horizonte', 'ar']) if (THREE.UniformsLib.fog[k]) uniforms[k] = THREE.UniformsLib.fog[k];           // (as mesmas listas, não uma cópia)
    // onde o chão abre para o túnel aparecer (só o material dos ladrilhos das bocas faz esta conta)
    if (CID) Object.assign(uniforms, CID.uniforms(THREE));
    const NT = R.tuneis.length, V4 = (f) => ({ value: R.tuneis.map((t) => new THREE.Vector4(...f(t))) }); if (NT) Object.assign(uniforms, { tunA: V4((t) => [t.x, t.z, Math.cos(t.giro), Math.sin(t.giro)]), tunB: V4((t) => [t.larg / 2, t.alt - t.reta, t.reta, 0]), tunC: V4((t) => [t.piso0, t.piso1, t.comp, 0]), tunD: V4((t) => [0, 1].flatMap((q) => { const p = contorno(t).pontas[q]; return [t.comp / 2 + p[0], t.comp / 2 + p[p.length - 1]]; })) });
    const GLSL_FURO = `
        uniform vec4 tunA[${NT || 1}]; uniform vec4 tunB[${NT || 1}]; uniform vec4 tunC[${NT || 1}]; uniform vec4 tunD[${NT || 1}];
        // 0 = chão normal; 1 = dentro do vão ou debaixo do piso (abre); 2 = no morro em cima do túnel (ali não se pinta rua)
        int noVao(vec3 P) {
          for (int i = 0; i < ${NT || 1}; i++) {
            vec2 u = P.xz - tunA[i].xy; u -= LADO * floor(u / LADO + 0.5);
            float s = dot(u, tunA[i].zw), l = dot(u, vec2(-tunA[i].w, tunA[i].z)), f = clamp(l / tunB[i].x * 0.5 + 0.5, 0.0, 1.0), q = l / (tunB[i].x + ${(ESP - 0.4).toFixed(1)});
            if (s < mix(tunD[i].z, tunD[i].w, f) && s > -mix(tunD[i].x, tunD[i].y, f) && abs(q) < 1.0) {
              float y = P.y - mix(tunC[i].x, tunC[i].y, clamp(s / tunC[i].z + 0.5, 0.0, 1.0));
              if (y < 0.6) return abs(l) < tunB[i].x + 0.3 && y > -7.0 ? 1 : 0;
              return y < tunB[i].z + (tunB[i].y + ${(ESP - 0.4).toFixed(1)}) * sqrt(1.0 - q * q) ? 1 : 2;
            }
          }
          return 0;
        }`;
    const material = (furo, cidade) => new THREE.ShaderMaterial({
      uniforms, fog: true, defines: { ...(furo ? { FURO: 1 } : {}), ...(cidade && CID ? { CIDADE: 1 } : {}) },
      vertexShader: `
        attribute vec4 lugar;                       // canto noroeste (x, z), nível (o quadradinho tem 6 m vezes 2 elevado a ele), distância em que começa a virar o nível seguinte
        uniform vec3 olho;
        varying highp vec3 vP;
        #include <fog_pars_vertex>
        ${GLSL_ALTURA}
        void main() {
          float k = lugar.z, s = ${S0}.0 * exp2(k), d = length(vec3(lugar.x + position.x * s - olho.x, olho.y, lugar.y + position.z * s - olho.z));
          vec2 g = position.xz, impar = mod(g, 2.0), a = lugar.xy + g * s;
          // os pontos do meio escorregam para o vizinho aos poucos: um tamanho vira o outro sem degrau, sem fresta e sem nada "nascer"
          float m = lugar.w < 0.0 ? 0.0 : clamp((d - lugar.w) / (s * ${FAIXA.toFixed(2)}), 0.0, 1.0); if (lugar.w < 0.0) a += (g / ${(GRADE / 2).toFixed(1)} - 1.0) * min(d, 3000.0) * 0.0015;
          vec3 P = vec3(a.x, lugar.w < 0.0 ? 0.0 : alturaEm(a, k), a.y);
          if (m > 0.0) { vec2 b = a - impar * s; P = mix(P, vec3(b.x, alturaEm(b, k + 1.0), b.y), m); }
          vP = P;
          vec4 mvPosition = viewMatrix * vec4(P, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        varying highp vec3 vP;
        uniform sampler2D normais;
        uniform sampler2D luzRelevo;
        uniform sampler2D pedraTex;
        uniform highp sampler2D ruaCel;
        uniform highp sampler2D ruaPts;
        uniform vec3 solDir;
        uniform vec3 corSol;
        uniform vec2 cidade;
        const float LADO = ${L}.0;
        #include <fog_pars_fragment>
        ${GLSL_SOMBRA}
        ${GLSL_SOLOS}
        #ifdef FURO
        ${GLSL_FURO}
        #endif
        #ifdef CIDADE
        ${CID ? CID.glsl : ''}
        #endif
        // a rua mais perto. beira: metros até a beira dela (negativo = em cima); lado: a direção que a atravessa; meia: a meia largura; anda: metros desde o começo dela; outra: até a beira de
        // outra rua (nos cruzamentos a pintura do meio para); calcada: 1 onde tem casa de bairro
        struct Rua { float beira; vec2 lado; float meia; float anda; float outra; float calcada; };
        Rua ateRua(vec2 p) {
          ivec2 c = ivec2(mod(p + LADO * 0.5, LADO) / ${(L / 512).toFixed(1)}); vec4 k = texelFetch(ruaCel, c, 0);
          Rua m = Rua(1e5, vec2(1.0, 0.0), 3.5, 0.0, 1e5, 0.0); float qual = -1.0;
          for (int a = 0; a < 8; a++) {
            if (a == 4) k = texelFetch(ruaCel, c + ivec2(0, 512), 0);
            int i = int(k[a & 3] + 0.5) - 1;
            if (i < 0) break;
            vec4 A = texelFetch(ruaPts, ivec2(i & 1023, i >> 10), 0);
            for (int b = 1; b <= 5; b++) {
              int j = i + b; vec4 B = texelFetch(ruaPts, ivec2(j & 1023, j >> 10), 0);
              if (A.z > 0.0) {
                float id = floor(A.z / 100.0), cod = A.z - 100.0 * id, cal = step(50.0, cod), meia = (cod - 50.0 * cal) * 0.5;
                vec2 u = p - A.xy; u -= LADO * floor(u / LADO + 0.5);
                vec2 d = B.xy - A.xy; float q = max(dot(d, d), 0.01), t = clamp(dot(u, d) / q, 0.0, 1.0), l = sqrt(q), e = length(u - d * t) - meia;
                if (e < m.beira) { if (id != qual) m.outra = m.beira; qual = id; m.beira = e; m.lado = vec2(-d.y, d.x) / l; m.meia = meia; m.anda = A.w + t * l; m.calcada = cal; }
                else if (id != qual) m.outra = min(m.outra, e);
              }
              A = B;
            }
          }
          return m;
        }
        // ---------- as lavouras: a mesma conta do RELEVO.talhao ----------
        float pacote(int f, int k) { int q = f * 256 + k; return floor(texelFetch(ruaPts, ivec2((q >> 2) & 1023, ${R.linhaFazendas + 1} + (q >> 12)), 0)[q & 3] + 0.5); }
        // o tipo do talhão do ponto (0 = nenhum). m: metros dentro dele (de lado e ao longo); tam: as medidas dele; eixo: a direção "de lado"
        float talhao(vec2 p, out vec2 m, out vec2 tam, out float cod, out vec2 eixo) {
          vec2 g = mod(p + LADO * 0.5, LADO); ivec2 c = ivec2(g / 96.0), s = ivec2(mod(g, 96.0) / 48.0); int f = int(texelFetch(ruaCel, c + ivec2(0, 1024), 0)[s.x + 2 * s.y] + 0.5);
          m = tam = vec2(1.0); cod = 0.0; eixo = vec2(1.0, 0.0); if (f == 0) return 0.0;
          vec4 A = texelFetch(ruaPts, ivec2(f, ${R.linhaFazendas}), 0), B = texelFetch(ruaPts, ivec2(f + 256, ${R.linhaFazendas}), 0); vec2 d = p - A.xy; d -= LADO * floor(d / LADO + 0.5); eixo = A.zw; tam = B.xy;
          vec2 u = vec2(dot(d, A.zw), dot(d, vec2(-A.w, A.z))); float i = floor(u.x / tam.x); if (i < 0.0 || i > 15.0) return 0.0;
          float w = u.y / tam.y + floor(pacote(f, int(i)) / 4096.0) / 256.0, j = floor(w); if (j < 0.0 || j > 15.0) return 0.0;
          cod = pacote(f, int(i + 16.0 * j)); m = vec2(u.x - i * tam.x, (w - j) * tam.y); return mod(cod, 16.0);
        }
        // a cor da lavoura: fileiras no sentido do comprimento, o rastro do trator a cada 28 m, a estradinha de terra entre as faixas e o capim nas pontas
        vec3 lavoura(float tipo, vec2 m, vec2 tam, float cod, vec2 eixo, vec2 gx, vec2 gy, float dist, vec4 g1, vec4 g2, vec4 g3) {
          vec2 lx = vec2(dot(gx, eixo), dot(gx, vec2(-eixo.y, eixo.x))), ly = vec2(dot(gy, eixo), dot(gy, vec2(-eixo.y, eixo.x))), w = max(abs(lx) + abs(ly), 0.01); float s0 = mod(floor(cod / 16.0), 16.0) / 15.0 - 0.5, perto = 1.0 - smoothstep(1000.0, 1250.0, dist);
          vec3 c = tipo < 1.5 ? vec3(0.300, 0.425, 0.160) : tipo < 2.5 ? vec3(0.340, 0.410, 0.180) : tipo < 3.5 ? vec3(0.745, 0.625, 0.360) : tipo < 4.5 ? vec3(0.200, 0.285, 0.120) : tipo < 5.5 ? vec3(0.450, 0.300, 0.205) : tipo < 6.5 ? M_VERDE * 1.10 : vec3(0.650, 0.560, 0.385), terra = M_TERRA * vec3(0.98, 0.93, 0.88);
          vec4 r = manchas(vec2(m.x / 31.0, m.y / 480.0) + 7.0 * s0, vec2(lx.x / 31.0, lx.y / 480.0), vec2(ly.x / 31.0, ly.y / 480.0));          // (manchas compridas, no sentido em que a máquina anda)
          c *= (1.0 + 0.26 * s0) * (1.0 + 0.30 * r.x + 0.16 * g2.x) * (vec3(1.0) + vec3(0.10, 0.02, -0.06) * (2.0 * s0 + 2.0 * r.y));
          float fila = 0.5 + 0.5 * cos(6.2831853 * m.x / (tipo < 1.5 ? 0.5 : tipo < 2.5 ? 0.9 : tipo < 3.5 ? 0.4 : tipo < 4.5 ? 3.6 : 1.4)), T = tipo < 1.5 ? 0.5 : tipo < 2.5 ? 0.9 : tipo < 3.5 ? 0.4 : tipo < 4.5 ? 3.6 : 1.4, ve = cabe(T, w.x);
          if (tipo < 6.5 || tipo > 6.6) {
            if (tipo > 3.5 && tipo < 4.5) c = mix(terra * 0.92, c * mix(0.75, 1.15, fila), mix(0.62, smoothstep(0.22, 0.52, fila), ve));          // (café: moitas em linha, com a terra no meio)
            else if (tipo < 2.5) c = mix(c, mix(terra * 0.70, c * 1.10, smoothstep(0.05, 0.45, fila)), ve);
            else if (tipo < 6.0) c *= 1.0 + (tipo < 3.5 ? 0.10 : 0.26) * (fila - 0.5) * ve;
            if (tipo < 3.5) { float q = abs(abs(fract(m.x / 28.0) - 0.5) * 28.0 - 1.0); c = mix(c, mix(terra, c, 0.45), risco(q, 0.28, w.x) * smoothstep(9.0, 14.0, min(m.y, tam.y - m.y))); }
          }
          if (perto > 0.0 && tipo < 5.9) { float k = tipo < 2.5 ? MATO : tipo < 3.5 ? SECO : tipo < 4.5 ? MATO : TERRA, e = tipo < 2.5 ? 5.0 : tipo < 3.5 ? 2.2 : tipo < 4.5 ? 6.0 : 2.6; vec3 a = le(k, vec2(m.y, m.x) / e, lx.yx / e, ly.yx / e); c *= mix(1.0, clamp(dot(a, vec3(0.3333)) / (k < 1.5 ? 0.425 : k < 4.5 ? 0.272 : 0.376), 0.45, 1.7), 0.80 * perto); }
          // as beiradas
          vec2 b = min(m, tam - m); float estrada = risco(b.x, 2.2, w.x), capim = 1.0 - smoothstep(3.0 - 0.5 * w.x, 3.0 + 0.5 * w.x + 0.8, b.x + 0.6 * g3.x); capim = max(capim, 1.0 - smoothstep(1.4 - 0.5 * w.y, 1.4 + 0.5 * w.y + 0.6, b.y + 0.5 * g3.y));
          c = mix(c, mix(M_VERDE, M_SECO, 0.45) * (1.0 + 0.2 * g2.y), capim * 0.9);
          vec3 t = terra * 1.22 * (1.0 + 0.10 * g3.z); t = mix(t, mix(M_VERDE, M_SECO, 0.6), 0.55 * risco(b.x, 0.45, w.x)); c = mix(c, t, estrada);          // (duas marcas de roda, com capim no meio)
          // a sombra e as folhas embaixo da cerca viva
          float viva = max(step(256.0, mod(cod, 512.0)) * (1.0 - smoothstep(5.0, 8.0, abs(m.x - 7.0))), step(512.0, mod(cod, 1024.0)) * (1.0 - smoothstep(5.0, 8.0, abs(m.y - 6.0)))); c = mix(c, vec3(${COPA_FOLHA.map((v) => (v * 0.62).toFixed(3)).join(", ")}), viva * clamp(0.42 + 1.1 * g3.x + 0.6 * g2.w, 0.10, 0.80));
          return c;
        }
        // ---------- a água dos lagos: a mesma conta do mar e do rio do jogo (ondas que andam, céu espelhado, brilho do sol, água rasa na beira), mais as montanhas e a mata espelhadas ----------
        uniform sampler2D ondas; uniform sampler2D ceuPeq; uniform highp sampler2D morros;
        uniform float tempo; uniform float mare; uniform float temCeu; uniform float corte; uniform float luzSol; uniform float luzCeuF; uniform vec3 solCor; uniform vec3 corCeu;
        vec2 incl = vec2(0.0);       // inclinação da água no ponto
        float aspero = 0.0;          // a inclinação das ondas que não dá para ver daqui
        // soma uma camada de ondas: quadro de "lado" metros, girado "ang", andando "vel" m/s, com inclinação média "forca"
        float camada(vec2 p, vec2 gx, vec2 gy, float lado, float ang, float vel, float forca) {
          float c = cos(ang), s = sin(ang), k = 3.2 * forca; mat2 m = mat2(c, -s, s, c);
          vec4 t = textureGrad(ondas, (m * p - vec2(vel * tempo, 0.0)) / lado, m * gx / lado, m * gy / lado); vec2 g = (t.rg * 2.0 - 1.0) * k;
          incl += vec2(g.x * c - g.y * s, g.x * s + g.y * c); aspero += max(t.a * k * k - dot(g, g), 0.0); return t.b;
        }
        // dentro: metros da margem para dentro; sol: quanto sol bate ali; aberto: quanto céu o lugar enxerga; leito: a areia do fundo, já com luz. Devolve a cor na tela
        vec3 aguaDoLago(vec3 P, vec2 gx, vec2 gy, float dentro, float larg, float dist, float sol, float aberto, vec4 g0, vec4 g1, vec3 leito) {
          vec3 v = (cameraPosition - P) / dist; vec2 p = P.xz;
          // o vento arrepia uns pedaços do lago e deixa outros quase um espelho; perto da margem a água é mais calma
          float vento = mix(0.60, 1.35, smoothstep(-0.16, 0.20, g0.z + 0.55 * g1.x)) * (0.50 + 0.50 * smoothstep(0.0, 70.0, dentro)) * (0.55 + 0.45 * mare), f3 = 0.030 * vento;
          float perto = 1.0 - smoothstep(250.0, 1500.0, dist), m2 = 0.5, m3 = 0.5, f1 = 0.014 * vento, f2 = 0.027 * vento;
          // (de longe as ondas viram um brilho liso: senão o quadro delas, que se repete, aparece para quem voa alto)
          aspero += 2.0 * (f1 * f1 + f2 * f2) * (1.0 - perto * perto);
          if (perto > 0.0) { camada(p, gx, gy, 173.0, 0.35, 4.2, f1 * perto); m2 = camada(p, gx, gy, 47.0, 0.95, 2.5, f2 * perto); }
          if (dist < 900.0) m3 = camada(p, gx, gy, 13.0, 0.10, 1.4, f3); else aspero += 2.0 * f3 * f3;
          float var = aspero + 0.0006 + 0.0022 * vento, sig = sqrt(var), prof = dentro * 0.2;
          vec3 n = normalize(vec3(-incl.x, 1.0, -incl.y)), r = reflect(-v, n);
          r.y = abs(r.y) + sig * 0.55 * (1.0 - v.y); r = normalize(r);
          float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0 * exp(-2.69 * sig)) / (1.0 + 22.7 * pow(sig, 1.5));
          vec3 ceuR = corHorizonte(r);
          if (temCeu > 0.5) { float a = asin(clamp(r.y, 0.0, 1.0)) * 0.31830989 + 0.5; ceuR = textureLod(ceuPeq, vec2(atan(r.z, r.x) * 0.15915494 + 0.5, max((a - 1.0 + corte) / corte, 0.01)), clamp(log2(1.0 + sig * 60.0), 0.0, 4.5)).rgb; }
          ceuR = pow(ceuR, vec3(2.2));
          // as montanhas e a mata da beira: anda pelo caminho do reflexo e vê em que morro ele bate
          if (fres > 0.03) {
            float t = 40.0, resta = 1.0, onde = 0.0, b = 0.030 + 1.7 * sig;
            for (int i = 0; i < 12; i++) {
              float h = textureLod(morros, (p + r.xz * t) / LADO + 0.5, max(log2(t) - 8.5, 0.0)).r - P.y, k = smoothstep(-b, b, h / t - r.y) * smoothstep(1.0, 9.0, h);
              onde += resta * k * t; resta *= 1.0 - k; t *= 1.66;
            }
            float tapa = 1.0 - resta;
            if (tapa > 0.004) {
              onde /= tapa; vec2 u = (p + r.xz * onde) / LADO + 0.5; vec4 a = textureLod(normais, u, 3.0), l = textureLod(luzRelevo, u, 2.0); vec2 e = (a.rg * 255.0 - 128.0) / 127.0; vec3 N = vec3(e.x, sqrt(max(0.03, 1.0 - dot(e, e))), e.y);
              vec3 c = mix(mix(M_VERDE, M_PEDRA, smoothstep(0.10, 0.34, 1.0 - N.y)), copa * 0.95, smoothstep(0.10, 0.62, a.b)), s = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite);
              c *= (s * (0.20 + 1.02 * l.r) + (1.0 - s) * corSol * (max(dot(N, solDir), 0.0) / max(solDir.y, 0.30) * l.g)) * luzChao;
              ceuR = mix(ceuR, pow(mix(c, corHorizonte(r), smoothstep(fogNear, fogFar, dist + onde)), vec3(2.2)), tapa * smoothstep(0.03, 0.05, fres));
            }
          }
          vec3 luz = corCeu * luzCeuF * 0.62 * (0.45 + 0.55 * min(aberto, 1.0)) + solCor * luzSol * max(solDir.y, 0.0) * 0.55 * sol;
          float raso = 1.0 - smoothstep(0.5, 24.0, prof);
          vec3 cor = mix(vec3(0.0050, 0.030, 0.049), vec3(0.018, 0.150, 0.150), raso * raso) * luz;
          // na beira se vê a areia do fundo, que some logo
          cor = mix(cor, pow(leito, vec3(2.2)) * vec3(0.62, 0.90, 0.86), exp(-prof * 0.85));
          cor = mix(cor, ceuR * mix(0.78, 1.0, sol), fres);
          // brilho do sol: quantas ondinhas estão viradas do jeito certo para mandar o sol para a câmera
          vec3 meio = normalize(v + solDir); vec2 falta = -meio.xz / max(meio.y, 0.05) - incl; float faisca = exp(-0.5 * dot(falta, falta) / var) / (6.2832 * var);
          faisca *= (0.02 + 0.98 * pow(1.0 - clamp(dot(v, meio), 0.0, 1.0), 5.0)) / (4.0 * pow(max(meio.y, 0.2), 4.0) * max(v.y, 0.12));
          cor += solCor * luzSol * min(faisca * 0.55, 6.0) * sol * step(0.0, solDir.y);
          // a marolinha na margem: um fio fino e claro que vai e vem, falhado
          if (dist < 400.0 && dentro < 4.0) { float torta = sin(0.21 * p.x + 0.8 * sin(0.13 * p.y)) + sin(0.17 * p.y + 0.9 * sin(0.11 * p.x)); cor = mix(cor, vec3(0.80, 0.84, 0.86) * luz, 0.30 * risco(dentro - 0.8 - 0.30 * sin(tempo * 0.8 + 1.7 * torta), 0.07 + 0.05 * torta, max(larg, 0.05)) * smoothstep(-0.9, 0.8, torta) * (1.0 - smoothstep(150.0, 400.0, dist))); }
          cor += clarao(P) * (0.025 + 0.16 * m3 * m3);
          return linearToOutputTexel(vec4(cor, 1.0)).rgb;
        }
        void main() {
          vec4 nm = texture2D(normais, vP.xz / LADO + 0.5, 0.7); vec3 gx3 = dFdx(vP), gy3 = dFdy(vP);
          vec2 uv = vP.xz / LADO + 0.5, n = (nm.rg * 255.0 - 128.0) / 127.0, gx = gx3.xz, gy = gy3.xz, wd = abs(gx) + abs(gy);
          vec4 q = texture2D(luzRelevo, uv);
          vec3 N = normalize(vec3(n.x, sqrt(max(0.03, 1.0 - dot(n, n))), n.y));
          float dist = distance(cameraPosition, vP), w = max(wd.x, wd.y), sulco = 1.0, pe = length(n);          // pe = quanto a encosta está em pé (0 = plano, 1 = parede)
          float forca = ${FORCA}.0 * smoothstep(0.42, 1.20, sqrt(dot(n, n) / max(0.03, 1.0 - dot(n, n))));
          if (forca > 0.0) {
            vec2 pp = vP.xz + LADO * 0.5; vec4 g = texture2D(pedraTex, pp / ${PEDRA}.0);
            vec2 inc = (g.yz * 255.0 - 128.0) / 1270.0 * forca;
            sulco = mix(1.0, clamp(g.a * 1.275, 0.35, 1.25), 0.55 * forca / ${FORCA}.0);
            if (dist < 1500.0) { float f2 = (1.0 - smoothstep(700.0, 1500.0, dist)) * forca / ${FORCA}.0, lado = smoothstep(0.62, 0.84, pe); vec3 des = vec3(0.0); float ao = 0.0;
              if (lado < 1.0) { vec4 g2 = texture2D(pedraTex, mat2(0.8, 0.6, -0.6, 0.8) * pp / 263.0); vec2 i2 = mat2(0.8, -0.6, 0.6, 0.8) * (g2.yz * 255.0 - 128.0) / 1270.0 * 9.0; des += (1.0 - lado) * vec3(i2.x, 0.0, i2.y) * N.y; ao += (1.0 - lado) * g2.a; }
              if (lado > 0.0) { float x = smoothstep(0.40, 0.60, abs(n.x) / (abs(n.x) + abs(n.y) + 1e-4)); vec4 g3 = texture2D(pedraTex, vP.zy / 263.0), g4 = texture2D(pedraTex, vP.xy / 263.0 + 0.4); vec2 i3 = (g3.yz * 255.0 - 128.0) / 1270.0 * 11.0 * x * lado, i4 = (g4.yz * 255.0 - 128.0) / 1270.0 * 11.0 * (1.0 - x) * lado; des += vec3(i4.x, i3.y + i4.y, i3.x); ao += lado * mix(g4.a, g3.a, x); }
              N -= des * f2; sulco *= mix(1.0, clamp(ao * 1.275, 0.4, 1.2), 0.45 * f2); }
            N = normalize(vec3(N.x - inc.x * N.y, N.y, N.z - inc.y * N.y));
          }
          float mato = nm.b, lagoM = (q.b * 255.0 - 128.0) * 1.5, larguraM = max(fwidth(lagoM), 0.01), wl = clamp(0.6 * larguraM, 0.3, 150.0), agua = smoothstep(-wl, wl, lagoM);
          bool seco = agua < 1.0 || lagoM < 26.0, urb = false;          // (embaixo da água funda não se desenha gramado nem se procura rua; na cidade também não: o chão dela é outro)
          vec2 c = vP.xz - LADO * floor(vP.xz / LADO + 0.5);
          #ifdef CIDADE
          urb = ehCidade(c); if (urb) { seco = false; mato = 0.0; }
          #endif
          vec2 p = vP.xz;
          vec4 g0 = manchas(VOLTA * p / 9800.0 + 0.13, VOLTA * gx / 9800.0, VOLTA * gy / 9800.0), g1 = manchas(VIRA * p / 1552.0 + 0.31, VIRA * gx / 1552.0, VIRA * gy / 1552.0), g2 = vec4(0.0), g3 = vec4(0.0);
          if (dist < 5000.0) g2 = manchas(p / 149.0 + 0.57, gx / 149.0, gy / 149.0);
          if (dist < 1250.0) g3 = (1.0 - smoothstep(1000.0, 1250.0, dist)) * manchas(VOLTA * p / 41.0 + 0.77, VOLTA * gx / 41.0, VOLTA * gy / 41.0);
          // onde o morro é íngreme aparece a pedra; quanto mais alto, menos grama segura
          float borra = clamp(w / 170.0, 0.0, 0.32);          // (onde um ponto da tela pega muito chão, as beiradas da pedra e da mata são mais macias: senão cintilam)
          float pedregoso = smoothstep(0.20 - 0.5 * borra, 0.33 + 0.7 * borra, max(1.0 - mix(N.y, sqrt(max(0.03, 1.0 - dot(n, n))), 0.8 * smoothstep(400.0, 1600.0, dist)), nm.a * 1.06) + 0.05 * smoothstep(1100.0, 2300.0, vP.y) + 0.10 * g1.z + 0.07 * g2.z) * (1.0 - 0.85 * mato), coado = 1.0;
          vec3 cor = vec3(0.0); float mataLonge = 0.0, bosq = urb ? 0.0 : q.a * (1.0 - smoothstep(0.25, 0.6, mato)), campo = 0.0, w2 = sqrt(max(length(gx) * length(gy), 1e-6)); vec2 mC = vec2(0.0), tC = vec2(1.0), eC = vec2(1.0, 0.0); float cC = 0.0;
          if (seco && mato < 0.5 && pe < 0.4) campo = talhao(p, mC, tC, cC, eC);
          if (campo > 0.5) bosq = 0.0;
          if (seco && pedregoso < 0.99 && campo < 0.5 && (dist < 760.0 || max(mato, bosq) < 0.80)) {
            cor = gramado(p, gx, gy, dist, 0.16 * smoothstep(500.0, 1900.0, vP.y) - 0.02, g0, g1, g2);
            // pedaços de terra à mostra no meio do pasto
            float t = smoothstep(0.17, 0.36, 0.72 * g1.w + 0.55 * g2.x + 0.16 * g3.w - 0.05 * g0.w) * (1.0 - smoothstep(0.10, 0.30, bosq)) * (1.0 - smoothstep(700.0, 1200.0, vP.y));
            if (t > 0.01) { vec3 b = M_TERRA; if (dist < 1250.0) b = mix(semRepetir(TERRA, p / 2.6, gx / 2.6, gy / 2.6, clamp(0.5 + g2.w * 1.2, 0.0, 0.999)), b, smoothstep(1000.0, 1250.0, dist)); cor = mix(cor, b * vec3(1.02, 1.10, 1.12) * (1.0 + 0.22 * g2.y + 0.12 * g3.y), (0.62 + 0.5 * g3.x) * t); }
          }
          if (pedregoso > 0.01) {
            vec3 b = vec3(abs(n.x), sqrt(max(0.03, 1.0 - dot(n, n))), abs(n.y)); b *= b; b *= b; b = max(b / (b.x + b.y + b.z) - 0.10, 0.0); b /= b.x + b.y + b.z;
            vec3 r = M_PEDRA * (1.0 + 0.26 * g1.w + 0.22 * g2.w) * mix(vec3(1.0), vec3(1.06, 1.0, 0.92), clamp(0.5 + 1.6 * g0.z, 0.0, 1.0));
            float k1 = 1.0 - smoothstep(700.0, 1100.0, dist), km = smoothstep(70.0, 220.0, dist) * (1.0 - smoothstep(700.0, 1500.0, dist)), k2 = smoothstep(25.0, 140.0, dist) * (1.0 - smoothstep(1500.0, 3200.0, dist)), k3 = smoothstep(400.0, 1500.0, dist) * (1.0 - smoothstep(11000.0, 19000.0, dist));
            if (dist < 45.0) r *= mix(vec3(1.0), rochedo(vP + 3.1, b, 1.7, gx3, gy3), 0.55 * (1.0 - smoothstep(14.0, 45.0, dist)));
            if (k1 > 0.0) { float m = mix(1.0, 1.7, smoothstep(30.0, 90.0, dist)); r *= mix(vec3(1.0), rochedo(vP, b, 8.5, gx3 * m, gy3 * m), k1); }
            if (km > 0.0) { vec3 e = max(abs(gx3), vec3(0.10)) * 1.2; r *= mix(vec3(1.0), rochedo(vP * vec3(1.0, 0.62, 1.0) + 5.0, b, 19.0, e, e.zxy), 0.48 * km); }
            if (k2 > 0.0) { vec3 e = max(abs(gx3), vec3(0.62)) * 1.6; r *= mix(vec3(1.0), rochedo(vP * vec3(1.0, 0.55, 1.0) + 11.0, b, 41.0, e, e.zxy), 0.75 * k2); }
            if (k3 > 0.0) { vec3 e = max(abs(gx3), vec3(6.5)) * 1.6; r *= mix(vec3(1.0), rochedo(vP * vec3(1.0, 0.5, 1.0) + 47.0, b, 290.0, e, e.zxy), 0.80 * k3); }
            // de longe: os riscos que a água deixa descendo o paredão e as camadas deitadas da pedra
            float kl = smoothstep(90.0, 320.0, dist) * (1.0 - smoothstep(6000.0, 12000.0, dist));
            if (kl > 0.0) {
              vec2 e = vec2(1.0 / 78.0, 1.0 / 360.0), torce = vec2(0.16 * g2.w, 0.55 * g2.y); float d = 0.0;          // (torcido, para as manchas não ficarem em fileiras)
              if (b.x > 0.0) d += b.x * manchas(vP.zy * e + torce + 0.2, gx3.zy * e, gy3.zy * e).x;
              if (b.z > 0.0) d += b.z * manchas(vP.xy * e + torce + 0.6, gx3.xy * e, gy3.xy * e).x;
              vec2 k = vec2(1.0 / 1300.0, 1.0 / 150.0), u = vec2(vP.x + vP.z, vP.y + 60.0 * g1.x + 42.0 * g2.z), ux = vec2(gx3.x + gx3.z, gx3.y), uy = vec2(gy3.x + gy3.z, gy3.y);
              r *= 1.0 + kl * (0.72 * d + 0.36 * (1.0 - b.y) * manchas(u * k, ux * k, uy * k).z);
            }
            cor = mix(cor, r, pedregoso);
          }
          // a floresta: por baixo das árvores, folhas secas e mato; de longe, a cor das copas. O sol chega ao chão só em pingos, e a mata faz sombra no gramado do lado
          if (campo > 0.5) { cor = mix(lavoura(campo, mC, tC, cC, eC, gx, gy, dist, g1, g2, g3), vec3(0.42, 0.40, 0.21), smoothstep(45.0, 150.0, w)); mato = 0.0; }
          float arv = max(mato, bosq);
          if (arv > 0.01) {
            bool folha = bosq > mato;
            float longe = smoothstep(420.0, 1000.0, dist), cobre = smoothstep(mix(0.10, 0.33 - borra, longe), mix(0.55, 0.45 + borra, longe), arv + (0.35 + 0.30 * longe) * g2.y + 0.20 * g3.y);          // (de longe a beirada é recortada, como a das árvores)
            // de longe, as copas vistas de cima: cada uma com o lado do sol e o da sombra; nos bosques, umas mais amarelas e outras mais escuras
            vec3 f = (folha ? ${corGLSL(COPA_FOLHA)} * (vec3(0.94, 0.98, 1.0) + vec3(0.34, 0.16, 0.10) * (g2.z + 0.7 * g1.z)) : copa * 1.12) * (1.0 + 0.30 * g1.y + 0.30 * g2.x);
            if (longe > 0.0) { vec3 t = copas(folha ? COPAS_F : COPAS_P, p, gx, gy, w2); f *= mix(1.0, folha ? 0.42 + 1.16 * t.z : 2.0 * t.z, longe); N = normalize(N + vec3(t.x, 0.0, t.y) * (0.85 * longe * cobre)); }
            if (longe < 1.0) { float s = clamp(0.5 + g2.w * 1.2 + 0.5 * g2.z, 0.0, 0.999), qual = clamp(mix(0.62, 0.98, smoothstep(25.0, 80.0, dist)) + 1.1 * g3.x + 1.4 * g2.x, 0.0, 1.0);          /* (a mata alta tapa o chão: de longe ele é verde) */ vec3 a = vec3(0.0), b = vec3(0.0); if (qual < 1.0) a = semRepetir(FOLHAS, p / 2.2, gx / 2.2, gy / 2.2, s); if (qual > 0.0) b = semRepetir(MATO, VIRA * p / 8.0, VIRA * gx / 8.0, VIRA * gy / 8.0, s); f = mix(mix(a, mix(b, vec3(dot(b, vec3(0.333))), 0.18), qual) * (1.0 + 0.24 * g3.z), f, longe); }
            cor = mix(cor, f, cobre); mataLonge = cobre * longe; coado = mix(1.0, mix(0.30 + 0.55 * smoothstep(0.02, 0.20, g3.w + 0.4 * g2.y), 1.0, longe), cobre);
          }
          if (dist < 7000.0 && arv < 0.98) { vec2 s = -solDir.xz / max(solDir.y, 0.30) / LADO; vec2 onde = p / LADO + 0.5; float m = max(max(texture2D(normais, onde - s * 16.0, 0.0).b, texture2D(normais, onde - s * 38.0, 0.0).b * 0.9), 0.85 * texture2D(luzRelevo, onde - s * 9.0, 0.0).a); coado *= 1.0 - 0.72 * smoothstep(0.12, 0.62, m) * (1.0 - arv) * (1.0 - smoothstep(4500.0, 7000.0, dist)); }
          // areia na beira dos lagos, onde ela é baixa
          // (de longe a faixa de areia é mais fina que um ponto da tela: conta quanto dela cabe no ponto, senão vira uma linha de contas)
          if (lagoM > -22.0 - larguraM && lagoM < 26.0 + larguraM) { float s = mix(smoothstep(-14.0, -8.5, lagoM + 9.0 * g2.x + 4.0 * g3.x), clamp((min(lagoM + 0.5 * larguraM, 0.0) - max(lagoM - 0.5 * larguraM, -11.0)) / larguraM, 0.0, 1.0), smoothstep(2.5, 7.0, larguraM)) * (1.0 - smoothstep(0.16, 0.34, pe)); if (s > 0.0) { vec3 a = M_AREIA; if (dist < 1250.0) a = mix(semRepetir(AREIA, p / 1.7, gx / 1.7, gy / 1.7, clamp(0.5 + g2.w * 1.2, 0.0, 0.999)), a, smoothstep(1000.0, 1250.0, dist)); cor = mix(cor, a * (1.0 + 0.14 * g2.x + 0.12 * g3.y) * mix(0.62, 1.0, smoothstep(0.0, -5.0, lagoM)), s); } }
          // as ruas (também nunca mais finas que um ponto da tela)
          Rua rr = Rua(1e5, vec2(1.0, 0.0), 3.5, 0.0, 1e5, 0.0); if (seco) rr = ateRua(c); float r = rr.beira, wr = clamp(abs(dot(rr.lado, gx)) + abs(dot(rr.lado, gy)), 0.02, w), folga = max(0.0, 0.6 * wr - 3.5);
          #ifdef FURO
            int vao = noVao(vP); if (vao == 2) r = 1e4;
          #endif
          float naRua = (1.0 - smoothstep(-0.5 * wr, 0.5 * wr + 0.05, r - folga)) * (1.0 - smoothstep(46.0, 64.0, w)) * (1.0 - smoothstep(6000.0, 10000.0, dist) * (1.0 - smoothstep(0.25, 0.5, abs(cameraPosition.y - vP.y) / dist)));
          vec3 pista = M_ASFALTO * 1.14;
          if (dist < 1100.0 && r < 6.0) {
            vec2 longo = vec2(rr.lado.y, -rr.lado.x); float wu = max(abs(dot(longo, gx)) + abs(dot(longo, gy)), 1e-3), a = r + rr.meia, perto = 1.0 - smoothstep(1000.0, 1250.0, dist), s0 = clamp(0.5 + g2.w * 1.2, 0.0, 0.999);
            vec2 pr = vec2(rr.anda, a);
            if (rr.calcada < 0.5) {           // na estrada, um acostamento de terra batida
              float t = (1.0 - smoothstep(0.5, 1.5, r + 1.5 * g3.x + 0.8 * g2.y)) * (1.0 - smoothstep(500.0, 1100.0, dist)); if (t > 0.0) { vec3 b = M_TERRA; if (perto > 0.0) b = mix(b, semRepetir(TERRA, p / 2.6, gx / 2.6, gy / 2.6, s0), perto); cor = mix(cor, b * (1.0 + 0.20 * g3.y), t * 0.92); }
            } else if (r > -0.5) {            // no bairro, a sarjeta e a guia de concreto e a calçada em placas de 1,20 m
              float t = 1.0 - smoothstep(-0.5 * wr, 0.5 * wr, r - 2.5), junta = max(risco(abs(fract(rr.anda / 1.2) - 0.5) * 1.2, 0.012, wu), risco(abs(fract((r - 0.15) / 1.175 + 0.5) - 0.5) * 1.175, 0.012, wr)) * step(0.3, r), guia = 1.0 - smoothstep(0.15 - 0.5 * wr, 0.15 + 0.5 * wr, r);
              if (t > 0.0) { vec3 b = M_CONCRETO; if (perto > 0.0) b = mix(b, semRepetir(CONCRETO, p / 2.0, gx / 2.0, gy / 2.0, s0), perto); cor = mix(cor, b * (1.0 - 0.45 * junta) * (1.0 + 0.05 * guia) * (1.0 + 0.10 * g3.y) * (1.0 - 0.35 * risco(abs(r - 0.02), 0.05, wr)), t); }
            }
            if (naRua > 0.0) {
              if (perto > 0.0) pista = mix(pista, semRepetir(ASFALTO, p / 1.35, gx / 1.35, gy / 1.35, s0) * 1.14, perto);
              pista *= 1.0 + 0.05 * g2.x + 0.10 * g1.x;
              if (rr.meia > 3.0) {
                // onde os pneus passam o asfalto é mais liso e claro, no meio da faixa pinga óleo; no meio da rua, traços amarelos de 2 m a cada 6 m
                float v = abs(a - 1.75), k = abs(v - 0.85); pista *= 1.0 + (0.055 * smoothstep(0.42, 0.10, k) - 0.075 * smoothstep(0.55, 0.0, v)) * cabe(0.8, wr);
                float tinta = risco(a, 0.05, wr) * tracos(rr.anda, 2.0, 6.0, wu) * smoothstep(-0.2, 0.8, rr.outra); pista = mix(pista, vec3(0.84, 0.64, 0.15), tinta * 0.86);
              }
              if (rr.calcada > 0.5) pista = mix(pista, M_CONCRETO * 0.86, clamp((r + 0.30) / wr + 0.5, 0.0, 1.0));
            }
          }
          cor = mix(cor, pista, naRua);
          coado = mix(coado, 1.0, 0.4 * naRua);
          float duro = naRua, poste = 0.0;
          #ifdef CIDADE
          { vec3 cc = cor; float so = 1.0, du = 0.0, k = cidadeEm(c, gx, gy, dist, g0, g1, g2, g3, cc, so, poste, du); if (k > 0.0) { cor = mix(cor, cc, k); coado = mix(coado, so, k); duro = mix(duro, du, k); mataLonge *= 1.0 - k; N = mix(N, vec3(0.0, 1.0, 0.0), k); sulco = mix(sulco, 1.0, k); }
            if (!urb) { k = pistasDeCaca(c, gx, gy, dist, g1, g2, g3, cor, poste); duro = max(duro, k); coado = mix(coado, 1.0, k); } }
          #endif
          // a luz: o sol conforme a inclinação, a sombra das montanhas e das nuvens, e o céu que cada lugar enxerga
          float alto = max(solDir.y, 0.30), direto = max(dot(N, solDir), 0.0) / alto, aberto = q.r * 1.275 * sulco, ceuL = 0.20 + 0.80 * aberto; direto = mix(direto, 0.34 + max(dot(N, solDir), 0.0), mataLonge);
          vec3 sombraM = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite);              // (na montanha, a sombra é mais funda que a dos prédios na rua)
          float solP = solNoPonto(vP); vec3 luz = sombraM * ceuL + (1.0 - sombraM) * corSol * (direto * q.g * mix(1.0, sulco, 0.5) * coado * solP);
          vec3 chao = cor * mix(luz, vec3(dot(luz * luzChao, vec3(0.299, 0.587, 0.114))) / max(luzChao, vec3(0.05)), 0.65 * duro);
          gl_FragColor = vec4(chao * luzChao + cor * (clarao(vP) * 0.55 + noite * poste * vec3(1.0, 0.70, 0.40) * 0.95), 1.0);
          if (agua > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, aguaDoLago(vP, gx, gy, max(lagoM, 0.0), larguraM, dist, q.g * coado * solP, aberto, g0, g1, gl_FragColor.rgb), agua);
          #include <fog_fragment>
          #ifdef FURO
          if (vao == 1) discard;
          #endif
        }`,
    });
    const mat = material(false), malha = new THREE.Mesh(geo, mat); malha.frustumCulled = false; malha.renderOrder = 0.2; grupo.add(malha);
    const geoF = new THREE.InstancedBufferGeometry(), lugarF = new THREE.InstancedBufferAttribute(new Float32Array(600 * 4), 4); lugarF.setUsage(THREE.DynamicDrawUsage); geoF.setAttribute('position', geo.getAttribute('position')); geoF.setIndex(geo.getIndex()); geoF.setAttribute('lugar', lugarF);
    const malhaF = new THREE.Mesh(geoF, NT ? material(true, true) : mat); malhaF.frustumCulled = false; malhaF.renderOrder = 0.2; malhaF.visible = false; grupo.add(malhaF);
    // os ladrilhos que encostam na cidade ou nas pistas têm o material deles: o resto do mapa não paga essa conta
    const geoC = new THREE.InstancedBufferGeometry(), lugarC = new THREE.InstancedBufferAttribute(new Float32Array((CID ? MAX : 1) * 4), 4); lugarC.setUsage(THREE.DynamicDrawUsage); geoC.setAttribute('position', geo.getAttribute('position')); geoC.setIndex(geo.getIndex()); geoC.setAttribute('lugar', lugarC);
    const malhaC = new THREE.Mesh(geoC, CID ? material(false, true) : mat); malhaC.frustumCulled = false; malhaC.renderOrder = 0.2; malhaC.visible = false; if (CID) grupo.add(malhaC);
    const bocas = R.tuneis.flatMap((t) => [-1, 1].map((q) => ({ x: t.x + q * Math.cos(t.giro) * t.comp / 2, z: t.z + q * Math.sin(t.giro) * t.comp / 2, raio: t.larg / 2 + 150, ve: true })));

    // ---------- os túneis por dentro: rocha cortada, piso com a estrada no meio e duas linhas de luz no teto ----------
    const matTunel = (t) => new THREE.ShaderMaterial({
      uniforms: Object.assign({}, uniforms, { eixo: { value: new THREE.Vector2(Math.cos(t.giro), Math.sin(t.giro)) } }), fog: true,
      vertexShader: `
        attribute vec4 dado;                        // de lado, altura acima do piso, ao longo, ao longo do contorno (m)
        attribute vec4 tipo;                        // 0 rocha, 1 piso, 2 moldura; metros até a boca; meia largura; altura das luzes
        varying highp vec3 vP; varying vec3 vN; varying highp vec4 vD; varying highp vec4 vT;
        #include <fog_pars_vertex>
        void main() {
          vP = (modelMatrix * vec4(position, 1.0)).xyz; vN = normal; vD = dado; vT = tipo;
          vec4 mvPosition = viewMatrix * vec4(vP, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        varying highp vec3 vP; varying vec3 vN; varying highp vec4 vD; varying highp vec4 vT;
        uniform sampler2D luzRelevo; uniform sampler2D pedraTex; uniform sampler2D corteTex; uniform vec3 solDir; uniform vec3 corSol; uniform vec2 eixo;
        const float LADO = ${L}.0;
        #include <fog_pars_fragment>
        ${GLSL_SOMBRA}
        void main() {
          vec3 N = normalize(vN), cor, luz = vec3(0.0), A = vec3(eixo.x, 0.0, eixo.y), B = vec3(-eixo.y, 0.0, eixo.x);
          vec2 m = vT.x > 0.5 && vT.x < 1.5 ? vD.zx : vD.zw;
          vec2 mc = m * vec2(0.62, 1.0); float perto = 1.0 - smoothstep(50.0, 420.0, distance(cameraPosition, vP));
          vec4 g = texture2D(pedraTex, m / 83.0), g2 = texture2D(corteTex, mc / 31.0), g3 = texture2D(corteTex, mat2(0.8, 0.6, -0.6, 0.8) * mc / 13.7 + 0.37);
          if (vT.x < 1.5) {
            bool piso = vT.x > 0.5; vec3 T = piso ? B : normalize(cross(N, A));
            vec2 inc = piso ? (g3.yz - 0.502) * 0.12 : ((g.yz * 255.0 - 128.0) / 1270.0 * 5.0 + (g2.yz - 0.502) * 1.05 + (g3.yz - 0.502) * 0.50) * mix(0.42, 1.0, perto);
            N = normalize(N - A * inc.x - T * inc.y);
            float fenda = clamp(g.a * 1.275, 0.5, 1.15) * g2.a * mix(1.0, g3.a, 0.5);
            cor = piso ? vec3(0.330, 0.320, 0.300) * (0.94 + 0.06 * g3.a) * (0.9 + 0.2 * g.r) : vec3(0.385, 0.372, 0.350) * (0.50 + 0.50 * fenda) * (0.90 + 0.12 * g2.r + 0.08 * g3.r);
            float w = fwidth(vD.x), rua = abs(vD.x) - 3.5 - max(0.0, 0.6 * w - 3.5); if (piso) cor = mix(cor, vec3(0.40, 0.40, 0.41), 1.0 - smoothstep(-0.5 * w, 0.5 * w + 0.05, rua));
            // as duas linhas de luz, compridas como o túnel: acendem sem piscar quando o caça passa
            vec2 n2 = vec2(dot(N, B), N.y); float e = 0.0; for (int k = -1; k <= 1; k += 2) { vec2 d = vec2(float(k) * ${LUZ.toFixed(5)} * vT.z, vT.w) - vD.xy; float r = length(d); e += max(0.0, 0.26 + 0.74 * dot(n2, d / max(r, 1.0))) / max(r, 0.42 * vT.z); }
            luz = vec3(1.0, 0.965, 0.91) * e * vT.z * 0.62;
            // o dia que entra pelas bocas
            luz += luzChao * 0.85 * exp(-max(vT.y, 0.0) / 60.0);
            cor *= luz;
            if (!piso) { float f = abs(abs(vD.x) - ${LUZ.toFixed(5)} * vT.z), meia = max(0.50, 0.6 * w); cor = mix(cor, vec3(0.80, 0.77, 0.70), (1.0 - smoothstep(meia - 0.3 * w, meia + 0.3 * w + 0.1, f)) * step(vT.w - 4.0, vD.y) * smoothstep(-1.0, 3.0, vT.y)); }
            gl_FragColor = vec4(cor + cor * clarao(vP), 1.0);
          } else {
            // a moldura, do lado de fora, com a mesma luz do morro
            vec4 q = texture2D(luzRelevo, vP.xz / LADO + 0.5); cor = vec3(0.47, 0.46, 0.44) * (0.92 + 0.16 * (g3.r - 0.5));
            vec3 s = sombraCor * sqrt(sombraCor); luz = mix(s, vec3(dot(s, vec3(0.333))), 0.5) * (0.80 + 0.35 * N.y) + vec3(0.06, 0.056, 0.05) + (1.0 - s) * corSol * (max(dot(N, solDir), 0.0) / max(solDir.y, 0.30) * q.g * solNoPonto(vP));
            gl_FragColor = vec4(cor * luz * luzChao + cor * clarao(vP) * 0.55, 1.0);
          }
          #include <fog_fragment>
        }`,
    });
    const tuneis = R.tuneis.map((t) => { const perto = formaTunel(THREE, t), longe = formaTunel(THREE, t, true), o = new THREE.Mesh(longe, matTunel(t)); o.userData = { t, perto, longe }; grupo.add(o); return o; });

    // ---------- quais ladrilhos desenhar ----------
    const TAM = Array.from({ length: NIVEIS }, (_, k) => GRADE * S0 * (1 << k)), DOIS = [...TAM, ...TAM], filas = DOIS.map(() => []), filasF = DOIS.map(() => []), filasC = DOIS.map(() => []), T = { cx: 0, cy: 0, cz: 0, alcance: 0, planos: null };
    const naTela = (x0, y0, z0, x1, y1, z1) => { for (const p of T.planos) { const n = p.normal; if (n.x * (n.x > 0 ? x1 : x0) + n.y * (n.y > 0 ? y1 : y0) + n.z * (n.z > 0 ? z1 : z0) + p.constant < 0) return false; } return true; };
    function visita(k, i, j) {
      const t = TAM[k], x0 = ORG + i * t, z0 = ORG + j * t, dx = Math.max(x0 - T.cx, 0, T.cx - x0 - t), dz = Math.max(z0 - T.cz, 0, T.cz - z0 - t), d = Math.sqrt(dx * dx + dz * dz + T.cy * T.cy);
      if (d > T.alcance) return;
      const g = k < 2 ? 2 : k, m = (N / GRADE >> (g - 2)) - 1, q = ((j >> (g - k)) & m) * (m + 1) + ((i >> (g - k)) & m);
      if (!naTela(x0, menor[g][q] - 42, z0, x0 + t, maior[g][q] + 42, z0 + t)) return;                 // (42 m: a pedra de perto e as cristas de longe passam um pouco da conta)
      const liso = maior[g][q] === 0 && menor[g][q] === 0 && (k < 5 || d > 1600);          // (tudo na altura 0: de perto, ladrilhos de até 768 m; de longe, o maior que couber)
      if (k > 0 && !liso && d < RR * S0 * (1 << (k - 1))) { visita(k - 1, 2 * i, 2 * j); visita(k - 1, 2 * i + 1, 2 * j); visita(k - 1, 2 * i, 2 * j + 1); visita(k - 1, 2 * i + 1, 2 * j + 1); }
      else { let f = filas; for (const b of bocas) if (b.ve && Math.abs(grade(b.x - x0 - t / 2)) < t / 2 + b.raio && Math.abs(grade(b.z - z0 - t / 2)) < t / 2 + b.raio) { f = filasF; break; } if (CID && f === filas && CID.toca(x0, z0, t)) f = filasC; f[liso ? k + NIVEIS : k].push(x0, z0); }
    }

    // ---------- as casas: por enquanto, caixas pretas do tamanho de casas de verdade ----------
    const todas = [...R.bairros, ...R.sitios].flatMap((b) => b.casas), caixa = new THREE.BoxGeometry(1, 1, 1); caixa.translate(0, 0.5, 0);
    const casas = new THREE.InstancedMesh(caixa, new THREE.MeshLambertMaterial({ color: 0x030303 }), Math.max(1, todas.length)), M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EY = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    casas.frustumCulled = false; casas.castShadow = true; casas.count = 0; if (!CID) grupo.add(casas);
    for (const c of todas) { const co = Math.cos(c.giro), si = Math.sin(c.giro); let lo = 1e9, hi = -1e9; for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) { const x = a * c.comprimento, z = b * c.largura, h = R.altura(c.x + x * co - z * si, c.z + x * si + z * co); lo = Math.min(lo, h); hi = Math.max(hi, h); } c.base = lo - 6; c.topo = (lo + hi) / 2 + c.altura; }
    let ondeCasas = null;
    function porCasas(cx, cz) {
      if (ondeCasas && Math.hypot(ondeCasas.x - cx, ondeCasas.z - cz) < 500) return;
      ondeCasas = { x: cx, z: cz }; let n = 0;
      for (const c of todas) { const x = cx + grade(c.x - cx), z = cz + grade(c.z - cz); if (Math.hypot(x - cx, z - cz) > 11000) continue; casas.setMatrixAt(n++, M4.compose(P3.set(x, c.base, z), QT.setFromAxisAngle(EY, -c.giro), S3.set(c.comprimento, c.topo - c.base, c.largura))); }
      casas.count = n; casas.instanceMatrix.needsUpdate = true;
    }

    const solFeito = new THREE.Vector3();
    const eu = {
      grupo, malha, malhaF, malhaC, tuneis, casas, material: mat, luz: tex.luz, uniforms, quantos: 0, alcance: 46000,
      sol(dir) { if (solFeito.distanceToSquared(dir) < 1e-7) return false; solFeito.copy(dir); sombrear(tex.luz, dir); return true; },
      atualizar(camera, vista, dt) {
        const p = camera.position;
        uniforms.tempo.value = (uniforms.tempo.value + Math.min(dt || 0, 0.05)) % 7200;          // as ondas dos lagos (na pausa, com dt = 0, elas param)
        // bem acima de todas as montanhas da volta, o detalhe fino não aparece: a conta começa mais longe
        const u = (p.x - ORG) / 768 - 0.5, v = (p.z - ORG) / 768 - 0.5, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, h = (a, b) => teto[(b & 63) * 64 + (a & 63)];
        const quer = Math.max(0, p.y - ((h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t));
        T.cy = Math.abs(quer - T.cy) > 3000 ? quer : T.cy + (quer - T.cy) * (1 - Math.exp(-(dt || 0.016) * 1.6));
        T.cx = p.x; T.cz = p.z; T.alcance = eu.alcance; T.planos = vista.planes;
        // os túneis: por dentro com todos os detalhes só de perto; muito longe, somem junto com o buraco deles
        tuneis.forEach((o, i) => { const { t, perto, longe } = o.userData, x = grade(t.x - p.x), z = grade(t.z - p.z), co = Math.cos(t.giro), si = Math.sin(t.giro), s = Math.max(0, Math.abs(x * co + z * si) - t.comp / 2), d = Math.hypot(s, z * co - x * si, p.y - t.piso0); o.position.set(p.x + x, 0, p.z + z); o.visible = bocas[2 * i].ve = bocas[2 * i + 1].ve = d < 16000; o.geometry = d < 2200 ? perto : longe; });
        for (const f of filas) f.length = 0; for (const f of filasF) f.length = 0; for (const f of filasC) f.length = 0;
        const topo = NIVEIS - 1, tt = TAM[topo], a0 = Math.floor((p.x - eu.alcance - ORG) / tt), a1 = Math.floor((p.x + eu.alcance - ORG) / tt), b0 = Math.floor((p.z - eu.alcance - ORG) / tt), b1 = Math.floor((p.z + eu.alcance - ORG) / tt);
        for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) visita(topo, a, b);
        const poe = (filas, lugar, geo, max) => {
          let n = 0; const d = lugar.array;
          filas.forEach((f, e) => { const liso = e >= NIVEIS, k = liso ? e - NIVEIS : e, sz = S0 * (1 << k); for (let q = 0; q < f.length && n < max; q += 2, n++) { d[4 * n] = f[q]; d[4 * n + 1] = f[q + 1]; d[4 * n + 2] = k; d[4 * n + 3] = liso ? -1 : k === topo ? 1e9 : sz * A; } });
          geo.instanceCount = n; lugar.updateRange.count = n * 4; lugar.needsUpdate = true; return n;
        };
        eu.quantos = poe(filas, lugar, geo, MAX); const nF = poe(filasF, lugarF, geoF, 600); malhaF.visible = nF > 0; eu.quantos += nF; if (CID) { const nC = poe(filasC, lugarC, geoC, MAX); malhaC.visible = nC > 0; eu.quantos += nC; }
        uniforms.olho.value.set(p.x, T.cy, p.z);
        if (!CID) porCasas(p.x, p.z);
      },
    };
    return eu;
  };
  return R;
})();
