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
    { id: 'missil', nome: 'Míssil', forca: 'trava', efeito: 'distância' },      // (esta soma quilômetros, não por cento)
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
  const cacaNovo = () => ({ motor: 0, asas: 0, casco: 0, canhao: 0, radar: 0, missil: 0, pintura: 'original' });
  function novoPerfil(agora) {
    const t = agora === undefined ? Date.now() : agora;
    return {
      v: VERSAO, id: null, nome: '', foto: FOTOS.length ? FOTOS[0].id : '', moedas: 0, xp: 0,
      cacas: { [ORDEM[0]]: cacaNovo() }, meta: null, pecas: {}, caixas: { comum: 0, rara: 0, lendaria: 0 }, semExtra: { comum: 0, rara: 0, lendaria: 0 },
      pinturas: ['original'], fotos: [], dia: { data: '', caixas: 0, vitoria: false }, bonus: { data: '', passo: 0 }, desafios: { data: '', lista: [], extra: false },
      numeros: { partidas: 0, vitorias: 0, abates: 0, ases: 0, missoes: 0, melhorNivel: 0, melhorPontos: 0, tempo: 0, tiros: 0, misseis: 0, foguetes: 0, medalhas: 0, melhorSerie: 0, caixas: 0 }, criado: t, mudado: t,
      // vitórias seguidas; quando pegou a última caixa da base; até que grau pegou de cada conquista; o que já fez da história e do treino
      serie: 0, base: { hora: 0 }, conquistas: {}, historia: 0, treino: 0,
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
    for (const k in r.numeros) r.numeros[k] = inteiro(r.numeros[k]);
    r.serie = inteiro(p.serie);
    r.base = { hora: inteiro(p.base && p.base.hora) };
    r.conquistas = {};
    for (const c of CONQUISTAS) r.conquistas[c.id] = Math.min(3, inteiro(p.conquistas && p.conquistas[c.id]));
    r.historia = inteiro(p.historia);
    r.treino = inteiro(p.treino);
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
  // a força de um caça: 1 = a do F-16D sem melhorias. semMelhorias: só a de fábrica. A soma é em pontos: 104% com +6% dá 110%.
  // trava: a que distância o míssil dele trava, em km; mvel: a velocidade do míssil, 1 = a da tabela de voo
  function forcaDe(p, id, P, semMelhorias) {
    const c = !semMelhorias && p.cacas[id], r = {};
    for (const [f] of FORCAS) r[f] = P[id + '_' + f] / 100;
    r.trava = P[id + '_trava'];
    r.mvel = P[id + '_mvel'] / 100;
    if (c) for (const m of MELHORIAS) r[m.forca] += c[m.id] * (m.id === 'missil' ? P[id + '_travaMais'] : P.melhoraGanho / 100);
    r.misseis = Math.round(P[id + '_misseis']);
    r.flares = Math.round(P[id + '_flares']);
    return r;
  }
  // o poder: um número só para comparar caças e ver a melhoria valer. O F-16D sem melhorias tem 500
  function poderDe(p, id, P, semMelhorias) {
    const f = forcaDe(p, id, P, semMelhorias);
    // (a curva pesa o dobro: é o que mais decide uma briga)
    return Math.round(500 + (f.vel + f.curva * 2 + f.casco + f.tiro + f.radar * 0.7 - 5.7) * 250 + (f.trava - 2) * 20 + (f.mvel - 1) * 50 + f.misseis * 7.5 + f.flares * 5);
  }
  const IGUAL = { vel: 1, curva: 1, casco: 1, tiro: 1, radar: 1, misseis: 0, flares: 0, trava: 2, mvel: 1 };
  // no online, só vale a parte da vantagem que a tabela manda (0 = todos iguais). A distância da trava é a da sala, igual para todos
  function forcaNoOnline(f, P) {
    const k = P.onlineForca / 100, r = {};
    for (const [x] of FORCAS) r[x] = 1 + (f[x] - 1) * k;
    r.misseis = Math.round(f.misseis * k);
    r.flares = Math.round(f.flares * k);
    r.trava = 0;
    r.mvel = 1 + (f.mvel - 1) * k;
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
    p.numeros.caixas++;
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

  // ---------- entrega da base ----------
  // Uma caixa comum de graça de tantas em tantas horas. Só uma espera: a contagem recomeça quando a pessoa pega. Ninguém perde nada por
  // não voltar, e quem mexe no relógio do aparelho não ganha a mais (com a hora guardada no futuro, a contagem recomeça).
  function caixaDaBase(p, P, agora) {
    const t = P.baseHoras * 3600e3;
    if (p.base.hora > agora) p.base.hora = agora;
    const falta = Math.max(0, p.base.hora + t - agora);
    return { pode: falta <= 0, falta, parte: 1 - falta / t };
  }
  function pegarDaBase(p, P, agora) {
    if (!caixaDaBase(p, P, agora).pode) return null;
    p.base.hora = agora;
    p.caixas.comum++;
    return 'comum';
  }

  // ---------- treino com o comandante ----------
  // O presente de quem termina o treino, uma vez só. Devolve o que a pessoa ganhou, ou null se já tinha ganhado
  function pagarTreino(p, P) {
    if (p.treino) return null;
    p.treino = 1;
    const moedas = inteiro(P.treinoMoedas), rara = inteiro(P.treinoCaixas);
    p.moedas += moedas;
    p.caixas.rara += rara;
    return { moedas, rara };
  }

  // ---------- medalhas da batalha ----------
  const MEDALHAS = {
    primeiro: { nome: 'Primeiro abate', chave: 'medPrimeiro' }, duplo: { nome: 'Abate duplo', chave: 'medDuplo' }, triplo: { nome: 'Abate triplo', chave: 'medTriplo' }, multiplo: { nome: 'Abate múltiplo', chave: 'medMultiplo' },
    dobra: { nome: 'Dose dupla', chave: 'medDobra' }, seq3: { nome: 'Em chamas', chave: 'medSeq3' }, seq5: { nome: 'Imparável', chave: 'medSeq5' },
    foguete: { nome: 'Na mosca', chave: 'medFoguete' }, vinganca: { nome: 'Vingança', chave: 'medVinganca' },
    inteiro: { nome: 'Casco de ferro', chave: 'medInteiro' }, limpo: { nome: 'Nenhum dano', chave: 'medLimpo' }, melhor: { nome: 'Melhor da partida', chave: 'medMelhor' },
  };
  // quanto as medalhas de uma partida valem: em pontos, para o nível, e em moedas (o mesmo tanto, ganhando ou perdendo; na sobrevivência com um
  // máximo menor, e nas missões nada). teto: passou do máximo
  function somaMedalhas(quais, P, modo) {
    let soma = 0;
    for (const id in MEDALHAS) soma += inteiro((quais || {})[id]) * inteiro(P[MEDALHAS[id].chave]);
    const pontos = Math.min(soma, inteiro(P.medTeto)), moedas = modo === 'equipe' ? pontos : modo === 'sobrevivencia' ? Math.min(pontos, inteiro(P.medTetoSobrev)) : 0;
    return { pontos, moedas, teto: moedas > 0 && moedas < soma };
  }

  // ---------- conquistas da carreira ----------
  // Três graus cada uma. conta: de onde sai o número; metas: bronze, prata e ouro
  const melhoriasDe = (p) => Object.values(p.cacas).reduce((s, c) => s + MELHORIAS.reduce((q, m) => q + (c[m.id] || 0), 0), 0);
  const CONQUISTAS = [
    { id: 'cacador', nome: 'Caçador', metas: [25, 250, 1500], conta: (p) => p.numeros.abates, texto: (n) => 'Derrube ' + n + ' caças' },
    { id: 'vencedor', nome: 'Vencedor', metas: [5, 50, 250], conta: (p) => p.numeros.vitorias, texto: (n) => 'Vença ' + n + ' mata-matas' },
    { id: 'invencivel', nome: 'Invencível', metas: [3, 5, 10], conta: (p) => p.numeros.melhorSerie, texto: (n) => 'Vença ' + n + ' vezes seguidas' },
    { id: 'teleguiado', nome: 'Olho no alvo', metas: [10, 100, 600], conta: (p) => p.numeros.misseis, texto: (n) => 'Derrube ' + n + ' com teleguiados' },
    { id: 'atirador', nome: 'Atirador', metas: [10, 100, 500], conta: (p) => p.numeros.tiros, texto: (n) => 'Derrube ' + n + ' com tiros' },
    { id: 'foguete', nome: 'Sem guia', metas: [3, 25, 150], conta: (p) => p.numeros.foguetes, texto: (n) => 'Derrube ' + n + ' com foguetes' },
    { id: 'ases', nome: 'Caça-ases', metas: [1, 10, 50], conta: (p) => p.numeros.ases, texto: (n) => (n === 1 ? 'Derrube um ás' : 'Derrube ' + n + ' ases') },
    { id: 'sobrevivente', nome: 'Sobrevivente', metas: [4, 8, 15], conta: (p) => p.numeros.melhorNivel, texto: (n) => 'Chegue ao nível ' + n + ' da sobrevivência' },
    { id: 'dever', nome: 'Dever cumprido', metas: [3, 20, 100], conta: (p) => p.numeros.missoes, texto: (n) => 'Cumpra ' + n + ' missões' },
    { id: 'condecorado', nome: 'Condecorado', metas: [10, 150, 1000], conta: (p) => p.numeros.medalhas, texto: (n) => 'Ganhe ' + n + ' medalhas' },
    { id: 'colecao', nome: 'Colecionador', metas: [2, 6, ORDEM.length], conta: (p) => Object.keys(p.cacas).length, texto: (n) => 'Tenha ' + n + ' caças' },
    { id: 'oficina', nome: 'Oficina', metas: [3, 30, 150], conta: (p) => melhoriasDe(p), texto: (n) => 'Compre ' + n + ' melhorias' },
  ];
  // o grau que está em jogo em cada uma: nivel (quantos já pegou), meta, feito, pode (já dá para pegar)
  function conquistas(p, P) {
    return CONQUISTAS.map((c) => {
      const nivel = p.conquistas[c.id] || 0, k = Math.min(nivel, 2), meta = c.metas[k], tem = inteiro(c.conta(p));
      return { id: c.id, nome: c.nome, nivel, tudo: nivel >= 3, grau: k + 1, meta, feito: Math.min(tem, meta), texto: c.texto(meta), pode: nivel < 3 && tem >= meta, moedas: inteiro(P['conquista' + (k + 1)]) };
    });
  }
  function pegarConquista(p, id, P) {
    const c = conquistas(p, P).find((x) => x.id === id);
    if (!c || !c.pode) return null;
    p.conquistas[id] = c.nivel + 1;
    p.moedas += c.moedas;
    return { id, nome: c.nome, grau: c.grau, moedas: c.moedas };
  }

  // ---------- a carreira ----------
  // o que cada nível dá, para mostrar o que vem pela frente
  const caixaDoNivel = (n, P) => (n % P.cxNivelLendaria === 0 ? 'lendaria' : n % P.cxNivelRara === 0 ? 'rara' : 'comum');
  function trilha(P, de, ate) {
    const l = [];
    for (let n = Math.max(2, de); n <= ate; n++) {
      const k = PATENTES.findIndex((x, i) => i > 0 && nivelDaPatente(i, P) === n), f = FOTOS.find((x) => x.de === 'nivel' && x.n === n);
      l.push({ nivel: n, caixa: caixaDoNivel(n, P), moedas: inteiro(P.ecoSubir * n), cacas: ORDEM.filter((id) => P[id + '_nivel'] === n && n > 1), patente: k > 0 ? PATENTES[k] : null, foto: f ? f.id : null });
    }
    return l;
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
  //   resultado: 1 venceu, 0 empate, -1 perdeu (mata-mata), lugar: 1 = o melhor da equipe, todos: true = cada um por si (online),
  //   niveis: níveis passados (sobrevivência),
  //   missao, cumpriu, novas, repetidas, tres (missões: qual, se cumpriu, estrelas novas e repetidas, três pela primeira vez) }
  //   medalhas: { duplo: 2, triplo: 1… } quantas de cada (MEDALHAS)
  // As moedas vêm do lugar na equipe, dos níveis passados, da missão e das medalhas; os pontos (e as medalhas) fazem subir de nível. Quem sai no
  // meio recebe os pontos do que fez (e os níveis que já passou), sem o prêmio do resultado, sem as moedas das medalhas e sem caixa.
  function pagarPartida(p, partida, P, hoje) {
    const g = Object.assign({ pontos: 0, abates: 0, ases: 0, tiros: 0, misseis: 0, sequencia: 0, tempo: 0, resultado: 0, lugar: 1, niveis: 0, missao: 1, novas: 0, repetidas: 0, foguetes: 0, medalhas: {} }, partida);
    if (outroDia(p.dia.data, hoje)) p.dia = { data: hoje, caixas: 0, vitoria: false };
    desafiosDoDia(p, P, hoje);
    const pontos = inteiro(g.pontos), linhas = [], soma = (texto, n) => { n = inteiro(n); if (n > 0) linhas.push([texto, n]); };
    const antes = nivelDe(p.xp, P), patAntes = patenteDe(antes.nivel, P);
    let venceu = false, caixa = null;
    if (g.modo === 'equipe' && !g.saiu) {
      const lugar = Math.max(1, inteiro(g.lugar)), doLugar = P[lugar > 1 ? 'ecoVitoria' + Math.min(4, lugar) : 'ecoVitoria'];
      venceu = g.resultado > 0;
      if (g.todos) soma(lugar + 'º lugar', lugar < 4 ? doLugar : P.ecoDerrota);
      else if (venceu) soma('Vitória, ' + lugar + 'º lugar', doLugar);
      else soma(g.resultado < 0 ? 'Derrota' : 'Empate', g.resultado < 0 ? P.ecoDerrota : P.ecoEmpate);
      if (venceu) caixa = 'comum';
    } else if (g.modo === 'sobrevivencia') {
      soma(g.niveis === 1 ? '1 nível passado' : g.niveis + ' níveis passados', g.niveis * P.ecoNivelSobrev);
      venceu = !g.saiu && g.niveis >= P.cxSobrevComum;
      if (venceu) caixa = g.niveis >= P.cxSobrevRara ? 'rara' : 'comum';
    } else if (g.modo === 'missoes' && g.cumpriu) {
      venceu = true;
      soma('Missão ' + inteiro(g.missao) + ' cumprida', P['ecoMissao' + inteiro(g.missao)]);
      caixa = g.tres ? 'rara' : 'comum';
    }
    let moedas = linhas.reduce((s, l) => s + l[1], 0);
    // a primeira vitória do dia e a conta das seguidas (só para a conquista Invencível, sem moedas) são do mata-mata: uma derrota ou sair no meio
    // zera a sequência; empate não mexe
    const mataMata = g.modo === 'equipe', vitoria = mataMata && venceu, serieAntes = p.serie;
    if (vitoria) p.serie++; else if (mataMata && (g.saiu || g.resultado < 0)) p.serie = 0;
    const primeira = vitoria && !p.dia.vitoria && P.ecoPrimeira > 1;
    if (primeira) { const mais = inteiro(moedas * (P.ecoPrimeira - 1)); linhas.push(['Primeira vitória do dia', mais]); moedas += mais; }
    if (vitoria) p.dia.vitoria = true;
    // as medalhas da batalha (depois da primeira do dia, que não dobra o valor delas)
    const medalhas = [], das = somaMedalhas(g.medalhas, P, g.saiu ? '' : g.modo), valem = das.pontos;
    let quantas = 0;
    for (const id in MEDALHAS) {
      const q = inteiro((g.medalhas || {})[id]);
      if (!q) continue;
      quantas += q;
      medalhas.push({ id, nome: MEDALHAS[id].nome, n: q, pontos: q * inteiro(P[MEDALHAS[id].chave]) });
    }
    if (das.moedas) { linhas.push(['Medalhas', das.moedas]); moedas += das.moedas; }
    const caixas = { comum: 0, rara: 0, lendaria: 0 };
    let limite = false;
    if (caixa) { if (p.dia.caixas < P.cxPorDia) { p.dia.caixas++; caixas[caixa]++; } else limite = true; }
    // os desafios do dia
    const feitos = { abates: g.abates, tiros: g.tiros, misseis: g.misseis, partidas: g.saiu ? 0 : 1, vitorias: vitoria ? 1 : 0, niveis: g.niveis, missoes: g.modo === 'missoes' && g.cumpriu ? 1 : 0, estrelas: g.novas + g.repetidas, pontos, sequencia: g.sequencia };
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
    p.xp += pontos + valem;
    const depois = nivelDe(p.xp, P), subiu = [];
    for (let n = antes.nivel + 1; n <= depois.nivel; n++) {
      const q = caixaDoNivel(n, P), m = inteiro(P.ecoSubir * n);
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
    if (vitoria) N.vitorias++;
    if (g.modo === 'missoes' && g.cumpriu) N.missoes++;
    N.abates += inteiro(g.abates);
    N.ases += inteiro(g.ases);
    N.tempo += inteiro(g.tempo);
    N.tiros += inteiro(g.tiros);
    N.misseis += inteiro(g.misseis);
    N.foguetes += inteiro(g.foguetes);
    N.medalhas += quantas;
    N.melhorSerie = Math.max(N.melhorSerie, p.serie);
    if (g.modo === 'sobrevivencia') { N.melhorNivel = Math.max(N.melhorNivel, inteiro(g.niveis) + 1); N.melhorPontos = Math.max(N.melhorPontos, pontos); }
    const pat = patenteDe(depois.nivel, P);
    return { linhas, moedas, desafios, moedasDesafios, todos, subiu, moedasNivel, total: moedas + moedasDesafios + moedasNivel, pontos: pontos + valem, dasMedalhas: valem, moedasMedalhas: das.moedas, medalhasNoTeto: das.teto, caixas, limite, primeira, medalhas, serie: p.serie, serieAntes, venceu, vitoria, antes, depois, patente: pat.k > patAntes.k ? pat.nome : null };
  }

  // ---------- quase lá ----------
  // O que a pessoa está mais perto de ganhar, para a tela inicial e para o fim da partida: primeiro o que já dá para pegar, depois o que
  // falta menos. onde: a tela que resolve; parte: de 0 a 1; pronto: já é só pegar
  function quaseLa(p, P, hoje, agora, disponiveis) {
    const l = [], por = (tipo, onde, parte, pronto, mais) => l.push(Object.assign({ tipo, onde, parte: Math.max(0, Math.min(1, parte)), pronto: !!pronto }, mais));
    const id = disponiveis.includes(p.meta) && !temCaca(p, p.meta) ? p.meta : ORDEM.find((x) => disponiveis.includes(x) && !temCaca(p, x)), n = nivelDe(p.xp, P);
    if (id) {
      const c = precoDe(p, id, P), falta = Math.max(0, c.preco - p.moedas);
      por('caca', 'hangar', c.noNivel || c.preco === 0 ? (c.preco ? p.moedas / c.preco : 1) : Math.min(p.moedas / c.preco, (n.nivel - 1 + n.parte) / (c.nivel - 1)), !falta && (c.noNivel || c.preco === 0), { id, falta, preco: c.preco, nivel: c.nivel, noNivel: c.noNivel });
    }
    if (!p.treino && (P.treinoMoedas > 0 || P.treinoCaixas > 0)) por('treino', 'treino', 1, true, { moedas: inteiro(P.treinoMoedas), rara: inteiro(P.treinoCaixas) });
    if (premioDoDia(p, P, hoje).pode) por('dia', 'premios', 1, true);
    const b = caixaDaBase(p, P, agora);
    por('base', 'caixas', b.parte, b.pode, { falta: b.falta });
    // cada conquista e cada desafio contam uma vez só: o mais perto de cada tipo
    const perto = (q) => q.sort((x, y) => y.parte - x.parte)[0], cs = conquistas(p, P).filter((c) => !c.tudo).map((c) => ({ id: c.id, nome: c.nome, texto: c.texto, feito: c.feito, meta: c.meta, moedas: c.moedas, parte: c.feito / c.meta, pode: c.pode }));
    const c = perto(cs), d = perto(desafiosDoDia(p, P, hoje).filter((x) => !x.pago).map((x) => ({ texto: x.texto, feito: x.feito, meta: x.meta, moedas: x.moedas, parte: x.feito / x.meta })));
    if (c) por('conquista', 'perfil', c.parte, c.pode, { id: c.id, nome: c.nome, texto: c.texto, feito: c.feito, meta: c.meta, moedas: c.moedas });
    if (d) por('desafio', 'premios', d.parte, false, { texto: d.texto, feito: d.feito, meta: d.meta, moedas: d.moedas });
    por('nivel', 'perfil', n.parte, false, { nivel: n.nivel + 1, falta: n.falta, caixa: caixaDoNivel(n.nivel + 1, P), moedas: inteiro(P.ecoSubir * (n.nivel + 1)) });
    return l.sort((x, y) => y.pronto - x.pronto || y.parte - x.parte);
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
    MEDALHAS, somaMedalhas, CONQUISTAS, conquistas, pegarConquista, caixaDaBase, pegarDaBase, pagarTreino, trilha, caixaDoNivel, melhoriasDe, poderDe, quaseLa,
  };
})();
