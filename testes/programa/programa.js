// Programa "Testes Voo Livre": o lugar único dos testes do jogo (pedido de 28/12/2026: "um onde você roda sempre antes de subir uma atualização,
// obrigatoriamente, e nesse app eu também consigo clicar pra rodar todos os testes").
//
//   bun testes/programa/programa.js                             abre a janela com o botão "Rodar todos os testes" (é o que o atalho faz)
//   bun testes/programa/programa.js --rodar [palavras]          roda no terminal (todos, ou só os que têm uma das palavras no nome)
//   bun testes/programa/programa.js --lista [palavras]          mostra o nome de cada teste e o que ele confere, sem rodar
//   bun testes/programa/programa.js --antes-de-subir <versão>   o da trava do "git push": testa, separada, a versão que vai subir
//   bun testes/programa/programa.js --instalar                  põe a trava no git do jogo
//   bun testes/programa/programa.js --atalho                    põe o atalho "Testes Voo Livre" na área de trabalho
//
// Termina com 0 (passou tudo), 1 (algum falhou) ou 2 (não rodou). Roda sempre pelo código. Não montar um .exe disto: em 28/12/2026 o antivírus
// isolou o programa recém-montado para analisar, a análise não terminou, e o computador inteiro travou, duas vezes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { CASA, HISTORICO, ORIGENS, PROGRAMA, andamento, codigoDeSaida, faltam, historico, instalarTrava, lugar, listar, parar, porAtalho, resultados, rodada, rodar, testarAntesDeSubir, travaInstalada, ultimaInteira, versaoDoJogo } from './rodadas.js';
import tela from './tela.html' with { type: 'text' };
import icone from './icone.png' with { type: 'file' };
import capa from './capa.webp' with { type: 'file' };

const args = process.argv.slice(2), tem = (x) => args.includes(x), escreve = (t = '') => { try { process.stdout.write(t + '\n'); } catch (e) { /* sem terminal */ } };
const palavras = args.filter((a) => !a.startsWith('--')), dura = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; };

// ---- no terminal -------------------------------------------------------------------------------------------------------------------------
function conta(tipo, t, r, a) {
  if (tipo === 'espera') escreve(`Já tem uma rodada em andamento (${ORIGENS[a.origem]}). Esperando ela terminar...`);
  if (tipo === 'separa') escreve('Separando uma cópia da versão que vai subir...');
  if (tipo === 'comeca') escreve(`${a.lista.length} ${a.lista.length === 1 ? 'teste' : 'testes'} do Voo Livre${a.versao ? ' ' + a.versao : ''}, ${Math.min(a.juntos, a.lista.length)} por vez. Deve levar uns ${dura(faltam(a) * 1000)}.\n`);
  if (tipo === 'denovo') escreve(`   uma aba do navegador caiu em "${t.nome}": de novo`);
  if (tipo !== 'teste') return;
  escreve(`${r.situacao === 'passou' ? 'passou' : 'FALHOU'}  ${String(a.parcial.length).padStart(2)}/${a.lista.length}  ${dura(r.ms).padStart(10)}  ${t.nome}${r.ok ? ` (${r.ok})` : ''}`);
  if (r.situacao !== 'passou') escreve(r.detalhe.split('\n').slice(0, 14).map((l) => '        ' + l.slice(0, 600)).join('\n'));
}
function resumo(r) {
  if (r.naoRodou) return escreve('\nNÃO RODOU: ' + r.naoRodou);
  const ruins = r.testes.filter((t) => t.situacao !== 'passou');
  escreve(ruins.length ? `\n${ruins.length} de ${r.total} falharam: ${ruins.map((t) => t.id).join(', ')}` : `\nTodos os ${r.total} testes passaram: ${r.conferencias} conferências em ${dura(Date.parse(r.fim) - Date.parse(r.inicio))}.`);
}

// ---- a janela ----------------------------------------------------------------------------------------------------------------------------
async function janela() {
  const senha = crypto.randomUUID().replace(/-/g, ''), t0 = Date.now();
  let sinal = t0, fechou = 0, minha = false, recado = '', lista = null, listaDe = 0;
  const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  const testes = () => { if (!lista || Date.now() - listaDe > 5000) { lista = listar().map(({ arquivo, ...t }) => t); listaDe = Date.now(); } return lista; };
  const comeca = (so) => {
    minha = true; recado = '';
    rodar({ origem: 'botao', so }).then((r) => { recado = r.naoRodou || ''; }, (e) => { recado = 'Não consegui rodar: ' + e.message; }).finally(() => { minha = false; sinal = Date.now(); });
  };
  const estado = () => { const a = andamento(), o = lugar(); return { versao: versaoDoJogo(o), emMontagem: o.emMontagem, testes: testes(), resultados: resultados(), rodando: a && { origem: a.origem, desde: a.desde, total: a.lista.length, feitos: a.parcial.length, falhas: a.parcial.filter((t) => t.situacao !== 'passou').length, agora: a.agora.map(([id]) => id), lista: a.lista, parcial: a.parcial.map(({ id, situacao, ok, falhas, detalhe, ms }) => ({ id, situacao, ok, falhas, detalhe, ms })), faltam: faltam(a), minha }, ultima: ultimaInteira(), trava: travaInstalada(), recado }; };
  const servidor = Bun.serve({
    hostname: '127.0.0.1', port: 0, idleTimeout: 60,
    async fetch(req) {
      const u = new URL(req.url), posta = req.method === 'POST';
      if (u.searchParams.get('s') !== senha) return new Response('Abra pelo atalho "Testes Voo Livre" da área de trabalho.', { status: 403 });
      sinal = Date.now();
      if (u.pathname === '/') { fechou = 0; return new Response(tela.replaceAll('__SENHA__', senha), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); }
      if (u.pathname === '/icone.png') return new Response(Bun.file(icone), { headers: { 'content-type': 'image/png' } });
      if (u.pathname === '/capa.webp') return new Response(Bun.file(capa), { headers: { 'content-type': 'image/webp' } });
      if (u.pathname === '/api/estado') return json(estado());
      if (u.pathname === '/api/historico') return json(historico());
      if (u.pathname === '/api/rodada') return json(rodada(u.searchParams.get('id') || ''));
      if (u.pathname === '/api/rodar' && posta) {
        const a = andamento(); if (a || minha) return json({ erro: 'Os testes já estão rodando' + (a && !minha ? ' (' + ORIGENS[a.origem] + ')' : '') + '. Espere terminar.' });
        const { so } = await req.json().catch(() => ({})); comeca(so ? [String(so)] : []); return json({ ok: true });
      }
      if (u.pathname === '/api/parar' && posta) { if (minha) parar(); return json({ ok: minha }); }
      if (u.pathname === '/api/abrir' && posta) { const { qual } = await req.json().catch(() => ({})), pasta = qual === 'historico' ? HISTORICO : lugar().testes; fs.mkdirSync(pasta, { recursive: true }); spawn('explorer.exe', [pasta], { stdio: 'ignore' }); return json({ ok: true }); }
      if (u.pathname === '/api/fechar') { fechou = Date.now(); return json({ ok: true }); }
      return json({ erro: 'não existe' }, 404);
    },
  });
  const endereco = `http://127.0.0.1:${servidor.port}/?s=${senha}`;
  if (process.env.VOO_TESTES_SEM_JANELA) fs.writeFileSync(process.env.VOO_TESTES_SEM_JANELA, endereco);      // (só o teste da trava usa)
  else {
    const pastas = [process.env['PROGRAMFILES(X86)'], process.env.PROGRAMFILES, process.env.LOCALAPPDATA].filter(Boolean), exe = [...pastas.map((d) => path.join(d, 'Microsoft/Edge/Application/msedge.exe')), ...pastas.map((d) => path.join(d, 'Google/Chrome/Application/chrome.exe'))].find((x) => fs.existsSync(x));
    if (!exe) { escreve('Não achei o Edge nem o Chrome para mostrar a janela.'); process.exit(2); }
    spawn(exe, ['--app=' + endereco, '--window-size=1180,900', '--user-data-dir=' + path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'Voo Livre', 'janela dos testes'), '--no-first-run', '--no-default-browser-check', '--disable-sync'], { stdio: 'ignore', detached: true }).unref();
  }
  // fecha sozinho quando a janela fecha, mas nunca no meio de uma rodada
  setInterval(() => { if (minha) return; const agora = Date.now(); if ((fechou && agora - fechou > 4000 && sinal <= fechou + 200) || agora - sinal > 180000 || (sinal === t0 && agora - t0 > 60000)) process.exit(0); }, 1000);
}

// ------------------------------------------------------------------------------------------------------------------------------------------
if (tem('--rodar')) {
  const juntos = +((args.find((a) => a.startsWith('--juntos=')) || '').split('=')[1]) || undefined, r = await rodar({ origem: 'claude', so: palavras, juntos, avisa: conta });
  resumo(r); process.exit(codigoDeSaida(r));
} else if (tem('--lista')) {
  for (const t of listar()) if (!palavras.length || palavras.some((p) => (t.id + ' ' + t.nome).toLowerCase().includes(p.toLowerCase()))) escreve(`${t.nome}\n   ${t.confere}\n   ${t.id}\n`);
} else if (tem('--antes-de-subir')) {
  escreve('Antes de subir: rodando todos os testes na versão que vai para o ar.');
  const r = await testarAntesDeSubir(palavras[0], conta), codigo = codigoDeSaida(r);
  resumo(r); escreve(codigo === 0 ? `PODE SUBIR: os ${r.total} testes passaram.` : 'SUBIDA BLOQUEADA: conserte o que falhou (ou, se a regra mudou de propósito, atualize o teste) e tente de novo.');
  process.exit(codigo);
} else if (tem('--instalar')) {
  const r = instalarTrava(); escreve((r.ok ? 'Trava de subida instalada: ' : 'Não instalei a trava: ') + r.texto); process.exit(r.ok ? 0 : 1);
} else if (tem('--atalho')) {
  const r = porAtalho(); escreve((r.ok ? 'Atalho pronto: ' : 'Não consegui pôr o atalho: ') + r.texto); process.exit(r.ok ? 0 : 1);
} else if (tem('--janela')) await janela();
else if (args.length) {
  escreve(`${PROGRAMA}: não conheço "${args.join(' ')}". Use --rodar, --lista, --antes-de-subir <versão>, --instalar ou --atalho (sem nada, abre a janela). Pasta: ${CASA}`); process.exit(2);
} else {
  // o Bun abre uma tela preta de terminal: passa a vez para outro, que fica escondido, e esta fecha na hora
  spawn(process.execPath, [import.meta.path, '--janela'], { cwd: CASA, detached: true, windowsHide: true, stdio: 'ignore' }).unref();
  process.exit(0);
}
