// O que todos os testes do jogo têm em comum: um servidor só do teste (mostra o jogo desta pasta e as salas do online), um navegador sem
// janela e sem som, com perfil próprio, e as conferências. Serve no Bun e no Node. Nada aqui usa a conta, o navegador ou os dados de alguém,
// e nada vai para a internet: cada teste cria o jogador que usa, e ele some no fim.
//
//   import { teste, confere, abreJogo } from "./apoio/jogo.js";
//   await teste(async () => { const p = await abreJogo(); await p.voa({ modo: "livre" }); confere("está no ar", ...); });
//
// Regras: esperar ACONTECER com prazo folgado (p.ate), nunca "esperar 900 ms" e torcer; conferir o estado do jogo, não a imagem.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ = path.resolve(AQUI, '../../..');
// VOO_BASE: enquanto uma versão nova é montada em outra pasta, o que não estiver nela vem da pasta do jogo
export const BASE = process.env.VOO_BASE ? path.resolve(process.env.VOO_BASE) : RAIZ;
// VOO_TROCAS: { "index.html": "outro arquivo" }, para pôr um erro de propósito e ver se o teste pega
const TROCAS = JSON.parse(process.env.VOO_TROCAS || '{}');
export const onde = (rel) => { if (TROCAS[rel]) return TROCAS[rel]; const a = path.join(RAIZ, rel); return fs.existsSync(a) ? a : path.join(BASE, rel); };
export const ler = (rel) => fs.readFileSync(onde(rel), 'utf8').replace(/^\uFEFF/, '');
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const diz = (...a) => console.log('  ', ...a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))));

// ---- as conferências --------------------------------------------------------------------------------------------------------------------
const falhas = [];
let total = 0;
export function confere(nome, certo, veio) {
  total++;
  if (!certo) falhas.push(nome + (veio === undefined ? '' : ' (veio: ' + (typeof veio === 'string' ? veio : JSON.stringify(veio) ?? 'nada').slice(0, 900) + ')'));
  return !!certo;
}
const fechar = [];                                              // o que desligar no fim, na ordem contrária
async function acaba(codigo) {
  for (const f of fechar.reverse()) { try { await Promise.race([f(), espera(6000)]); } catch (e) { /* já fechou */ } }
  if (total === 0) falhas.push('nenhuma conferência rodou');
  console.log(falhas.length === 0 ? `RESULTADO: tudo ok (${total} conferências)` : `RESULTADO: ${falhas.length} falha(s) de ${total}\n- ${falhas.join('\n- ')}`);
  process.exit(falhas.length ? 1 : codigo || 0);
}
/** Roda o teste, com prazo em minutos; no fim desliga tudo e escreve o resultado. */
export async function teste(fn, minutos = 4) {
  const relogio = setTimeout(() => { falhas.push(`o teste não terminou em ${minutos} minutos`); acaba(); }, minutos * 60000);
  try { await fn(); } catch (e) { falhas.push('o teste parou no meio: ' + String((e && e.message) || e).slice(0, 900)); }
  for (const p of paginas) if (!p.semConferirErros) confere('nenhum erro na página' + (p.nome ? ' de ' + p.nome : ''), p.avisos.length === 0, [...new Set(p.avisos)].slice(0, 6));
  clearTimeout(relogio);
  await acaba();
}

// ---- as regras do jogo sem abrir o navegador (tabela de números, dinheiro, armas) -------------------------------------------------------
export function regras(...arquivos) {
  const caixa = { console, Date, Math, JSON };
  caixa.globalThis = caixa; caixa.window = caixa;
  vm.createContext(caixa);
  for (const a of arquivos.length ? arquivos : ['valores.js', 'economia.js']) vm.runInContext(ler(a), caixa, { filename: a });
  return caixa;
}
/** Sorteio que sempre dá a mesma sequência (para o teste dar sempre o mesmo resultado). */
export const sorteio = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---- o servidor do teste ----------------------------------------------------------------------------------------------------------------
let ligado = null;
/** Liga o jogo e as salas numa porta livre. opc: { trocas: { '/arquivo': 'caminho' }, atraso, treme } (o atraso imita internet ruim). */
export async function ligaServidor(opc = {}) {
  if (ligado) return ligado;
  const { criarServidor } = await import(pathToFileURL(onde('servidor/local.js')).href), trocas = {};
  if (RAIZ !== BASE) {
    const anda = (d, u) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) anda(path.join(d, e.name), u + e.name + '/'); else trocas[u + e.name] = path.join(d, e.name); };
    anda(RAIZ, '/');
  }
  for (const k in TROCAS) trocas['/' + k] = TROCAS[k];
  Object.assign(trocas, opc.trocas);
  const { servidor, salas } = criarServidor({ pasta: BASE, trocas, atraso: opc.atraso || 0, treme: opc.treme || 0 });
  await new Promise((ok, erro) => { servidor.on('error', erro); servidor.listen(0, '127.0.0.1', ok); });
  fechar.push(async () => { if (servidor.closeAllConnections) servidor.closeAllConnections(); servidor.close(); });
  return (ligado = { endereco: 'http://localhost:' + servidor.address().port, salas, trocas, servidor });
}

// ---- o navegador sem janela, sem som e com perfil só do teste -----------------------------------------------------------------------------
const NOME = path.basename(process.argv[1] || 'teste').replace(/\W+/g, '-');
export const PASTA = path.join(os.tmpdir(), 'voo-livre-testes', NOME);      // sempre a mesma: cada rodada escreve por cima, nada é apagado
const LUGARES = [process.env['PROGRAMFILES(X86)'], process.env.PROGRAMFILES, process.env.LOCALAPPDATA].filter(Boolean);
const PROGRAMAS = [...LUGARES.map((d) => path.join(d, 'Microsoft/Edge/Application/msedge.exe')), ...LUGARES.map((d) => path.join(d, 'Google/Chrome/Application/chrome.exe'))];
export const TELAS = { gal: [780, 360], cel: [844, 390], celp: [667, 375], grande: [932, 430] };      // celulares deitados, em pontos de tela
let navegador = null;
async function abreNavegador() {
  if (navegador) return navegador;
  const exe = PROGRAMAS.find((x) => fs.existsSync(x));
  if (!exe) throw new Error('não achei o Edge nem o Chrome neste computador');
  const perfil = path.join(PASTA, 'perfil'), porta = path.join(perfil, 'DevToolsActivePort'), t0 = Date.now();
  fs.mkdirSync(perfil, { recursive: true });
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + perfil, '--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'],
  { stdio: 'ignore', windowsHide: true });
  let caminho = null;
  while (!caminho) {
    if (Date.now() - t0 > 40000) { proc.kill(); throw new Error('o navegador do teste não abriu em 40 segundos'); }
    await espera(80);
    try { if (fs.statSync(porta).mtimeMs >= t0 - 1500) { const [n, c] = fs.readFileSync(porta, 'utf8').split('\n'); if (c) caminho = `ws://127.0.0.1:${n.trim()}${c.trim()}`; } } catch (e) { /* ainda não escreveu */ }
  }
  const ws = new WebSocket(caminho), pedidos = {}, ouvintes = {};
  await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = () => erro(new Error('o navegador do teste não respondeu')); });
  let id = 0;
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id) { const f = pedidos[m.id]; pedidos[m.id] = undefined; if (f) f(m); } else if (ouvintes[m.sessionId]) ouvintes[m.sessionId](m);
  };
  const envia = (method, params = {}, sessionId) => new Promise((r) => { pedidos[++id] = r; ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params })); });
  fechar.push(async () => {
    const saiu = new Promise((r) => proc.once('exit', r));
    envia('Browser.close'); await Promise.race([saiu, espera(4000)]);
    if (proc.exitCode === null) proc.kill();
  });
  return (navegador = { envia, ouvintes });
}

// ---- a página do jogo -------------------------------------------------------------------------------------------------------------------
const paginas = [];
// o que não é erro do jogo: a internet de fora (letras do Google sem conexão), o celular que não treme e o som que espera o primeiro toque
const NAO_E_ERRO = /navigator\.vibrate|AudioContext was not allowed|chrome-extension:|fonts\.(googleapis|gstatic)\.com/;
export const JA_JOGA = { v: 1, nome: 'Teste', moedas: 0, xp: 0, cacas: { f16: {} }, historia: 1, treino: 1 };      // já viu a história e fez o treino
/**
 * Abre o jogo num celular de mentira e devolve a página já no menu.
 * opc: { nome, tela: 'gal' | 'cel' | 'celp' | 'grande', dpr, perfil: {…} (null = primeira vez no jogo), guardado: { chave: valor }, caminho, naCapa, antes, semConferirErros, servidor,
 *   letras: 'travadas' (o site das letras nunca responde) | 'cortadas' (sem internet para ele) }
 */
export async function abreJogo(opc = {}) {
  const nav = await abreNavegador(), srv = await ligaServidor(opc.servidor), [width, height] = TELAS[opc.tela || 'gal'];
  const { result: { browserContextId } } = await nav.envia('Target.createBrowserContext', { disposeOnDetach: true });
  const { result: { targetId } } = await nav.envia('Target.createTarget', { url: 'about:blank', browserContextId });
  const { result: { sessionId } } = await nav.envia('Target.attachToTarget', { targetId, flatten: true });
  const envia = (m, d) => nav.envia(m, d, sessionId), avisos = [], pedidos = [];
  const anota = (t) => { if (!NAO_E_ERRO.test(t)) avisos.push(t.slice(0, 500)); };
  nav.ouvintes[sessionId] = ({ method, params }) => {
    if (method === 'Runtime.exceptionThrown') { const d = params.exceptionDetails; anota('erro: ' + ((d.exception && d.exception.description) || d.text) + ' ' + (d.url || '')); }
    else if (method === 'Runtime.consoleAPICalled' && params.type === 'error') anota('console: ' + params.args.map((x) => (x.value !== undefined ? x.value : x.description || '')).join(' '));
    else if (method === 'Log.entryAdded' && params.entry.level === 'error') anota('página: ' + params.entry.text + ' ' + (params.entry.url || ''));
    else if (method === 'Network.requestWillBeSent') pedidos.push(params.request.url);
    else if (method === 'Fetch.requestPaused' && opc.letras === 'cortadas') envia('Fetch.failRequest', { requestId: params.requestId, errorReason: 'InternetDisconnected' });
  };
  for (const m of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable']) await envia(m);
  if (opc.letras) await envia('Fetch.enable', { patterns: [{ urlPattern: '*://fonts.googleapis.com/*' }, { urlPattern: '*://fonts.gstatic.com/*' }] });
  await envia('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: opc.dpr || 1, mobile: true, screenOrientation: { type: 'landscapePrimary', angle: 90 } });
  await envia('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await envia('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  const perfil = opc.perfil === undefined ? JA_JOGA : opc.perfil && Object.assign({}, JA_JOGA, opc.perfil), guardado = Object.assign(perfil ? { 'voo-perfil': perfil, 'voo-ajuda': '9' } : {}, opc.guardado);
  await envia('Page.addScriptToEvaluateOnNewDocument', { source: `
    const mm0 = window.matchMedia.bind(window); window.matchMedia = (q) => q.includes('pointer: coarse') ? { matches: true, addEventListener() {}, addListener() {} } : mm0(q);
    navigator.getGamepads = () => [null, null, null, null];
    try { if (!localStorage.getItem('teste-ja-foi')) { localStorage.setItem('teste-ja-foi', '1'); for (const [k, v] of Object.entries(${JSON.stringify(guardado)})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } } catch (e) { /* sem armazenamento */ }
    ${opc.antes || ''}` });
  const p = {
    nome: opc.nome || '', avisos, pedidos, envia, espera, largura: width, altura: height, endereco: srv.endereco, salas: srv.salas, semConferirErros: !!opc.semConferirErros,
    /** Roda um código na página (com return) e devolve o valor. */
    async roda(codigo) {
      const r = await envia('Runtime.evaluate', { expression: '(async () => {' + codigo + '\n})()', awaitPromise: true, returnByValue: true, timeout: 240000 });
      const x = r.result && r.result.exceptionDetails;
      if (x) throw new Error('na página: ' + String(x.exception ? x.exception.description || x.exception.value : x.text).slice(0, 700));
      if (!r.result) throw new Error('a página não respondeu: ' + JSON.stringify(r).slice(0, 200));
      return r.result.result.value;
    },
    /**
     * Igual a roda, com o relógio do jogo na mão do teste: nada anda sozinho, só com passa(segundos, aCadaPasso), que é bem mais rápido que o
     * tempo de verdade. Já vêm: T (funções de teste), R (por dentro), a (o caça da pessoa) e tecla(código).
     */
    async voo(codigo) {
      return p.roda(`const T = __vooTeste, R = __vooRede, a = R.aviao;
        if (!window.__raf) { window.__raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__quadro = f; return 0; }; await new Promise((r) => setTimeout(r, 150)); }
        const passa = (s, cada) => { for (let k = 0, n = Math.round(s * 60); k < n; k++) { if (cada) cada(k / 60); T.avancar(1 / 60, 60, true); } };
        const tecla = (code) => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code, key: 'x', bubbles: true })); };
        ` + codigo);
    },
    /** Devolve o relógio ao jogo (depois de um p.voo), já na hora de verdade: a tela volta a andar na hora. */
    async solta() { await p.roda('if (__vooTeste.relogio) __vooTeste.relogio(); if (window.__raf) { window.requestAnimationFrame = window.__raf; window.__raf = null; if (window.__quadro) window.requestAnimationFrame(window.__quadro); } return 1'); },
    /** Espera uma condição (expressão da página) ficar verdadeira, por até "s" segundos. */
    async ate(cond, s = 20) {
      const fim = Date.now() + s * 1000;
      for (;;) { const v = await p.roda('return (' + cond + ')').catch(() => null); if (v) return v; if (Date.now() > fim) return false; await espera(90); }
    },
    async abre(caminho = '/') { await envia('Page.navigate', { url: srv.endereco + caminho }); },
    async tecla(code, key) {
      const vk = { Enter: 13, Escape: 27, Space: 32 }[code] || (code.startsWith('Key') ? code.charCodeAt(3) : 0);
      await envia('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', code, key: key || code, windowsVirtualKeyCode: vk }, code === 'Enter' ? { text: '\r' } : {}));
      await envia('Input.dispatchKeyEvent', { type: 'keyUp', code, key: key || code, windowsVirtualKeyCode: vk });
    },
    async dedo(tipo, pontos) { await envia('Input.dispatchTouchEvent', { type: tipo, touchPoints: pontos || [] }); },
    /** Toca com o dedo no meio de um botão. Se ele não estiver à vista ou se outra coisa estiver por cima, conta como falha e devolve false. */
    async toca(seletor, s = 20) {
      const alvo = await p.ate(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(seletor)})].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'); if (!e) return null;
        e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, q = document.elementFromPoint(x, y); return q && (e.contains(q) || q.contains(e)) ? { x, y } : null; })()`, s);
      if (!alvo) { confere('dá para tocar em ' + seletor, false, await p.roda('return { tela: window.__vooTeste && __vooTeste.tela(), estado: window.__voo && __voo.estado }').catch(() => null)); return false; }
      await p.dedo('touchStart', [alvo]); await espera(40); await p.dedo('touchEnd');
      return true;
    },
    async foto(nome) {
      const r = await envia('Page.captureScreenshot', { format: 'jpeg', quality: 88 }), arq = path.join(PASTA, nome + '.jpg');
      fs.writeFileSync(arq, Buffer.from(r.result.data, 'base64')); return arq;
    },
    async pronto() { return p.ate('window.__vooTeste && window.__voo && document.readyState !== "loading"', 60); },
    /** Passa da abertura para o menu e fecha a caixa de novidade, se houver. */
    async menu() {
      if (!await p.ate('(() => { const c = document.querySelector("#capa"); if (!c || c.hidden) return true; window.dispatchEvent(new KeyboardEvent("keydown", { code: "Enter", key: "Enter" })); return c.hidden; })()', 40)) return false;
      const ok = await p.ate('__vooTeste.tela() === "menu"', 20);
      await p.roda('const n = document.querySelector("#novidade"); if (n && !n.hidden) [...n.querySelectorAll("button")].pop().click(); return 1');
      return ok;
    },
    /**
     * Começa um voo: { modo: 'livre' | 'sobrevivencia' | 'equipe' | 'missoes', cenario, ceu, caca, missao } e devolve true quando está voando.
     * Nas montanhas a partida começa com os caças parados nos hangares; aqui eles já surgem no ar, em cima deles, para o teste ir direto ao
     * que interessa. Com decola: true, fica como é para a pessoa.
     */
    async voa({ modo = 'livre', cenario = 'floresta', ceu, caca, missao = 1, decola = false } = {}) {
      if (await p.roda('return __voo.estado === "voando"')) { await p.roda('window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", key: "p" })); return 1'); await p.ate('__voo.estado === "pausado"', 10); }
      if (await p.roda('return ["pausado", "fim"].includes(__voo.estado)')) { await p.roda('document.getElementById("trocar").click(); return 1'); await p.ate('__voo.estado === "inicio"', 10); }
      if (await p.roda('return __vooTeste.tela() !== "inicio"')) { await p.roda('__vooTeste.mostrar("inicio"); return 1'); await p.ate('__vooTeste.tela() === "inicio"', 10); }      // a tela "Preparar voo"
      if (caca && !await p.ate(`(() => { const b = document.querySelector('#cacas [data-caca="${caca}"]'); if (b && !b.disabled) b.click(); return JSON.parse(localStorage.getItem('voo-livre-pref') || '{}').caca === '${caca}'; })()`, 15)) return false;
      await p.roda(`document.querySelector('[data-modo="${modo}"]').click(); return 1`);
      if (modo === 'missoes') await p.roda(`document.querySelector('[data-missao="${missao}"]').click(); return 1`);
      else {
        if (ceu) { await p.roda(`document.querySelector('[data-ceu="${ceu}"]').click(); return 1`); await p.ate(`__voo.ceu === '${ceu}'`, 30); }
        await p.roda(`document.querySelector('[data-cenario="${cenario}"]').click(); return 1`);
        await p.ate(`__voo.cenario === '${cenario}'`, 40);
      }
      await p.ate('/pronto/i.test(document.getElementById("carga-texto").textContent)', 40);
      await p.roda('__vooTeste.decolar(); return 1');
      const voou = !!await p.ate('__voo.estado === "voando"', 40);
      if (voou && !decola) await p.roda('if (__vooTeste.semDecolagem) __vooTeste.semDecolagem(); return 1');
      return voou;
    },
    async fecha() { paginas.splice(paginas.indexOf(p), 1); await nav.envia('Target.disposeBrowserContext', { browserContextId }); },
  };
  paginas.push(p);
  if (opc.caminho !== null) await p.abre(opc.caminho || '/');
  if (opc.caminho === undefined) {
    if (!await p.pronto()) throw new Error('o jogo não abriu em 60 segundos: ' + avisos.slice(0, 3).join(' | '));
    if (!opc.naCapa && !await p.menu()) throw new Error('não chegou ao menu');
  }
  return p;
}
