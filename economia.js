// O progresso do jogador: dinheiro, nível, caças, melhorias, pinturas, caixas, prêmio e desafios do dia. Aqui ficam só as regras e as
// contas: nada mexe na tela nem guarda no aparelho (isso é do hangar.js), e por isso o mesmo arquivo serve para testar no computador e
// para o servidor. Os números vêm todos da tabela (valores.js, página "Progresso").
// O perfil é um objeto simples, que dá para guardar como texto. Quem sorteia é a função "sorteio" (de 0 a 1), para os testes repetirem.
// Ao mudar este arquivo, suba o ?v= dele no index.html.
globalThis.VOO_ECONOMIA = (() => {
  const T = globalThis.VOO_TABELA;
  const VERSAO = 1;
  const ORDEM = T.CACAS_PROGRESSO.map((c) => c[0]);        // do mais simples ao melhor
  // o que aparece no hangar sobre cada caça. geracao: a divisão que a aviação usa de verdade para os caças a jato (da 3ª à 5ª)
  const FICHAS = {
    f16: { nome: 'F-16D Fighting Falcon', curto: 'F-16D', pais: 'Estados Unidos', geracao: 4, texto: 'Leve e certeiro. O caça de quem está começando.' },
    f5: { nome: 'F-5M Tiger II', curto: 'F-5M', pais: 'Brasil', geracao: 3, texto: 'O caça da FAB: pequeno e bom de curva.' },
    f4: { nome: 'F-4 Phantom II', curto: 'F-4', pais: 'Estados Unidos', geracao: 3, texto: 'Pesado e resistente. Faz curva aberta, mas aguenta muito.' },
    viper: { nome: 'F-16C Viper', curto: 'F-16C', pais: 'Estados Unidos', geracao: 4, texto: 'O F-16 melhorado, com um piloto só: mais ágil e mais rápido.' },
    gripen: { nome: 'JAS 39 Gripen', curto: 'Gripen', pais: 'Suécia', geracao: 4.5, texto: 'O caça mais novo da FAB. Vira muito e leva mais flares.' },
    f18: { nome: 'F/A-18F Super Hornet', curto: 'F/A-18F', pais: 'Estados Unidos', geracao: 4.5, texto: 'O caça dos porta-aviões. Casco forte e um míssil a mais.' },
    f14: { nome: 'F-14 Tomcat', curto: 'F-14', pais: 'Estados Unidos', geracao: 4, texto: 'Muito rápido em linha reta e com o melhor radar da sua época.' },
    rafale: { nome: 'Dassault Rafale', curto: 'Rafale', pais: 'França', geracao: 4.5, texto: 'Bom em tudo: curva, radar, mísseis e flares.' },
    typhoon: { nome: 'Eurofighter Typhoon', curto: 'Typhoon', pais: 'Europa', geracao: 4.5, texto: 'Dois motores fortes numa célula leve: corre e vira.' },
    f15: { nome: 'F-15E Strike Eagle', curto: 'F-15E', pais: 'Estados Unidos', geracao: 4.5, texto: 'Um tanque com asas: rápido, resistente e cheio de mísseis.' },
    su35: { nome: 'Sukhoi Su-35', curto: 'Su-35', pais: 'Rússia', geracao: 4.5, texto: 'Vira como nenhum outro do seu tamanho.' },
    f22: { nome: 'F-22 Raptor', curto: 'F-22', pais: 'Estados Unidos', geracao: 5, texto: 'O invisível: o melhor radar do jogo e muito veloz.' },
    su57: { nome: 'Sukhoi Su-57', curto: 'Su-57', pais: 'Rússia', geracao: 5, texto: 'O mais ágil e o que leva mais armas. O último da lista.' },
  };
  const MELHORIAS = [
    { id: 'motor', nome: 'Motor', forca: 'vel', efeito: 'velocidade' },
    { id: 'asas', nome: 'Asas', forca: 'curva', efeito: 'curva' },
    { id: 'casco', nome: 'Casco', forca: 'casco', efeito: 'casco' },
    { id: 'canhao', nome: 'Canhão', forca: 'tiro', efeito: 'tiro' },
    { id: 'radar', nome: 'Radar', forca: 'radar', efeito: 'radar' },
  ];
  const MAXIMO_MELHORIA = 5;
  const FORCAS = [['vel', 'Velocidade'], ['curva', 'Curva'], ['casco', 'Casco'], ['tiro', 'Tiro'], ['radar', 'Radar']];
  const PINTURAS = [{ id: 'original', nome: 'Original' }, ...T.PINTURAS_PRECO.map(([id, nome]) => ({ id, nome }))];
  const CAIXAS = { comum: { nome: 'Caixa comum', chave: 'Comum' }, rara: { nome: 'Caixa rara', chave: 'Rara' }, lendaria: { nome: 'Caixa lendária', chave: 'Lendaria' } };
  // Fotos de perfil, na ordem da folha de fotos (texturas/fotos.webp). de: 'gratis', 'caixa' (sai como extra), 'nivel' (ao chegar no
  // nível n) ou 'caca' (vem junto com o caça)
  const FOTOS = [];
  const foto = (id, nome, de, n) => FOTOS.push({ id, nome, de, n: n || 0, lugar: FOTOS.length });

  // ---------- contas ----------
  const inteiro = (x) => Math.max(0, Math.round(Number.isFinite(x) ? x : 0));
  const entre = (a, b, s) => { const de = Math.min(a, b), ate = Math.max(a, b); return Math.round(de + (ate - de) * s()); };
  const valores = () => T.valores('progresso', 1);
  // o dia do aparelho, como 2026-12-27
  const diaDe = (agora) => { const d = new Date(agora === undefined ? Date.now() : agora); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  // um sorteio que sempre dá a mesma sequência para o mesmo texto
  function sorteioDe(texto) {
    let h = 2166136261;
    for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  // ---------- o perfil ----------
  const cacaNovo = () => ({ motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, pintura: 'original' });
  function novoPerfil(agora) {
    const t = agora === undefined ? Date.now() : agora;
    return {
      v: VERSAO, id: null, nome: '', foto: FOTOS.length ? FOTOS[0].id : '', moedas: 0, xp: 0,
      cacas: { [ORDEM[0]]: cacaNovo() }, meta: null, pecas: {}, caixas: { comum: 0, rara: 0, lendaria: 0 }, semExtra: { comum: 0, rara: 0, lendaria: 0 },
      pinturas: ['original'], fotos: [], dia: { data: '', caixas: 0, vitoria: false }, bonus: { data: '', passo: 0 }, desafios: { data: '', lista: [], extra: false },
      numeros: { partidas: 0, vitorias: 0, abates: 0, ases: 0, missoes: 0, melhorNivel: 0, melhorPontos: 0, tempo: 0 }, criado: t, mudado: t,
    };
  }
  // confere um perfil lido do aparelho ou do servidor: completa o que falta e tira o que não existe
  function arrumar(p) {
    const novo = novoPerfil(0);
    if (!p || typeof p !== 'object') return null;
    const r = Object.assign(novo, p);
    r.v = VERSAO;
    r.moedas = inteiro(p.moedas);
    r.xp = inteiro(p.xp);
    r.nome = String(p.nome || '').slice(0, 12);
    r.cacas = { [ORDEM[0]]: cacaNovo() };
    for (const id of ORDEM) {
      const c = p.cacas && p.cacas[id];
      if (!c) continue;
      const q = r.cacas[id] = cacaNovo();
      for (const m of MELHORIAS) q[m.id] = Math.min(MAXIMO_MELHORIA, inteiro(c[m.id]));
      if (PINTURAS.some((x) => x.id === c.pintura)) q.pintura = c.pintura;
    }
    r.pecas = {};
    for (const id of ORDEM) if (!r.cacas[id] && p.pecas && p.pecas[id] > 0) r.pecas[id] = inteiro(p.pecas[id]);
    for (const q of ['caixas', 'semExtra']) { r[q] = {}; for (const t in CAIXAS) r[q][t] = inteiro(p[q] && p[q][t]); }
    r.pinturas = ['original', ...PINTURAS.map((x) => x.id).filter((id) => id !== 'original' && Array.isArray(p.pinturas) && p.pinturas.includes(id))];
    r.fotos = FOTOS.map((x) => x.id).filter((id) => Array.isArray(p.fotos) && p.fotos.includes(id));
    if (r.cacas[r.meta] || !ORDEM.includes(r.meta)) r.meta = null;
    r.dia = Object.assign({}, novo.dia, p.dia);
    r.bonus = Object.assign({}, novo.bonus, p.bonus);
    r.bonus.passo = inteiro(r.bonus.passo) % 7;
    r.desafios = Object.assign({}, novo.desafios, p.desafios);
    if (!Array.isArray(r.desafios.lista)) r.desafios.lista = [];
    r.numeros = Object.assign({}, novoPerfil(0).numeros, p.numeros);
    if (!temFoto(r, r.foto)) r.foto = FOTOS.length ? FOTOS[0].id : '';
    return r;
  }

  // ---------- nível e patente ----------
  // quantos pontos somados pede o nível n: o primeiro degrau vale nivelPrimeiro e cada um pede nivelAumento a mais que o anterior
  const pontosDoNivel = (n, P) => (n - 1) * P.nivelPrimeiro + P.nivelAumento * (n - 1) * (n - 2) / 2;
  function nivelDe(xp, P) {
    let n = 1;
    while (n < 500 && xp >= pontosDoNivel(n + 1, P)) n++;
    const de = pontosDoNivel(n, P), ate = pontosDoNivel(n + 1, P);
    return { nivel: n, dentro: xp - de, degrau: ate - de, falta: ate - xp, parte: Math.min(1, (xp - de) / (ate - de)) };
  }
  const PATENTES = T.PATENTES_NIVEL.map((x) => x[0]);
  const nivelDaPatente = (k, P) => (k === 0 ? 1 : P['patente' + k]);
  function patenteDe(nivel, P) {
    let k = 0;
    while (k + 1 < PATENTES.length && nivel >= nivelDaPatente(k + 1, P)) k++;
    const prox = k + 1 < PATENTES.length ? { nome: PATENTES[k + 1], nivel: nivelDaPatente(k + 1, P) } : null;
    return { k, nome: PATENTES[k], proxima: prox };
  }

  // ---------- os caças ----------
  const temCaca = (p, id) => !!p.cacas[id];
  // quanto custa agora: cada peça juntada desconta a sua parte do preço
  function precoDe(p, id, P) {
    const cheio = P[id + '_preco'], precisa = P[id + '_pecas'], tem = Math.min(precisa, p.pecas[id] || 0), nivel = P[id + '_nivel'];
    const preco = precisa > 0 ? Math.ceil(cheio * (precisa - tem) / precisa / 10) * 10 : cheio;
    return { cheio, preco, pecas: tem, precisa, nivel, meu: temCaca(p, id), noNivel: nivelDe(p.xp, P).nivel >= nivel };
  }
  function ganharCaca(p, id) {
    if (temCaca(p, id)) return false;
    p.cacas[id] = cacaNovo();
    delete p.pecas[id];
    if (p.meta === id) p.meta = null;
    return true;
  }
  function comprarCaca(p, id, P) {
    if (!ORDEM.includes(id) || temCaca(p, id)) return { ok: false, motivo: 'tem' };
    const q = precoDe(p, id, P);
    if (q.preco > 0 && !q.noNivel) return { ok: false, motivo: 'nivel', falta: q.nivel };
    if (p.moedas < q.preco) return { ok: false, motivo: 'moedas', falta: q.preco - p.moedas };
    p.moedas -= q.preco;
    ganharCaca(p, id);
    return { ok: true, pagou: q.preco };
  }
  // melhorias: o preço de cada nível sobe um pouco de um caça para o seguinte da lista
  function precoMelhoria(p, id, item, P) {
    const c = p.cacas[id], k = c ? c[item] : 0;
    if (!c || k >= MAXIMO_MELHORIA) return null;
    return Math.round(P['melhora' + (k + 1)] * (1 + P.melhoraDegrau / 100 * ORDEM.indexOf(id)) / 50) * 50;
  }
  function melhorar(p, id, item, P) {
    const preco = precoMelhoria(p, id, item, P);
    if (preco === null) return { ok: false, motivo: 'maximo' };
    if (p.moedas < preco) return { ok: false, motivo: 'moedas', falta: preco - p.moedas };
    p.moedas -= preco;
    p.cacas[id][item]++;
    return { ok: true, pagou: preco, nivel: p.cacas[id][item] };
  }
  // a força de um caça: 1 = a do F-16D sem melhorias. semMelhorias: só a de fábrica. A soma é em pontos: 104% com +6% dá 110%
  function forcaDe(p, id, P, semMelhorias) {
    const c = !semMelhorias && p.cacas[id], r = {};
    for (const [f] of FORCAS) r[f] = P[id + '_' + f] / 100;
    if (c) for (const m of MELHORIAS) r[m.forca] += c[m.id] * P.melhoraGanho / 100;
    r.misseis = Math.round(P[id + '_misseis']);
    r.flares = Math.round(P[id + '_flares']);
    return r;
  }
  const IGUAL = { vel: 1, curva: 1, casco: 1, tiro: 1, radar: 1, misseis: 0, flares: 0 };
  // no online, só vale a parte da vantagem que a tabela manda (0 = todos iguais)
  function forcaNoOnline(f, P) {
    const k = P.onlineForca / 100, r = {};
    for (const [x] of FORCAS) r[x] = 1 + (f[x] - 1) * k;
    r.misseis = Math.round(f.misseis * k);
    r.flares = Math.round(f.flares * k);
    return r;
  }

  // ---------- pinturas e fotos ----------
  const precoPintura = (id, P) => (id === 'original' ? 0 : P['tinta_' + id]);
  const temPintura = (p, id) => p.pinturas.includes(id);
  function comprarPintura(p, id, P) {
    if (!PINTURAS.some((x) => x.id === id) || temPintura(p, id)) return { ok: false, motivo: 'tem' };
    const preco = precoPintura(id, P);
    if (p.moedas < preco) return { ok: false, motivo: 'moedas', falta: preco - p.moedas };
    p.moedas -= preco;
    p.pinturas.push(id);
    return { ok: true, pagou: preco };
  }
  function usarPintura(p, caca, id) {
    if (!p.cacas[caca] || !temPintura(p, id)) return false;
    p.cacas[caca].pintura = id;
    return true;
  }
  function temFoto(p, id) {
    const f = FOTOS.find((x) => x.id === id);
    if (!f) return false;
    if (f.de === 'gratis' || p.fotos.includes(id)) return true;
    return f.de === 'caca' && temCaca(p, f.n);
  }

  // ---------- caixas ----------
  // Peças para os caças que faltam: a maior parte para o escolhido como meta (ou o próximo da lista), o resto para um dos seguintes.
  // Quem junta todas as peças ganha o caça na hora. Peça que não serve para mais ninguém vira moedas.
  function darPecas(p, quantas, P, disponiveis, sorteio) {
    const r = { pecas: [], montou: [], moedas: 0 };
    let resta = quantas;
    const falta = (id) => Math.max(0, P[id + '_pecas'] - (p.pecas[id] || 0));
    const lista = () => ORDEM.filter((id) => disponiveis.includes(id) && !temCaca(p, id) && falta(id) > 0);
    const por = (id, n) => {
      n = Math.min(n, falta(id), resta);
      if (n <= 0) return;
      resta -= n;
      p.pecas[id] = (p.pecas[id] || 0) + n;
      const ja = r.pecas.find((x) => x.caca === id);
      if (ja) ja.n += n; else r.pecas.push({ caca: id, n });
      if (falta(id) === 0) { ganharCaca(p, id); r.montou.push(id); }
    };
    const l = lista(), meta = l.includes(p.meta) ? p.meta : l[0];
    if (meta) {
      por(meta, Math.ceil(quantas * 0.6));
      const outros = lista().filter((id) => id !== meta).slice(0, 4);
      if (resta > 0 && outros.length) por(outros[Math.min(outros.length - 1, Math.floor(sorteio() * outros.length))], resta);
      while (resta > 0) { const s = lista(); if (!s.length) break; por(s[0], resta); }
    }
    if (resta > 0) { r.moedas = resta * P.cxPecaSobra; p.moedas += r.moedas; }
    return r;
  }
  // o extra: uma pintura ou uma foto que ainda não tem (na comum, só as mais simples)
  function darExtra(p, tipo, P, sorteio) {
    const caras = PINTURAS.filter((x) => x.id !== 'original' && !temPintura(p, x.id)).filter((x) => tipo !== 'comum' || precoPintura(x.id, P) <= 6000).map((x) => ({ tipo: 'pintura', id: x.id, nome: x.nome }));
    const fotos = FOTOS.filter((x) => x.de === 'caixa' && !p.fotos.includes(x.id)).map((x) => ({ tipo: 'foto', id: x.id, nome: x.nome }));
    const l = sorteio() < 0.5 && caras.length ? caras : fotos.length ? fotos : caras;
    if (!l.length) return null;
    const x = l[Math.min(l.length - 1, Math.floor(sorteio() * l.length))];
    if (x.tipo === 'pintura') p.pinturas.push(x.id); else p.fotos.push(x.id);
    return x;
  }
  function abrirCaixa(p, tipo, P, disponiveis, sorteio) {
    const s = sorteio || Math.random, C = CAIXAS[tipo];
    if (!C || !(p.caixas[tipo] > 0)) return null;
    p.caixas[tipo]--;
    const k = 'cx' + C.chave, moedas = entre(P[k + 'MoedasMin'], P[k + 'MoedasMax'], s);
    p.moedas += moedas;
    const q = darPecas(p, entre(P[k + 'PecasMin'], P[k + 'PecasMax'], s), P, disponiveis, s);
    p.semExtra[tipo]++;
    let extra = null;
    if (s() * 100 < P[k + 'Extra'] || p.semExtra[tipo] >= P[k + 'Garante']) { extra = darExtra(p, tipo, P, s); p.semExtra[tipo] = 0; }
    return { tipo, moedas, pecas: q.pecas, montou: q.montou, sobra: q.moedas, extra };
  }
  // o que pode vir numa caixa, para mostrar antes de abrir
  function dentroDaCaixa(tipo, P) {
    const k = 'cx' + CAIXAS[tipo].chave;
    return { moedas: [P[k + 'MoedasMin'], P[k + 'MoedasMax']], pecas: [P[k + 'PecasMin'], P[k + 'PecasMax']], extra: P[k + 'Extra'], garante: P[k + 'Garante'] };
  }

  // ---------- prêmio do dia ----------
  const PASSOS = [['moedas', 'dia1'], ['comum', 'dia2'], ['moedas', 'dia3'], ['pecas', 'dia4'], ['moedas', 'dia5'], ['rara', 'dia6'], ['lendaria', 'dia7']];
  // quem volta o relógio do aparelho não ganha de novo; mas, se a data guardada está dias à frente (o relógio estava errado), o dia de
  // hoje passa a valer, para a pessoa não ficar sem prêmio até lá
  const adiante = (data, hoje) => data > hoje && Date.parse(data) - Date.parse(hoje) > 36 * 3600e3;
  const outroDia = (data, hoje) => data !== hoje && (!(data > hoje) || adiante(data, hoje));
  function premioDoDia(p, P, hoje) {
    if (adiante(p.bonus.data, hoje)) p.bonus.data = hoje;
    return { pode: !p.bonus.data || hoje > p.bonus.data, passo: p.bonus.passo, lista: PASSOS.map(([que, id]) => ({ que, n: P[id] })) };
  }
  function pegarPremio(p, P, hoje, disponiveis, sorteio) {
    const q = premioDoDia(p, P, hoje);
    if (!q.pode) return null;
    const { que, n } = q.lista[q.passo], r = { que, n, passo: q.passo, pecas: [], montou: [], sobra: 0 };
    if (que === 'moedas') p.moedas += n;
    else if (que === 'pecas') { const d = darPecas(p, n, P, disponiveis, sorteio || Math.random); Object.assign(r, { pecas: d.pecas, montou: d.montou, sobra: d.moedas }); }
    else p.caixas[que] += n;
    p.bonus = { data: hoje, passo: (q.passo + 1) % PASSOS.length };
    return r;
  }

  // ---------- desafios do dia ----------
  // três por dia, um de cada dificuldade, sorteados pelo dia e pelo piloto. conta: 'soma' junta as partidas do dia; 'maior' vale a melhor
  const DESAFIOS = {
    abates: { metas: [5, 12, 20], conta: 'soma', texto: (n) => 'Derrube ' + n + ' caças' },
    tiros: { metas: [2, 5, 10], conta: 'soma', texto: (n) => 'Derrube ' + n + ' caças com tiros' },
    misseis: { metas: [3, 6, 12], conta: 'soma', texto: (n) => 'Derrube ' + n + ' caças com teleguiados' },
    partidas: { metas: [2, 4, 6], conta: 'soma', texto: (n) => 'Termine ' + n + ' partidas' },
    vitorias: { metas: [1, 2, 3], conta: 'soma', texto: (n) => 'Vença ' + n + (n === 1 ? ' mata-mata' : ' mata-matas') },
    niveis: { metas: [3, 5, 7], conta: 'maior', texto: (n) => 'Passe do nível ' + n + ' na sobrevivência' },
    missoes: { metas: [1, 2, 3], conta: 'soma', texto: (n) => 'Cumpra ' + n + (n === 1 ? ' missão' : ' missões') },
    estrelas: { metas: [2, 4, 6], conta: 'soma', texto: (n) => 'Ganhe ' + n + ' estrelas nas missões' },
    pontos: { metas: [800, 2000, 4000], conta: 'soma', texto: (n) => 'Faça ' + n.toLocaleString('pt-BR') + ' pontos' },
    sequencia: { metas: [2, 3, 4], conta: 'maior', texto: (n) => 'Derrube ' + n + ' caças em sequência' },
  };
  function desafiosDoDia(p, P, hoje) {
    if (outroDia(p.desafios.data, hoje)) {
      const s = sorteioDe(hoje + '|' + p.criado), tipos = Object.keys(DESAFIOS), lista = [];
      for (let k = 0; k < 3; k++) {
        const t = tipos.splice(Math.floor(s() * tipos.length), 1)[0];
        // (derrubar, com tiros e com teleguiados são parecidos: só um deles por dia)
        if (['abates', 'tiros', 'misseis'].includes(t)) for (const x of ['abates', 'tiros', 'misseis']) { const i = tipos.indexOf(x); if (i >= 0) tipos.splice(i, 1); }
        lista.push({ t, k, feito: 0, pago: false });
      }
      p.desafios = { data: hoje, lista, extra: false };
    }
    return p.desafios.lista.filter((d) => DESAFIOS[d.t]).map((d) => ({ tipo: d.t, texto: DESAFIOS[d.t].texto(DESAFIOS[d.t].metas[d.k]), meta: DESAFIOS[d.t].metas[d.k], feito: Math.min(d.feito, DESAFIOS[d.t].metas[d.k]), moedas: P['desafio' + (d.k + 1)], pago: d.pago }));
  }

  // ---------- o prêmio de uma partida ----------
  // partida: { modo: 'equipe' | 'sobrevivencia' | 'missoes', rede, pontos, abates, ases, tiros, misseis, sequencia, tempo, saiu,
  //   resultado: 1 venceu, 0 empate, -1 perdeu (mata-mata), niveis: níveis passados (sobrevivência),
  //   cumpriu, novas, repetidas, tres (missões: cumprida, estrelas novas e repetidas, três pela primeira vez) }
  // Quem sai no meio recebe os pontos e as moedas do que fez, sem o prêmio da vitória nem caixa.
  function pagarPartida(p, partida, P, hoje) {
    const g = Object.assign({ pontos: 0, abates: 0, ases: 0, tiros: 0, misseis: 0, sequencia: 0, tempo: 0, resultado: 0, niveis: 0, novas: 0, repetidas: 0 }, partida);
    if (outroDia(p.dia.data, hoje)) p.dia = { data: hoje, caixas: 0, vitoria: false };
    desafiosDoDia(p, P, hoje);
    const pontos = inteiro(g.pontos), linhas = [], soma = (texto, n) => { n = inteiro(n); if (n > 0) linhas.push([texto, n]); };
    const antes = nivelDe(p.xp, P), patAntes = patenteDe(antes.nivel, P);
    soma('Pontos da partida', pontos * P.ecoPorPonto);
    let venceu = false, caixa = null;
    if (g.modo === 'equipe' && !g.saiu) {
      venceu = g.resultado > 0;
      soma(venceu ? 'Vitória' : g.resultado < 0 ? 'Derrota' : 'Empate', venceu ? P.ecoVitoria : g.resultado < 0 ? P.ecoDerrota : P.ecoEmpate);
      if (venceu) caixa = 'comum';
    } else if (g.modo === 'sobrevivencia') {
      soma(g.niveis === 1 ? '1 nível passado' : g.niveis + ' níveis passados', g.niveis * P.ecoNivelSobrev);
      venceu = !g.saiu && g.niveis >= P.cxSobrevComum;
      if (venceu) caixa = g.niveis >= P.cxSobrevRara ? 'rara' : 'comum';
    } else if (g.modo === 'missoes' && g.cumpriu) {
      venceu = true;
      soma('Missão cumprida', P.ecoMissao);
      soma(g.novas === 1 ? '1 estrela nova' : g.novas + ' estrelas novas', g.novas * P.ecoEstrela);
      soma(g.repetidas === 1 ? '1 estrela repetida' : g.repetidas + ' estrelas repetidas', g.repetidas * P.ecoEstrelaRep);
      caixa = g.tres ? 'rara' : 'comum';
    }
    let moedas = linhas.reduce((s, l) => s + l[1], 0);
    const primeira = venceu && !p.dia.vitoria && P.ecoPrimeira > 1;
    if (primeira) { const mais = inteiro(moedas * (P.ecoPrimeira - 1)); linhas.push(['Primeira vitória do dia', mais]); moedas += mais; }
    if (venceu) p.dia.vitoria = true;
    if (moedas > P.ecoTeto) { linhas.push(['Máximo por partida', inteiro(P.ecoTeto) - moedas]); moedas = inteiro(P.ecoTeto); }
    const caixas = { comum: 0, rara: 0, lendaria: 0 };
    let limite = false;
    if (caixa) { if (p.dia.caixas < P.cxPorDia) { p.dia.caixas++; caixas[caixa]++; } else limite = true; }
    // os desafios do dia
    const feitos = { abates: g.abates, tiros: g.tiros, misseis: g.misseis, partidas: g.saiu ? 0 : 1, vitorias: g.modo === 'equipe' && venceu ? 1 : 0, niveis: g.niveis, missoes: g.modo === 'missoes' && g.cumpriu ? 1 : 0, estrelas: g.novas + g.repetidas, pontos, sequencia: g.sequencia };
    const desafios = [];
    for (const d of p.desafios.lista) {
      const D = DESAFIOS[d.t];
      if (!D || d.pago) continue;
      const x = inteiro(feitos[d.t]);
      d.feito = D.conta === 'maior' ? Math.max(d.feito, x) : d.feito + x;
      if (d.feito >= D.metas[d.k]) { d.pago = true; const n = inteiro(P['desafio' + (d.k + 1)]); desafios.push({ texto: D.texto(D.metas[d.k]), moedas: n }); }
    }
    const moedasDesafios = desafios.reduce((s, d) => s + d.moedas, 0);
    let todos = false;
    if (!p.desafios.extra && p.desafios.lista.length && p.desafios.lista.every((d) => d.pago)) { p.desafios.extra = todos = true; caixas.rara++; }
    // nível
    p.xp += pontos;
    const depois = nivelDe(p.xp, P), subiu = [];
    for (let n = antes.nivel + 1; n <= depois.nivel; n++) {
      const q = n % P.cxNivelLendaria === 0 ? 'lendaria' : n % P.cxNivelRara === 0 ? 'rara' : 'comum', m = inteiro(P.ecoSubir * n);
      subiu.push({ nivel: n, moedas: m, caixa: q });
      caixas[q]++;
      for (const f of FOTOS) if (f.de === 'nivel' && n >= f.n && !p.fotos.includes(f.id)) p.fotos.push(f.id);
    }
    const moedasNivel = subiu.reduce((s, x) => s + x.moedas, 0);
    p.moedas += moedas + moedasDesafios + moedasNivel;
    for (const t in caixas) p.caixas[t] += caixas[t];
    // os números da carreira
    const N = p.numeros;
    if (!g.saiu) N.partidas++;
    if (g.modo === 'equipe' && venceu) N.vitorias++;
    if (g.modo === 'missoes' && g.cumpriu) N.missoes++;
    N.abates += inteiro(g.abates);
    N.ases += inteiro(g.ases);
    N.tempo += inteiro(g.tempo);
    if (g.modo === 'sobrevivencia') { N.melhorNivel = Math.max(N.melhorNivel, inteiro(g.niveis) + 1); N.melhorPontos = Math.max(N.melhorPontos, pontos); }
    const pat = patenteDe(depois.nivel, P);
    return { linhas, moedas, desafios, moedasDesafios, todos, subiu, moedasNivel, total: moedas + moedasDesafios + moedasNivel, pontos, caixas, limite, primeira, antes, depois, patente: pat.k > patAntes.k ? pat.nome : null };
  }

  // ---------- quem já jogava antes do dinheiro ----------
  // Recebe o nível da patente que já tinha (não perde nada), moedas pelo que fez e o caça que estava usando.
  // PATENTES_ANTIGAS: quantos caças derrubados pedia cada patente até a versão 10
  const PATENTES_ANTIGAS = [0, 5, 20, 50, 100, 200, 400, 700, 1200, 2000];
  function chegada(p, velho, P) {
    const abates = inteiro(velho.abates), estrelas = inteiro(velho.estrelas);
    let k = 0;
    while (k + 1 < PATENTES_ANTIGAS.length && abates >= PATENTES_ANTIGAS[k + 1]) k++;
    const de = nivelDaPatente(k, P), ate = k + 1 < PATENTES.length ? nivelDaPatente(k + 1, P) : de + 1;
    const parte = k + 1 < PATENTES_ANTIGAS.length ? (abates - PATENTES_ANTIGAS[k]) / (PATENTES_ANTIGAS[k + 1] - PATENTES_ANTIGAS[k]) : 0;
    const nivel = de + (ate - de) * parte, n0 = Math.floor(nivel);
    p.xp = Math.max(p.xp, Math.round(pontosDoNivel(n0, P) + (pontosDoNivel(n0 + 1, P) - pontosDoNivel(n0, P)) * (nivel - n0)));
    const moedas = Math.min(P.velhoTeto, abates * P.velhoAbate + estrelas * P.velhoEstrela);
    p.moedas += moedas;
    p.caixas.rara += P.inicioCaixas;
    p.numeros.abates = abates;
    p.numeros.ases = inteiro(velho.ases);
    p.numeros.missoes = inteiro(velho.missoes);
    p.numeros.melhorNivel = inteiro(velho.melhorNivel);
    p.numeros.melhorPontos = inteiro(velho.melhorPontos);
    let caca = null;
    if (velho.caca && ORDEM.includes(velho.caca) && ganharCaca(p, velho.caca)) caca = velho.caca;
    for (const f of FOTOS) if (f.de === 'nivel' && n0 >= f.n && !p.fotos.includes(f.id)) p.fotos.push(f.id);
    return { jogava: abates > 0 || estrelas > 0 || !!caca, moedas, nivel: nivelDe(p.xp, P).nivel, caca, caixas: P.inicioCaixas, abates, estrelas };
  }

  // ---------- as fotos ----------
  // (o lugar de cada uma na folha é a ordem daqui: foto nova entra sempre no fim)
  for (const [id, nome, de, n] of [
    ['azul', 'Capacete azul', 'gratis'], ['brasil', 'Capacete do Brasil', 'gratis'], ['preto', 'Capacete preto', 'gratis'], ['rosa', 'Capacete rosa', 'gratis'], ['laranja', 'Capacete laranja', 'gratis'], ['mata', 'Capacete camuflado', 'gratis'],
    ['barba', 'Comandante', 'gratis'], ['topete', 'Veterano', 'gratis'], ['raio', 'Capacete do raio', 'caixa'], ['tigre', 'Capacete de tigre', 'caixa'], ['chamas', 'Capacete em chamas', 'caixa'], ['gelo', 'Capacete de gelo', 'caixa'],
    ['aguia', 'Águia', 'caixa'], ['lobo', 'Lobo', 'caixa'], ['caveira', 'Caveira de prata', 'caixa'], ['serpente', 'Serpente alada', 'caixa'], ['bussola', 'Rosa dos ventos', 'nivel', 5], ['fenix', 'Fênix', 'nivel', 10],
    ['pirata', 'Caveira de ouro', 'nivel', 20], ['ouro', 'Capacete de ouro', 'nivel', 30], ...ORDEM.map((c) => ['c_' + c, FICHAS[c].curto, 'caca', c]),
  ]) foto(id, nome, de, n);
  return {
    VERSAO, ORDEM, FICHAS, MELHORIAS, MAXIMO_MELHORIA, FORCAS, PINTURAS, CAIXAS, FOTOS, PATENTES, IGUAL, DESAFIOS,
    valores, diaDe, sorteioDe, novoPerfil, arrumar, pontosDoNivel, nivelDe, patenteDe, temCaca, precoDe, comprarCaca, ganharCaca, precoMelhoria, melhorar, forcaDe, forcaNoOnline,
    precoPintura, temPintura, comprarPintura, usarPintura, temFoto, abrirCaixa, dentroDaCaixa, premioDoDia, pegarPremio, desafiosDoDia, pagarPartida, chegada,
  };
})();
