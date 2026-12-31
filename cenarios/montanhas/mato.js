// O que cresce no chão do mapa novo, só perto da câmera: a mata alta embaixo das árvores (touceiras, samambaias, arbustos, folhas largas e hastes, até uns 3,6 m) e o capim em pé dos pastos.
// As plantas são as do chat da vegetação (solos.js.txt e grama.js.txt), nossas, com as mesmas medidas; aqui elas acompanham o morro. Cada quadra tem sempre as mesmas plantas, no mesmo lugar:
// nada gira, balança ou muda quando a câmera anda. Quem está longe baixa aos poucos até sumir no chão, que tem a mesma cor. De uns 35 m até uns 300 m, a mata alta é feita de faixas: figuras de
// 12 m com as mesmas plantas (ferramentas/estudio/faixa.py), para o chão da floresta não ficar pelado entre os troncos.
//   MATO.carregar(THREE)   busca as figuras; MATO.criar(o)   o que vai para a cena: { grupo, atualizar(camera) }
window.MATO = (() => {
  const L = 49152, V = ((document.currentScript && document.currentScript.src) || '').split('?')[1] || '', PASTA = (((document.currentScript && document.currentScript.src) || '').split('?')[0]).replace(/[^/]*$/, '');
  const A = { pronto: false, carga: null, ATE_MATO: 58, ATE_CAPIM: 21, ATE_FAIXA: 300 };
  A.carregar = (THREE) => A.carga || (A.carga = Promise.all(['plantas', 'capim', 'mata_faixa'].map((n) => new THREE.TextureLoader().loadAsync(PASTA + 'texturas/' + n + '.webp?' + V))).then(([plantas, capim, faixa]) => { plantas.anisotropy = capim.anisotropy = faixa.anisotropy = 4; Object.assign(A, { pronto: true, plantas, capim, faixa }); return A; }));
  const sorteio = (q) => () => { q = (q + 0x6D2B79F5) | 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ---------- uma quadra de 4 m de mata alta: [tipo, quantas, altura de, altura até] ----------
  const QM = 4, MATA_ALTA = [['capim', 8, 1.70, 2.60], ['samambaia', 3, 1.10, 1.46], ['arbusto', 2, 1.70, 2.70], ['larga', 2, 1.10, 1.70], ['haste', 3, 2.1, 3.39]];
  // onde cada planta está na folha das figuras (texturas/plantas.webp, 1024 x 1024): x, y, largura, altura
  const FOLHA_MATO = { capim: [3, 19, 506, 493], arbusto: [515, 12, 506, 426], haste: [4, 518, 304, 506], samambaia: [515, 459, 506, 252], larga: [515, 750, 394, 256] };
  function geoMato(lista, semente) {
    const r = sorteio(semente), pos = [], uv = [], pe = [], luz = [], ind = [], plantas = [];
    for (const [tipo, n, a, b] of lista) for (let k = 0; k < n; k++) plantas.push({ tipo, vez: (k + 0.5) / n, alto: a + (b - a) * r() });
    plantas.sort((a, b) => a.vez - b.vez);
    // uma fita dobrada: pontos do meio, a meia largura (vetor), o pedaço da figura e a luz de cada ponto
    const fita = (P, meio, lado, [x, y, w, h], deitada, luzes) => {
      const i0 = pos.length / 3, N = meio.length;
      meio.forEach((m, k) => {
        const s = k / (N - 1);
        for (const l of [-1, 1]) {
          pos.push(m[0] + lado[0] * l, m[1] + lado[1] * l, m[2] + lado[2] * l);
          // deitada: a base da folha fica na direita da figura; em pé: o pé fica embaixo
          uv.push(...(deitada ? [(x + w * (1 - s)) / 1024, 1 - (y + h * (0.5 + 0.5 * l)) / 1024] : [(x + w * (0.5 + 0.5 * l)) / 1024, 1 - (y + h * (1 - s)) / 1024]));
          pe.push(P.x, P.z, P.vez, P.sorte); luz.push(luzes[k]);
        }
        if (k + 1 < N) { const i = i0 + k * 2; ind.push(i, i + 1, i + 3, i, i + 3, i + 2); }
      });
    };
    plantas.forEach((P, k) => {
      P.x = ((0.5 + (k + 1) * 0.7548776662) % 1 - 0.5) * QM * 0.98 + (r() - 0.5) * 0.4;
      P.z = ((0.5 + (k + 1) * 0.5698402910) % 1 - 0.5) * QM * 0.98 + (r() - 0.5) * 0.4;
      P.sorte = r();
      const T = P.alto, F = FOLHA_MATO, gira = r() * 6.283;
      if (P.tipo === 'samambaia') {
        const n = 8 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) {
          const a = gira + j * 6.283 / n + (r() - 0.5) * 0.5, c = Math.cos(a), s = Math.sin(a), C = T * (1.18 + 0.36 * r()), abre = 0.86 + 0.30 * r(), w = C * 0.235, tom = 0.88 + 0.24 * r();
          fita(P, [[0.03, 0.0], [0.24 * abre, 0.62], [0.58 * abre, 0.92], [0.98 * abre, 0.62 - 0.22 * r()]].map(([d, y]) => [c * d * C, y * T, s * d * C]), [-s * w, 0, c * w], F.samambaia, true, [0.42 * tom, 0.74 * tom, 1.02 * tom, 1.0 * tom]);
        }
      } else if (P.tipo === 'larga') {
        const n = 6 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) {
          const a = gira + j * 6.283 / n + (r() - 0.5) * 0.6, c = Math.cos(a), s = Math.sin(a), sobe = 0.55 + 0.45 * r(), C = T * (0.80 + 0.25 * r()), w = C * 0.31, d0 = T * 0.30, tom = 0.86 + 0.26 * r(), h = T * sobe;
          fita(P, [[0, 0, 0], [c * d0, h * 0.96, s * d0]], [-s * 0.011, 0, c * 0.011], [700, 872, 160, 10], true, [0.45, 0.7]);
          fita(P, [[d0, h * 0.96], [d0 + C * 0.5, h * 1.06], [d0 + C * 0.96, h * 0.80]].map(([d, y]) => [c * d, y, s * d]), [-s * w, 0, c * w], F.larga, true, [0.80 * tom, 1.04 * tom, 1.0 * tom]);
        }
      } else {
        // em pé: figuras cruzadas, um pouco tombadas para fora (a touceira abre, a haste e o arbusto quase não)
        const R = F[P.tipo], n = P.tipo === 'haste' ? 2 : 3, larg = T * R[2] / R[3], tomba = P.tipo === 'capim' ? 0.17 : 0.05, claro = P.tipo === 'arbusto' ? 1.12 : 1.05;
        for (let j = 0; j < n; j++) { const a = gira + j * 3.1416 / n + (r() - 0.5) * 0.25, c = Math.cos(a), s = Math.sin(a), o = (j % 2 ? 1 : -1) * tomba * T, z0 = (r() - 0.5) * 0.12 * T; fita(P, [[-s * z0, -0.02, c * z0], [-s * (z0 + o), T * 0.98, c * (z0 + o)]], [c * larg / 2, 0, s * larg / 2], R, false, [0.62 * claro, claro]); }
        // o arbusto visto de cima: uma figura deitada perto do topo, para ele não virar um X
        if (P.tipo === 'arbusto') { const c = Math.cos(gira), s = Math.sin(gira), w = larg * 0.40; fita(P, [[-c * w, T * 0.42, -s * w], [c * w, T * 0.80, s * w]], [-s * w, 0.02, c * w], [R[0] + 60, R[1] + 10, R[2] - 120, 250], false, [0.96, 1.05]); }
      }
      P.fim = ind.length;
    });
    return { pos, uv, pe, luz, ind, ate: (v) => (plantas.filter((P) => P.vez <= v).pop() || plantas[0]).fim };
  }
  // ---------- uma quadra de 2 m de capim: faixas de uns 30 cm espalhadas por igual, cada uma com um pedaço diferente da figura, o seu rumo e um pouco tombada ----------
  const QC = 2, FAIXAS = 104, FAIXAS_LONGE = 30;
  function geoCapim() {
    const r = sorteio(77), pos = [], uv = [], pe = [], ind = [];
    for (let k = 0; k < FAIXAS; k++) {
      const x = ((0.5 + k * 0.7548776662) % 1 - 0.5) * QC, z = ((0.5 + k * 0.5698402910) % 1 - 0.5) * QC, a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), parte = 0.52 + 0.20 * r(), u0 = r() * (1 - parte), m = 0.25 * parte * (0.95 + 0.25 * r()), alto = 0.25 * (0.74 + 0.40 * r()), tomba = (r() - 0.5) * 1.3 * alto, i = k * 4;
      const vez = k < FAIXAS_LONGE ? k / FAIXAS_LONGE * 0.999 : 1 + (k - FAIXAS_LONGE) / (FAIXAS - FAIXAS_LONGE), fig = r() < 0.42 ? 0 : r() < 0.62 ? 1 : 2, vira = r() < 0.5;
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const l = (u * 2 - 1) * m; pos.push(c * l - s * v * tomba, v * alto - 0.02, s * l + c * v * tomba); uv.push(u0 + parte * (vira ? 1 - u : u), v ? 0.985 : 0.004); pe.push(x, z, vez, fig); }
      ind.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    return { pos, uv, pe, ind };
  }

  // ---------- uma quadra de 12 m de mata alta vista de longe: quatro faixas de 12 m, cada uma num rumo, fora do meio ----------
  const QF = 12, FAIXAS_MATA = [[0.14, 2.4, 0], [0.93, -2.1, 1], [1.72, 2.2, 2], [2.48, -2.6, 0]];
  function geoFaixas() {
    const pos = [], uv = [], ind = [], pe = [];
    FAIXAS_MATA.forEach(([a, fora, fig], k) => {
      const c = Math.cos(a), s = Math.sin(a), i = pos.length / 3;
      // três pontos de comprimento: a faixa acompanha o morro
      for (let n = 0; n <= 2; n++) for (const v of [0, 1]) { const l = (n - 1) * QF / 2; pos.push(c * l - s * fora, v * 3.9, s * l + c * fora); uv.push(k === 3 ? 1 - n / 2 : n / 2, 1 - (fig * 170 + (v ? 5 : 169.5)) / 512); pe.push(0, 0, 0, k / 4); }
      for (let n = 0; n < 2; n++) { const q = i + 2 * n; ind.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    });
    return { pos, uv, pe, ind };
  }

  A.criar = (o) => {
    const { THREE, uniSombra, GLSL_SOMBRA, relevo } = o, R = window.RELEVO, grupo = new THREE.Group(), U = relevo.uniforms, leve = !!o.leve, ATE = leve ? A.ATE_MATO : 90;
    const comuns = Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), uniSombra, { luzRelevo: U.luzRelevo, normais: U.normais, ruido: U.ruido, solos: U.solos, solDir: U.solDir, corSol: U.corSol });
    for (const k of ['horizonte', 'ar']) if (THREE.UniformsLib.fog[k]) comuns[k] = THREE.UniformsLib.fog[k];
    // as mesmas contas do chão (relevo.js), lidas no pé de cada planta: por isso as duas coisas têm sempre a mesma cor e a mesma luz
    const GLSL = `
      uniform sampler2D luzRelevo; uniform sampler2D normais; uniform sampler2D ruido; uniform mediump sampler2DArray solos; uniform vec3 solDir; uniform vec3 corSol;
      const mat2 VIRA = mat2(0.8, 0.6, -0.6, 0.8), VOLTA = mat2(0.6, -0.8, 0.8, 0.6); const float LADO = ${L}.0;
      float sorteia(ivec2 q) { uvec2 u = uvec2(q) * uvec2(1597334673u, 3812015801u); uint n = (u.x ^ u.y) * 1597334673u; return float((n ^ (n >> 15)) >> 8) / 16777216.0; }
      mat2 giroDe(float h) { return h < 0.25 ? mat2(1.0, 0.0, 0.0, 1.0) : h < 0.5 ? mat2(0.0, 1.0, -1.0, 0.0) : h < 0.75 ? mat2(-1.0, 0.0, 0.0, -1.0) : mat2(0.0, -1.0, 1.0, 0.0); }
      vec4 manchas(vec2 u) { return textureLod(ruido, u, 0.0) - 0.5; }
      // a luz no pé: o céu, a sombra das montanhas, das nuvens e das matas. Embaixo das árvores o sol só chega em pingos
      vec3 luzNoPe(vec3 p, float direto, float mato, float pingo) {
        vec2 uv = p.xz / LADO + 0.5, s = -solDir.xz / max(solDir.y, 0.30) / LADO; vec4 q = textureLod(luzRelevo, uv, 0.7);
        float m = max(textureLod(normais, uv - s * 16.0, 0.0).b, textureLod(normais, uv - s * 38.0, 0.0).b * 0.9), coado = mix(1.0, 0.30 + 0.55 * pingo, mato) * (1.0 - 0.72 * smoothstep(0.12, 0.62, m) * (1.0 - mato));
        vec3 k = mix(sombraCor * sqrt(sombraCor), max(sombraCor, vec3(0.72, 0.78, 0.86)), noite);
        return (k * (0.20 + 0.80 * q.r * 1.275) + (vec3(1.0) - k) * corSol * (direto * q.g * coado * solNoPonto(p))) * luzChao + clarao(p) * 0.55;
      }`;
    const material = (vertexShader, fragmentShader, mais) => new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: Object.assign({}, comuns, mais), vertexShader, fragmentShader });
    const matMato = material(`
      attribute vec4 pe;          // o pé da planta na quadra (m), a vez dela (as de vez alta somem primeiro) e a sorte
      attribute float luz;
      attribute vec3 quadra;      // qual quadra, e quanta mata tem nela
      attribute vec4 cantos;      // a altura do chão nos quatro cantos
      uniform float alcance;
      varying vec2 vUv; varying vec3 vCor; varying float vLonge;
      ${GLSL_SOMBRA} ${GLSL}
      #include <fog_pars_vertex>
      void main() {
        ivec2 ij = ivec2(floor(quadra.xy + 0.5)); mat2 g = giroDe(sorteia(ij + 7));
        vec2 no = g * pe.xy, c = (quadra.xy + 0.5) * ${QM.toFixed(1)} + no, f = clamp(no / ${QM.toFixed(1)} + 0.5, 0.0, 1.0);
        float chao = mix(mix(cantos.x, cantos.y, f.x), mix(cantos.z, cantos.w, f.x), f.y), d = distance(vec3(c.x, chao + 0.8, c.y), cameraPosition), limite = alcance * (1.0 - 0.75 * pe.z), s = fract(pe.w + sorteia(ij + 31));
        float vivo = (1.0 - smoothstep(limite * 0.68, limite, d)) * smoothstep(0.0, 0.25, quadra.z - 0.12 - 0.55 * pe.z);
        // (as que estão em cima da câmera se abaixam)
        vivo *= max(smoothstep(0.6, 2.4, distance(c, cameraPosition.xz)), smoothstep(3.8, 5.2, cameraPosition.y - chao));
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = uv; vCor = vec3(0.0); vLonge = d;
        if (vivo > 0.04) {
          vec3 p = vec3(c.x, chao - 0.06, c.y) + vec3(g * position.xz, position.y).xzy * vivo * (0.78 + 0.44 * s);
          float pingo = smoothstep(0.02, 0.20, manchas(VOLTA * c / 41.0 + 0.77).w + 0.4 * manchas(c / 149.0 + 0.57).y);
          vCor = 0.95 * luz * mix(vec3(0.88, 0.93, 0.92), vec3(1.10, 1.05, 0.96), fract(s * 7.3)) * luzNoPe(vec3(c.x, chao, c.y), 1.0, smoothstep(0.10, 0.55, quadra.z), pingo);
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      }`, `
      uniform sampler2D plantas;
      varying vec2 vUv; varying vec3 vCor; varying float vLonge;
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(plantas, vUv, -0.5);
        if (t.a < mix(0.30, 0.24, smoothstep(8.0, 34.0, vLonge))) discard;
        gl_FragColor = vec4(vCor * t.rgb * 1.12, 1.0);
        #include <fog_fragment>
      }`, { plantas: { value: A.plantas }, alcance: { value: ATE } });
    // de longe, a mata alta em faixas: entram aos poucos onde as plantas de perto acabam e saem aos poucos no fundo
    const matFaixa = material(`
      attribute vec4 pe; attribute vec3 quadra; attribute vec4 cantos;
      varying vec2 vUv; varying vec3 vCor; varying float vSome;
      ${GLSL_SOMBRA} ${GLSL}
      #include <fog_pars_vertex>
      void main() {
        ivec2 ij = ivec2(floor(quadra.xy + 0.5)); mat2 g = giroDe(sorteia(ij + 7));
        vec2 no = g * position.xz, c = (quadra.xy + 0.5) * ${QF.toFixed(1)} + no, f = clamp(no / ${QF.toFixed(1)} + 0.5, 0.0, 1.0);
        float chao = mix(mix(cantos.x, cantos.y, f.x), mix(cantos.z, cantos.w, f.x), f.y), d = distance(vec3(c.x, chao + 1.5, c.y), cameraPosition), s = fract(pe.w + sorteia(ij + 31)), vivo = mix(0.62, 1.0, smoothstep(0.20, 0.60, quadra.z)) * step(0.20 + 0.34 * fract(s * 5.7), quadra.z);          // (na beirada da mata, menos faixas, e nenhuma baixinha demais)
        vSome = smoothstep(${(ATE * 0.46).toFixed(1)}, ${(ATE * 0.80).toFixed(1)}, d) * (1.0 - smoothstep(${(A.ATE_FAIXA * 0.75).toFixed(1)}, ${A.ATE_FAIXA.toFixed(1)}, d)) * (1.0 - smoothstep(90.0, 140.0, cameraPosition.y - chao));
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = uv; vCor = vec3(0.0);
        if (vivo * vSome > 0.01) {
          vec3 p = vec3(c.x, chao - 0.10 + position.y * vivo * (0.80 + 0.34 * s), c.y); float pingo = smoothstep(0.02, 0.20, manchas(VOLTA * c / 41.0 + 0.77).w + 0.4 * manchas(c / 149.0 + 0.57).y);
          vCor = mix(vec3(0.90, 0.95, 0.93), vec3(1.10, 1.05, 0.97), fract(s * 7.3)) * mix(0.72, 1.0, position.y / 3.9) * luzNoPe(vec3(c.x, chao, c.y), 1.0, smoothstep(0.10, 0.55, quadra.z), pingo);
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      }`, `
      uniform sampler2D faixa;
      varying vec2 vUv; varying vec3 vCor; varying float vSome;
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(faixa, vUv);
        if (t.a < 0.36 || fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) >= vSome) discard;
        gl_FragColor = vec4(vCor * t.rgb * 1.22, 1.0);
        #include <fog_fragment>
      }`, { faixa: { value: A.faixa } });
    const M = R.mediasSolo, v3 = (c) => 'vec3(' + c.map((v) => v.toFixed(4)) + ')';
    const matCapim = material(`
      attribute vec4 pe;          // o pé da faixa na quadra (m), a vez dela (0 = a última a sumir) e qual das quatro figuras
      attribute vec3 quadra; attribute vec4 cantos;
      attribute vec4 rua;         // a rua mais perto: metros do meio da quadra até a beira, a direção que se afasta dela, e a que distância o capim começa
      varying vec2 vUv; varying vec3 vCor;
      ${GLSL_SOMBRA} ${GLSL}
      #include <fog_pars_vertex>
      void main() {
        ivec2 ij = ivec2(floor(quadra.xy + 0.5)); mat2 g = giroDe(sorteia(ij + 7));
        vec2 no = g * pe.xy, c = (quadra.xy + 0.5) * ${QC.toFixed(1)} + no, f = clamp(no / ${QC.toFixed(1)} + 0.5, 0.0, 1.0);
        float chao = mix(mix(cantos.x, cantos.y, f.x), mix(cantos.z, cantos.w, f.x), f.y), d = distance(vec3(c.x, chao, c.y), cameraPosition), limite = pe.z < 1.0 ? mix(${A.ATE_CAPIM.toFixed(1)}, 12.5, pe.z) : mix(10.5, 6.0, pe.z - 1.0);
        float vivo = (1.0 - smoothstep(limite * 0.62, limite, d)) * (1.0 - smoothstep(0.10, 0.45, quadra.z)) * step(rua.w + 0.9 * sorteia(ivec2(floor(c * 40.0))), rua.x + dot(rua.yz, no));
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = vec2(0.0); vCor = vec3(0.0);
        if (vivo > 0.02) {
          vec4 g0 = manchas(VOLTA * c / 9800.0 + 0.13), g1 = manchas(VIRA * c / 1552.0 + 0.31), g2 = manchas(c / 149.0 + 0.57);
          vec3 a = textureLod(solos, vec3(VIRA * c / 71.0 + 0.31, 1.0), 0.0).rgb, b = textureLod(solos, vec3(VOLTA * c / 29.0 + 0.67, 1.0), 0.0).rgb;
          float seco = smoothstep(-0.02, 0.21, 0.16 * smoothstep(500.0, 1900.0, chao) - 0.02 + 0.40 * g0.x + 0.26 * g1.x + 0.16 * g2.x + 3.4 * (a.r - a.g - 0.008) + 2.4 * (b.r - b.g - 0.008));
          float alto = vivo * (0.62 + 0.62 * clamp(0.5 + 1.6 * manchas(c / 37.0).x, 0.0, 1.0)) * mix(1.0, 0.86, seco);
          vec3 p = vec3(c.x, chao, c.y) + vec3(g * position.xz, position.y * alto).xzy;
          float fig = seco > 0.35 + 0.5 * sorteia(ivec2(floor(c * 50.0))) ? 3.0 : pe.w;        // no capim ralo, a figura dos fios secos
          vUv = vec2((uv.x + mod(fig, 2.0)) * 0.5, (uv.y + (fig < 2.0 ? 1.0 : 0.0)) * 0.5);
          vec2 n = (textureLod(normais, c / LADO + 0.5, 0.7).rg * 255.0 - 128.0) / 127.0; float direto = max(dot(vec3(n.x, sqrt(max(0.03, 1.0 - dot(n, n))), n.y), solDir), 0.0) / max(solDir.y, 0.30);
          vCor = mix(${v3(M[0])}, ${v3(M[1])}, smoothstep(0.18, 0.82, seco) * 0.9) * (1.0 + 0.20 * g0.y + 0.17 * g1.y + 0.15 * g2.y) * (vec3(1.0) + vec3(0.16, 0.03, -0.05) * (g0.y + g1.y - 0.6 * g2.y)) * luzNoPe(vec3(c.x, chao, c.y), direto, 0.0, 1.0);
          vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      }`, `
      uniform sampler2D capim;
      varying vec2 vUv; varying vec3 vCor;
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(capim, vUv, -0.6);
        if (t.a < 0.38) discard;
        gl_FragColor = vec4(vCor * t.rgb * 2.15, 1.0);
        #include <fog_fragment>
      }`, { capim: { value: A.capim } });

    // ---------- as quadras em volta da câmera ----------
    // cada camada tem as suas malhas: a de perto leva todas as plantas da quadra, as de longe só as que ainda aparecem dali
    function camada(Q, ate, folga, g, mat, partes, cabe, comRua) {
      const f = (a, n) => new THREE.Float32BufferAttribute(a, n), base = { position: f(g.pos, 3), uv: f(g.uv, 2), pe: f(g.pe, 4) }; if (g.luz) base.luz = f(g.luz, 1); const ind = new THREE.Uint16BufferAttribute(g.ind, 1);
      const malhas = partes.map(([de, fim]) => { const b = new THREE.InstancedBufferGeometry(), v = { quadra: 3, cantos: 4 }; if (comRua) v.rua = 4; for (const n in base) b.setAttribute(n, base[n]); b.setIndex(ind); b.setDrawRange(0, fim); for (const n in v) b.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(cabe * v[n]), v[n]).setUsage(THREE.DynamicDrawUsage)); const m = new THREE.Mesh(b, mat); m.frustumCulled = false; m.visible = false; m.renderOrder = 0.11; grupo.add(m); return { m, de, n: 0, soltas: Object.keys(v).map((n) => b.attributes[n]) }; });
      const W = 64; return { Q, ate, folga, malhas, cabe, comRua, W, ci: new Int32Array(W * W).fill(1e9), cj: new Int32Array(W * W).fill(1e9), alto: new Float32Array(W * W), qi: new Int32Array(W * W).fill(1e9), qj: new Int32Array(W * W).fill(1e9), mata: new Float32Array(W * W), rua: new Float32Array(W * W * 4), faltou: 0 };
    }
    const gm = geoMato(MATA_ALTA, 9), gc = geoCapim(), gf = geoFaixas();
    const mata = camada(QM, ATE, 4.6, gm, matMato, [[0, gm.ind.length], [ATE * (1 - 0.75 * 0.66), gm.ate(0.66)], [ATE * (1 - 0.75 * 0.34), gm.ate(0.34)]], 460, false), pasto = camada(QC, A.ATE_CAPIM, 1.95, gc, matCapim, [[0, gc.ind.length], [10.5, FAIXAS_LONGE * 6]], 420, true), fundo = camada(QF, A.ATE_FAIXA, 10.2, gf, matFaixa, [[0, gf.ind.length]], 900, false); fundo.desde = ATE * 0.46;
    // a altura do chão num canto de quadra (guardada: só os cantos novos são calculados)
    const canto = (C, i, j) => { const k = (i & (C.W - 1)) * C.W + (j & (C.W - 1)); if (C.ci[k] !== i || C.cj[k] !== j) { C.ci[k] = i; C.cj[k] = j; C.alto[k] = R.malha(i * C.Q, j * C.Q); } return C.alto[k]; };
    // o que cresce numa quadra: quanta mata, e no pasto também a rua mais perto; -1 = nada
    function quadra(C, i, j) {
      const k = (i & (C.W - 1)) * C.W + (j & (C.W - 1)); if (C.qi[k] === i && C.qj[k] === j) return k; C.qi[k] = i; C.qj[k] = j;
      const x = (i + 0.5) * C.Q, z = (j + 0.5) * C.Q; if (R.urbe && R.urbe.livreDeMato(x, z)) { C.mata[k] = -1; return k; } let m = R.mata(x, z); const f = m < 0.6 && R.matinha ? R.matinha(x, z) : 0;
      if (!C.comRua) { m = Math.max(m, 0.8 * f); C.mata[k] = m > 0.12 ? m : -1; return k; }
      const g = R.inclina(x, z); if (m > 0.45 || f > 0.55 || (R.talhao && R.talhao(x, z).tipo % 6 > 0) || g[0] * g[0] + g[1] * g[1] > 0.5 || R.agua(x, z) > -15) m = -1;
      if (m >= 0) for (const t of R.tuneis) { const u = R.grade(x - t.x), v = R.grade(z - t.z), c = Math.cos(t.giro), s = Math.sin(t.giro); if (Math.abs(v * c - u * s) < t.larg / 2 + 6 && Math.abs(u * c + v * s) < t.comp / 2 + 130) m = -1; }
      if (m >= 0) { const r = R.rua(x, z), e = 4 * k; if (r && r[0] + 1.5 < r[3]) m = -1; else if (r) { C.rua[e] = r[0]; C.rua[e + 1] = r[1]; C.rua[e + 2] = r[2]; C.rua[e + 3] = r[3]; } else { C.rua[e] = 1e4; C.rua[e + 1] = C.rua[e + 2] = C.rua[e + 3] = 0; } }
      C.mata[k] = m; return k;
    }
    const planos = new THREE.Frustum(), tela = new THREE.Matrix4(), bola = new THREE.Sphere();
    function arruma(C, p, longeDoChao) {
      for (const m of C.malhas) m.n = 0; C.faltou = 0;
      if (longeDoChao < C.ate) {
        const Q = C.Q, r = C.ate + C.folga, n = Math.ceil(r / Q), ci = Math.floor(p.x / Q), cj = Math.floor(p.z / Q); bola.radius = C.folga;
        for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) {
          const x = (i + 0.5) * Q, z = (j + 0.5) * Q, dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > r * r) continue;
          const k = quadra(C, i, j); if (C.mata[k] < 0) continue;
          const a = canto(C, i, j), b = canto(C, i + 1, j), c = canto(C, i, j + 1), e = canto(C, i + 1, j + 1), y = (a + b + c + e) / 4 + (Q > 3 ? 1.1 : 0.1), d = Math.hypot(dx, y - p.y, dz) - C.folga; if (d > C.ate || d + 2 * C.folga < C.desde) continue;
          bola.center.set(x, y, z); if (!planos.intersectsSphere(bola)) continue;
          let q = C.malhas.length - 1; while (q > 0 && d < C.malhas[q].de) q--; const m = C.malhas[q]; if (m.n >= C.cabe) { C.faltou++; continue; }
          const [vq, vc, vr] = m.soltas, w = m.n++; vq.array[3 * w] = i; vq.array[3 * w + 1] = j; vq.array[3 * w + 2] = C.mata[k]; vc.array[4 * w] = a; vc.array[4 * w + 1] = b; vc.array[4 * w + 2] = c; vc.array[4 * w + 3] = e; if (vr) for (let u = 0; u < 4; u++) vr.array[4 * w + u] = C.rua[4 * k + u];
        }
      }
      for (const m of C.malhas) { m.m.visible = m.n > 0; m.m.geometry.instanceCount = m.n; if (m.n) for (const a of m.soltas) { a.updateRange.count = m.n * a.itemSize; a.needsUpdate = true; } }
    }
    const eu = {
      grupo, mata, pasto, fundo, ligado: true,
      atualizar(camera) {
        const p = camera.position, chao = R.altura(p.x, p.z), h = eu.ligado && !R.noTunel(p.x, p.y, p.z) ? p.y - chao : 1e9;
        // (num morro o chão do lado pode estar mais perto que o de baixo: a folga cobre isso)
        planos.setFromProjectionMatrix(tela.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); arruma(mata, p, h * 0.6); arruma(pasto, p, h * 0.8); arruma(fundo, p, h > 420 ? 1e9 : 0);          // (lá em cima só a frente do morro tem faixas: cada uma some sozinha a 140 m do chão dela)
      },
      conta() { return { mata: mata.malhas.map((m) => m.n), capim: pasto.malhas.map((m) => m.n), faixas: fundo.malhas.map((m) => m.n), naoCoube: mata.faltou + pasto.faltou + fundo.faltou, triPorQuadra: [mata, pasto, fundo].map((C) => C.malhas.map((m) => m.m.geometry.drawRange.count / 3)) }; },
    };
    return eu;
  };
  return A;
})();
