// O hangar: a tela inicial, a loja dos caças, as melhorias, as pinturas, as caixas, o prêmio do dia e o perfil do piloto. As regras e as
// contas ficam em economia.js; aqui ficam as telas, o hangar em 3D e o que é guardado no aparelho (voo-perfil).
// O jogo chama VOO_HANGAR(jogo) uma vez, com o que o hangar precisa dele, e recebe de volta as funções do fim deste arquivo.
// Ao mudar este arquivo, suba o ?v= dele no index.html.
globalThis.VOO_HANGAR = (jogo) => {
  'use strict';
  const { THREE, renderer, LEVE, CACAS, cacaCache } = jogo;
  const E = globalThis.VOO_ECONOMIA;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
  const ic = (nome, classe) => '<svg class="ic' + (classe ? ' ' + classe : '') + '" aria-hidden="true"><use href="#i-' + nome + '"/></svg>';
  const limpo = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const plural = (n, um, varios) => fmt(n) + ' ' + (n === 1 ? um : varios);
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- o que fica guardado no aparelho ----------
  const CHAVE = 'voo-perfil', CHAVE_ABERTA = 'voo-partida';
  const ler = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const gravar = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
  let P = E.valores();                     // os números da tabela, página Progresso
  const existe = (id) => !!CACAS[id];
  const LISTA = E.ORDEM.filter(existe);    // os caças que este jogo tem, do mais simples ao melhor
  let perfil = E.arrumar(ler(CHAVE)), chegou = null;
  if (!perfil) {
    // primeira vez: quem já jogava recebe pelo que fez
    perfil = E.novoPerfil();
    const carreira = ler('voo-carreira') || {}, missoes = Object.values(ler('voo-missoes') || {}), recorde = ler('voo-recorde') || {}, pref = ler('voo-livre-pref') || {};
    chegou = E.chegada(perfil, {
      abates: carreira.abates, ases: carreira.ases, missoes: missoes.length, estrelas: missoes.reduce((s, m) => s + ((m && m.estrelas) || 0), 0),
      melhorNivel: recorde.nivel, melhorPontos: recorde.pontos, caca: existe(pref.caca) ? pref.caca : null,
    }, P);
    try { perfil.nome = String(localStorage.getItem('voo-nome') || '').slice(0, 12); } catch (e) { /* sem armazenamento */ }
    perfil.novidade = 11;                  // falta mostrar o aviso da chegada
    guardarPerfil();
  }
  function guardarPerfil() {
    perfil.mudado = Date.now();
    gravar(CHAVE, perfil);
  }
  // depois de qualquer mudança: guarda e atualiza o que está na tela
  function mudou() {
    guardarPerfil();
    pintarTopo();
    if (telas[tela]) telas[tela]();
  }
  const nivel = () => E.nivelDe(perfil.xp, P);
  const patente = () => E.patenteDe(nivel().nivel, P);
  const hoje = () => E.diaDe();
  const nomePiloto = () => perfil.nome || 'Piloto';

  // ---------- as fotos de perfil: uma folha só, com 6 por linha ----------
  const POR_LINHA = 6;
  function estiloFoto(id) {
    const f = E.FOTOS.find((x) => x.id === id) || E.FOTOS[0], linhas = Math.ceil(E.FOTOS.length / POR_LINHA);
    return 'background-position:' + (f.lugar % POR_LINHA) / (POR_LINHA - 1) * 100 + '% ' + (linhas > 1 ? Math.floor(f.lugar / POR_LINHA) / (linhas - 1) * 100 : 0) + '%;background-size:' + POR_LINHA * 100 + '% ' + linhas * 100 + '%';
  }
  // ---------- as medalhas, o número do nível e as divisas da patente (os desenhos estão no index.html) ----------
  const medalha = (id, metal) => '<svg class="med' + (metal ? ' ' + metal : '') + '" viewBox="0 0 64 48" aria-hidden="true"><use href="#i-med"/>' + (id.startsWith('i-') ? '<use href="#' + id + '" x="21.500" y="12" width="21" height="21"/>' : '<use href="#m-' + id + '"/>') + '</svg>';
  const placaNivel = (n, classe) => '<span class="nv' + (classe ? ' ' + classe : '') + '">' + n + '</span>';
  // a divisa de cada patente, da mais simples à mais alta: barras em V e estrelas
  function divisa(k) {
    const v = [1, 2, 3, 1, 2, 3, 0, 0, 0, 0][k], e = [0, 0, 0, 1, 1, 1, 1, 2, 3, 4][k], l = v * 5.500 + 5, alto = v ? l + (e ? 9 : 0) : 14, largo = Math.max(18, e * 10 + 4);
    const estrela = (x, y) => '<path fill="#ffd24d" d="M' + x + ' ' + (y - 5) + 'l1.500 3.300 3.600.4-2.700 2.400.8 3.500-3.200-1.800-3.200 1.800.8-3.500-2.700-2.400 3.600-.4z"/>';
    let d = '';
    for (let i = 0; i < e; i++) d += estrela(largo / 2 + (i - (e - 1) / 2) * 10, v ? 5 : 7.500);
    for (let i = 0; i < v; i++) d += '<path fill="none" stroke="#ffd24d" stroke-width="2.800" d="M' + (largo / 2 - 7) + ' ' + (alto - 2 - i * 5.500) + 'l7-5 7 5"/>';
    return '<svg class="divisa" viewBox="0 0 ' + largo + ' ' + alto + '" aria-hidden="true">' + d + '</svg>';
  }
  const foto = (id, classe) => '<i class="foto' + (classe ? ' ' + classe : '') + '" style="' + estiloFoto(id) + '"></i>';

  // ---------- as telas ----------
  const VOLTAR = '<button class="voltar" type="button" data-voltar aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  const MOEDAS = '<span class="hg-moedas" aria-label="Suas moedas">' + ic('moeda') + '<b data-moedas></b></span>';
  const topo = (titulo, meio) => '<header class="hg-topo">' + VOLTAR + '<h2>' + titulo + '</h2>' + (meio || '') + MOEDAS + '</header>';
  $('hangar').innerHTML = topo('Hangar') + '<div class="hg-nome" id="hg-nome"></div><section class="hg-painel chapa" id="hg-painel"></section><p class="hg-espera" id="hg-espera" hidden></p><div class="hg-fila" id="hg-fila" role="group" aria-label="Caças"></div>';
  $('caixas').innerHTML = topo('Caixas') + '<div class="cx-lista"><button type="button" class="cx-base" id="cx-base"></button><div id="cx-lista" role="group" aria-label="Suas caixas"></div></div><div class="cx-pe chapa"><p id="cx-texto"></p><button class="decolar" id="cx-abrir" type="button">Abrir</button></div><div class="cx-premios" id="cx-premios" hidden></div>';
  $('premios').innerHTML = topo('Prêmios') + '<div class="pr-corpo"><section class="pr-semana"><h3>Um prêmio por dia</h3><div class="pr-dias" id="pr-dias"></div></section><section class="pr-desafios chapa"><h3>Desafios de hoje</h3><div id="pr-desafios"></div></section></div>';
  const ABAS_PERFIL = [['piloto', 'Piloto'], ['carreira', 'Carreira'], ['conquistas', 'Conquistas']];
  $('perfil').innerHTML = topo('Perfil', '<div class="abas" id="pf-abas" role="tablist">' + ABAS_PERFIL.map(([id, nome]) => '<button type="button" role="tab" data-pf="' + id + '">' + nome + '<i class="selo" hidden></i></button>').join('') + '</div>')
    + '<div class="pf-corpo" id="pf-piloto"><section class="pf-eu chapa" id="pf-eu"></section><section class="pf-fotos chapa"><h3>Escolha a sua foto</h3><div class="pf-grade" id="pf-grade" role="group" aria-label="Fotos de perfil"></div><p class="nota" id="pf-dica"></p></section></div>'
    + '<div class="pf-carreira" id="pf-carreira" hidden></div><div class="pf-conquistas" id="pf-conquistas" hidden></div>';

  let tela = null, vista = 'casa';
  const telas = { menu: pintarCasa, hangar: pintarHangar, caixas: pintarCaixas, premios: pintarPremios, perfil: pintarPerfil };
  // o hangar aparece atrás destas telas (nas outras, o que aparece é o mundo do jogo)
  const COM_HANGAR = ['capa', 'historia', 'menu', 'hangar', 'caixas', 'premios', 'perfil', 'online', 'config', 'comojogar', 'creditos'];
  const VISTA_DE = { hangar: 'hangar', caixas: 'caixas', menu: 'casa', capa: 'casa', historia: 'historia' };
  // o jogo avisa qual tela abriu (null: está voando)
  function abriu(id) {
    const antes = tela;
    tela = id;
    P = E.valores();                       // a tabela pode ter mudado
    if (antes === 'caixas' && id !== 'caixas') fecharPremios();
    vista = VISTA_DE[id] || 'fundo';
    if (id === 'hangar') { if (antes !== 'hangar') { visto = emUso(); aba = 'forca'; } }
    if (id === 'caixas' && !(perfil.caixas[caixaVista] > 0)) caixaVista = ['lendaria', 'rara', 'comum'].find((t) => perfil.caixas[t] > 0) || 'comum';
    pintarTopo();
    if (telas[id]) telas[id]();
    if (id === 'menu' || id === 'capa' || id === 'hangar') mostrarCaca(id === 'hangar' ? visto : emUso());
    else if (id === 'historia') mostrarCaca(LISTA[0]);      // o comandante apresenta o primeiro caça
    if (id === 'menu') { avisarPartidaSolta(); if (perfil.novidade || presente) mostrarNovidade(); }
  }
  // as moedas de todas as telas, e o que está esperando em cada botão da tela inicial
  let moedasTela = -1, contando = 0;
  function pintarTopo() {
    const de = moedasTela < 0 ? perfil.moedas : moedasTela, ate = perfil.moedas, por = (n) => { for (const e of document.querySelectorAll('[data-moedas]')) e.textContent = fmt(n); };
    cancelAnimationFrame(contando);
    moedasTela = ate;
    if (de === ate || reduzir) { por(ate); return; }
    const t0 = performance.now(), passo = (t) => { const k = clamp((t - t0) / 700, 0, 1), q = 1 - (1 - k) ** 3; por(de + (ate - de) * q); if (k < 1) contando = requestAnimationFrame(passo); };
    contando = requestAnimationFrame(passo);
  }

  // ----- a tela inicial
  function pintarCasa() {
    const n = nivel(), pat = patente(), id = emUso(), F = E.FICHAS[id], agora = Date.now();
    $('casa-foto').style.cssText = estiloFoto(perfil.foto);
    $('casa-nome').textContent = nomePiloto(); $('casa-nome').classList.toggle('longo', nomePiloto().length > 9);
    $('casa-patente').textContent = pat.nome;
    $('casa-divisa').innerHTML = divisa(pat.k);
    $('casa-nivel').textContent = n.nivel;
    $('casa-xp').style.width = Math.round(n.parte * 100) + '%';
    $('casa-caca-nome').textContent = F.curto;
    $('casa-caca-texto').textContent = 'Poder ' + fmt(E.poderDe(perfil, id, P));
    const meus = LISTA.filter((x) => perfil.cacas[x]);
    for (const b of document.querySelectorAll('[data-caca-vai]')) b.hidden = meus.length < 2;
    // o que cada botão tem para mostrar
    const cx = perfil.caixas.comum + perfil.caixas.rara + perfil.caixas.lendaria, base = E.caixaDaBase(perfil, P, agora), dia = E.premioDoDia(perfil, P, hoje()).pode, compra = LISTA.filter(podeComprar).pop(), prontas = E.conquistas(perfil, P).filter((c) => c.pode).length, feitos = E.desafiosDoDia(perfil, P, hoje()).filter((d) => d.pago).length;
    selo('selo-caixas', cx + base.pode ? String(cx + base.pode) : '');
    selo('selo-premio', dia ? '1' : '');
    selo('selo-hangar', compra ? '1' : '');
    selo('selo-perfil', prontas ? String(prontas) : '');
    $('diz-hangar').textContent = compra ? 'Dá para comprar o ' + E.FICHAS[compra].curto : meus.length + ' de ' + LISTA.length + ' caças';
    $('diz-caixas').textContent = base.pode ? 'Chegou uma da base' : cx ? plural(cx, 'para abrir', 'para abrir') : 'Da base em ' + faltaTempo(base.falta);
    $('diz-premios').textContent = dia ? 'Pegue o de hoje' : feitos === 3 ? 'Desafios feitos' : feitos + ' de 3 desafios';
    $('diz-perfil').textContent = prontas ? plural(prontas, 'conquista pronta', 'conquistas prontas') : 'Carreira e conquistas';
    const s = perfil.serie, e = $('casa-serie');
    e.hidden = s < 1;
    if (s) e.innerHTML = ic('chama') + '<span>' + (s > 1 ? s + ' seguidas' : 'Vença de novo') + ': <b>+' + Math.min(P.serieTeto, s * P.serieBonus) + '%</b></span>';
    mostrarQuase(true);
  }

  // ----- "falta pouco": o prêmio que está mais perto, na tela inicial (um de cada vez) e no fim da partida
  const faltaTempo = (ms) => { const m = Math.ceil(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; };
  function pecasDoQuase(q) {
    const moedas = (n) => ic('moeda') + fmt(n);
    if (q.tipo === 'caca') return { figura: '<img src="' + fotoCaca(q.id) + '" alt="">', sobre: q.pronto ? 'Já dá para comprar' : 'Próximo caça', texto: E.FICHAS[q.id].curto + (q.pronto ? '' : !q.noNivel ? ': no nível ' + q.nivel : ': faltam ' + fmt(q.falta) + ' moedas'), premio: q.pronto ? moedas(q.preco) : '' };
    if (q.tipo === 'dia') return { figura: ic('presente'), sobre: 'Pronto para pegar', texto: 'Prêmio de hoje', premio: '' };
    if (q.tipo === 'treino') return { figura: ic('estrela'), sobre: 'Treine com o comandante', texto: 'Ganhe ' + (q.moedas ? moedas(q.moedas) : '') + (q.moedas && q.rara ? ' e ' : '') + (q.rara ? plural(q.rara, 'caixa rara', 'caixas raras') : ''), premio: '' };
    if (q.tipo === 'base') return { figura: ic('bau', 'comum'), sobre: q.pronto ? 'Chegou, é de graça' : 'Caixa da base', texto: q.pronto ? 'Caixa da base' : 'Chega em ' + faltaTempo(q.falta), premio: '' };
    if (q.tipo === 'conquista') return { figura: medalha(DESENHO_CONQUISTA[q.id]), sobre: q.pronto ? 'Conquista feita' : 'Conquista: ' + fmt(q.feito) + ' de ' + fmt(q.meta), texto: q.pronto ? q.nome : q.texto, premio: moedas(q.moedas) };
    if (q.tipo === 'desafio') return { figura: ic('alvo'), sobre: 'Desafio de hoje: ' + fmt(q.feito) + ' de ' + fmt(q.meta), texto: q.texto, premio: moedas(q.moedas) };
    return { figura: placaNivel(q.nivel), sobre: 'Próximo nível', texto: 'Faltam ' + fmt(q.falta) + ' pontos', premio: ic('bau', q.caixa) };
  }
  function faixaQuase(q, comum) {
    const x = pecasDoQuase(q);
    return '<button type="button" class="quase chapa' + (q.pronto ? ' pronto' : '') + (comum ? ' ' + comum : '') + '" data-vai="' + q.onde + '" data-tipo="' + q.tipo + '"><span class="q-figura">' + x.figura + '</span><span class="q-texto"><small>' + x.sobre + '</small><b>' + x.texto + '</b></span>'
      + (q.pronto ? '<em class="q-pegar">' + (q.tipo === 'caca' ? 'Ver' : q.tipo === 'treino' ? 'Treinar' : 'Pegar') + '</em>' : x.premio ? '<span class="q-premio">' + x.premio + '</span>' : '') + (q.pronto ? '' : '<i class="barra"><i style="width:' + Math.round(q.parte * 100) + '%"></i></i>') + '</button>';
  }
  let quaseVez = 0, listaQuase = [];
  function mostrarQuase(comecar) {
    if (comecar) { quaseVez = 0; listaQuase = E.quaseLa(perfil, P, hoje(), Date.now(), LISTA).filter((q, k) => q.pronto || k < 4); }
    const q = listaQuase[quaseVez % Math.max(1, listaQuase.length)], e = $('casa-quase');
    e.hidden = !q;
    if (q) e.innerHTML = faixaQuase(q) + (listaQuase.length > 1 ? '<span class="q-pontos">' + listaQuase.map((_, k) => '<i' + (k === quaseVez % listaQuase.length ? ' class="agora"' : '') + '></i>').join('') + '</span>' : '');
  }
  setInterval(() => {
    if (document.hidden) return;
    if (tela === 'menu' && !tocouQuase) { quaseVez++; mostrarQuase(); }
    tocouQuase = false;
  }, 5000);
  let tocouQuase = false;
  // para onde cada prêmio leva: a tela certa, já na aba certa
  function irPara(onde, tipo, id) {
    if (tipo === 'treino') { jogo.treinar(); return; }
    if (onde === 'perfil') abaPerfil = tipo === 'conquista' ? 'conquistas' : tipo === 'nivel' ? 'carreira' : 'piloto';
    jogo.mostrarTela(onde);
    if (onde === 'hangar' && id) verCaca(id);
  }
  $('casa-quase').addEventListener('click', (e) => {
    const b = e.target.closest('[data-vai]'), q = listaQuase[quaseVez % Math.max(1, listaQuase.length)];
    if (b && q) irPara(q.onde, q.tipo, q.id);
  });
  function selo(e, texto) { if (typeof e === 'string') e = $(e); e.hidden = !texto; e.textContent = texto; }
  function listaDesafios() {
    const l = E.desafiosDoDia(perfil, P, hoje()), todos = l.length && l.every((d) => d.pago);
    return l.map((d) => '<div class="desafio' + (d.pago ? ' feito' : '') + '"><span>' + d.texto + '</span><b>' + (d.pago ? ic('certo') : ic('moeda') + fmt(d.moedas)) + '</b><i class="barra"><i style="width:' + Math.round((d.pago ? 1 : d.feito / d.meta) * 100) + '%"></i></i><small>' + (d.pago ? 'Feito' : fmt(d.feito) + ' de ' + fmt(d.meta)) + '</small></div>').join('')
      + '<p class="desafio-extra' + (todos ? ' feito' : '') + '">' + ic('bau', 'rara') + (todos ? 'Você fez os três: caixa rara ganha' : 'Faça os três e ganhe uma caixa rara') + '</p>';
  }
  $('menu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-caca-vai]');
    if (!b) return;
    const meus = LISTA.filter((x) => perfil.cacas[x]), i = meus.indexOf(emUso());
    jogo.escolherCaca(meus[(i + +b.dataset.cacaVai + meus.length) % meus.length]);
    pintarCasa();
    mostrarCaca(emUso());
  });

  // ----- o hangar: ver, comprar, melhorar e pintar
  const emUso = () => (perfil.cacas[jogo.cacaEscolhido()] ? jogo.cacaEscolhido() : LISTA[0]);
  let visto = LISTA[0], aba = 'forca', provando = null;
  const podeComprar = (id) => { const q = E.precoDe(perfil, id, P); return !q.meu && perfil.moedas >= q.preco && (q.noNivel || q.preco === 0); };
  const fotoCaca = (id) => 'modelos/' + id + '_12.webp';
  function pintarHangar() {
    const F = E.FICHAS[visto], q = E.precoDe(perfil, visto, P), usando = visto === emUso();
    $('hg-nome').innerHTML = '<h3>' + F.nome + '</h3><p>' + F.pais + ' · geração ' + String(F.geracao).replace('.', ',') + (q.meu ? usando ? ' · <b>em uso</b>' : ' · <b>é seu</b>' : '') + '</p><p class="hg-texto">' + F.texto + '</p>';
    const abas = q.meu ? '<div class="abas" role="tablist">' + [['forca', 'Força'], ['melhorar', 'Melhorar'], ['pintura', 'Pintura']].map(([id, nome]) => '<button type="button" role="tab" data-aba="' + id + '" aria-selected="' + (aba === id) + '">' + nome + '</button>').join('') + '</div>' : '';
    $('hg-painel').innerHTML = abas + (q.meu && aba === 'melhorar' ? painelMelhorar() : q.meu && aba === 'pintura' ? painelPintura() : painelForca(F, q, usando));
    // a fila de caças: os cartões só são trocados quando mudam, para a rolagem não voltar ao começo
    const fila = $('hg-fila');
    if (fila.children.length !== LISTA.length) fila.innerHTML = LISTA.map((id) => '<button class="hg-cartao" type="button" data-ver="' + id + '"><img src="' + fotoCaca(id) + '" alt="" loading="lazy" decoding="async"><span>' + E.FICHAS[id].curto + '</span><small></small></button>').join('');
    for (const b of fila.children) {
      const id = b.dataset.ver, x = E.precoDe(perfil, id, P), s = b.querySelector('small');
      const texto = x.meu ? (id === emUso() ? ic('certo') + 'Em uso' : 'É seu') : podeComprar(id) ? ic('moeda') + fmt(x.preco) : !x.noNivel ? ic('cadeado') + 'Nível ' + x.nivel : ic('peca') + x.pecas + '/' + x.precisa;
      if (s.innerHTML !== texto) s.innerHTML = texto;
      b.className = 'hg-cartao' + (x.meu ? ' meu' : podeComprar(id) ? ' pode' : ' falta');
      b.setAttribute('aria-pressed', String(id === visto));
    }
  }
  // o poder e as armas em cima; embaixo as barras: a parte clara é a de fábrica, a laranja é a das melhorias, e o risco é a do caça em uso.
  // A do míssil é em km: a distância em que ele trava
  const km = (x) => String(Math.round(x * 10) / 10).replace('.', ',') + ' km';
  function barras(id) {
    const f = E.forcaDe(perfil, id, P), base = E.forcaDe(perfil, id, P, true), uso = id === emUso() ? null : E.forcaDe(perfil, emUso(), P), poder = E.poderDe(perfil, id, P), dif = uso ? poder - E.poderDe(perfil, emUso(), P) : poder - E.poderDe(perfil, id, P, true);
    const largura = (k, v) => clamp(k === 'trava' ? (v - 1.2) / 4 : (v - 0.8) / 0.5, 0.04, 1) * 100, B = jogo.base();
    return '<div class="hg-poder"><p><small>Poder</small><b>' + fmt(poder) + '</b>' + (dif ? '<em class="' + (dif > 0 ? 'mais' : 'menos') + '">' + (dif > 0 ? '+' : '−') + fmt(Math.abs(dif)) + '</em>' : '') + '</p><p class="hg-armas"><span>' + ic('missil') + (B.missilQtd + f.misseis) + '</span><span>' + ic('foguete') + B.fogueteQtd + '</span><span>' + ic('flare') + (B.flaresQtd + f.flares) + '</span></p></div>'
      + '<dl class="hg-barras">' + [...E.FORCAS, ['trava', 'Míssil']].map(([k, nome]) => '<div><dt>' + nome + '</dt><dd><i class="barra"><i style="width:' + largura(k, f[k]) + '%"></i><i class="base" style="width:' + largura(k, base[k]) + '%"></i>' + (uso ? '<u style="left:' + largura(k, uso[k]) + '%"></u>' : '') + '</i><b>' + (k === 'trava' ? km(f[k]) : Math.round(f[k] * 100)) + '</b></dd></div>').join('') + '</dl>'
      + '<p class="hg-missil">Míssil <b>' + VOO_ARMAS.nome(id) + '</b>: ' + fmt(Math.round(B.missilVel * f.mvel / 50) * 50) + ' km/h, trava a ' + km(f.trava) + '</p>';
  }
  function painelForca(F, q, usando) {
    let html = barras(visto);
    if (q.meu) return html + '<div class="hg-acoes">' + (usando ? '<button class="decolar" type="button" data-faz="jogar">Jogar com ele</button>' : '<button class="principal" type="button" data-faz="usar">Usar este caça</button>') + '</div>';
    const tem = perfil.moedas >= q.preco, meta = metaAgora() === visto;
    html += '<div class="hg-pecas"><span>' + ic('peca') + '<b>' + fmt(q.pecas) + '</b> de ' + fmt(q.precisa) + ' peças</span><button class="hg-meta" type="button" data-faz="meta" aria-pressed="' + meta + '">' + (meta ? ic('certo') + 'Peças para ele' : 'Quero peças dele') + '</button><i class="barra"><i style="width:' + Math.round(q.pecas / Math.max(1, q.precisa) * 100) + '%"></i></i></div>';
    const comprar = !q.noNivel ? '<button class="principal comprar" type="button" disabled>' + ic('cadeado') + 'Nível ' + q.nivel + '</button>'
      : '<button class="decolar comprar" type="button" data-faz="comprar"' + (tem ? '' : ' disabled') + ' aria-label="Comprar por ' + fmt(q.preco) + ' moedas">' + (q.preco < q.cheio ? '<s>' + fmt(q.cheio) + '</s>' : '') + ic('moeda') + fmt(q.preco) + '</button>';
    return html + '<div class="hg-acoes">' + comprar + '</div><p class="hg-falta">' + (!q.noNivel ? 'Com todas as peças, sai de graça.' : !tem ? 'Faltam ' + fmt(q.preco - perfil.moedas) + ' moedas. Cada peça baixa o preço.' : 'Cada peça baixa o preço.') + '</p>';
  }
  // de que caça vêm mais peças nas caixas: o escolhido ou, sem escolha, o próximo da lista
  const metaAgora = () => (perfil.meta && !perfil.cacas[perfil.meta] && existe(perfil.meta) ? perfil.meta : LISTA.find((id) => !perfil.cacas[id]));
  const DESENHO_MELHORIA = { motor: 'peca', asas: 'asa', casco: 'casco', canhao: 'tiro', radar: 'alvo', missil: 'missil' };
  function painelMelhorar() {
    const c = perfil.cacas[visto], trava = E.forcaDe(perfil, visto, P).trava;
    return '<ul class="hg-melhorias">' + E.MELHORIAS.map((m) => {
      const n = c[m.id], preco = E.precoMelhoria(perfil, visto, m.id, P);
      return '<li' + (m.id === melhorou ? ' class="subiu"' : '') + '><i class="ml-ic">' + ic(DESENHO_MELHORIA[m.id]) + '</i><span><b>' + m.nome + '</b><small>' + (m.id === 'missil' ? preco === null ? 'trava a ' + km(trava) : km(trava).replace(' km', '') + ' → ' + km(trava + P[visto + '_travaMais']) : preco === null ? 'no máximo' : '+' + fmt(P.melhoraGanho) + '% ' + m.efeito) + '</small></span><i class="pontos" aria-label="Nível ' + n + ' de ' + E.MAXIMO_MELHORIA + '">' + '<i class="tem"></i>'.repeat(n) + '<i></i>'.repeat(E.MAXIMO_MELHORIA - n) + '</i>'
        + (preco === null ? '<em>' + ic('certo') + '</em>' : '<button type="button" class="preco" data-melhora="' + m.id + '"' + (perfil.moedas >= preco ? '' : ' disabled') + ' aria-label="Melhorar ' + m.nome + ' por ' + fmt(preco) + ' moedas">' + ic('moeda') + fmt(preco) + '</button>') + '</li>';
    }).join('') + '</ul>';
  }
  let melhorou = null;                     // a melhoria que acabou de ser comprada: a linha dela acende
  function painelPintura() {
    const c = perfil.cacas[visto], ver = provando || c.pintura, tem = E.temPintura(perfil, ver), preco = E.precoPintura(ver, P), nome = E.PINTURAS.find((x) => x.id === ver).nome;
    return '<div class="hg-tintas" role="group" aria-label="Pinturas">' + E.PINTURAS.map((x) => '<button type="button" class="tinta' + (E.temPintura(perfil, x.id) ? '' : ' falta') + '" data-tinta="' + x.id + '" aria-pressed="' + (x.id === ver) + '" aria-label="' + x.nome + '"><i style="' + amostra(x.id) + '"></i>' + (E.temPintura(perfil, x.id) ? '' : ic('cadeado')) + '</button>').join('') + '</div>'
      + '<p class="hg-tinta-nome"><b>' + nome + '</b> ' + (tem ? 'Serve em todos os seus caças.' : 'Serve em todos. Também sai em caixas.') + '</p>'
      + '<div class="hg-acoes">' + (!tem ? '<button class="principal comprar" type="button" data-faz="tinta"' + (perfil.moedas >= preco ? '' : ' disabled') + '>' + ic('moeda') + fmt(preco) + '</button>' : ver === c.pintura ? '<button class="principal" type="button" disabled>Em uso</button>' : '<button class="principal" type="button" data-faz="pintar">Usar</button>') + '</div>';
  }
  $('hg-fila').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ver]');
    if (b) verCaca(b.dataset.ver);
  });
  function verCaca(id) {
    if (!existe(id)) return;
    visto = id;
    provando = null;
    if (!perfil.cacas[id]) aba = 'forca';
    pintarHangar();
    mostrarCaca(id);
    const b = $('hg-fila').querySelector('[data-ver="' + id + '"]');
    if (b) b.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  }
  $('hg-painel').addEventListener('click', (e) => {
    const a = e.target.closest('[data-aba]'), m = e.target.closest('[data-melhora]'), t = e.target.closest('[data-tinta]'), f = e.target.closest('[data-faz]');
    if (a) {
      aba = a.dataset.aba;
      if (provando) { provando = null; mostrarCaca(visto); }
      pintarHangar();
    } else if (m) {
      if (E.melhorar(perfil, visto, m.dataset.melhora, P).ok) { somDeCompra(); jogo.vibrar(25); brilhar(0.5); jogo.mudouForca(); melhorou = m.dataset.melhora; mudou(); melhorou = null; }
    } else if (t) {
      provando = t.dataset.tinta === perfil.cacas[visto].pintura ? null : t.dataset.tinta;
      const c = perfil.cacas[visto];
      if (provando && E.temPintura(perfil, provando)) { E.usarPintura(perfil, visto, provando); provando = null; jogo.repintar(visto); mudou(); } else pintarHangar();
      pintarExposto(provando || c.pintura);
    } else if (f) acoes[f.dataset.faz]();
  });
  const acoes = {
    jogar: () => jogo.mostrarTela('inicio'),
    usar() { jogo.escolherCaca(visto); mudou(); },
    comprar() {
      const nome = E.FICHAS[visto].curto;
      if (!E.comprarCaca(perfil, visto, P).ok) return;
      jogo.escolherCaca(visto);
      somDeFesta();
      mudou();
      festaDoCaca(nome);
    },
    meta() { perfil.meta = visto; mudou(); },
    tinta() {
      if (!provando || !E.comprarPintura(perfil, provando, P).ok) return;
      E.usarPintura(perfil, visto, provando);
      provando = null;
      somDeCompra();
      jogo.repintar(visto);
      mudou();
    },
    pintar() { if (provando) { E.usarPintura(perfil, visto, provando); provando = null; jogo.repintar(visto); mudou(); } },
  };
  let fimFesta = 0;
  function festaDoCaca(nome) {
    const e = $('hg-espera');
    e.textContent = nome + ' é seu!';
    e.className = 'hg-espera festa';
    e.hidden = false;
    clearTimeout(fimFesta);
    fimFesta = setTimeout(() => { e.hidden = true; }, 2600);
    brilhar(1.6);
  }

  // ----- as caixas
  let caixaVista = 'comum', abrindo = 0;
  const TIPOS_CAIXA = ['comum', 'rara', 'lendaria'];
  const entre = (a, b) => (a === b ? fmt(a) : fmt(a) + ' a ' + fmt(b));
  function pintarBase() {
    const b = E.caixaDaBase(perfil, P, Date.now()), e = $('cx-base');
    e.className = 'cx-base chapa' + (b.pode ? ' pronto' : '');
    e.innerHTML = ic('relogio') + '<span><b>Caixa da base</b><small>' + (b.pode ? 'Grátis a cada ' + fmt(P.baseHoras) + ' h' : 'Chega em ' + faltaTempo(b.falta)) + '</small></span>' + (b.pode ? '<em class="q-pegar">Pegar</em>' : '') + (b.pode ? '' : '<i class="barra"><i style="width:' + Math.round(b.parte * 100) + '%"></i></i>');
  }
  setInterval(() => { if (tela === 'caixas' && !document.hidden) pintarBase(); }, 15000);
  $('cx-base').addEventListener('click', () => {
    const t = abrindo ? null : E.pegarDaBase(perfil, P, Date.now());
    if (!t) return;
    caixaVista = t;
    somDeCompra();
    jogo.vibrar(30);
    mudou();
  });
  function pintarCaixas() {
    pintarBase();
    $('cx-lista').innerHTML = TIPOS_CAIXA.map((t) => '<button type="button" class="cx-cartao ' + t + '" data-caixa="' + t + '" aria-pressed="' + (t === caixaVista) + '">' + ic('bau', t) + '<span>' + E.CAIXAS[t].nome.replace('Caixa ', '') + '</span><b>' + fmt(perfil.caixas[t]) + '</b></button>').join('');
    const d = E.dentroDaCaixa(caixaVista, P), tem = perfil.caixas[caixaVista] > 0, falta = Math.max(1, d.garante - perfil.semExtra[caixaVista]);
    $('cx-texto').innerHTML = '<b>' + E.CAIXAS[caixaVista].nome + '</b><span>' + ic('moeda') + entre(d.moedas[0], d.moedas[1]) + ' moedas</span><span>' + ic('peca') + entre(d.pecas[0], d.pecas[1]) + ' peças de avião</span><span>' + ic('estrela') + 'Pintura ou foto: ' + String(d.extra).replace('.', ',') + '%'
      + (d.extra < 100 ? ' <small>(certa em até ' + plural(falta, 'caixa', 'caixas') + ')</small>' : '') + '</span>' + (tem ? '' : '<em>' + { comum: 'Vença partidas e cumpra missões para ganhar.', rara: 'Vem com três estrelas novas, os três desafios do dia e a cada ' + P.cxNivelRara + ' níveis.', lendaria: 'Vem a cada ' + P.cxNivelLendaria + ' níveis e no sétimo prêmio do dia.' }[caixaVista] + '</em>');
    $('cx-abrir').disabled = !tem || !!abrindo;
    porCaixa(caixaVista);
  }
  $('cx-lista').addEventListener('click', (e) => {
    const b = e.target.closest('[data-caixa]');
    if (!b || abrindo) return;
    caixaVista = b.dataset.caixa;
    pintarCaixas();
  });
  $('cx-abrir').addEventListener('click', () => {
    if (abrindo) return;
    const r = E.abrirCaixa(perfil, caixaVista, P, LISTA, Math.random);
    if (!r) return;
    guardarPerfil();                       // o prêmio já é dele: se a página fechar no meio da abertura, nada se perde
    abrindo = 1;
    $('caixas').classList.add('abrindo');
    $('cx-abrir').disabled = true;
    somDeAbrir();
    abrirBau(() => mostrarPremios(r));
  });
  function cartaoPremio(classe, desenho, titulo, texto, k) { return '<div class="cx-item ' + classe + '" style="--k:' + k + '">' + desenho + '<b>' + titulo + '</b><small>' + texto + '</small></div>'; }
  function mostrarPremios(r) {
    const l = [];
    l.push(['moedas', ic('moeda'), '+' + fmt(r.moedas), 'moedas']);
    for (const q of r.pecas) l.push(['pecas', '<img src="' + fotoCaca(q.caca) + '" alt="">', '+' + plural(q.n, 'peça', 'peças'), E.FICHAS[q.caca].curto + (r.montou.includes(q.caca) ? '' : ': ' + fmt(perfil.pecas[q.caca] || 0) + ' de ' + fmt(P[q.caca + '_pecas']))]);
    if (r.sobra) l.push(['moedas', ic('peca'), '+' + fmt(r.sobra), 'moedas pelas peças que sobraram']);
    if (r.extra) l.push(['extra', r.extra.tipo === 'foto' ? foto(r.extra.id) : '<i class="amostra" style="' + amostra(r.extra.id) + '"></i>', r.extra.nome, r.extra.tipo === 'foto' ? 'foto de perfil nova' : 'pintura nova']);
    for (const id of r.montou) l.push(['caca', '<img src="' + fotoCaca(id) + '" alt="">', E.FICHAS[id].curto, 'montado: o caça é seu!']);
    const mais = perfil.caixas[r.tipo] > 0;
    $('cx-premios').innerHTML = '<div class="cx-itens">' + l.map((x, k) => cartaoPremio(x[0], x[1], x[2], x[3], k)).join('') + '</div><div class="botoes">' + (mais ? '<button class="principal" type="button" data-cx="outra">Abrir outra (' + fmt(perfil.caixas[r.tipo]) + ')</button>' : '') + (r.montou.length ? '<button class="principal" type="button" data-cx="ver" data-qual="' + r.montou[0] + '">Ver o caça</button>' : '') + '<button class="' + (mais || r.montou.length ? 'secundario' : 'principal') + '" type="button" data-cx="fechar">Continuar</button></div>';
    $('cx-premios').hidden = false;
    if (r.montou.length || r.extra) somDeFesta(); else somDeCompra();
    pintarTopo();
  }
  function fecharPremios() {
    if (!abrindo) return;
    abrindo = 0;
    $('caixas').classList.remove('abrindo');
    $('cx-premios').hidden = true;
    fecharBau();
  }
  $('cx-premios').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cx]');
    if (!b) return;
    const outra = b.dataset.cx === 'outra', ver = b.dataset.cx === 'ver' ? b.dataset.qual : null;
    fecharPremios();
    if (ver) { jogo.mostrarTela('hangar'); verCaca(ver); return; }
    mudou();
    if (outra) $('cx-abrir').click();
  });

  // ----- o prêmio do dia e os desafios
  const NOME_PREMIO = { moedas: 'moedas', pecas: 'peças de avião', comum: 'caixa comum', rara: 'caixa rara', lendaria: 'caixa lendária' };
  let pegou = null;
  function pintarPremios() {
    const q = E.premioDoDia(perfil, P, hoje()), n = q.lista.length, atual = q.pode ? q.passo : (q.passo + n - 1) % n;      // já pegou hoje: o passo de hoje fica marcado
    $('pr-dias').innerHTML = q.lista.map((d, k) => {
      const feito = k < atual || (k === atual && !q.pode), caixa = !['moedas', 'pecas'].includes(d.que);
      return '<div class="pr-dia chapa' + (feito ? ' feito' : k === atual ? ' agora' : '') + (caixa ? ' ' + d.que : '') + '"><small>' + (k === atual ? 'Hoje' : 'Dia ' + (k + 1)) + '</small>' + ic(caixa ? 'bau' : d.que === 'pecas' ? 'peca' : 'moeda', caixa ? d.que : '') + '<b>' + (caixa ? (d.n > 1 ? fmt(d.n) + ' × ' : '') + NOME_PREMIO[d.que].replace('caixa ', '') : fmt(d.n) + (d.que === 'pecas' ? ' peças' : '')) + '</b>' + (feito ? '<u>' + ic('certo') + '</u>' : '') + '</div>';
    }).join('') + '<div class="pr-pegar">' + (q.pode ? '<button class="decolar" id="pr-pegar" type="button">Pegar</button>' : '<p>' + (pegou || 'O de hoje já é seu. Amanhã tem outro!') + '</p>') + '</div>';
    $('pr-desafios').innerHTML = listaDesafios();
  }
  $('pr-dias').addEventListener('click', (e) => {
    if (!e.target.closest('#pr-pegar')) return;
    const r = E.pegarPremio(perfil, P, hoje(), LISTA, Math.random);
    if (!r) return;
    const onde = r.pecas.map((x) => fmt(x.n) + ' do ' + E.FICHAS[x.caca].curto).join(' e ');
    pegou = 'Você ganhou ' + fmt(r.n) + ' ' + (r.que === 'moedas' ? 'moedas' : r.que === 'pecas' ? 'peças' + (onde ? ': ' + onde : '') : NOME_PREMIO[r.que] + (r.n > 1 ? 's' : '')) + '.' + (r.montou.length ? ' O ' + E.FICHAS[r.montou[0]].curto + ' está montado: é seu!' : '');
    somDeFesta();
    mudou();
  });

  // ----- o perfil
  let fotoDica = '';
  let abaPerfil = 'piloto';
  function pintarPerfil() {
    for (const b of $('pf-abas').children) { const id = b.dataset.pf; b.setAttribute('aria-selected', String(id === abaPerfil)); selo(b.querySelector('.selo'), id === 'conquistas' ? String(E.conquistas(perfil, P).filter((c) => c.pode).length || '') : ''); $('pf-' + id).hidden = id !== abaPerfil; }
    ({ piloto: pintarPiloto, carreira: pintarCarreira, conquistas: pintarConquistas })[abaPerfil]();
  }
  $('pf-abas').addEventListener('click', (e) => { const b = e.target.closest('[data-pf]'); if (b) { abaPerfil = b.dataset.pf; pintarPerfil(); } });
  // a carreira: o que cada nível dá, numa fila que corre para o lado. O nível de agora fica no meio
  function pintarCarreira() {
    const n = nivel(), pat = patente(), e = $('pf-carreira'), trilha = E.trilha(P, 2, 50);
    e.innerHTML = '<div class="tr-topo chapa"><span class="tr-divisa">' + divisa(pat.k) + '</span><div><b>' + pat.nome + '</b><small>' + (pat.proxima ? pat.proxima.nome + ' no nível ' + pat.proxima.nivel : 'A patente mais alta') + '</small></div><div class="tr-nivel">' + placaNivel(n.nivel) + '<i class="barra"><i style="width:' + Math.round(n.parte * 100) + '%"></i></i>' + placaNivel(n.nivel + 1, 'apagado') + '<small>Faltam ' + fmt(n.falta) + ' pontos</small></div></div><div class="tr-fila" id="tr-fila">'
      + trilha.map((t) => {
        const feito = t.nivel <= n.nivel, prox = t.nivel === n.nivel + 1, caca = t.cacas.find(existe);
        return '<div class="tr-passo chapa' + (feito ? ' feito' : prox ? ' agora' : '') + (caca ? ' com-caca' : '') + '" data-n="' + t.nivel + '">' + placaNivel(t.nivel, feito ? '' : prox ? 'vez' : 'apagado')
          + (caca ? '<img src="' + fotoCaca(caca) + '" alt="" loading="lazy"><small>Libera o ' + E.FICHAS[caca].curto + '</small>' : t.patente ? divisa(E.PATENTES.indexOf(t.patente)) + '<small>' + t.patente + '</small>' : t.foto ? foto(t.foto) + '<small>Foto nova</small>' : ic('bau', t.caixa) + '<small>' + E.CAIXAS[t.caixa].nome + '</small>')
          + '<p>' + (caca || t.patente || t.foto ? ic('bau', t.caixa) : '') + ic('moeda') + fmt(t.moedas) + '</p>' + (feito ? '<u>' + ic('certo') + '</u>' : '') + '</div>';
      }).join('') + '</div>';
    const fila = $('tr-fila'), alvo = fila.querySelector('.agora');
    if (alvo) fila.scrollLeft = alvo.offsetLeft - fila.clientWidth / 2 + alvo.offsetWidth / 2;
  }
  // as conquistas: as prontas primeiro, depois as que faltam menos
  const DESENHO_CONQUISTA = { cacador: 'i-caca', vencedor: 'i-trofeu', invencivel: 'i-chama', teleguiado: 'i-missil', atirador: 'i-tiro', foguete: 'i-foguete', ases: 'i-estrela', sobrevivente: 'i-casco', dever: 'i-bandeira', condecorado: 'i-medalha', colecao: 'i-hangar', oficina: 'i-chave' };
  const METAIS = ['aco', 'bronze', 'prata', 'ouro'];
  function pintarConquistas() {
    const l = E.conquistas(perfil, P).sort((a, b) => b.pode - a.pode || a.tudo - b.tudo || b.feito / b.meta - a.feito / a.meta);
    $('pf-conquistas').innerHTML = l.map((c) => '<div class="cq chapa' + (c.pode ? ' pronto' : c.tudo ? ' tudo' : '') + '">' + medalha(DESENHO_CONQUISTA[c.id], METAIS[c.nivel]) + '<div><b>' + c.nome + '</b><small>' + (c.tudo ? 'Completa' : c.texto) + '</small></div>'
      + (c.pode ? '<button type="button" class="preco" data-conquista="' + c.id + '" aria-label="Pegar ' + fmt(c.moedas) + ' moedas">' + ic('moeda') + fmt(c.moedas) + '</button>' : c.tudo ? '<em>' + ic('certo') + '</em>' : '<span class="cq-premio">' + ic('moeda') + fmt(c.moedas) + '</span>')
      + (c.pode || c.tudo ? '' : '<i class="barra"><i style="width:' + Math.round(c.feito / c.meta * 100) + '%"></i></i><small class="cq-conta">' + fmt(c.feito) + ' de ' + fmt(c.meta) + '</small>') + '</div>').join('');
  }
  $('pf-conquistas').addEventListener('click', (e) => {
    const b = e.target.closest('[data-conquista]');
    if (!b || !E.pegarConquista(perfil, b.dataset.conquista, P)) return;
    somDeFesta();
    jogo.vibrar(40);
    mudou();
  });
  function pintarPiloto() {
    const n = nivel(), pat = patente(), N = perfil.numeros, num = (nome, v) => '<div><dt>' + nome + '</dt><dd>' + v + '</dd></div>';
    if (document.activeElement !== $('pf-nome')) {
      $('pf-eu').innerHTML = '<div class="pf-topo">' + foto(perfil.foto, 'grande') + '<div><label class="pf-nome"><input class="campo" id="pf-nome" type="text" maxlength="12" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Seu nome" aria-label="Seu nome de piloto" value="' + limpo(perfil.nome) + '"></label><p><b>' + pat.nome + '</b> · nível ' + n.nivel + '</p><i class="barra"><i style="width:' + Math.round(n.parte * 100) + '%"></i></i><small>Faltam ' + fmt(n.falta) + ' pontos para o nível ' + (n.nivel + 1) + (pat.proxima ? '. ' + pat.proxima.nome + ' no nível ' + pat.proxima.nivel : '') + '.</small></div></div>'
        + '<dl class="fim-dados">' + num('Caças derrubados', fmt(N.abates)) + num('Ases', fmt(N.ases)) + num('Partidas', fmt(N.partidas)) + num('Vitórias', fmt(N.vitorias)) + num('Missões', fmt(N.missoes)) + num('Recorde', N.melhorPontos ? fmt(N.melhorPontos) : '—') + num('Seus caças', LISTA.filter((x) => perfil.cacas[x]).length + ' de ' + LISTA.length) + num('Pinturas', perfil.pinturas.length - 1 + ' de ' + (E.PINTURAS.length - 1)) + '</dl>';
    }
    $('pf-grade').innerHTML = E.FOTOS.filter((f) => f.de !== 'caca' || existe(f.n)).map((f) => { const tem = E.temFoto(perfil, f.id); return '<button type="button" class="pf-foto' + (tem ? '' : ' falta') + '" data-foto="' + f.id + '" aria-pressed="' + (f.id === perfil.foto) + '" aria-label="' + f.nome + '">' + foto(f.id) + (tem ? '' : ic('cadeado')) + '</button>'; }).join('');
    $('pf-dica').textContent = fotoDica || 'As trancadas saem em caixas, níveis e caças.';
  }
  $('perfil').addEventListener('click', (e) => {
    const b = e.target.closest('[data-foto]');
    if (!b) return;
    const f = E.FOTOS.find((x) => x.id === b.dataset.foto);
    if (E.temFoto(perfil, f.id)) { perfil.foto = f.id; fotoDica = ''; mudou(); return; }
    fotoDica = f.nome + ': ' + (f.de === 'nivel' ? 'você ganha no nível ' + f.n + '.' : f.de === 'caca' ? 'vem junto com o ' + E.FICHAS[f.n].curto + '.' : 'sai como extra nas caixas.');
    pintarPerfil();
  });
  function trocarNome(texto) {
    const n = jogo.limparNome(texto);
    if (n === perfil.nome) return;
    perfil.nome = n;
    try { if (n) localStorage.setItem('voo-nome', n); else localStorage.removeItem('voo-nome'); } catch (e) { /* sem armazenamento */ }
    guardarPerfil();
  }
  $('perfil').addEventListener('change', (e) => { if (e.target.id === 'pf-nome') { trocarNome(e.target.value); e.target.value = perfil.nome; } });
  $('perfil').addEventListener('keydown', (e) => { if (e.target.id === 'pf-nome' && e.key === 'Enter') e.target.blur(); });

  // ----- o aviso da primeira vez, e o presente de quem terminou o treino
  let presente = null;
  function presentear(r) { presente = r; if (r) guardarPerfil(); }
  function mostrarNovidade() {
    const passeio = !perfil.historia, t = presente, boas = !!perfil.novidade;      // passeio: o comandante ainda vai mostrar a base, e a caixa fica para depois
    const c = !boas ? { caixas: 0 } : chegou || { caixas: perfil.caixas.rara - (t ? t.rara : 0) }, l = [], caixas = Math.max(0, c.caixas) + (t ? t.rara : 0);
    if (t && t.moedas) l.push([ic('moeda'), '<b>' + fmt(t.moedas) + ' moedas</b> por terminar o treino.']);
    if (c.jogava) {
      if (c.abates) l.push([ic('caca'), plural(c.abates, 'caça derrubado', 'caças derrubados') + ' na sua carreira: você começa no <b>nível ' + c.nivel + '</b>, ' + patente().nome + '.']);
      if (c.moedas) l.push([ic('moeda'), '<b>' + fmt(c.moedas) + ' moedas</b> pelo que você já fez.']);
      if (c.caca) l.push([ic('hangar'), 'O <b>' + E.FICHAS[c.caca].curto + '</b>, que você usava, já é seu.']);
    } else if (boas) l.push([ic('hangar'), 'O <b>' + E.FICHAS[LISTA[0]].curto + '</b> é o seu primeiro caça. Jogue para ganhar moedas e conquistar os outros.']);
    if (caixas) l.push([ic('bau', 'rara'), '<b>' + plural(caixas, 'caixa rara', 'caixas raras') + '</b>' + (boas ? ' de boas-vindas' : '') + ', com moedas e peças de avião.']);
    const olhoDele = t ? 'Treino completo' : c.jogava ? 'Novidade' : 'Boas-vindas, piloto', titulo = t ? 'Presente da base' : c.jogava ? 'Agora vale prêmio' : 'Seu hangar';
    $('novidade').innerHTML = '<div class="chapa cartao"><p class="olho">' + olhoDele + '</p><h2 class="titulo-tela">' + titulo + '</h2><ul class="regras icones">' + l.map(([i, x]) => '<li>' + i + '<span>' + x + '</span></li>').join('') + '</ul><div class="botoes">'
      + (passeio ? '<button class="principal" type="button" data-nov="fechar">Pegar</button>' : '<button class="principal" type="button" data-nov="abrir">' + (perfil.caixas.rara ? 'Abrir a caixa' : 'Ver o hangar') + '</button><button class="secundario" type="button" data-nov="fechar">Depois</button>') + '</div></div>';
    $('novidade').hidden = false;
    if (t) somDeCompra();
  }
  $('novidade').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nov]');
    if (!b) return;
    delete perfil.novidade;
    presente = null;
    guardarPerfil();
    $('novidade').hidden = true;
    if (b.dataset.nov === 'abrir') { caixaVista = 'rara'; jogo.mostrarTela(perfil.caixas.rara ? 'caixas' : 'hangar'); } else jogo.fechouNovidade();
  });

  // ---------- o prêmio de cada partida ----------
  let paga = true, ultimoPremio = null;    // paga: a partida de agora já foi paga
  function comecouPartida() { paga = false; ultimoPremio = null; }
  // paga uma vez só; devolve o que ela rendeu
  function pagar(partida) {
    if (paga) return null;
    paga = true;
    gravar(CHAVE_ABERTA, null);
    P = E.valores();
    ultimoPremio = E.pagarPartida(perfil, partida, P, hoje());
    guardarPerfil();
    return ultimoPremio;
  }
  // O prêmio na tela do fim, contado aos poucos: as linhas de moedas, as medalhas, o nível enchendo, a caixa e o que falta pouco. Um toque
  // pula a contagem. mais: { destaque: no lugar das medalhas, semMoedas: o que dizer se não houver nenhuma, online: sem atalhos para fora
  // da sala, abates, caiu }
  let passosDoFim = [];
  function pararPremio() { for (const p of passosDoFim) clearTimeout(p.id); passosDoFim = []; }
  function pularPremio() {
    const l = passosDoFim;
    if (!l.length) return;
    pararPremio();
    $('fim-premio').classList.add('pronto');
    for (const p of l) p.faz(true);
  }
  function roteiro(l) {
    passosDoFim = l.map(([t, faz]) => { const p = { faz }; p.id = setTimeout(() => { passosDoFim = passosDoFim.filter((x) => x !== p); faz(false); }, t); return p; });
    if (reduzir) pularPremio();
  }
  function mostrarPremio(r, mais) {
    const el = $('fim-premio');
    pararPremio();
    el.hidden = !r;
    if (!r) return;
    const m = mais || {}, d = r.depois, sobe = r.subiu.length, atraso = (ms) => ' style="--t:' + Math.round(ms) + 'ms"', passos = [];
    // as moedas, linha por linha
    const linhas = [...r.linhas, ...(r.desafios.length ? [[r.desafios.length > 1 ? r.desafios.length + ' desafios cumpridos' : 'Desafio cumprido', r.moedasDesafios]] : []), ...(r.moedasNivel ? [[sobe > 1 ? sobe + ' níveis novos' : 'Nível ' + d.nivel, r.moedasNivel]] : [])];
    const T0 = 420, TL = Math.min(260, 1700 / Math.max(1, linhas.length)), T1 = T0 + linhas.length * TL + 120;
    let html = '<section class="fp-moedas chapa"><h3>Moedas</h3><ul>' + linhas.map(([nome, n], k) => '<li' + atraso(T0 + k * TL) + '><span>' + nome + '</span><b>+' + fmt(n) + '</b></li>').join('') + (linhas.length ? '' : '<li' + atraso(T0) + '><span>' + m.semMoedas + '</span></li>') + '</ul><p>' + ic('moeda') + '<b id="fp-moedas">0</b></p></section>';
    let soma = 0;
    linhas.forEach(([, n], k) => { soma += n; const ate = soma; passos.push([T0 + k * TL, (pulou) => { contar(ate); if (!pulou) jogo.bipe(nota(7 + Math.min(14, k * 2)), 0.05, 0.045, 0); }]); });
    // as medalhas da batalha (nas missões, as estrelas)
    const l = r.medalhas.slice().sort((a, b) => b.pontos - a.pontos), mostra = l.slice(0, 6), TM = 150;
    html += '<section class="fp-feitos chapa">' + (m.destaque || (l.length ? '<h3>Medalhas <small>+' + fmt(r.dasMedalhas) + ' pontos</small></h3><div class="fp-medalhas' + (mostra.length > 3 ? ' muitas' : '') + '">' + mostra.map((x, k) => '<div' + atraso(T1 + k * TM) + '>' + medalha(x.id) + (x.n > 1 ? '<em>×' + x.n + '</em>' : '') + '<small>' + x.nome + '</small></div>').join('') + '</div>' : '<h3>Medalhas</h3><p class="fp-dica">Derrube dois caças em até ' + fmt(P.medJanela) + ' segundos para ganhar a primeira.</p>'))
      + (m.destaque || m.abates === undefined ? '' : '<p class="fp-conta"><span>Derrubou <b>' + fmt(m.abates) + '</b></span>' + (m.caiu >= 0 ? '<span>Caiu <b>' + fmt(m.caiu) + '</b></span>' : '') + (r.serie > 1 && r.vitoria ? '<span class="fp-serie">' + ic('chama') + '<b>' + r.serie + '</b> seguidas</span>' : '') + '</p>') + '</section>';
    if (!m.destaque) mostra.forEach((x, k) => passos.push([T1 + k * TM, (pulou) => { if (!pulou) { jogo.bipe(nota(12 + k * 2), 0.06, 0.06, 0); jogo.bipe(nota(19 + k * 2), 0.1, 0.05, 0.05); jogo.vibrar(12); } }]));
    // o nível
    const T2 = T1 + (m.destaque ? 200 : mostra.length * TM) + 150, T3 = T2 + (sobe ? 950 : 750);
    html += '<section class="fp-lado"><div class="fp-nivel chapa">' + '<span class="nv" id="fp-nivel">' + r.antes.nivel + '</span><div><b id="fp-titulo">' + (r.pontos ? '+' + fmt(r.pontos) + ' pontos' : 'Nível ' + r.antes.nivel) + '</b><i class="barra"><i id="fp-xp" style="width:' + Math.round(r.antes.parte * 100) + '%"></i></i><small id="fp-diz">Faltam ' + fmt(sobe ? r.antes.falta : d.falta) + ' para o nível ' + ((sobe ? r.antes.nivel : d.nivel) + 1) + '</small></div></div>';
    passos.push([T2, (pulou) => {
      const x = $('fp-xp');
      if (!x) return;
      x.style.width = (sobe ? 100 : Math.round(d.parte * 100)) + '%';
      if (sobe && !pulou) for (let k = 0; k < 6; k++) jogo.bipe(nota(k * 2), 0.05, 0.03, k * 0.1);
    }]);
    if (sobe) passos.push([T2 + 720, (pulou) => {
      const x = $('fp-xp');
      if (!x) return;
      $('fp-nivel').textContent = d.nivel;
      $('fp-titulo').textContent = r.patente ? 'Agora você é ' + r.patente + '!' : 'Subiu para o nível ' + d.nivel + '!';
      $('fp-diz').textContent = 'Faltam ' + fmt(d.falta) + ' para o nível ' + (d.nivel + 1);
      x.parentNode.classList.add('zerou');
      x.style.width = '0%';
      setTimeout(() => { x.parentNode.classList.remove('zerou'); x.style.width = Math.round(d.parte * 100) + '%'; }, 60);
      x.closest('.fp-nivel').classList.add('subiu');
      if (!pulou) { somDeFesta(); jogo.vibrar(60); }
    }]);
    // as caixas e o que falta pouco para ganhar
    const cx = TIPOS_CAIXA.filter((t) => r.caixas[t] > 0).reverse(), q = E.quaseLa(perfil, P, hoje(), Date.now(), LISTA).filter((x) => x.tipo !== 'treino' && (x.pronto || x.tipo !== 'base')), perto = q.slice(0, cx.length ? 1 : 2);
    if (cx.length) html += '<' + (m.online ? 'div' : 'button type="button" data-vai="caixas"') + ' class="fp-caixa chapa ' + cx[0] + '"' + atraso(T3) + '>' + cx.map((t) => ic('bau', t)).join('') + '<span><b>' + (cx.length > 1 || r.caixas[cx[0]] > 1 ? plural(cx.reduce((s, t) => s + r.caixas[t], 0), 'caixa', 'caixas') : E.CAIXAS[cx[0]].nome) + '</b><small>' + (m.online ? 'Guardada em Caixas' : 'Veja o que tem dentro') + '</small></span>' + (m.online ? '' : '<em class="q-pegar">Abrir</em>') + '</' + (m.online ? 'div' : 'button') + '>';
    else if (r.limite) html += '<p class="fp-dica chapa"' + atraso(T3) + '>Você já ganhou todas as caixas de hoje. Amanhã tem mais!</p>';
    html += (m.online ? '' : perto.map((x, k) => '<div class="fp-quase"' + atraso(T3 + 260 + k * 160) + '>' + faixaQuase(x) + '</div>').join('')) + '</section>';
    if (cx.length) passos.push([T3, (pulou) => { if (!pulou) { jogo.bipe(110, 0.12, 0.06, 0); somDeCompra(); jogo.vibrar(30); } }]);
    el.className = 'fim-premio';
    el.innerHTML = html;
    // o total sobe a cada linha
    let agora = 0, alvo = 0, quadro = 0;
    function contar(ate) {
      const de = agora, t0 = performance.now(), dura = reduzir || el.classList.contains('pronto') ? 1 : 240;
      alvo = ate;
      cancelAnimationFrame(quadro);
      const passo = (t) => { const b = $('fp-moedas'), k = clamp((t - t0) / dura, 0, 1); if (!b) return; agora = de + (alvo - de) * k; b.textContent = fmt(agora); if (k < 1) quadro = requestAnimationFrame(passo); };
      passo(t0 + (dura === 1 ? 1 : 0));
      if (dura > 1) quadro = requestAnimationFrame(passo);
    }
    roteiro(passos);
  }
  // a partida em andamento fica anotada: se o celular fechar o jogo no meio, o que ela já rendeu é pago na volta
  function anotarPartida(partida) { if (!paga && partida && partida.pontos >= 1) gravar(CHAVE_ABERTA, Object.assign({}, partida, { saiu: true })); }
  // quem saiu no meio (ou teve o jogo fechado) recebe o que fez, e um aviso curto espera a tela inicial abrir
  let avisoSolto = null, fimAviso = 0;
  function sobrou(r) {
    if (!r || !(r.total || r.pontos)) return;
    avisoSolto = { total: r.total + (avisoSolto ? avisoSolto.total : 0), pontos: r.pontos + (avisoSolto ? avisoSolto.pontos : 0), nivel: r.subiu.length ? r.depois.nivel : avisoSolto ? avisoSolto.nivel : 0 };
    if (tela === 'menu') avisarPartidaSolta();
  }
  {
    const solta = ler(CHAVE_ABERTA);
    if (solta && solta.pontos >= 1) { paga = false; sobrou(pagar(solta)); } else gravar(CHAVE_ABERTA, null);
  }
  function avisarPartidaSolta() {
    const q = avisoSolto, e = $('casa-aviso');
    if (!q) return;
    avisoSolto = null;
    e.innerHTML = ic(q.total ? 'moeda' : 'estrela') + '<span><b>+' + (q.total ? fmt(q.total) + '</b> moedas' : fmt(q.pontos) + '</b> pontos') + ' pela partida interrompida' + (q.nivel ? '. Nível ' + q.nivel + '!' : '') + '</span>';
    e.hidden = false;
    clearTimeout(fimAviso);
    fimAviso = setTimeout(() => { e.hidden = true; }, 4200);
  }

  // ---------- os sons ----------
  const nota = (n) => 523.25 * 2 ** (n / 12);
  function somDeCompra() { [0, 7, 12].forEach((n, k) => jogo.bipe(nota(n + 12), 0.05, 0.05, k * 0.06)); }
  function somDeFesta() { [0, 4, 7, 12, 16, 19].forEach((n, k) => jogo.bipe(nota(n), 0.11, 0.075, k * 0.09)); }
  function somDeAbrir() { for (let k = 0; k < 9; k++) jogo.bipe(130 + k * 22, 0.04, 0.05, k * 0.08); }

  // ---------- o hangar em 3D ----------
  // A sala, a luz e a câmera vêm de hangar3d.js; o trem de pouso e o que fica em volta do caça, de trem.js. Aqui: o caça em exposição, as
  // vistas de cada tela e a caixa. O caça fica parado, apoiado nas rodas, de nariz para +Z; quem anda em volta dele é a câmera.
  let S = null, cena = null, cam = null, exposto = null, pedido = null, bau = null, salaPronta = false, quentes = 0;      // quentes: quadros já feitos com tudo no lugar
  // az: de que lado a câmera olha (0 = de frente para o nariz); alto: a altura do olho (m); x, y: o meio do lugar livre da tela (-1 a 1);
  // lx, ly: metade do tamanho dele; luz: a força das lâmpadas
  const VISTAS = {
    casa: { az: 0.6, alto: 1.7, fov: 41, x: 0.07, y: 0.09, lx: 0.68, ly: 0.62, luz: 1 },
    hangar: { az: 0.68, alto: 1.75, fov: 42, x: -0.34, y: -0.03, lx: 0.6, ly: 0.58, luz: 1 },
    caixas: { az: -0.5, alto: 1.35, fov: 40, x: -0.02, y: 0.06, lx: 0.24, ly: 0.36, luz: 0.8 },
    fundo: { az: 0.5, alto: 2.1, fov: 42, x: 0.0, y: -0.05, lx: 0.7, ly: 0.66, luz: 0.4 },
    // a história: o comandante fica à esquerda; na última cena, a luz sobe e o primeiro caça aparece inteiro
    historia: { az: 0.98, alto: 1.5, fov: 40, x: 0.42, y: 0.12, lx: 0.62, ly: 0.6, luz: 0.42 },
    apresenta: { az: 0.46, alto: 1.25, fov: 40, x: 0.42, y: 0.16, lx: 0.56, ly: 0.56, luz: 1.05 },
  };
  const LUGAR_CAIXA = [-4.6, 14.4], ESCALA_CAIXA = 0.36, CANTOS_CAIXA = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, 1.5]) CANTOS_CAIXA.push([LUGAR_CAIXA[0] + x * 1.45, y, LUGAR_CAIXA[1] + z * 1.0]);
  // a caixa fica no chão, na frente do nariz do caça, numa escala de caixote de verdade
  const lugarCaixa = new THREE.Group(), giroCaixa = new THREE.Group(), sombraCaixa = sombraRedonda(1, 24, 0.9, 0.012, 2);
  lugarCaixa.position.set(LUGAR_CAIXA[0], 0, LUGAR_CAIXA[1]);
  lugarCaixa.scale.setScalar(ESCALA_CAIXA);
  lugarCaixa.add(sombraCaixa, giroCaixa);
  giroCaixa.rotation.y = -0.5 - 0.42;
  // uma mancha escura e macia no chão. meio: até onde ela é cheia (de 0 a 63)
  function sombraRedonda(lado, meio, forca, y, ordem) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, meio, 64, 64, 63);
    gr.addColorStop(0, 'rgba(0,0,0,' + forca + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.position.y = y;
    m.renderOrder = ordem;
    return m;
  }
  const olho = { az: 0.6, alto: 1.7, fov: 41, ax: 0, az0: 0, D: 0, sx: 0, sy: 0 }, distancias = {};      // onde a câmera está agora
  let giro = 0, solto = 0, puxando = null, alturaExtra = 0, brilhoExtra = 0, luz = 0, acendendo = 9;
  function fazerCena() {
    S = VOO_SALA.montar(renderer, { LEVE, BAIXO: jogo.BAIXO });
    cena = S.cena;
    cam = S.camera;
    cena.add(lugarCaixa);
    const pronta = () => { if (salaPronta) return; salaPronta = true; acendendo = 0; if (exposto) porLuzes(); };
    S.pronto.then(pronta);
    setTimeout(pronta, 6000);              // sem internet, a sala entra mesmo sem a luz calculada
  }
  // a sombra do caça no chão, a luz da sala que bate nele e o sol que entra pela porta: feitos uma vez a cada troca
  let temAmbiente = false;
  function porLuzes() {
    if (!salaPronta || !exposto) return;
    if (!temAmbiente) { S.ambiente(); temAmbiente = true; }
    S.assarSombra(exposto.vulto);
    S.u.sombra.value = 1;
    S.u.faixaZ.value = exposto.comprimento * 0.36;
    S.sol.shadow.needsUpdate = true;
    renderer.shadowMap.needsUpdate = true;
  }

  // ----- o caça em exposição
  // Pede o modelo e o põe no hangar quando chegar (o que estava lá fica até o novo entrar).
  function mostrarCaca(id) {
    if (!existe(id)) return;
    if (exposto && exposto.id === id) { pedido = null; $('hg-espera').hidden = true; pintarExposto(pinturaDe(id)); return; }
    pedido = id;
    const e = $('hg-espera');
    const espera = setTimeout(() => { if (pedido === id && tela === 'hangar') { e.className = 'hg-espera'; e.textContent = 'Trazendo o ' + E.FICHAS[id].curto + '…'; e.hidden = false; } }, 250);
    jogo.carregarCaca(id).then((c) => {
      clearTimeout(espera);
      if (pedido !== id) return;
      pedido = null;
      e.hidden = true;
      expor(c);
    }).catch(() => {
      clearTimeout(espera);
      if (pedido !== id) return;
      e.className = 'hg-espera';
      e.textContent = 'Não deu para carregar o ' + E.FICHAS[id].curto + '. Confira a internet.';
      e.hidden = tela !== 'hangar';
    });
  }
  const pinturaDe = (id) => (perfil.cacas[id] ? perfil.cacas[id].pintura : 'original');
  // uma cópia do caça com tintas só dela (as do jogo não mudam), que recebe e faz sombra
  function copiar(base) {
    const m = base.clone();
    m.traverse((o) => {
      if (!o.isMesh) return;
      const vidro = o.material.name === 'glass' || /canopi|viseira/.test(o.material.name);
      o.material = o.material.clone();
      o.material.envMapIntensity = vidro ? 1.5 : 0.95;
      if (o.material.map) o.material.map.anisotropy = 8;
      o.material.userData.hangar = true;
      if (!vidro) { o.material.onBeforeCompile = semClarao; o.material.customProgramCacheKey = () => 'hangar'; }
      o.castShadow = o.receiveShadow = !vidro;
      o.userData = {};
    });
    return m;
  }
  // o sol rasante da porta estourava num clarão branco nas caudas: aqui o brilho dele tem limite
  // os mísseis são brancos e estouravam na luz do pôr do sol: aqui recebem só uma parte dela
  function armasDoHangar() {
    const m = VOO_ARMAS.material(), antes = m.onBeforeCompile;
    m.onBeforeCompile = (s) => { antes(s); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= 0.42; reflectedLight.directSpecular = min(reflectedLight.directSpecular * 0.4, vec3(0.2));'); };
    m.customProgramCacheKey = () => 'armas no hangar';
    return m;
  }
  const semClarao = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(0.42));'); };
  function soltarCopia(m) { soltarPintura(m); m.traverse((o) => { if (o.isMesh) (o.userData.tintaDe || o.material).dispose(); }); }
  let tintaArmas = null;
  function expor(c) {
    if (!cena) fazerCena();
    const troca = !!exposto;
    if (exposto) { cena.remove(exposto.grupo); soltarCopia(exposto.modelo); for (const g of exposto.nossos) g.dispose(); }
    const grupo = new THREE.Group(), vulto = new THREE.Group(), modelo = copiar(c.base), trem = VOO_TREM.montar(c.id), enfeites = VOO_TREM.enfeites(c.id), nossos = [];
    for (const g of [grupo, vulto]) { g.rotation.y = Math.PI; g.position.y = trem ? trem.altura : 3; }
    grupo.add(modelo);
    // o vulto é o que faz a sombra no chão: a versão simples do caça, com o trem de pouso e os cones
    vulto.add(c.longe.clone());
    if (trem) {
      grupo.add(trem.grupo, enfeites);
      vulto.add(trem.grupo.clone(), enfeites.clone());
      for (const g of [trem.grupo, enfeites]) g.traverse((o) => { if (o.isMesh) nossos.push(o.geometry); });
    }
    // os mísseis que ele leva, pendurados embaixo da asa (a forma é a mesma do voo: não pode ser apagada junto com o resto)
    const leva = jogo.base().missilQtd + E.forcaDe(perfil, c.id, P).misseis;
    for (const g of [grupo, vulto]) { const a = VOO_ARMAS.pendurar(c.id, leva, tintaArmas || (tintaArmas = armasDoHangar())); a.castShadow = a.receiveShadow = true; a.userData.mostrar(leva); g.add(a); }
    cena.add(grupo);
    grupo.updateMatrixWorld(true);
    exposto = { id: c.id, caca: c, grupo, vulto, modelo, trem, nossos, comprimento: c.config.comprimento, pontos: extremos(c, grupo.position.y), detalhado: false };
    if (troca && !reduzir) acendendo = 0;
    pintarExposto(pinturaDe(c.id));
    porLuzes();
    detalhar(c.id);
  }
  // os pontos mais de fora do caça já parado no hangar: com eles a câmera sabe de que distância ele cabe na tela
  function extremos(c, altura) {
    if (!c.extremos) {
      const v = new THREE.Vector3(), m = {};
      c.longe.updateMatrixWorld(true);
      c.longe.traverse((o) => {
        if (!o.isMesh) return;
        const p = o.geometry.attributes.position;
        for (let k = 0; k < p.count; k++) {
          v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld);
          for (const [n, f] of [['a', v.z], ['b', -v.z], ['c', v.x], ['d', -v.x], ['e', v.y]]) if (!m[n] || f > m[n][3]) m[n] = [v.x, v.y, v.z, f];
        }
      });
      c.extremos = Object.values(m);
    }
    return c.extremos.map(([x, y, z]) => [-x, y + altura, -z]).concat([[1.2, 0, 4], [-1.2, 0, -2]]);
  }
  // No hangar o caça é visto de perto: a versão com mais detalhes chega logo depois da que voa e entra no lugar dela
  const detalhes = {}, vistosDetalhes = [];
  function detalhar(id) {
    if (jogo.BAIXO || !jogo.carregarDetalhe) return;
    (detalhes[id] || (detalhes[id] = jogo.carregarDetalhe(id).catch(() => { delete detalhes[id]; return null; }))).then((base) => {
      if (!base || !exposto || exposto.id !== id || exposto.detalhado) return;
      const novo = copiar(base);
      exposto.grupo.remove(exposto.modelo);
      soltarCopia(exposto.modelo);
      exposto.modelo = novo;
      exposto.detalhado = true;
      exposto.grupo.add(novo);
      pintarExposto(provando && tela === 'hangar' ? provando : pinturaDe(id));
      S.sol.shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true;
      // só os últimos vistos ficam na memória
      if (vistosDetalhes.includes(id)) vistosDetalhes.splice(vistosDetalhes.indexOf(id), 1);
      vistosDetalhes.push(id);
      while (vistosDetalhes.length > (LEVE ? 2 : 4)) {
        const sai = vistosDetalhes.shift();
        detalhes[sai].then((b) => b && b.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].dispose(); o.material.dispose(); }));
        delete detalhes[sai];
      }
    });
  }
  function pintarExposto(id) { if (exposto) pintar(exposto.modelo, id, exposto.caca); }
  function brilhar(quanto) { brilhoExtra = Math.max(brilhoExtra, quanto); }

  // ---------- as pinturas ----------
  // A cor nova entra no lugar da tinta do avião, e os detalhes da textura (chapas, rebites, manchas) continuam aparecendo. O que é quase
  // preto (bocais, frestas) e a cabine ficam como são. O desenho é calculado pela posição no avião, em metros.
  // cores: até 3; modo: 0 manchas, 1 quadradinhos, 2 listras de tigre, 3 faixas, 4 lisa; tamanho: quantas manchas por metro; brilho: metal e aspereza
  const TINTAS = {
    areia: { cores: ['#b89a66', '#8d6d42', '#c9b48a'], modo: 0, tamanho: 0.42, metal: 0.05, aspero: 0.62 },
    mata: { cores: ['#46572f', '#6b6440', '#232b1c'], modo: 0, tamanho: 0.4, metal: 0.05, aspero: 0.66 },
    marinha: { cores: ['#5d87a6', '#2f5373', '#9db8c6'], modo: 0, tamanho: 0.36, metal: 0.1, aspero: 0.5 },
    neve: { cores: ['#c6d0d6', '#8c9ba6', '#dfe6ea'], modo: 0, tamanho: 0.34, metal: 0.05, aspero: 0.5 },
    noite: { cores: ['#11151b', '#1d2530', '#090b0f'], modo: 0, tamanho: 0.38, metal: 0.25, aspero: 0.42 },
    vermelho: { cores: ['#b01414', '#f1efe9', '#17181b'], modo: 3, tamanho: 1, metal: 0.15, aspero: 0.34 },
    brasil: { cores: ['#0b7a37', '#f3c500', '#14358c'], modo: 3, tamanho: 1, metal: 0.12, aspero: 0.36 },
    tigre: { cores: ['#e08416', '#14100c', '#f3dfb4'], modo: 2, tamanho: 1, metal: 0.08, aspero: 0.42 },
    digital: { cores: ['#64747d', '#3a474f', '#9aa9b0'], modo: 1, tamanho: 0.5, metal: 0.15, aspero: 0.5 },
    ouro: { cores: ['#e0a83a', '#c98d22', '#f0c766'], modo: 4, tamanho: 0.6, metal: 0.95, aspero: 0.24 },
  };
  // a amostra redonda de cada pintura, nas telas
  function amostra(id) {
    const t = TINTAS[id];
    if (!t) return 'background:linear-gradient(135deg,#9aa4ad 0 50%,#7d8790 50%)';
    const [a, b, c] = t.cores;
    return 'background:' + (t.modo === 2 ? 'repeating-linear-gradient(115deg,' + a + ' 0 7px,' + b + ' 7px 11px)' : t.modo === 3 ? 'linear-gradient(120deg,' + a + ' 0 46%,' + b + ' 46% 72%,' + c + ' 72%)' : t.modo === 4 ? 'linear-gradient(135deg,' + c + ',' + a + ' 45%,' + b + ')'
      : t.modo === 1 ? 'conic-gradient(' + a + ' 25%,' + b + ' 0 50%,' + a + ' 0 75%,' + c + ' 0) 0 0/14px 14px' : 'radial-gradient(circle at 72% 30%,' + c + ' 0 24%,transparent 25%),radial-gradient(circle at 26% 68%,' + b + ' 0 34%,transparent 35%),' + a);
  }
  const GLSL_TINTA = `
    uniform vec3 pntC[3];
    uniform vec4 pntQ;        // tamanho, modo, metal, aspereza
    uniform vec4 pntOnde;     // a cabine (x, y, z) e a luz média da tinta original
    uniform vec2 pntMeio;     // metade da envergadura e do comprimento
    varying vec3 vPnt;
    varying float vPntN;      // para onde a chapa olha: 1 para cima, -1 para baixo
    float pntK;
    float pntH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    float pntN(vec3 p) {
      vec3 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(pntH(i), pntH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(pntH(i + vec3(0.0, 1.0, 0.0)), pntH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                 mix(mix(pntH(i + vec3(0.0, 0.0, 1.0)), pntH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(pntH(i + vec3(0.0, 1.0, 1.0)), pntH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
    }
    float pntM(vec3 p) { return pntN(p) * 0.66 + pntN(p * 2.3 + 7.0) * 0.34; }
    vec3 pntCor(vec3 p) {
      if (pntQ.y < 1.5) {
        float borda = 0.02;
        if (pntQ.y > 0.5) { p = (floor(p / 0.34) + 0.5) * 0.34; borda = 0.001; }
        p = p * pntQ.x + 40.0;
        vec3 c = mix(pntC[0], pntC[1], smoothstep(0.5 - borda, 0.5 + borda, pntM(p)));
        return mix(c, pntC[2], smoothstep(0.6 - borda, 0.6 + borda, pntM(p * 1.15 + 23.0)));
      }
      if (pntQ.y < 2.5) {
        float s = sin(p.z * 3.1 + 5.0 * pntN(p * 0.55 + 9.0) + abs(p.x) * 1.3) + 0.55 * pntN(p * 1.7);
        vec3 c = mix(pntC[0], pntC[2], smoothstep(-0.12, -0.42, vPntN * (gl_FrontFacing ? 1.0 : -1.0)));
        return mix(c, pntC[1], smoothstep(0.62, 0.7, s));
      }
      if (pntQ.y < 3.5) {
        float d = p.z * 0.86 + abs(p.x) * 0.72, ponta = abs(p.x) / pntMeio.x, m = pntMeio.y;
        vec3 c = pntC[0];
        c = mix(c, pntC[1], smoothstep(0.30, 0.31, d / m) * (1.0 - smoothstep(0.54, 0.55, d / m)));
        c = mix(c, pntC[2], smoothstep(0.55, 0.56, d / m) * (1.0 - smoothstep(0.64, 0.65, d / m)));
        c = mix(c, pntC[1], smoothstep(0.86, 0.87, ponta));
        c = mix(c, pntC[2], smoothstep(1.7, 1.74, p.y - pntOnde.y + 0.4) * step(0.0, p.z));
        return mix(c, pntC[2], smoothstep(-0.80, -0.81, p.z / m));
      }
      return mix(pntC[0], pntC[1], smoothstep(0.42, 0.62, pntM(p * pntQ.x + 11.0)));
    }`;
  const NAO_PINTA = /glass|vidro|canopi|viseira|piloto|paineis|screen|interior/i;
  const mediaDaTinta = new WeakMap(), matriz = new THREE.Matrix4();
  // a luz média da tinta original: a cor nova é clareada ou escurecida em volta dela
  function luzMedia(m) {
    const chave = m.map || m;
    if (mediaDaTinta.has(chave)) return mediaDaTinta.get(chave);
    let media = 0.2126 * m.color.r + 0.7152 * m.color.g + 0.0722 * m.color.b;
    try {
      if (m.map && m.map.image) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(m.map.image, 0, 0, 64, 64);
        const d = g.getImageData(0, 0, 64, 64).data, l = [];
        for (let k = 0; k < d.length; k += 4) { const v = 0.2126 * (d[k] / 255) ** 2.2 + 0.7152 * (d[k + 1] / 255) ** 2.2 + 0.0722 * (d[k + 2] / 255) ** 2.2; if (v > 0.03) l.push(v); }
        l.sort((a, b) => a - b);
        if (l.length > 40) media *= l[Math.floor(l.length * 0.55)];
      }
    } catch (e) { /* fica a cor lisa */ }
    media = clamp(media, 0.04, 0.8);
    mediaDaTinta.set(chave, media);
    return media;
  }
    // pinta um modelo (o do jogador ou o do hangar); os materiais originais, que os inimigos usam, não mudam
  function pintar(raiz, id, c) {
    const t = TINTAS[id], velhos = [];
    raiz.updateMatrixWorld(true);
    matriz.copy(raiz.matrixWorld).invert().premultiply(raiz.matrix);
    raiz.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const u = o.userData, original = u.tintaDe || o.material;
      if (u.tinta === id && (id === 'original' || o.material !== original)) return;
      if (o.material !== original) velhos.push(o.material);
      u.tintaDe = original;
      u.tinta = id;
      if (!t || original.transparent || NAO_PINTA.test(original.name)) { o.material = original; return; }
      const m = original.clone(), uni = {
        pntC: { value: t.cores.map((x) => new THREE.Color(x).convertSRGBToLinear()) }, pntQ: { value: new THREE.Vector4(t.tamanho, t.modo, t.metal, t.aspero) },
        pntOnde: { value: new THREE.Vector4(...c.config.cabine, luzMedia(original)) }, pntMeio: { value: new THREE.Vector2(c.envergadura / 2, c.config.comprimento / 2) }, pntT: { value: matriz.clone().multiply(o.matrixWorld) },
      };
      // nos caças da 12.0 a transparência da imagem diz o que é tinta (0,25 ou mais) e quanto ela é clara ou escura ali; o resto fica como é
      const marcado = original.name === 'pintura12';
      m.userData = Object.assign({}, original.userData);
      const noHangar = original.userData.hangar;
      m.onBeforeCompile = (s) => {
        if (noHangar) semClarao(s);
        Object.assign(s.uniforms, uni);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 pntT;\nvarying vec3 vPnt;\nvarying float vPntN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPnt = (pntT * vec4(position, 1.0)).xyz;\nvPntN = normalize((pntT * vec4(objectNormal, 0.0)).xyz).y;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_TINTA)
          .replace('#include <color_fragment>', marcado ? `#include <color_fragment>
            {
              pntK = smoothstep(0.12, 0.2, diffuseColor.a);
              diffuseColor.rgb = mix(diffuseColor.rgb, pntCor(vPnt) * clamp((diffuseColor.a - 0.25) / 0.6, 0.0, 1.25) * mix(0.72, 1.0, pntQ.z), pntK);
            }` : `#include <color_fragment>
            {
              float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
              pntK = smoothstep(0.012, 0.05, l) * smoothstep(0.85, 1.1, length((vPnt - pntOnde.xyz) / vec3(0.6, 0.95, 2.2)));
              diffuseColor.rgb = mix(diffuseColor.rgb, pntCor(vPnt) * clamp(l / pntOnde.w, 0.55, 1.3) * mix(0.62, 1.0, pntQ.z), pntK);
            }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, pntQ.w, pntK * 0.85);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, pntQ.z, pntK);');
      };
      m.customProgramCacheKey = () => (marcado ? 'voo-tinta-12' : 'voo-tinta') + (noHangar ? '-h' : '');
      o.material = m;
    });
    for (const m of velhos) m.dispose();
  }
  function soltarPintura(raiz) { raiz.traverse((o) => { if (o.isMesh && o.userData.tintaDe && o.material !== o.userData.tintaDe) o.material.dispose(); }); }

  // ---------- a caixa em 3D ----------
  const COR_CAIXA = { comum: ['#4b5a45', '#8fb27a', [0.7, 1.9, 0.6]], rara: ['#1f4d7a', '#62c3ff', [0.4, 1.5, 2.6]], lendaria: ['#6b4a12', '#ffcf5a', [2.6, 1.6, 0.4]] };
  function desenhoCaixa(cor, claro, tampa) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = cor;
    g.fillRect(0, 0, 512, 256);
    // chapa gasta: manchas claras e escuras e uns riscos
    for (let k = 0; k < 260; k++) { g.fillStyle = 'rgba(' + (k % 2 ? '255,255,255,' : '0,0,0,') + (0.012 + Math.random() * 0.03) + ')'; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 256, 8 + Math.random() * 46, 4 + Math.random() * 18, Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.1)';
    g.lineWidth = 1;
    for (let k = 0; k < 26; k++) { const x = Math.random() * 512, y = Math.random() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 24); g.stroke(); }
    // as nervuras da chapa
    for (const x of tampa ? [128, 384] : [92, 420]) { const q = g.createLinearGradient(x - 11, 0, x + 11, 0); q.addColorStop(0, 'rgba(0,0,0,0.35)'); q.addColorStop(0.3, 'rgba(255,255,255,0.2)'); q.addColorStop(0.7, 'rgba(0,0,0,0.05)'); q.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = q; g.fillRect(x - 11, 0, 22, 256); }
    g.fillStyle = g.strokeStyle = claro;
    if (tampa) { g.globalAlpha = 0.85; g.lineWidth = 7; g.strokeRect(176, 62, 160, 132); g.globalAlpha = 1; estrelaNoDesenho(g, 256, 128, 44); } else {
      estrelaNoDesenho(g, 256, 104, 52);
      g.font = '600 38px Teko, "Arial Narrow", sans-serif';
      g.textAlign = 'center';
      g.fillText('VOO LIVRE', 256, 206);
      // a faixa de alerta embaixo
      g.save();
      g.beginPath();
      g.rect(0, 226, 512, 30);
      g.clip();
      g.fillStyle = '#16181a';
      g.fillRect(0, 226, 512, 30);
      g.fillStyle = claro;
      for (let x = -40; x < 540; x += 44) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 22, 256); g.lineTo(x + 46, 226); g.lineTo(x + 24, 226); g.fill(); }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  function estrelaNoDesenho(g, x, y, r) {
    g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.42 : r; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.fill();
  }
  function fazerCaixa(tipo) {
    const [cor, claro, luz] = COR_CAIXA[tipo], W = 6.6, H = 3, D = 4.2, grupo = new THREE.Group(), tampa = new THREE.Group();
    const lado = new THREE.MeshStandardMaterial({ map: desenhoCaixa(cor, claro, false), metalness: 0.45, roughness: 0.52 }), cima = new THREE.MeshStandardMaterial({ map: desenhoCaixa(cor, claro, true), metalness: 0.45, roughness: 0.5 });
    const liso = new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).convertSRGBToLinear().multiplyScalar(0.7), metalness: 0.5, roughness: 0.5 }), aco = new THREE.MeshStandardMaterial({ color: tipo === 'lendaria' ? 0xc8942e : 0x59646e, metalness: 0.95, roughness: tipo === 'lendaria' ? 0.24 : 0.36 });
    const dentro = new THREE.MeshBasicMaterial({ color: 0x05070a, side: THREE.BackSide }), brilho = new THREE.MeshBasicMaterial({ color: new THREE.Color(...luz) });
    const bloco = (m, w, h, d, x, y, z, pai) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); pai.add(o); return o; };
    // o corpo, sem tampa: quatro paredes e o fundo
    const p = 0.16;
    bloco([liso, liso, liso, liso, lado, liso], W, H, p, 0, H / 2, D / 2 - p / 2, grupo);
    bloco([liso, liso, liso, liso, liso, lado], W, H, p, 0, H / 2, -D / 2 + p / 2, grupo);
    for (const s of [-1, 1]) bloco(s < 0 ? [liso, lado, liso, liso, liso, liso] : [lado, liso, liso, liso, liso, liso], p, H, D, s * (W / 2 - p / 2), H / 2, 0, grupo);
    bloco(liso, W, p, D, 0, p / 2, 0, grupo);
    bloco(dentro, W - 2 * p, H - p, D - 2 * p, 0, H / 2 + p / 2, 0, grupo);
    // as quinas de aço
    const q = 0.24, e = 0.05;
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      bloco(aco, q, H + 2 * e, q, x * (W / 2 - q / 2 + e), H / 2, z * (D / 2 - q / 2 + e), grupo);
      bloco(aco, 0.62, 0.5, 0.62, x * (W / 2 - 0.27), 0.22, z * (D / 2 - 0.27), grupo);
    }
    for (const z of [-1, 1]) bloco(aco, W, q * 0.8, q, 0, 0.1, z * (D / 2 - q / 2 + e), grupo);
    // a luz na boca da caixa
    const boca = bloco(brilho, W + 0.02, 0.07, D + 0.02, 0, H + 0.02, 0, grupo);
    // a tampa, presa atrás
    const HT = 0.95;
    tampa.position.set(0, H + 0.06, -D / 2);
    bloco([liso, liso, cima, liso, liso, liso], W + 0.06, HT, D + 0.06, 0, HT / 2, D / 2, tampa);
    for (const x of [-1, 1]) {
      bloco(aco, q, HT + 2 * e, D + 0.18, x * (W / 2 - q / 2 + 0.07), HT / 2, D / 2, tampa);
      bloco(aco, 0.62, 1, 0.22, x * 1.75, HT * 0.32, D + 0.08, tampa);      // os fechos
    }
    bloco(aco, W + 0.16, q, q, 0, HT - q / 2 + e, D - q / 2 + 0.08, tampa);
    grupo.add(tampa);
    // o clarão que sai de dentro
    const raio = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 2.1, 7, 24, 1, true).translate(0, 3.5, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { cor: { value: new THREE.Vector3(...luz) }, forca: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying float vF; void main() { vUv = uv; vec3 n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 cor; uniform float forca; varying vec2 vUv; varying float vF; void main() { gl_FragColor = vec4(cor * forca * pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.7, vF) * 0.5, 1.0); }',
    }));
    raio.position.y = H;
    raio.visible = false;
    raio.renderOrder = 6;
    grupo.add(raio);
    return { tipo, grupo, tampa, boca, raio, corBoca: brilho.color.clone() };
  }
  // O guincho do teto que traz a caixa: o gancho amarelo, o cabo e as quatro correntes até as quinas. Quando ela encosta no chão, ele solta e sobe.
  let guincho = null;
  const ALTO_GANCHO = 7.4;
  function fazerGuincho() {
    guincho = new THREE.Group();
    const amarelo = new THREE.MeshStandardMaterial({ color: 0xc98a12, metalness: 0.2, roughness: 0.5 }), aco = new THREE.MeshStandardMaterial({ color: 0x39424b, metalness: 0.9, roughness: 0.4 });
    const peca = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); guincho.add(o); return o; };
    peca(new THREE.BoxGeometry(1.7, 1.5, 1.0), amarelo, 0, 1.2, 0);
    peca(new THREE.CylinderGeometry(0.55, 0.55, 1.16, 18).rotateX(Math.PI / 2), aco, 0, 1.45, 0);
    peca(new THREE.TorusGeometry(0.46, 0.15, 8, 18, Math.PI * 1.5).rotateZ(Math.PI * 0.75), aco, 0, 0.05, 0);
    for (const x of [-0.45, 0.45]) peca(new THREE.CylinderGeometry(0.05, 0.05, 40, 6).translate(0, 20, 0), aco, x, 1.9, 0);
    const l = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) l.push(0, -0.2, 0, x * 3.1, 3.7 - ALTO_GANCHO, z * 1.9);
    const correntes = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.LineBasicMaterial({ color: 0x9aa6b0, transparent: true }));
    guincho.add(correntes);
    guincho.userData.correntes = correntes;
    guincho.visible = false;
    giroCaixa.add(guincho);
  }
  function chegarCaixa(b) {
    b.entrada = b.pouso = reduzir ? 0 : 1;
    if (!guincho) fazerGuincho();
  }
  const baus = {};
  let abertura = null, faiscas = null;
  function porCaixa(tipo) {
    if (!cena) fazerCena();
    if (bau && bau.tipo === tipo) return;
    if (bau) giroCaixa.remove(bau.grupo);
    bau = baus[tipo] || (baus[tipo] = fazerCaixa(tipo));
    chegarCaixa(bau);
    giroCaixa.add(bau.grupo);
  }
  function abrirBau(pronto) {
    abertura = { t: 0, pronto };
    if (reduzir) { abertura.t = 1.05; }
  }
  function fecharBau() {
    abertura = null;
    if (faiscas) faiscas.visible = false;
    if (bau) { bau.tampa.rotation.x = 0; bau.raio.visible = false; bau.grupo.position.set(0, 0, 0); bau.grupo.rotation.set(0, 0, 0); bau.boca.material.color.copy(bau.corBoca); chegarCaixa(bau); }
  }
  function fazerFaiscas() {
    const n = LEVE ? 70 : 140, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = faiscas = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, color: new THREE.Color(2.4, 1.9, 1.1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false;
    p.renderOrder = 7;
    p.userData.v = new Float32Array(n * 3);
    giroCaixa.add(p);
  }
  function soltarFaiscas() {
    if (!faiscas) fazerFaiscas();
    const a = faiscas.geometry.attributes.position.array, v = faiscas.userData.v;
    for (let k = 0; k < a.length; k += 3) {
      a[k] = (Math.random() - 0.5) * 4.6; a[k + 1] = 3; a[k + 2] = (Math.random() - 0.5) * 2.6;
      v[k] = (Math.random() - 0.5) * 6; v[k + 1] = 5 + Math.random() * 9; v[k + 2] = (Math.random() - 0.5) * 5;
    }
    faiscas.material.color.setRGB(...COR_CAIXA[bau.tipo][2]);
    faiscas.visible = true;
  }
  function moverBau(dt, tempo) {
    if (!bau) return;
    const b = bau, antesDoChao = b.entrada;
    b.entrada = Math.max(0, b.entrada - dt * 0.95);
    b.grupo.position.y = b.entrada ** 1.5 * 15;
    sombraCaixa.scale.set(10.5 + b.entrada * 4, 1, 7.6 + b.entrada * 4);
    sombraCaixa.material.opacity = 1 - 0.75 * b.entrada;
    b.grupo.rotation.z = Math.sin(tempo * 2.3) * 0.04 * b.entrada;
    if (antesDoChao > 0 && !b.entrada) { jogo.bipe(74, 0.13, 0.12); jogo.bipe(52, 0.16, 0.1, 0.03); jogo.vibrar(25, 0.3); }
    if (guincho) {                                         // desce com a caixa; quando ela encosta, solta as correntes e sobe
      if (!b.entrada) b.pouso = Math.max(0, b.pouso - dt * 1.3);
      const m = 1 - b.pouso, sobe = m * m;
      guincho.visible = b.pouso > 0;
      guincho.position.set(0, b.grupo.position.y + ALTO_GANCHO + sobe * 24, 0);
      guincho.rotation.z = b.grupo.rotation.z;
      guincho.userData.correntes.material.opacity = Math.max(0, 1 - m * 5);
    }
    if (abertura && b.entrada > 0) return;                 // só abre depois de chegar ao chão
    if (!abertura) { b.boca.material.color.copy(b.corBoca).multiplyScalar(0.75 + 0.25 * Math.sin(tempo * 2.4)); return; }
    const a = abertura, antes = a.t, ABRE = 0.8;
    a.t += dt;
    // treme cada vez mais, a luz da boca cresce e a tampa abre de uma vez
    const k = clamp(a.t / ABRE, 0, 1), treme = a.t < ABRE ? k * k : 0;
    b.grupo.rotation.z = Math.sin(a.t * 71) * 0.022 * treme;
    b.grupo.position.x = Math.sin(a.t * 53) * 0.07 * treme;
    b.boca.material.color.copy(b.corBoca).multiplyScalar(1 + 2.4 * k);
    const s = clamp((a.t - ABRE) / 0.5, 0, 1);
    const volta = 1 + 2.7 * (s - 1) ** 3 + 1.7 * (s - 1) ** 2;
    b.tampa.rotation.x = s > 0 ? -1.95 * volta : 0;
    b.raio.visible = s > 0;
    b.raio.material.uniforms.forca.value = s > 0 ? Math.max(0.35, 1.5 * Math.exp(-(a.t - ABRE) * 1.4)) : 0;
    if (antes < ABRE && a.t >= ABRE) { soltarFaiscas(); brilhar(1.2); jogo.vibrar(60, 0.5); }
    if (a.pronto && a.t > ABRE + 0.45) { const f = a.pronto; a.pronto = null; f(); }
    if (faiscas && faiscas.visible) {
      const p = faiscas.geometry.attributes.position, v = faiscas.userData.v;
      for (let i = 0; i < v.length; i += 3) { v[i + 1] -= 11 * dt; for (let q = 0; q < 3; q++) p.array[i + q] += v[i + q] * dt; }
      p.needsUpdate = true;
      if (a.t > ABRE + 2.4) faiscas.visible = false;
    }
  }

  // ---------- cada quadro ----------
  // as lâmpadas acendem com o caça que acabou de entrar: piscam uma vez e firmam
  const ACENDE = [[0, 0.04], [0.16, 0.05], [0.2, 0.55], [0.27, 0.12], [0.36, 0.7], [0.42, 0.45], [0.7, 1]];
  function forcaDaLuz() {
    if (!salaPronta || !exposto) return 0.03;
    if (acendendo > 0.7 || reduzir) return 1;
    let k = 1;
    while (k < ACENDE.length - 1 && ACENDE[k][0] < acendendo) k++;
    const [t0, a] = ACENDE[k - 1], [t1, b] = ACENDE[k];
    return a + (b - a) * clamp((acendendo - t0) / (t1 - t0), 0, 1);
  }
  let luzPosta = -1;
  function quadro(dt, tempo) {
    if (!S) fazerCena();
    if (!pedido && !exposto) mostrarCaca(emUso());
    const comCaixa = vista === 'caixas', V = VISTAS[vista], k = reduzir ? 1 : 1 - Math.exp(-dt * 6), W = window.innerWidth, H = window.innerHeight, forma = W / H;
    acendendo += dt;
    brilhoExtra = Math.max(0, brilhoExtra - dt * 1.8);
    luz += (V.luz - luz) * k;
    const quer = luz * forcaDaLuz() * (1 + brilhoExtra * 0.3);
    if (Math.abs(quer - luzPosta) > 0.002) S.acender(luzPosta = quer);
    // a câmera anda sozinha, bem devagar, para um lado e para o outro; com o dedo vai com ele e ainda corre um pouco depois
    if (!puxando) { giro += solto * dt; solto -= solto * Math.min(1, dt * 2.2); }
    const balanca = reduzir ? 0 : Math.sin(tempo * 0.21) * (comCaixa ? 0.05 : 0.09);
    const pontos = comCaixa ? CANTOS_CAIXA : exposto ? exposto.pontos : [[0, 0, 7], [0, 4, -7], [5, 2, 0], [-5, 2, 0]], alvo = comCaixa ? LUGAR_CAIXA : [0, 0];
    // a distância é sempre a da vista de frente, para o caça não crescer e encolher quando a câmera dá a volta
    const nome = vista + '|' + (comCaixa ? '' : exposto ? exposto.id : '') + '|' + forma.toFixed(3), base = { fov: V.fov, forma, alvo, x: V.x, y: V.y, lx: V.lx, ly: V.ly, pontos, perto: comCaixa ? 3 : 7, longe: 26 };
    const D = distancias[nome] || (distancias[nome] = S.medir({ ...base, az: V.az, alto: V.alto }).D);
    const az = V.az + (comCaixa ? 0 : giro) + balanca, alto = clamp(V.alto + (comCaixa ? 0 : alturaExtra), 0.7, 7), m = S.medir({ ...base, az, alto, D }), pula = !olho.D ? 1 : k;
    // (a volta mais curta até o lado certo, quando a tela muda)
    const falta = az - olho.az, volta = falta - Math.round(falta / (2 * Math.PI)) * 2 * Math.PI;
    olho.az += puxando || Math.abs(solto) > 0.02 ? falta : volta * pula;
    olho.alto += (alto - olho.alto) * pula;
    olho.fov += (V.fov - olho.fov) * pula;
    olho.ax += (alvo[0] - olho.ax) * pula;
    olho.az0 += (alvo[1] - olho.az0) * pula;
    olho.D += (m.D - olho.D) * pula;
    olho.sx += (m.sx - olho.sx) * pula;
    olho.sy += (m.sy - olho.sy) * pula;
    lugarCaixa.visible = comCaixa;
    if (comCaixa) moverBau(dt, tempo);
    S.por({ az: olho.az, alto: olho.alto, fov: olho.fov, forma, alvo: [olho.ax, olho.az0], D: olho.D, sx: olho.sx, sy: olho.sy });
    const p = jogo.pontos();
    S.tamanho.set(Math.floor(W * p), Math.floor(H * p));
    S.u.tempo.value = tempo % 1000;
    S.refletir();
    if (exposto && salaPronta) quentes++;
  }
  // o dedo no espaço vazio da tela dá a volta no caça
  for (const id of ['menu', 'hangar']) {
    const t = $(id);
    t.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, a, .hg-painel, .hg-fila, .casa-desafios')) return;
      puxando = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
      solto = 0;
      try { t.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ }
    });
    t.addEventListener('pointermove', (e) => {
      if (!puxando || puxando.id !== e.pointerId) return;
      const dx = e.clientX - puxando.x, dy = e.clientY - puxando.y, agoraMs = performance.now(), dt = Math.max(8, agoraMs - puxando.t);
      const g = -dx / Math.max(320, window.innerWidth) * 4.2;
      giro += g;
      solto = clamp(solto * 0.6 + g / dt * 1000 * 0.4, -4, 4);
      alturaExtra = clamp(alturaExtra + dy * 0.014, -1.0, 4.6);
      Object.assign(puxando, { x: e.clientX, y: e.clientY, t: agoraMs });
    });
    const larga = (e) => { if (puxando && puxando.id === e.pointerId) puxando = null; };
    t.addEventListener('pointerup', larga);
    t.addEventListener('pointercancel', larga);
  }
  // o perfil mudou em outra aba do mesmo aparelho
  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE) return;
    const p = E.arrumar(ler(CHAVE));
    if (p) { perfil = p; pintarTopo(); if (telas[tela]) telas[tela](); }
  });

  // ---------- os caças que são dele, nas outras telas (Preparar voo, Jogar online e a sala) ----------
  function meusCacas(comHangar) {
    return LISTA.filter((id) => perfil.cacas[id]).map((id) => '<button class="caca" type="button" data-caca="' + id + '" aria-pressed="' + (id === jogo.cacaEscolhido()) + '"><img src="' + fotoCaca(id) + '" alt=""><span>' + E.FICHAS[id].curto + '</span>' + (comHangar ? '<small>Poder <b>' + fmt(E.poderDe(perfil, id, P)) + '</b><br>Míssil trava a <b>' + km(E.forcaDe(perfil, id, P).trava) + '</b></small>' : '') + '</button>').join('')
      + (comHangar ? '<button class="caca ir-hangar" type="button" data-tela="hangar">' + ic('hangar') + '<span>Hangar</span><small>' + (LISTA.length > LISTA.filter((id) => perfil.cacas[id]).length ? 'Conquiste os outros' : 'Todos são seus') + '</small></button>' : '');
  }
  const minhasEtiquetas = () => LISTA.filter((id) => perfil.cacas[id]).map((id) => '<button type="button" data-valor="' + id + '" aria-pressed="' + (id === jogo.cacaEscolhido()) + '">' + E.FICHAS[id].curto + '</button>').join('');

  return {
    get perfil() { return perfil; },
    get cena() { return cena; },
    get camera() { return cam; },
    get tela() { return tela; },
    LISTA, FICHAS: E.FICHAS,
    aberto: (id) => COM_HANGAR.includes(id),
    // atrás da capa o hangar é desenhado só uns poucos quadros, para já entrar pronto na tela inicial
    aquecendo: () => quentes < 4,
    // alguma coisa se mexe depressa na tela (o dedo girando o caça, o caça chegando, a caixa caindo ou abrindo): pede quadros em dobro
    mexendo: () => !!puxando || Math.abs(solto) > 0.15 || acendendo < 0.8 || (vista === 'caixas' && !!bau && (bau.pouso > 0 || !!abertura)),
    // outra vista do caça, sem trocar de tela (as cenas da história)
    olhar(nome) { if (VISTAS[nome] && vista !== nome) { vista = nome; giro = solto = alturaExtra = 0; } },
    presentear, estiloFoto, divisa,
    abriu, quadro, mudou, pintar, exposto: () => (exposto ? exposto.id : null), pagar, mostrarPremio, pularPremio, comecouPartida, anotarPartida, sobrou, meusCacas, minhasEtiquetas, verCaca, irPara, trocarNome,
    tem: (id) => !!perfil.cacas[id],
    pinturaDe,
    // a força do caça que vai voar. online: só a parte da vantagem que a tabela manda; emprestado: o F-16D do treino, sem melhorias
    forca(id, online, emprestado) {
      if (!E.ORDEM.includes(id)) return E.IGUAL;
      const f = E.forcaDe(perfil, id, P, emprestado);
      return online ? E.forcaNoOnline(f, P) : f;
    },
    nivel: () => nivel().nivel, patente: () => patente().nome,
    // para os testes
teste: { E, get P() { return P; }, get exposto() { return exposto; }, get pedido() { return pedido; }, get guincho() { return guincho; }, get olho() { return olho; }, get sala() { return S; }, get pronta() { return salaPronta; }, virar: (r, a) => { giro = r; solto = 0; alturaExtra = a || 0; }, get bau() { return bau; }, VISTAS, TINTAS, provar: (id) => pintarExposto(id) },
  };
};
