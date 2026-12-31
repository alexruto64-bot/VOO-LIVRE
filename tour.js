// A chegada do piloto (versão 12.0): a história com o comandante Duarte, o treino no ar e o passeio pela base.
// O jogo chama VOO_TOUR(jogo) uma vez, com o que este arquivo precisa dele, e recebe de volta as funções do fim. Toda fala tem o texto aqui e
// a voz em radio/vozes_treino_122.bin (a mesma voz do rádio do jogo, a M2 do Supertonic 3); sem a voz, o texto aparece do mesmo jeito.
// Ordem: capa → história (4 cenas) → treino (o modo 'treino' do jogo, com o F-16 de fábrica) → presente → passeio pela base. Cada parte
// pode ser pulada. No perfil: historia = 1 (já viu) e treino = 1 (já terminou e recebeu o prêmio, uma vez só).
// Ao mudar este arquivo, suba o ?v= dele no index.html.
globalThis.VOO_TOUR = (jogo) => {
  'use strict';
  const { THREE, hangar, voo } = jogo;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const RAD = Math.PI / 180;
  const ic = (nome, classe) => '<svg class="ic' + (classe ? ' ' + classe : '') + '" aria-hidden="true"><use href="#i-' + nome + '"/></svg>';
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kmTexto = (m) => (Math.max(0, m) / 1000).toFixed(1).replace('.', ',') + ' km';

  // ---------- as falas ----------
  const FALAS = {
    h1: 'Boas-vindas à Base Cabo Alto, aspirante! Eu sou o comandante Duarte.',
    h2: 'Um esquadrão sem bandeira, os Corvos, está atacando o nosso litoral. Já perdi metade dos meus pilotos.',
    h3: 'Agora você faz parte do Esquadrão Tormenta. Começa como aspirante, e cada vitória leva à próxima patente.',
    h4: 'Aquele F-16 é seu. Mas, antes da guerra, quero ver você voar!',
    p1: 'Este é o controle básico: o caça vai para onde você arrasta. Vire para a direita!',
    p2: 'Isso! Agora para a esquerda.',
    p3: 'Agora o controle profissional, de caça de verdade: deite as asas para a direita e puxe para baixo.',
    p4: 'Muito bem! Agora o mesmo para a esquerda.',
    p5: 'Com qual dos dois você prefere voar?',
    p6: 'Agora escolha: arrastando o dedo para cima, o nariz sobe ou desce?',
    p7: 'Avião à frente! É só um alvo, ele não atira. Segure acelera e chegue perto.',
    p8: 'Ponha a cruz em cima dele e segure o tiro!',
    p9: 'Derrubado! Agora o foguete: ele vai reto, sem guia. Aponte bem e dispare.',
    p10: 'Em cheio! Agora o míssil, que vai atrás do alvo sozinho. O do seu caça trava a até dois quilômetros.',
    p11: 'Deixe o alvo dentro do círculo. Ficou vermelho, está travado: lance!',
    p12: 'Belo tiro! Os caças melhores travam de bem mais longe.',
    p13: 'Última lição: vou lançar um míssil de treino em você. Quando a placa mandar, solte os flares e faça uma curva.',
    p14: 'Enganou o míssil! É assim que se volta para casa.',
    p15: 'Esse pegou, mas era de treino. De novo: espere a placa e solte os flares.',
    p16: 'Treino completo! Parabéns, aspirante. Volte para a base: tem um presente esperando.',
    b1: 'Este é o seu hangar. Aqui você compra caças e melhora os que já tem.',
    b2: 'Nas caixas vêm moedas e peças de avião. De quatro em quatro horas, a base manda uma de graça.',
    b3: 'Todo dia tem um prêmio e três desafios novos.',
    b4: 'No perfil ficam a sua patente, a carreira e as conquistas.',
    b5: 'Quer voar com os amigos? É só entrar no online.',
    b6: 'E aqui começa a batalha. Boa caça, aspirante!',
  };
  const ARQ = ['radio/falas_treino_122.json', 'radio/vozes_treino_122.bin'];      // (122: a voz 15% mais rápida, sem mudar o tom)
  let vozes = null, carga = null;
  function buscarVozes() {
    if (carga) return carga;
    carga = Promise.all([
      fetch(ARQ[0]).then((r) => { if (!r.ok) throw new Error('voz'); return r.json(); }),
      fetch(ARQ[1]).then((r) => { if (!r.ok) throw new Error('voz'); return r.arrayBuffer(); }),
    ]).then(([i, b]) => { vozes = { i: i.vozes.comandante, b }; }).catch(() => { carga = null; });
    return carga;
  }
  // A fala de agora: o texto aparece letra por letra no ritmo da voz. Na pausa do jogo as duas param, e voltam de onde estavam
  let fala = null, fonte = null;
  function pararFonte() {
    const f = fonte;
    fonte = null;
    if (!f) return;
    f.vale = false;
    for (const s of f.sons) { try { s.stop(); } catch (e) { /* já tinha parado */ } }
  }
  function calar() { pararFonte(); fala = null; }
  // toca a voz a partir de "de" segundos, com o estalo e o chiado de rádio do jogo
  function tocar(id, de) {
    const s = jogo.som(), v = vozes && vozes.i[id];
    if (!s || !v) return;
    const [comeco, bytes, dura] = v[0], f = { vale: true, sons: [] }, ctx = s.ctx;
    pararFonte();
    fonte = f;
    ctx.decodeAudioData(vozes.b.slice(comeco, comeco + bytes), (som) => {
      if (!f.vale) return;
      const t0 = ctx.currentTime + 0.02, tFala = t0 + 0.06, tFim = tFala + dura - de, src = ctx.createBufferSource(), chiado = ctx.createBufferSource(), faixa = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = som;
      src.connect(s.saida);
      src.start(tFala, de);
      chiado.buffer = s.ruido;
      chiado.loop = true;
      faixa.type = 'bandpass';
      faixa.frequency.value = 2100;
      faixa.Q.value = 0.8;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.2, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.03, tFala);
      g.gain.setValueAtTime(0.03, tFim);
      g.gain.linearRampToValueAtTime(0.18, tFim + 0.02);
      g.gain.setValueAtTime(0.18, tFim + 0.08);
      g.gain.linearRampToValueAtTime(0, tFim + 0.11);
      chiado.connect(faixa).connect(g).connect(s.saida);
      chiado.start(t0);
      chiado.stop(tFim + 0.14);
      f.sons.push(src, chiado);
    }, () => {});
  }
  // el: onde o texto aparece; fim: o que fazer quando ela termina
  function dizer(id, el, fim) {
    calar();
    const v = vozes && vozes.i[id], texto = FALAS[id];
    if (el.children.length !== 2) el.innerHTML = '<span></span><span class="tr-resto"></span>';
    fala = { id, el, texto, fim, t: 0, dura: v ? v[0][2] : 0.6 + texto.length * 0.058, letras: -1, comVoz: !!v, tudo: reduzir, parou: false };
    escreverFala();
    tocar(id, 0);
  }
  function escreverFala() {
    const f = fala, n = f.tudo ? f.texto.length : Math.min(f.texto.length, Math.floor(f.t / (f.dura * 0.92) * f.texto.length));
    if (n === f.letras) return;
    f.letras = n;
    f.el.firstChild.textContent = f.texto.slice(0, n);
    f.el.lastChild.textContent = f.texto.slice(n);      // o que falta já ocupa o lugar, invisível: as linhas não pulam
  }
  const certo = () => { jogo.nota(784, 0.07, 0.07, 0); jogo.nota(1175, 0.14, 0.07, 0.09); jogo.vibrar(25, 0.4); };

  // ---------- a história ----------
  // os emblemas dos dois esquadrões e o mapa do ataque, desenhados por nós
  const TORMENTA = '<svg class="hi-emblema" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 9v20c0 14-10 24-25 29C17 56 7 46 7 32V12z" fill="#0d2a41" stroke="#8fe4ff" stroke-width="2.500"/><path d="M4 26l17 5-3 5 8 2-5 5C13 42 7 37 4 26zM60 26l-17 5 3 5-8 2 5 5c8-1 14-6 17-17z" fill="#5fd2f7"/><path d="M37 11L22 35h9l-5 19 18-25h-10z" fill="#ffc53d" stroke="#5a3200" stroke-width="1.200"/></svg>';
  const CORVO = '<path d="M2 33l15-10c3-9 11-15 21-15 13 0 23 9 24 23l-7-2 5 12-9-3 3 13-10-5-1 13-9-9-6 10-4-13c-6-2-10-6-11-11z" fill="#1c0608" stroke="#ff5a48" stroke-width="2.200" stroke-linejoin="round"/><path d="M2 33l21-2" stroke="#ff5a48" stroke-width="1.600"/><path d="M25 21l10 2-7 4z" fill="#ffd9d2"/>';
  const cacaNoMapa = (x, y, g, cor, k) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ') scale(' + (k || 0.8) + ')"><path d="M0-15l3 9 1 6 11 8v3L4 9v5l5 4v2l-9-2-9 2v-2l5-4V9l-11 2V8l11-8 1-6z" fill="' + cor + '"/></g>';
  function mapa() {
    let grade = '';
    for (let x = 30; x < 420; x += 30) grade += 'M' + x + ' 0V230';
    for (let y = 25; y < 230; y += 30) grade += 'M0 ' + y + 'H420';
    let gente = '';
    for (let k = 0; k < 12; k++) gente += '<path d="M0-5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM-5 8c0-4 2-6 5-6s5 2 5 6z" transform="translate(' + (284 + (k % 6) * 20) + ' ' + (k < 6 ? 191 : 211) + ') scale(1.150)" fill="' + (k < 6 ? '#7fe3ff' : '#5a2a2a') + '"' + (k < 6 ? '' : ' class="hi-caiu" style="--k:' + (k - 6) + '"') + '/>';
    return '<svg class="hi-mapa" viewBox="0 0 420 230" aria-hidden="true"><rect width="420" height="230" fill="#04121f" fill-opacity=".9"/><path d="' + grade + '" stroke="#7fd6ff" stroke-opacity=".1"/>'
      + '<path d="M0 64c30 8 40-10 66 2 30 14 18 40 50 50 34 10 28 36 62 44 36 8 34 34 74 44 14 4 18 14 22 26H0z" fill="#12384a" stroke="#6fdcff" stroke-width="1.600"/><path d="M0 84c26 8 34-8 56 4 26 14 18 38 46 48 32 10 30 36 62 44 34 8 36 30 66 38 6 2 10 6 12 12" fill="none" stroke="#6fdcff" stroke-opacity=".25"/>'
      + '<g class="hi-ataque" fill="none" stroke="#ff4a38" stroke-width="2.200" stroke-dasharray="7 6"><path d="M322 24C260 30 190 44 122 72"/><path d="M322 62c-54 6-112 24-166 54"/><path d="M400 118c-68 2-134 14-188 34"/></g>'
      + cacaNoMapa(232, 41, -106, '#ff5a48', 0.95) + cacaNoMapa(262, 76, -108, '#ff5a48', 0.95) + cacaNoMapa(318, 124, -102, '#ff5a48', 0.95)
      + '<g transform="translate(58 142)"><circle r="7" fill="#0b2233" stroke="#7fe3ff" stroke-width="2.200"/><path d="M-3 0h6M0-3v6" stroke="#7fe3ff" stroke-width="1.800"/><circle class="hi-onda" r="14" fill="none" stroke="#7fe3ff"/></g><text x="14" y="174" class="hi-t1">Base Cabo Alto</text>'
      + '<g transform="translate(334 12)">' + CORVO + '</g><text x="366" y="92" text-anchor="middle" class="hi-t2">Os Corvos</text><text x="278" y="176" class="hi-t1">Seus pilotos</text>' + gente + '</svg>';
  }
  function ficha() {
    const p = hangar.perfil, E = hangar.teste.E, pat = hangar.patente(), k = Math.max(0, E.PATENTES.indexOf(pat)), nome = String(p.nome || 'Piloto').replace(/[&<>"]/g, '');
    const degraus = E.PATENTES.slice(0, 7).map((n, q) => '<li' + (q < k ? ' class="foi"' : q === k ? ' class="agora"' : '') + '>' + hangar.divisa(q) + '<span>' + n + '</span></li>').join('');
    return '<div class="hi-ficha chapa"><header><i class="foto" style="' + hangar.estiloFoto(p.foto) + '"></i><div><small>Ficha do piloto</small><b>' + nome + '</b></div>' + TORMENTA + '</header><dl><div><dt>Patente</dt><dd>' + pat + '</dd></div><div><dt>Esquadrão</dt><dd>Tormenta</dd></div><div><dt>Base</dt><dd>Cabo Alto</dd></div><div><dt>Caça</dt><dd>F-16</dd></div></dl><ol>' + degraus + '</ol></div>';
  }
  const CENAS = [
    { fala: 'h1', lado: () => '', vista: 'historia' },
    { fala: 'h2', lado: mapa, vista: 'historia' },
    { fala: 'h3', lado: ficha, vista: 'historia' },
    { fala: 'h4', lado: () => '<p class="hi-caca"><small>Seu primeiro caça</small><b>F-16</b></p>', vista: 'apresenta' },
  ];
  $('historia').innerHTML = '<div class="hi-foto" aria-hidden="true"></div><div class="hi-lado" id="hi-lado"></div>'
    + '<div class="hi-fala chapa"><div><header><b>Comandante Duarte</b><small>Base Cabo Alto</small></header><p id="hi-texto" aria-live="polite"></p></div><div class="hi-botoes" id="hi-botoes" hidden><button class="decolar" type="button" data-hi="treino">Ir para o treino</button><button class="secundario" type="button" data-hi="sei">Já sei jogar</button></div><button class="hi-pular" id="hi-pular" type="button" data-hi="pular">Pular</button><i class="hi-segue" id="hi-segue" aria-hidden="true"></i></div>'
    + '<i class="hi-faixa" aria-hidden="true"></i><i class="hi-faixa baixo" aria-hidden="true"></i>';
  let cena = -1, descanso = 0;               // descanso: segundos até a próxima cena entrar sozinha (0: não está contando)
  const ultimaCena = () => cena === CENAS.length - 1;
  function abrirCena(k) {
    cena = clamp(k, 0, CENAS.length - 1);
    const c = CENAS[cena], fim = ultimaCena();
    $('historia').dataset.cena = cena + 1;
    $('hi-lado').innerHTML = c.lado();
    $('hi-botoes').hidden = !fim;
    $('hi-pular').hidden = $('hi-segue').hidden = fim;
    hangar.olhar(c.vista);
    descanso = 0;
    dizer(c.fala, $('hi-texto'), () => { descanso = fim ? 0 : 1; });
  }
  $('historia').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hi]');
    if (b) {
      if (b.dataset.hi === 'pular') abrirCena(CENAS.length - 1);
      else if (b.dataset.hi === 'treino') irTreinar(b);
      else { calar(); jogo.mostrarTela('menu'); }
      return;
    }
    if (pedindo) return;
    if (fala && fala.letras < fala.texto.length) { fala.tudo = true; escreverFala(); return; }      // o primeiro toque completa o texto; o segundo passa
    if (!ultimaCena()) { calar(); abrirCena(cena + 1); }
  });

  // ---------- ir para o treino (da história, do "Como jogar" ou da tela inicial) ----------
  let pedindo = null;
  function irTreinar(b) {
    if (pedindo || emTreino) return;
    calar();
    buscarVozes();
    pedindo = { b: b || null, texto: b ? b.textContent : '', t: 0, dito: '', parte: '', parou: 0 };
    if (b) { b.disabled = true; b.textContent = 'Preparando…'; }
    jogo.treinar();
  }
  function soltarPedido() {
    if (pedindo && pedindo.b) { pedindo.b.disabled = false; pedindo.b.textContent = pedindo.texto; }
    pedindo = null;
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-treino]'); if (b) irTreinar(b); });

  // ---------- o treino no ar ----------
  {
    const e = document.createElement('div');
    e.className = 'treino';
    e.id = 'treino';
    e.hidden = true;
    e.innerHTML = '<div class="tr-cmd chapa" id="tr-cmd"><i class="cmd-rosto"></i><div><b>Comandante Duarte</b><p id="tr-texto" aria-live="polite"></p></div><button type="button" class="tr-pula" id="tr-pula">Pular<small>lição</small></button><i class="barra"><i id="tr-barra"></i></i></div>'
      + '<svg class="tr-seta" id="tr-seta" viewBox="0 0 90 60" aria-hidden="true" hidden><path d="M8 6l24 24L8 54"/><path d="M34 6l24 24-24 24"/><path d="M60 6l24 24-24 24"/></svg><div class="tr-escolha" id="tr-escolha" hidden></div><div class="tr-dedo" id="tr-dedo" aria-hidden="true" hidden><i></i></div>';
    document.body.appendChild(e);
  }
  const elTreino = $('treino'), elTexto = $('tr-texto'), elBarra = $('tr-barra'), elPula = $('tr-pula'), elDedo = $('tr-dedo'), elSeta = $('tr-seta'), elEscolha = $('tr-escolha');
  const botoes = [...document.querySelectorAll('#toque [data-acao]')];
  let emTreino = false, primeira = false, licao = -1, L = null, t = 0, feito = 0, espera = 0, acabou = false, semAvancar = 0, melhorFeito = 0, terminou = false, controleDeAntes = null, controleEscolhido = false, lento = 1;
  const f1 = new THREE.Vector3(), f2 = new THREE.Vector3(), f3 = new THREE.Vector3(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), qT = new THREE.Quaternion(), EIXO_Y = new THREE.Vector3(0, 1, 0);
  const frente = () => f1.set(0, 0, -1).applyQuaternion(voo.aviao.quat);
  // quais botões aparecem e qual está sendo ensinado
  function porBotoes(mostra, ensina) {
    for (const b of botoes) {
      const a = b.dataset.acao;
      b.classList.toggle('fora', a !== 'pausa' && !mostra.includes(a));
      b.classList.toggle('licao', a === ensina);
    }
  }
  // o dedo que mostra como arrastar (some enquanto a pessoa está com o dedo no manche)
  function porGesto(g) { elDedo.dataset.gesto = g || ''; elDedo.hidden = !g; }
  function porSeta(lado) { elSeta.toggleAttribute('hidden', !lado); elSeta.classList.toggle('esquerda', lado < 0); }

  // --- virar para um lado: conta quanto o rumo mudou
  let virou = 0, rumoAntes = 0, nivelar = 0, deitou = 0;
  const rumo = () => { const f = frente(); return Math.atan2(f.x, -f.z); };
  function virada(id, lado, graus, pro) {
    return {
      fala: id, gesto: (pro ? 'pro-' : '') + (lado > 0 ? 'direita' : 'esquerda'), seta: lado, botoes: [],
      dica: pro ? 'Dois movimentos|Arraste para ' + (lado > 0 ? 'a direita' : 'a esquerda') + ' até as asas deitarem. Depois, puxe para baixo' : 'Lado esquerdo da tela|Encoste o dedo e arraste para ' + (lado > 0 ? 'a direita' : 'a esquerda'),
      entra() { voo.controle(!pro, false); virou = deitou = 0; rumoAntes = rumo(); if (pro) nivelar = 0.9; },
      passo() {
        const r = rumo(), d = r - rumoAntes, x = d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
        rumoAntes = r;
        if (nivelar <= 0 && Math.abs(x) < 0.4) virou = Math.max(0, virou + x * lado);
        if (!pro) return virou / (graus * RAD);
        // no profissional são dois movimentos, e cada um enche um pedaço da barra: deitar as asas e puxar
        if (nivelar <= 0) deitou = Math.max(deitou, -f2.set(1, 0, 0).applyQuaternion(voo.aviao.quat).y * lado);
        return 0.4 * clamp(deitou / 0.7, 0, 1) + 0.6 * clamp(virou / (graus * RAD), 0, 1);
      },
    };
  }

  // --- os cartões de escolha: tocar num deles já muda o voo, para a pessoa sentir antes de decidir
  let escolhido = false;
  function abrirEscolha(titulo, lista, qual, muda, confirma) {
    escolhido = false;
    elEscolha.innerHTML = '<h3>' + titulo + '</h3>' + lista.map((x) => '<button type="button" class="tr-cartao" data-op="' + x.id + '">' + x.figura + '<span><b>' + x.nome + '</b>' + x.texto + '</span></button>').join('') + '<button type="button" class="decolar" data-pronto></button>';
    const marcar = (id) => {
      for (const b of elEscolha.querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(b.dataset.op === id));
      elEscolha.querySelector('[data-pronto]').textContent = lista.find((x) => x.id === id).botao;
      muda(id);
    };
    elEscolha.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || escolhido) return;
      if (b.dataset.op) { marcar(b.dataset.op); jogo.nota(620, 0.05, 0.05, 0); return; }
      escolhido = true;
      confirma();
    };
    marcar(qual);
    elEscolha.hidden = false;
  }
  const FIG = {
    basico: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6l3 12 14 8v4l-14-3-1 9 5 4v2l-7-2-7 2v-2l5-4-1-9-14 3v-4l14-8z" fill="currentColor"/><path d="M5 14c2-5 6-8 10-9M43 14c-2-5-6-8-10-9" fill="none" stroke="#ffc53d" stroke-width="2.500"/></svg>',
    pro: '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-52 24 24)"><path d="M24 6l3 12 14 8v4l-14-3-1 9 5 4v2l-7-2-7 2v-2l5-4-1-9-14 3v-4l14-8z" fill="currentColor"/></g><path d="M36 40c5-4 7-9 7-15M43 25l-4 5M43 25l3 6" fill="none" stroke="#ffc53d" stroke-width="2.500"/></svg>',
    sobe: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 33l26-15c4-2 8-2 10 0-1 3-4 5-8 7l-8 4 2 9h-4l-6-6-9 4H4l5-5z" fill="currentColor"/><path d="M42 4v14M42 4l-5 6M42 4l5 6" fill="none" stroke="#ffc53d" stroke-width="2.500"/></svg>',
    desce: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 15l26 15c4 2 8 2 10 0-1-3-4-5-8-7l-8-4 2-9h-4l-6 6-9-4H4l5 5z" fill="currentColor"/><path d="M42 44V30M42 44l-5-6M42 44l5-6" fill="none" stroke="#ffc53d" stroke-width="2.500"/></svg>',
  };

  // --- o alvo: um caça que só voa reto na frente (quem o move é o jogo, em voarDeTreino)
  let alvo = null, jeito = null, longeDaVista = 0;
  function surgir(j) {
    if (alvo && alvo.vivo) voo.tirarAlvo(alvo);
    jeito = j;
    longeDaVista = 0;
    alvo = voo.criarAlvo(j);
  }
  const distancia = () => (alvo ? alvo.pos.distanceTo(voo.aviao.pos) : Infinity);
  // perdeu o alvo de vista por uns segundos: ele volta para a frente
  function cuidarDoAlvo(dt) {
    if (!alvo) { if (jeito) alvo = voo.criarAlvo(jeito); return; }
    if (!alvo.vivo) return;
    f2.subVectors(alvo.pos, voo.aviao.pos);
    const d = f2.length() || 1, vendo = frente().dot(f2) / d > 0.3 && d < (jeito.longe || 0) + 1800;
    longeDaVista = vendo ? 0 : longeDaVista + dt;
    if (longeDaVista > 5) { const vida = alvo.vida; surgir(jeito); if (alvo) alvo.vida = vida; voo.mensagem('Alvo à frente|Ele voltou para a sua frente', 2.4, '', 'alvo'); }
  }
  const caiu = () => !!alvo && !alvo.vivo;

  // --- o míssil de treino
  let missil = null, vezes = 0, fase = 0, prazo = 0;
  const LICOES = [
    virada('p1', 1, 85, false),
    virada('p2', -1, 85, false),
    virada('p3', 1, 45, true),
    virada('p4', -1, 45, true),
    {
      fala: 'p5', botoes: [], semPular: true,
      entra() {
        nivelar = 0.9;
        abrirEscolha('Toque para experimentar', [
          { id: 'facil', figura: FIG.basico, nome: 'Básico', texto: 'O caça vai para onde você arrasta', botao: 'Voar no básico' },
          { id: 'pro', figura: FIG.pro, nome: 'Profissional', texto: 'Deite as asas e puxe. Dá para fazer looping', botao: 'Voar no profissional' },
        ], 'facil', (id) => voo.controle(id === 'facil', false), () => { controleEscolhido = true; voo.guardarControle(); });
      },
      passo: () => (escolhido ? 1 : 0),
    },
    {
      fala: 'p6', botoes: [], semPular: true, gesto: 'cima',
      entra() {
        const facil = voo.lerControle().facil;
        abrirEscolha('Arrastando para cima, o nariz…', [
          { id: 'sobe', figura: FIG.sobe, nome: 'Sobe', texto: 'O nariz vai para onde o dedo vai', botao: 'Quero que suba' },
          { id: 'desce', figura: FIG.desce, nome: 'Desce', texto: 'Como no manche de um avião de verdade', botao: 'Quero que desça' },
        ], facil ? 'sobe' : 'desce', (id) => voo.controle(facil, (id === 'sobe') !== facil), () => voo.guardarControle());
      },
      passo: () => (escolhido ? 1 : 0),
    },
    {
      fala: 'p7', botoes: ['acelerar', 'frear'], ensina: 'acelerar', radar: true,
      dica: 'Acelera, à direita|Segure o botão até chegar perto do alvo',
      entra() { nivelar = 0.9; surgir({ longe: 2600, perto: 1100, fica: 620, vel: 1.04, vida: 45 }); },
      passo() { return clamp((2500 - distancia()) / 1400, 0, 1); },
    },
    {
      fala: 'p8', botoes: ['acelerar', 'frear', 'tiro'], ensina: 'tiro', radar: true, folga: 1.7,
      dica: 'Segure o botão do tiro|Com a cruz vermelha, os tiros acertam',
      entra() { if (!alvo || !alvo.vivo) surgir({ longe: 900, fica: 620, vida: 45 }); jeito = Object.assign({}, jeito, { longe: 900 }); },
      passo: () => (caiu() ? 1 : alvo ? 0.95 * (1 - alvo.vida / 100) : 0),
    },
    {
      fala: 'p9', botoes: ['acelerar', 'frear', 'foguete'], ensina: 'foguete', radar: true, folga: 1.7,
      dica: 'Foguete|Ponha a cruz bem no meio do alvo e toque no botão',
      entra() { surgir({ longe: 1300, fica: 480, vida: 45 }); },
      passo() { for (const m of voo.misseis) if (!m.guiado && m.dono === voo.aviao && !m.treinado) { m.treinado = true; voo.endireitar(m, alvo); } return caiu() ? 1 : 0; },
    },
    {
      fala: 'p10', botoes: ['acelerar', 'frear', 'missil'], ensina: 'missil', radar: true, circulo: true, folga: 1.7,
      dica: 'Dentro do círculo|Chegue a menos de 2 km e espere o círculo ficar vermelho',
      entra() { fase = 0; surgir({ longe: 3300, perto: 1700, fica: 1450, vel: 0.82, vida: 45 }); },
      passo() {
        const d = distancia(), trava = voo.alcanceTrava();
        if (!fase && (!fala || d < trava)) { fase = 1; if (fala) prazo = 0; dizer('p11', elTexto); }
        const nosso = voo.misseis.some((m) => m.guiado && m.dono === voo.aviao);
        return caiu() ? 1 : nosso ? 0.9 : voo.travado() ? 0.8 : d > trava ? clamp((3300 - d) / (3300 - trava), 0, 1) * 0.45 : 0.45 + 0.35 * voo.travando();
      },
    },
    {
      fala: 'p12', botoes: ['acelerar', 'frear', 'flare'], ensina: 'flare', radar: true,
      entra() { fase = 0; vezes = 0; prazo = 0; missil = null; if (alvo && alvo.vivo) voo.tirarAlvo(alvo); alvo = jeito = null; },
      passo(dt) {
        // 0: elogio do tiro; 1: explica; 2: o míssil vem; 3: pegou, e explica de novo
        if (fase === 0) { if (!fala) { fase = 1; dizer('p13', elTexto); } return 0; }
        if (fase === 1 || fase === 3) { if (!fala) { fase = 2; prazo = 0; missil = voo.lancarMissil(); } return fase === 1 ? 0 : 0.1; }
        const vem = voo.misseis.includes(missil);
        if (vem && missil.rastreando) {
          const d = missil.pos.distanceTo(voo.aviao.pos), alcance = voo.alcanceFlare();
          missil.vel = voo.aviao.vel + 300;
          // com ele ao alcance dos flares, o tempo corre devagar: dá para ler a placa e achar o botão
          lento = d < alcance * 0.96 && d > 330 ? 0.3 : 1;
          return clamp(1 - (d - 300) / 2600, 0, 1) * 0.8;
        }
        lento = 1;
        const pegou = !vem && missil.rastreando;
        if (!pegou) return 1;
        missil = null;
        if (++vezes >= 3) { terminouMal = true; return 1; }
        fase = 3;
        dizer('p15', elTexto);
        return 0.1;
      },
      sai() { lento = 1; },
    },
    {
      fala: 'p14', botoes: ['acelerar', 'frear'], semPular: true, pulaSe: () => terminouMal,
      passo: () => (fala ? 0 : 1),
    },
    {
      fala: 'p16', botoes: [], semPular: true, folga: 0.1,
      entra() { terminou = true; voo.bandeira('Treino completo', 'Você já sabe voar e lutar'); certo(); jogo.nota(1568, 0.3, 0.07, 0.2); },
      passo: () => (fala ? 0 : 1),
    },
  ];
  let terminouMal = false;
  function abrirLicao(k) {
    if (L && L.sai) L.sai();
    while (LICOES[k] && LICOES[k].pulaSe && LICOES[k].pulaSe()) k++;
    if (k >= LICOES.length) { voo.sair(); return; }
    licao = k;
    L = LICOES[k];
    t = feito = espera = semAvancar = melhorFeito = 0;
    acabou = false;
    elEscolha.hidden = true;
    elPula.hidden = !!L.semPular;
    elPula.classList.remove('chama');
    elTreino.dataset.licao = L.fala;
    $('tr-cmd').classList.remove('certo');
    elBarra.style.width = '0%';
    porBotoes(L.botoes, L.ensina);
    porGesto(L.gesto);
    porSeta(L.seta || 0);
    if (L.entra) L.entra();
    dizer(L.fala, elTexto);
  }
  elPula.addEventListener('click', () => { if (!emTreino || !L || acabou) return; calar(); if (L.sai) L.sai(); if (['p8', 'p9', 'p10'].includes(L.fala) && alvo && alvo.vivo) voo.tirarAlvo(alvo); abrirLicao(licao + 1); });
  // o voo de treino começou (o jogo já está voando)
  function comecou() {
    soltarPedido();
    buscarVozes();
    emTreino = true;
    primeira = !hangar.perfil.historia;
    terminou = terminouMal = controleEscolhido = false;
    controleDeAntes = voo.lerControle();
    lento = 1;
    alvo = jeito = missil = null;
    // bem acima do ponto mais alto do caminho
    const a = voo.aviao, f = frente();
    let h = 0;
    for (let k = 0; k <= 40; k++) h = Math.max(h, voo.superficie(a.pos.x + f.x * k * 250, a.pos.z + f.z * k * 250));
    a.pos.y = Math.max(a.pos.y, h + 1000);
    document.body.classList.add('em-treino');
    elTreino.hidden = false;
    abrirLicao(0);
  }
  // a cada quadro do voo, depois do combate
  function passo(dt) {
    if (!emTreino || !L) return;
    const a = voo.aviao, r = voo.armas;
    a.invulneravel = 1;
    a.vida = a.gasolina = 100;
    if (r.guiados < 2) r.guiados = r.maxGuiados;
    if (r.foguetes < 4) r.foguetes = r.maxFoguetes;
    if (r.flares < 1) r.flares = r.maxFlares;
    t += dt;
    if (jeito && !acabou) cuidarDoAlvo(dt);
    if (elDedo.dataset.gesto) elDedo.hidden = voo.tocando() || acabou;
    if (acabou) {
      // cumpriu: espera um pouco e deixa a fala terminar antes da próxima
      espera += dt;
      if (espera > (L.folga || 0.7) && (!fala || espera > 5)) abrirLicao(licao + 1);
      return;
    }
    const p = clamp(L.passo(dt), 0, 1);
    if (!emTreino) return;
    if (Math.abs(p - feito) > 0.004 || p === 1) { feito = p; elBarra.style.width = Math.round(p * 100) + '%'; }
    if (p > melhorFeito + 0.03) { melhorFeito = p; semAvancar = 0; } else semAvancar += dt;
    if (L.dica && semAvancar > 9) { semAvancar = -4; voo.mensagem(L.dica, 4.5, '', 'info', 2); }
    if (t > 22) elPula.classList.add('chama');
    if (p >= 1) {
      acabou = true;
      porSeta(0);
      if (L.fala !== 'p16' && L.fala !== 'p14') { $('tr-cmd').classList.add('certo'); certo(); }
    }
  }
  // Logo depois do voo de cada quadro: o caça nunca bate no chão, e no começo de cada lição as asas voltam ao nível
  function piso(dt) {
    const a = voo.aviao;
    if (nivelar > 0) {
      nivelar -= dt;
      eu.setFromQuaternion(a.quat, 'YXZ');
      const k = Math.exp(-dt * 6);
      eu.z *= k;
      eu.x *= k;
      a.quat.setFromEuler(eu);
    }
    const f = frente();
    let h = 0;
    for (const s of [0, 1.2, 2.6]) h = Math.max(h, voo.superficie(a.pos.x + f.x * a.vel * s, a.pos.z + f.z * a.vel * s));
    const sobra = a.pos.y - h - 160;
    if (sobra < Math.max(0, -f.y) * a.vel * 2.4 + 60 && f.y < 0.12) {
      // levanta o nariz em volta do eixo deitado
      f3.crossVectors(f, EIXO_Y);
      if (f3.lengthSq() > 1e-4) a.quat.premultiply(qT.setFromAxisAngle(f3.normalize(), 1.5 * dt)).normalize();
    }
    const chao = voo.superficie(a.pos.x, a.pos.z) + 60;
    if (a.pos.y < chao) a.pos.y = chao;
  }
  // saiu do voo (terminou ou desistiu): o jogo já está voltando para a base
  function saiu() {
    if (!emTreino) return;
    calar();
    emTreino = false;
    lento = 1;
    if (L && L.sai) L.sai();
    L = null;
    licao = -1;
    alvo = jeito = missil = null;
    elTreino.hidden = elEscolha.hidden = true;
    document.body.classList.remove('em-treino');
    for (const b of botoes) b.classList.remove('fora', 'licao');
    if (!controleEscolhido) voo.controle(controleDeAntes.facil, controleDeAntes.inverte);
    voo.guardarControle();
    if (terminou) {
      try { localStorage.setItem('voo-ajuda', '9'); } catch (e) { /* sem armazenamento */ }      // quem treinou não precisa das dicas dos primeiros voos
      hangar.presentear(hangar.teste.E.pagarTreino(hangar.perfil, hangar.teste.P));
    }
  }

  // ---------- o passeio pela base ----------
  {
    const e = document.createElement('div');
    e.className = 'passeio';
    e.id = 'passeio';
    e.hidden = true;
    e.innerHTML = '<i class="ps-luz" id="ps-luz"></i><div class="tr-cmd ps-fala chapa" id="ps-fala"><i class="cmd-rosto"></i><div><b>Comandante Duarte</b><p id="ps-texto" aria-live="polite"></p></div></div><button type="button" class="hi-pular ps-pular" data-ps="pular">Pular</button>';
    document.body.appendChild(e);
  }
  const PARADAS = [['b1', '.casa-ir[data-tela="hangar"]'], ['b2', '.casa-ir[data-tela="caixas"]'], ['b3', '.casa-ir[data-tela="premios"]'], ['b4', '.casa-ir[data-tela="perfil"]'], ['b5', '#menu-online'], ['b6', '.casa-jogar .decolar']];
  let parada = -1, contaParada = 0;
  function pararEm(k) {
    while (PARADAS[k] && !(document.querySelector('#menu ' + PARADAS[k][1]) || {}).offsetParent) k++;      // o que não aparece (o online sem servidor) fica de fora
    if (!PARADAS[k]) { fimDoPasseio(); return; }
    parada = k;
    contaParada = 0;
    const r = document.querySelector('#menu ' + PARADAS[k][1]).getBoundingClientRect(), l = $('ps-luz'), c = $('ps-fala'), W = window.innerWidth, H = window.innerHeight, folga = 5;
    $('passeio').hidden = false;
    l.style.cssText = 'left:' + (r.left - folga) + 'px;top:' + (r.top - folga) + 'px;width:' + (r.width + 2 * folga) + 'px;height:' + (r.height + 2 * folga) + 'px';
    dizer(PARADAS[k][0], $('ps-texto'), () => { contaParada = 1.1; });
    // o comandante fala do lado livre: à direita dos botões da esquerda, em cima dos de baixo
    const w = c.offsetWidth, h = c.offsetHeight, esquerda = r.left + r.width / 2 < W / 2;
    c.style.left = Math.round(esquerda ? Math.min(W - w - 16, r.right + 20) : clamp(r.right - w, 16, W - w - 16)) + 'px';
    c.style.top = Math.round(esquerda ? clamp(r.top + r.height / 2 - h / 2, 12, H - h - 12) : Math.max(12, r.top - h - 18)) + 'px';
  }
  function passear() { if (parada < 0) { buscarVozes(); pararEm(0); } }
  function fimDoPasseio() {
    calar();
    parada = -1;
    contaParada = 0;
    $('passeio').hidden = true;
    if (!hangar.perfil.historia) { hangar.perfil.historia = 1; hangar.mudou(); }
  }
  $('passeio').addEventListener('click', (e) => {
    if (e.target.closest('[data-ps]')) { fimDoPasseio(); return; }
    if (fala && fala.letras < fala.texto.length) { fala.tudo = true; escreverFala(); return; }
    calar();
    pararEm(parada + 1);
  });
  window.addEventListener('resize', () => { if (parada >= 0) pararEm(parada); });

  // ---------- com o jogo ----------
  let tela = null;
  // o jogo avisa qual tela abriu (null: está voando)
  function abriu(id) {
    const antes = tela;
    tela = id;
    if (id === 'capa' && falta()) buscarVozes();
    if (id === 'historia') { buscarVozes(); abrirCena(0); return; }
    if (antes === 'historia' && id !== null) calar();
    if (id !== 'menu' && parada >= 0) fimDoPasseio();
    if (id === 'menu' && falta() && $('novidade').hidden) passear();
  }
  const falta = () => !hangar.perfil.historia;
  // a cada quadro, em qualquer tela
  function quadro(dt) {
    dt = Math.min(dt, 0.1);
    if (fala) {
      if (jogo.pausado()) { if (!fala.parou) { fala.parou = true; pararFonte(); } }
      else {
        if (fala.parou) { fala.parou = false; if (fala.comVoz && fala.t < fala.dura - 0.4) tocar(fala.id, fala.t); }
        fala.t += dt;
        escreverFala();
        if (fala.t > fala.dura + 0.35) { const f = fala; f.tudo = true; escreverFala(); fala = null; fonte = null; if (f.fim) f.fim(); }
      }
    }
    if (tela === 'historia' && descanso > 0 && !fala && (descanso -= dt) <= 0) { descanso = 0; abrirCena(cena + 1); }
    if (parada >= 0 && contaParada > 0 && !fala && (contaParada -= dt) <= 0) { contaParada = 0; pararEm(parada + 1); }
    if (pedindo) {
      pedindo.t += dt;
      const parte = jogo.carga(), dito = pedindo.t > 1.5 && parte !== '100%' ? 'Preparando ' + parte : 'Preparando…';
      if (pedindo.b && dito !== pedindo.dito) { pedindo.dito = dito; pedindo.b.textContent = dito; }
      if (parte !== pedindo.parte) { pedindo.parte = parte; pedindo.parou = 0; }
      if ((pedindo.parou += dt) > 40) { jogo.desistir(); const b = pedindo.b; soltarPedido(); if (b) b.textContent = 'Tentar de novo'; }      // a internet caiu no meio da carga
    }
  }

  return {
    falta, abriu, quadro, comecou, passo, piso, saiu, irTreinar,
    fechouNovidade: () => { if (tela === 'menu' && falta()) passear(); },
    falando: () => !!fala,
    // no treino: o tempo corre devagar enquanto a pessoa procura o botão dos flares; o radar e o círculo do míssil só aparecem quando são ensinados
    ritmo: () => lento,
    comRadar: () => !!L && !!L.radar,
    comCirculo: () => !!L && !!L.circulo,
    // para os testes
    teste: { FALAS, get licao() { return L ? L.fala : null; }, get feito() { return feito; }, get acabou() { return acabou; }, get fala() { return fala ? fala.id : null; }, get cena() { return cena; }, get parada() { return parada; }, get alvo() { return alvo; }, get missil() { return missil; }, get comVoz() { return !!vozes; }, abrirCena, abrirLicao, pararEm, calar },
  };
};
