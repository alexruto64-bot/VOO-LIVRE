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
  const foto = (id, classe) => '<i class="foto' + (classe ? ' ' + classe : '') + '" style="' + estiloFoto(id) + '"></i>';

  // ---------- as telas ----------
  const VOLTAR = '<button class="voltar" type="button" data-voltar aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  const MOEDAS = '<span class="hg-moedas" aria-label="Suas moedas">' + ic('moeda') + '<b data-moedas></b></span>';
  const topo = (titulo) => '<header class="hg-topo">' + VOLTAR + '<h2>' + titulo + '</h2>' + MOEDAS + '</header>';
  $('hangar').innerHTML = topo('Hangar') + '<div class="hg-nome" id="hg-nome"></div><section class="hg-painel" id="hg-painel"></section><p class="hg-espera" id="hg-espera" hidden></p><div class="hg-fila" id="hg-fila" role="group" aria-label="Caças"></div>';
  $('caixas').innerHTML = topo('Caixas') + '<div class="cx-lista" id="cx-lista" role="group" aria-label="Suas caixas"></div><div class="cx-pe"><p id="cx-texto"></p><button class="decolar" id="cx-abrir" type="button">Abrir</button></div><div class="cx-premios" id="cx-premios" hidden></div>';
  $('premios').innerHTML = topo('Prêmio do dia') + '<div class="pr-corpo"><div class="pr-dias" id="pr-dias"></div><section class="pr-desafios"><h3>Desafios de hoje</h3><div id="pr-desafios"></div></section></div>';
  $('perfil').innerHTML = topo('Perfil') + '<div class="pf-corpo"><section class="pf-eu" id="pf-eu"></section><section class="pf-fotos"><h3>Escolha a sua foto</h3><div class="pf-grade" id="pf-grade" role="group" aria-label="Fotos de perfil"></div><p class="nota" id="pf-dica"></p></section></div>';

  let tela = null, vista = 'casa';
  const telas = { menu: pintarCasa, hangar: pintarHangar, caixas: pintarCaixas, premios: pintarPremios, perfil: pintarPerfil };
  // o hangar aparece atrás destas telas (nas outras, o que aparece é o mundo do jogo)
  const COM_HANGAR = ['capa', 'menu', 'hangar', 'caixas', 'premios', 'perfil', 'online', 'config', 'comojogar', 'creditos'];
  const VISTA_DE = { hangar: 'hangar', caixas: 'caixas', menu: 'casa', capa: 'casa' };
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
    if (id === 'menu') { avisarPartidaSolta(); if (perfil.novidade) mostrarNovidade(); }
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
    const n = nivel(), pat = patente(), id = emUso(), F = E.FICHAS[id];
    $('casa-foto').style.cssText = estiloFoto(perfil.foto);
    $('casa-nome').textContent = nomePiloto();
    $('casa-patente').textContent = pat.nome;
    $('casa-nivel').textContent = n.nivel;
    $('casa-xp').style.width = Math.round(n.parte * 100) + '%';
    $('casa-caca-nome').textContent = F.curto;
    const c = perfil.cacas[id], melhorias = c ? E.MELHORIAS.reduce((s, m) => s + c[m.id], 0) : 0;
    $('casa-caca-texto').textContent = F.nome.split(' ').filter((x) => !F.curto.includes(x)).join(' ') + (melhorias ? ' · ' + plural(melhorias, 'melhoria', 'melhorias') : '');
    const meus = LISTA.filter((x) => perfil.cacas[x]);
    for (const b of document.querySelectorAll('[data-caca-vai]')) b.hidden = meus.length < 2;
    const cx = perfil.caixas.comum + perfil.caixas.rara + perfil.caixas.lendaria;
    selo('selo-caixas', cx ? String(cx) : '');
    selo('selo-premio', E.premioDoDia(perfil, P, hoje()).pode ? '1' : '');
    selo('selo-hangar', LISTA.some((x) => podeComprar(x)) ? '1' : '');
    $('casa-desafios').innerHTML = '<h3>Desafios de hoje</h3>' + listaDesafios(true);
  }
  function selo(id, texto) { const e = $(id); e.hidden = !texto; e.textContent = texto; }
  function listaDesafios(curta) {
    const l = E.desafiosDoDia(perfil, P, hoje()), todos = l.length && l.every((d) => d.pago);
    return l.map((d) => '<div class="desafio' + (d.pago ? ' feito' : '') + '"><span>' + d.texto + '</span><b>' + (d.pago ? ic('certo') : ic('moeda') + fmt(d.moedas)) + '</b><i class="barra"><i style="width:' + Math.round((d.pago ? 1 : d.feito / d.meta) * 100) + '%"></i></i>' + (curta ? '' : '<small>' + (d.pago ? 'Feito' : fmt(d.feito) + ' de ' + fmt(d.meta)) + '</small>') + '</div>').join('')
      + '<p class="desafio-extra' + (todos ? ' feito' : '') + '">' + ic('bau', 'rara') + (todos ? 'Você fez os três: caixa rara ganha' : 'Faça os três e ganhe uma caixa rara') + '</p>';
  }
  $('menu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-caca-vai]');
    if (e.target.closest('#casa-desafios')) jogo.mostrarTela('premios');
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
  const fotoCaca = (id) => 'modelos/' + id + '_11.webp';
  function pintarHangar() {
    const F = E.FICHAS[visto], q = E.precoDe(perfil, visto, P), usando = visto === emUso();
    $('hg-nome').innerHTML = '<h3>' + F.nome + '</h3><p>' + F.pais + ' · geração ' + String(F.geracao).replace('.', ',') + (q.meu ? usando ? ' · <b>em uso</b>' : ' · <b>é seu</b>' : '') + '</p>';
    const abas = q.meu ? '<div class="hg-abas" role="tablist">' + [['forca', 'Força'], ['melhorar', 'Melhorar'], ['pintura', 'Pintura']].map(([id, nome]) => '<button type="button" role="tab" data-aba="' + id + '" aria-selected="' + (aba === id) + '">' + nome + '</button>').join('') + '</div>' : '';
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
  // as barras de força: a parte clara é a de fábrica, a laranja é a das melhorias, e o risco é a do caça em uso
  function barras(id) {
    const f = E.forcaDe(perfil, id, P), base = E.forcaDe(perfil, id, P, true), uso = id === emUso() ? null : E.forcaDe(perfil, emUso(), P), largura = (v) => clamp((v - 0.8) / 0.5, 0.04, 1) * 100;
    return '<dl class="hg-barras">' + E.FORCAS.map(([k, nome]) => '<div><dt>' + nome + '</dt><dd><i class="barra"><i style="width:' + largura(f[k]) + '%"></i><i class="base" style="width:' + largura(base[k]) + '%"></i>' + (uso ? '<u style="left:' + largura(uso[k]) + '%"></u>' : '') + '</i><b>' + Math.round(f[k] * 100) + '</b></dd></div>').join('') + '</dl>'
      + '<p class="hg-armas"><span>' + ic('missil') + (jogo.base().missilQtd + f.misseis) + '</span><span>' + ic('foguete') + jogo.base().fogueteQtd + '</span><span>' + ic('flare') + (jogo.base().flaresQtd + f.flares) + '</span></p>';
  }
  function painelForca(F, q, usando) {
    let html = '<p class="hg-texto">' + F.texto + '</p>' + barras(visto);
    if (q.meu) return html + '<div class="hg-acoes">' + (usando ? '<button class="principal" type="button" data-faz="jogar">Jogar com ele</button>' : '<button class="principal" type="button" data-faz="usar">Usar este caça</button>') + '</div>';
    const tem = perfil.moedas >= q.preco, meta = metaAgora() === visto;
    html += '<div class="hg-pecas"><span>' + ic('peca') + '<b>' + fmt(q.pecas) + '</b> de ' + fmt(q.precisa) + ' peças</span><button class="hg-meta" type="button" data-faz="meta" aria-pressed="' + meta + '">' + (meta ? ic('certo') + 'Peças para ele' : 'Quero peças dele') + '</button><i class="barra"><i style="width:' + Math.round(q.pecas / Math.max(1, q.precisa) * 100) + '%"></i></i></div>';
    const comprar = !q.noNivel ? '<button class="principal comprar" type="button" disabled>' + ic('cadeado') + 'Nível ' + q.nivel + '</button>'
      : '<button class="principal comprar" type="button" data-faz="comprar"' + (tem ? '' : ' disabled') + ' aria-label="Comprar por ' + fmt(q.preco) + ' moedas">' + (q.preco < q.cheio ? '<s>' + fmt(q.cheio) + '</s>' : '') + ic('moeda') + fmt(q.preco) + '</button>';
    return html + '<div class="hg-acoes dupla"><button class="secundario" type="button" data-faz="testar">Testar</button>' + comprar + '</div><p class="hg-falta">' + (!q.noNivel ? 'Com todas as peças, sai de graça.' : !tem ? 'Faltam ' + fmt(q.preco - perfil.moedas) + ' moedas.' : 'Cada peça baixa o preço.') + '</p>';
  }
  // de que caça vêm mais peças nas caixas: o escolhido ou, sem escolha, o próximo da lista
  const metaAgora = () => (perfil.meta && !perfil.cacas[perfil.meta] && existe(perfil.meta) ? perfil.meta : LISTA.find((id) => !perfil.cacas[id]));
  function painelMelhorar() {
    const c = perfil.cacas[visto];
    return '<ul class="hg-melhorias">' + E.MELHORIAS.map((m) => {
      const n = c[m.id], preco = E.precoMelhoria(perfil, visto, m.id, P);
      return '<li><span><b>' + m.nome + '</b><small>' + (preco === null ? 'no máximo' : '+' + fmt(P.melhoraGanho) + '% de ' + m.efeito) + '</small></span><i class="pontos" aria-label="Nível ' + n + ' de ' + E.MAXIMO_MELHORIA + '">' + '<i class="tem"></i>'.repeat(n) + '<i></i>'.repeat(E.MAXIMO_MELHORIA - n) + '</i>'
        + (preco === null ? '<em>' + ic('certo') + '</em>' : '<button type="button" class="preco" data-melhora="' + m.id + '"' + (perfil.moedas >= preco ? '' : ' disabled') + ' aria-label="Melhorar ' + m.nome + ' por ' + fmt(preco) + ' moedas">' + ic('moeda') + fmt(preco) + '</button>') + '</li>';
    }).join('') + '</ul>';
  }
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
      if (E.melhorar(perfil, visto, m.dataset.melhora, P).ok) { somDeCompra(); jogo.mudouForca(); mudou(); }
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
    testar() { jogo.testar(visto); },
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
  function pintarCaixas() {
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
      return '<div class="pr-dia' + (feito ? ' feito' : k === atual ? ' agora' : '') + (caixa ? ' ' + d.que : '') + '"><small>' + (k === atual ? 'Hoje' : 'Dia ' + (k + 1)) + '</small>' + ic(caixa ? 'bau' : d.que === 'pecas' ? 'peca' : 'moeda', caixa ? d.que : '') + '<b>' + (caixa ? (d.n > 1 ? fmt(d.n) + ' × ' : '') + NOME_PREMIO[d.que].replace('caixa ', '') : fmt(d.n) + (d.que === 'pecas' ? ' peças' : '')) + '</b>' + (feito ? '<u>' + ic('certo') + '</u>' : '') + '</div>';
    }).join('') + '<div class="pr-pegar">' + (q.pode ? '<button class="decolar" id="pr-pegar" type="button">Pegar</button>' : '<p>' + (pegou || 'Prêmio de hoje já pego. Amanhã tem outro.') + '</p>') + '</div>';
    $('pr-desafios').innerHTML = listaDesafios(false);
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
  function pintarPerfil() {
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

  // ----- o aviso da primeira vez
  function mostrarNovidade() {
    const c = chegou || { jogava: false, moedas: 0, caixas: perfil.caixas.rara, nivel: nivel().nivel }, l = [];
    if (c.jogava) {
      if (c.abates) l.push([ic('caca'), plural(c.abates, 'caça derrubado', 'caças derrubados') + ' na sua carreira: você começa no <b>nível ' + c.nivel + '</b>, ' + patente().nome + '.']);
      if (c.moedas) l.push([ic('moeda'), '<b>' + fmt(c.moedas) + ' moedas</b> pelo que você já fez.']);
      if (c.caca) l.push([ic('hangar'), 'O <b>' + E.FICHAS[c.caca].curto + '</b>, que você usava, já é seu.']);
    } else l.push([ic('hangar'), 'O <b>' + E.FICHAS[LISTA[0]].curto + '</b> é o seu primeiro caça. Jogue para ganhar moedas e conquistar os outros.']);
    if (c.caixas) l.push([ic('bau', 'rara'), '<b>' + plural(c.caixas, 'caixa rara', 'caixas raras') + '</b> de boas-vindas, com moedas e peças de avião.']);
    $('novidade').innerHTML = '<div class="painel cartao"><p class="olho">' + (c.jogava ? 'Novidade' : 'Boas-vindas, piloto') + '</p><h2 class="titulo-tela">' + (c.jogava ? 'Agora vale prêmio' : 'Seu hangar') + '</h2><ul class="regras icones">' + l.map(([i, t]) => '<li>' + i + '<span>' + t + '</span></li>').join('') + '</ul><div class="botoes"><button class="principal" type="button" data-nov="abrir">' + (perfil.caixas.rara ? 'Abrir a caixa' : 'Ver o hangar') + '</button><button class="secundario" type="button" data-nov="fechar">Depois</button></div></div>';
    $('novidade').hidden = false;
  }
  $('novidade').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nov]');
    if (!b) return;
    delete perfil.novidade;
    guardarPerfil();
    $('novidade').hidden = true;
    if (b.dataset.nov === 'abrir') { caixaVista = 'rara'; jogo.mostrarTela(perfil.caixas.rara ? 'caixas' : 'hangar'); }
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
  // a faixa do fim da partida: moedas, nível, caixas e desafios
  function mostrarPremio(r) {
    const el = $('fim-premio');
    el.hidden = !r;
    if (!r) return;
    const cx = TIPOS_CAIXA.filter((t) => r.caixas[t] > 0).map((t) => '<span class="fp-caixa">' + ic('bau', t) + (r.caixas[t] > 1 ? fmt(r.caixas[t]) + ' caixas ' + { comum: 'comuns', rara: 'raras', lendaria: 'lendárias' }[t] : E.CAIXAS[t].nome) + '</span>').join('');
    const sobe = r.subiu.length, d = r.depois;
    el.innerHTML = '<p class="fp-moedas">' + ic('moeda') + '<b id="fp-moedas">+' + fmt(r.total) + '</b>' + (r.primeira ? '<small>1ª vitória do dia: em dobro</small>' : '') + '</p>'
      + '<p class="fp-nivel' + (sobe ? ' subiu' : '') + '"><b>Nível ' + d.nivel + (sobe ? '!' : '') + '</b><i class="barra"><i id="fp-xp" style="width:' + Math.round((sobe ? 0 : r.antes.parte) * 100) + '%"></i></i><small>' + (r.patente ? 'Nova patente: ' + r.patente : r.pontos ? '+' + fmt(r.pontos) + ' pontos' : 'Faltam ' + fmt(d.falta) + ' pontos para o próximo') + '</small></p>'
      + (cx || r.desafios.length || r.limite ? '<p class="fp-extras">' + cx + r.desafios.map((x) => '<span class="fp-desafio">' + ic('certo') + x.texto + '</span>').join('') + (r.limite && !cx ? '<span class="fp-limite">Caixas de hoje: já ganhou todas</span>' : '') + '</p>' : '');
    // as moedas sobem e a barra enche
    const b = $('fp-moedas'), t0 = performance.now(), dura = reduzir ? 1 : 900;
    const passo = (t) => { const k = clamp((t - t0) / dura, 0, 1); b.textContent = '+' + fmt(r.total * (1 - (1 - k) ** 3)); if (k < 1 && b.isConnected) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
    setTimeout(() => { const x = $('fp-xp'); if (x) x.style.width = Math.round(d.parte * 100) + '%'; }, 350);
    if (sobe) somDeFesta(); else if (r.total) for (let k = 0; k < 4; k++) jogo.bipe(1180 + k * 120, 0.04, 0.035, 0.25 + k * 0.08);
  }
  // a partida em andamento fica anotada: se o celular fechar o jogo no meio, o que ela já rendeu é pago na volta
  function anotarPartida(partida) { if (!paga && partida && partida.pontos >= 1) gravar(CHAVE_ABERTA, Object.assign({}, partida, { saiu: true })); }
  // quem saiu no meio (ou teve o jogo fechado) recebe o que fez, e um aviso curto espera a tela inicial abrir
  let avisoSolto = null, fimAviso = 0;
  function sobrou(r) {
    if (!r || !r.total) return;
    avisoSolto = { total: r.total + (avisoSolto ? avisoSolto.total : 0), nivel: r.subiu.length ? r.depois.nivel : avisoSolto ? avisoSolto.nivel : 0 };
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
    e.innerHTML = ic('moeda') + '<span><b>+' + fmt(q.total) + '</b> moedas pela partida interrompida' + (q.nivel ? '. Nível ' + q.nivel + '!' : '') + '</span>';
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
  // O fundo é uma foto (feita por computador) desenhada na tela inteira. O caça, a plataforma e a caixa são 3D de verdade, vistos por uma
  // câmera que olha reto para a frente: o ponto de fuga dela fica em cima do ponto de fuga da foto, e por isso os dois combinam.
  let cena = null, cam, fundo, giro, palco, suporte, chao, anel, reflexo, sombra, bau, luzes, exposto = null, pedido = null;
  const FOCO_FOTO = [0.494, 0.412], FORMA_FOTO = 1920 / 1088;
  // onde fica o meio da cena na tela (-1 a 1), a distância da câmera em relação ao comprimento do caça e a altura dela
  const VISTAS = { casa: { x: -0.075, y: -0.12, d: 1.62, a: 3.5 }, hangar: { x: -0.38, y: 0.06, d: 1.44, a: 3.6 }, caixas: { x: -0.08, y: -0.06, d: 1.85, a: 4.6 }, fundo: { x: -0.05, y: -0.1, d: 1.6, a: 3.3 } };
  const agora = { x: -0.05, y: -0.1, d: 1.42, a: 3.3, comp: 15, luz: 1 }, FRENTE = Math.PI + 0.72;      // FRENTE: o giro que mostra o caça de frente, um pouco de lado
  let rumo = FRENTE, solto = 0, puxando = null, alturaExtra = 0, brilhoExtra = 0, quentes = 0;      // quentes: quadros já feitos com tudo no lugar
  const NOME_FUNDO = 'texturas/hangar' + (LEVE ? '_peq' : '') + '.webp';
  function fazerCena() {
    cena = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(34, 2, 1, 160);
    fundo = { mapa: { value: null }, foco: { value: new THREE.Vector4(0, 0, FOCO_FOTO[0], FOCO_FOTO[1]) }, passo: { value: new THREE.Vector2(0.5, 0.5) }, luz: { value: 0 } };
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: fundo, depthTest: false, depthWrite: false,
      vertexShader: 'uniform vec4 foco; uniform vec2 passo; varying vec2 vUv; void main() { vUv = foco.zw + (position.xy - foco.xy) * passo; gl_Position = vec4(position.xy, 1.0, 1.0); }',
      fragmentShader: 'uniform sampler2D mapa; uniform float luz; varying vec2 vUv; void main() { vec3 c = texture2D(mapa, vUv).rgb; c *= luz * (1.0 + 0.7 * smoothstep(0.6, 1.0, max(c.r, max(c.g, c.b)))); gl_FragColor = vec4(c, 1.0);\n#include <encodings_fragment>\n}',
    }));
    tela.frustumCulled = false;
    tela.renderOrder = -10;
    cena.add(tela);
    new THREE.TextureLoader().load(NOME_FUNDO, (t) => { t.encoding = THREE.sRGBEncoding; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; fundo.mapa.value = t; fundo.luz.value = 1; });
    cena.environment = ambiente();
    luzes = { frente: new THREE.DirectionalLight(0xf2f7ff, 1.55), porta: new THREE.DirectionalLight(0xffa04d, 2.4), lado: new THREE.DirectionalLight(0x6fb8ff, 0.7) };
    luzes.frente.position.set(5, 11, 13);
    luzes.porta.position.set(4, 5, -14);
    luzes.lado.position.set(-14, 5, 4);
    cena.add(luzes.frente, luzes.porta, luzes.lado);
    // a plataforma: o caça gira em cima dela, e ela espelha de leve o que está em cima (uma cópia do caça de cabeça para baixo)
    giro = new THREE.Group();
    reflexo = new THREE.Group();
    reflexo.scale.y = -1;
    giro.add(reflexo);
    cena.add(giro);
    const metal = new THREE.MeshStandardMaterial({ map: desenhoDoChao(), metalness: 0.55, roughness: 0.3, transparent: true, opacity: 0.6, envMapIntensity: 0.05 });
    // a luz da porta, rente ao chão, estourava num clarão branco: aqui ela quase não brilha
    metal.onBeforeCompile = (x) => { x.fragmentShader = x.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 0.05; reflectedLight.directDiffuse *= vec3(0.5, 0.62, 0.75);'); };
    metal.customProgramCacheKey = () => 'chao-do-hangar';
    chao = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.9, 0.36, LEVE ? 48 : 96), metal);
    chao.position.y = 0.18;
    chao.renderOrder = 1;
    anel = new THREE.Mesh(new THREE.TorusGeometry(6.72, 0.055, 6, LEVE ? 64 : 128).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.75, 2.3) }));
    anel.position.y = 0.34;
    palco = new THREE.Group();
    // embaixo do metal, preto: é nele que aparece o reflexo
    const poco = new THREE.Mesh(new THREE.CircleGeometry(6.58, LEVE ? 48 : 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x05080b, depthTest: false, depthWrite: false }));
    poco.position.y = 0.355;
    poco.renderOrder = -2;
    palco.add(sombraRedonda(19, 40, 0.85, 0.02, -3), poco, chao, anel);
    cena.add(palco);
    sombra = sombraRedonda(1, 6, 0.62, 0.368, 2);
    giro.add(sombra);
    // o suporte: uma coluna inclinada que segura o caça, com as rodas recolhidas, como nos aviões em exposição
    const aco = new THREE.MeshStandardMaterial({ color: 0x232c35, metalness: 0.85, roughness: 0.36 });
    suporte = new THREE.Group();
    const col = new THREE.CylinderGeometry(0.34, 0.62, 1, 4, 1).rotateY(Math.PI / 4);
    col.translate(0, 0.5, 0);
    const coluna = new THREE.Mesh(col, aco), pe = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 0.22, 24), aco), fio = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1, 0.04).translate(0, 0.5, 0.42), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.5, 2) }));
    pe.position.y = 0.44;
    suporte.add(coluna, pe, fio);
    suporte.userData = { coluna, fio };
    giro.add(suporte);
  }
  // a luz do hangar que bate no metal: as lâmpadas do teto, a porta aberta para o pôr do sol e as paredes escuras
  function ambiente() {
    const pmrem = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), cor = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide });
    const caixa = (m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); s.add(o); };
    caixa(cor(0.035, 0.045, 0.058), 60, 24, 70, 0, 11, 0);
    const lampada = cor(7.5, 8, 8.6);
    for (const x of [-21, -8, 8, 21]) caixa(lampada, 0.9, 0.25, 58, x, Math.abs(x) > 10 ? 13 : 20, 0);
    caixa(cor(5.2, 2.5, 0.8), 22, 11, 0.4, 0, 5.4, -34);
    caixa(cor(0.05, 0.055, 0.062), 60, 0.2, 70, 0, -0.9, 0);
    caixa(cor(0.9, 0.42, 0.12), 14, 0.1, 40, 0, -0.75, -14);
    const rt = pmrem.fromScene(s, 0.02);
    pmrem.dispose();
    s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    return rt.texture;
  }
  // uma mancha escura e macia: a sombra em volta da plataforma e a do caça em cima dela. meio: até onde ela é cheia (de 0 a 63)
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
  // o desenho do chão da plataforma: chapas de metal, riscos de marcação e uma faixa de segurança
  function desenhoDoChao() {
    const L = LEVE ? 512 : 1024, c = document.createElement('canvas');
    c.width = c.height = L;
    const g = c.getContext('2d'), volta = Math.PI * 2;
    g.scale(L / 512, L / 512);
    g.fillStyle = '#1a232c';
    g.fillRect(0, 0, 512, 512);
    g.translate(256, 256);
    const anelDe = (r, largura, cor) => { g.strokeStyle = cor; g.lineWidth = largura; g.beginPath(); g.arc(0, 0, r, 0, volta); g.stroke(); };
    // as chapas, cada uma num tom
    for (let k = 0; k < 24; k++) for (const [a, b, d] of [[0, 92, 6], [92, 168, 2], [168, 226, 1]]) {
      if (k % d) continue;
      g.fillStyle = 'rgba(' + (k * 37 + a) % 3 * 90 + ',' + (120 + (k * 53 + b) % 90) + ',170,' + (0.03 + (k * 29 + a) % 5 * 0.012) + ')';
      const x = volta / 24;
      g.beginPath(); g.arc(0, 0, b, k * x, (k + d) * x); g.arc(0, 0, a, (k + d) * x, k * x, true); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1.6; g.stroke();
    }
    // a faixa de segurança e os riscos em volta
    for (let k = 0; k < 72; k++) {
      const a = k / 72 * volta;
      g.fillStyle = k % 2 ? '#0c1116' : '#7d5a1c';
      g.beginPath(); g.moveTo(Math.cos(a) * 229, Math.sin(a) * 229); g.arc(0, 0, 229, a, a + volta / 72); g.arc(0, 0, 238, a + volta / 72 + 0.03, a + 0.03, true); g.fill();
    }
    g.fillStyle = '#5fb7d6';
    for (let k = 0; k < 72; k++) { g.save(); g.rotate(k / 72 * volta); g.globalAlpha = k % 6 ? 0.3 : 0.85; g.fillRect(k % 6 ? 208 : 200, -0.8, k % 6 ? 8 : 16, k % 6 ? 1.4 : 2.2); g.restore(); }
    anelDe(196, 1.6, 'rgba(95,183,214,0.55)');
    anelDe(250, 9, '#0a0f14');
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }

  // ----- o caça em exposição
  // Pede o modelo e o põe na plataforma quando chegar (o que estava lá fica até o novo entrar).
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
  function expor(c) {
    if (!cena) fazerCena();
    if (exposto) { giro.remove(exposto.grupo); reflexo.remove(exposto.espelho); soltarPintura(exposto.modelo); exposto.copia.traverse((o) => { if (o.isMesh) o.material.dispose(); }); }
    const grupo = new THREE.Group(), modelo = c.base.clone(), espelho = new THREE.Group(), copia = c.base.clone();
    grupo.add(modelo);
    espelho.add(copia);
    // a altura: a barriga fica a uns 2 m do chão; o suporte vai até ela
    const barriga = alturaDaBarriga(c), alto = 2.35 - barriga;
    for (const g of [grupo, espelho]) { g.position.y = alto; g.rotation.set(0.06, 0, -0.1); }
    giro.add(grupo);
    reflexo.add(espelho);
    suporte.userData.coluna.scale.y = suporte.userData.fio.scale.y = 2.35 - 0.4;
    suporte.userData.coluna.position.y = suporte.userData.fio.position.y = 0.45;
    exposto = { id: c.id, caca: c, grupo, modelo, espelho, copia, entrada: reduzir ? 0 : 1, comprimento: Math.max(c.config.comprimento, c.envergadura * 1.05) };
    sombra.scale.set(c.envergadura * 0.95, 1, c.config.comprimento * 0.95);
    pintarExposto(pinturaDe(c.id));
  }
  // o ponto mais baixo do corpo perto do meio do avião, onde o suporte encosta
  function alturaDaBarriga(c) {
    if (c.barriga !== undefined) return c.barriga;
    const v = new THREE.Vector3();
    let y = 1e9;
    c.base.updateMatrixWorld(true);
    c.base.traverse((o) => {
      if (!o.isMesh) return;
      const p = o.geometry.attributes.position;
      for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); if (Math.abs(v.x) < 0.45 && Math.abs(v.z - 0.4) < 0.9 && v.y < y) y = v.y; }
    });
    return c.barriga = y < 1e8 ? y : -1;
  }
  function pintarExposto(id) {
    if (!exposto) return;
    pintar(exposto.modelo, id, exposto.caca);
    espelhar(exposto.copia, id, exposto.caca);
  }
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
  // O caça refletido na plataforma: um programa simples para todas as partes, com a tinta em cima da cor do modelo. O que cairia fora da
  // plataforma (o ponto dela para onde o olho está mirando) não é desenhado.
  function espelhar(raiz, id, c) {
    const t = TINTAS[id];
    raiz.updateMatrixWorld(true);
    matriz.copy(raiz.matrixWorld).invert().premultiply(raiz.matrix);
    raiz.traverse((o) => {
      if (!o.isMesh) return;
      const u = o.userData, original = u.tintaDe || o.material, m = original.map;
      if (o.material !== original) o.material.dispose();
      u.tintaDe = original;
      o.visible = !original.transparent;
      if (m) m.updateMatrix();
      o.material = new THREE.ShaderMaterial({
        uniforms: {
          mapa: { value: m || null }, mapaT: { value: m ? m.matrix : new THREE.Matrix3() }, cor: { value: new THREE.Vector4(original.color.r, original.color.g, original.color.b, m ? 1 : 0) }, tinta: { value: t && !NAO_PINTA.test(original.name) ? 1 : 0 },
          pntC: { value: (t || TINTAS.areia).cores.map((x) => new THREE.Color(x).convertSRGBToLinear()) }, pntQ: { value: t ? new THREE.Vector4(t.tamanho, t.modo, t.metal, t.aspero) : new THREE.Vector4() },
          pntOnde: { value: new THREE.Vector4(...c.config.cabine, luzMedia(original)) }, pntMeio: { value: new THREE.Vector2(c.envergadura / 2, c.config.comprimento / 2) }, pntT: { value: matriz.clone().multiply(o.matrixWorld) },
        },
        vertexShader: 'uniform mat4 pntT; uniform mat3 mapaT; varying vec3 vPnt; varying float vPntN; varying vec3 vMundo; varying vec3 vN; varying vec2 vUv; void main() { vUv = (mapaT * vec3(uv, 1.0)).xy; vPnt = (pntT * vec4(position, 1.0)).xyz; vPntN = normalize((pntT * vec4(normal, 0.0)).xyz).y; vN = (modelMatrix * vec4(normal, 0.0)).xyz; vec4 p = modelMatrix * vec4(position, 1.0); vMundo = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: GLSL_TINTA + `
          uniform sampler2D mapa; uniform vec4 cor; uniform float tinta; varying vec3 vMundo; varying vec3 vN; varying vec2 vUv;
          void main() {
            vec2 q = cameraPosition.xz + (vMundo.xz - cameraPosition.xz) * (cameraPosition.y - 0.36) / (cameraPosition.y - vMundo.y);
            if (dot(q, q) > 40.0) discard;
            vec3 c = cor.rgb;
            if (cor.w > 0.5) c *= texture2D(mapa, vUv).rgb;
            if (tinta > 0.5) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(c, pntCor(vPnt) * clamp(l / pntOnde.w, 0.55, 1.3) * 0.7, smoothstep(0.012, 0.05, l)); }
            vec3 n = normalize(vN);
            // a barriga recebe a luz do chão; os lados, a da porta (laranja) e a do teto (azulada)
            c *= vec3(0.34, 0.4, 0.46) + vec3(1.5, 0.75, 0.3) * max(0.0, -n.z) * 0.8 + vec3(0.7, 0.8, 0.9) * max(0.0, dot(n, vec3(-0.4, -0.65, 0.6)));
            gl_FragColor = vec4(c * 1.5 * exp(vMundo.y * 0.12), 1.0);
            #include <encodings_fragment>
          }`,
      });
    });
  }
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
      m.userData = Object.assign({}, original.userData);
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, uni);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 pntT;\nvarying vec3 vPnt;\nvarying float vPntN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPnt = (pntT * vec4(position, 1.0)).xyz;\nvPntN = normalize((pntT * vec4(objectNormal, 0.0)).xyz).y;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_TINTA)
          .replace('#include <color_fragment>', `#include <color_fragment>
            {
              float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
              pntK = smoothstep(0.012, 0.05, l) * smoothstep(0.85, 1.1, length((vPnt - pntOnde.xyz) / vec3(0.6, 0.95, 2.2)));
              diffuseColor.rgb = mix(diffuseColor.rgb, pntCor(vPnt) * clamp(l / pntOnde.w, 0.55, 1.3) * mix(0.62, 1.0, pntQ.z), pntK);
            }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, pntQ.w, pntK * 0.85);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, pntQ.z, pntK);');
      };
      m.customProgramCacheKey = () => 'voo-tinta';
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
  // O paraquedas que traz a caixa: gomos na cor dela e brancos, e as cordas até as quinas. Ao tocar no chão ele murcha para trás e some.
  let paraquedas = null;
  const ALTO_PANO = 6.6;
  function fazerParaquedas() {
    const g = new THREE.SphereGeometry(4.7, 48, 7, 0, Math.PI * 2, 0, Math.PI * 0.42).toNonIndexed(), p = g.attributes.position;
    // a barra de cada gomo sobe entre uma corda e outra
    for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), beira = 1 - clamp((p.getY(k) - 1.17) / 3.5, 0, 1); p.setY(k, p.getY(k) + 0.42 * beira ** 3 * Math.abs(Math.sin(a * 6))); }
    g.computeVertexNormals();
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
    const pano = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0, transparent: true, envMapIntensity: 1.2 }));
    const l = [];
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, x = Math.cos(a) * 4.55, z = Math.sin(a) * 4.55; l.push(x, 1.17, z, Math.sign(x || 1) * 3, 3.7 - ALTO_PANO, Math.sign(z || 1) * 1.8); }
    const cordas = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.LineBasicMaterial({ color: 0xc9d4dc, transparent: true }));
    paraquedas = new THREE.Group();
    paraquedas.add(pano, cordas);
    paraquedas.userData = { pano, cordas };
    paraquedas.visible = false;
    giroCaixa.add(paraquedas);
  }
  function abrirParaquedas(tipo) {
    if (!paraquedas) fazerParaquedas();
    const { pano } = paraquedas.userData, p = pano.geometry.attributes.position, c = pano.geometry.attributes.color, cor = new THREE.Color(COR_CAIXA[tipo][1]).convertSRGBToLinear();
    for (let k = 0; k < p.count; k += 3) {
      const a = Math.atan2(p.getZ(k) + p.getZ(k + 1) + p.getZ(k + 2), p.getX(k) + p.getX(k + 1) + p.getX(k + 2)), claro = Math.floor((a + Math.PI) / (Math.PI / 6)) % 2;
      for (let q = 0; q < 3; q++) if (claro) c.setXYZ(k + q, 0.8, 0.84, 0.87); else c.setXYZ(k + q, cor.r, cor.g, cor.b);
    }
    c.needsUpdate = true;
  }
  function chegarCaixa(b) {
    b.entrada = b.pouso = reduzir ? 0 : 1;
    if (!reduzir) abrirParaquedas(b.tipo); else if (paraquedas) paraquedas.visible = false;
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
  const giroCaixa = new THREE.Group(), sombraCaixa = sombraRedonda(1, 24, 0.9, 0.01, 2);
  giroCaixa.position.y = 0.36;
  giroCaixa.add(sombraCaixa);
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
    b.entrada = Math.max(0, b.entrada - dt * 1.15);
    b.grupo.position.y = b.entrada * 7.5;
    sombraCaixa.scale.set(10.5 + b.entrada * 4, 1, 7.6 + b.entrada * 4);
    sombraCaixa.material.opacity = 1 - 0.75 * b.entrada;
    b.grupo.rotation.z = Math.sin(tempo * 2.3) * 0.06 * b.entrada;
    if (antesDoChao > 0 && !b.entrada) { jogo.bipe(74, 0.13, 0.12); jogo.bipe(52, 0.16, 0.1, 0.03); jogo.vibrar(25, 0.3); }
    if (paraquedas) {
      const q = paraquedas, { pano, cordas } = q.userData;
      if (!b.entrada) b.pouso = Math.max(0, b.pouso - dt * 1.7);
      q.visible = b.pouso > 0;
      const m = 1 - b.pouso, cai = m * m;                  // murchando: 0 inteiro, 1 no chão
      q.position.set(0, b.grupo.position.y + ALTO_PANO - cai * 5.4, -cai * 7);
      q.rotation.set(-cai * 0.7, 0, b.grupo.rotation.z);
      q.scale.set(1 + m * 0.12, 1 - m * 0.72, 1 + m * 0.12);
      pano.material.opacity = Math.min(1, b.pouso * 1.6);
      cordas.material.opacity = Math.max(0, 1 - m * 3);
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
  function quadro(dt, tempo) {
    if (!cena) { fazerCena(); if (!pedido && !exposto) mostrarCaca(emUso()); }
    if (!giroCaixa.parent) cena.add(giroCaixa);
    const comCaixa = vista === 'caixas', V = VISTAS[vista], k = reduzir ? 1 : 1 - Math.exp(-dt * 6);
    const comp = comCaixa ? 13 : exposto ? 6.5 + exposto.comprimento * 0.62 : 15;
    for (const q of ['x', 'y', 'd', 'a']) agora[q] += (V[q] - agora[q]) * k;
    agora.comp += (comp - agora.comp) * k;
    agora.luz += ((vista === 'fundo' ? 0.5 : 1) - agora.luz) * k;
    brilhoExtra = Math.max(0, brilhoExtra - dt * 1.8);
    // o giro: solto, balança devagar para os dois lados; com o dedo, vai com ele e ainda corre um pouco depois
    if (!puxando) { rumo += (solto + (reduzir ? 0 : 0.15 * Math.cos(tempo * 0.42))) * dt; solto -= solto * Math.min(1, dt * 1.7); }
    const mostra = vista !== 'fundo';
    giro.visible = mostra && !comCaixa && !!exposto;
    palco.visible = mostra;
    giroCaixa.visible = comCaixa;
    if (exposto) {
      exposto.entrada = Math.max(0, exposto.entrada - dt * 1.9);
      const e = exposto.entrada ** 3;
      giro.rotation.y = rumo - e * 1.1;
      giro.position.y = e * 0.9;
    }
    giroCaixa.rotation.y = comCaixa ? -0.42 + Math.sin(tempo * 0.5) * 0.12 + (rumo + 0.62) * 0 : 0;
    if (comCaixa) moverBau(dt, tempo);
    // a câmera olha reto; quem se move é o quadro dela, para o ponto de fuga cair no lugar certo da tela
    const W = window.innerWidth, H = window.innerHeight, forma = W / H, dist = agora.comp * agora.d * Math.max(1, 1.45 / forma);
    cam.aspect = forma;
    cam.position.set(0, agora.a + alturaExtra, dist);
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = -agora.x;
    cam.projectionMatrix.elements[9] = -agora.y;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    // a foto cobre a tela inteira, com o ponto de fuga dela no mesmo lugar
    const a = forma > FORMA_FOTO ? 0.5 : 0.5 * forma / FORMA_FOTO, b = forma > FORMA_FOTO ? 0.5 * FORMA_FOTO / forma : 0.5, [u, v] = FOCO_FOTO;
    const zoom = Math.max(a * (1 + agora.x) / u, a * (1 - agora.x) / (1 - u), b * (1 + agora.y) / v, b * (1 - agora.y) / (1 - v), 1) * 1.004;
    fundo.foco.value.set(agora.x, agora.y, u, v);
    fundo.passo.value.set(a / zoom, b / zoom);
    if (fundo.mapa.value) fundo.luz.value = agora.luz * (1 + brilhoExtra * 0.25);
    const luz = agora.luz * (1 + brilhoExtra * 0.5);
    luzes.frente.intensity = 1.55 * luz;
    luzes.porta.intensity = 2.4 * luz;
    luzes.lado.intensity = 0.7 * luz;
    anel.material.color.setRGB(0.55, 1.75, 2.3).multiplyScalar((0.8 + 0.2 * Math.sin(tempo * 1.7)) * (1 + brilhoExtra));
    if (exposto && fundo.mapa.value) quentes++;
  }
  // o dedo (ou o mouse) no espaço vazio da tela gira o caça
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
      const g = dx / Math.max(320, window.innerWidth) * 5.2;
      rumo += g;
      solto = clamp(solto * 0.6 + g / dt * 1000 * 0.4, -5, 5);
      alturaExtra = clamp(alturaExtra + dy * 0.012, -1.5, 3.6);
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
    return LISTA.filter((id) => perfil.cacas[id]).map((id) => '<button class="caca" type="button" data-caca="' + id + '" aria-pressed="' + (id === jogo.cacaEscolhido()) + '"><img src="' + fotoCaca(id) + '" alt=""><span>' + E.FICHAS[id].curto + '</span></button>').join('')
      + (comHangar ? '<button class="caca ir-hangar" type="button" data-tela="hangar">' + ic('hangar') + '<span>Hangar</span><small>' + (LISTA.length > LISTA.filter((id) => perfil.cacas[id]).length ? 'conquiste os outros' : 'todos são seus') + '</small></button>' : '');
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
    mexendo: () => !!puxando || Math.abs(solto) > 0.25 || (vista === 'caixas' ? !!bau && (bau.pouso > 0 || !!abertura) : !!exposto && exposto.entrada > 0),
    espera(texto) { const e = $('hg-espera'); e.className = 'hg-espera'; e.textContent = texto || ''; e.hidden = !texto; },
    abriu, quadro, mudou, pintar, exposto: () => (exposto ? exposto.id : null), pagar, mostrarPremio, comecouPartida, anotarPartida, sobrou, meusCacas, minhasEtiquetas, verCaca, trocarNome,
    tem: (id) => !!perfil.cacas[id],
    pinturaDe,
    // a força do caça que vai voar. online: só a parte da vantagem que a tabela manda; emprestado: um caça em teste, sem melhorias
    forca(id, online, emprestado) {
      if (!E.ORDEM.includes(id)) return E.IGUAL;
      const f = E.forcaDe(perfil, id, P, emprestado);
      return online ? E.forcaNoOnline(f, P) : f;
    },
    nivel: () => nivel().nivel, patente: () => patente().nome,
    // para os testes
    teste: { E, get rumo() { return rumo; }, get P() { return P; }, get exposto() { return exposto; }, get pedido() { return pedido; }, get paraquedas() { return paraquedas; }, get agora() { return agora; }, virar: (r) => { rumo = r; solto = 0; }, get bau() { return bau; }, VISTAS, TINTAS, provar: (id) => pintarExposto(id), giro: () => giro, tudo: () => ({ suporte, chao, anel, luzes }) },
  };
};
