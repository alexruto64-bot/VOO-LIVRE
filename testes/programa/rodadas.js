// O motor dos testes do Voo Livre: acha os testes, roda um por vez, e guarda cada rodada. A janela do programa, o terminal (testes/rodar.js)
// e a trava de subida usam este mesmo motor, então todas as rodadas vão para o mesmo histórico (testes/historico, que fica fora do repositório).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const PROGRAMA = 'Testes Voo Livre';
/** A pasta "testes": a de cima desta. */
export const CASA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const HISTORICO = path.join(CASA, 'historico');
const RODANDO = path.join(HISTORICO, 'rodando.json'), RESULTADOS = path.join(HISTORICO, 'resultados.json');
// um teste por vez: cada um abre um navegador, e três juntos pesam para quem está usando o computador (--juntos=2 ou 3 anda mais depressa)
const JUNTOS = 1, PRAZO = 10 * 60000, ESQUECIDA = 60 * 60000;
export const ORIGENS = { botao: 'você, pelo botão', claude: 'Claude', subida: 'antes de subir' };
/** As áreas, na ordem em que aparecem na janela. É a primeira frase do DE ONDE VEM de cada teste. */
export const AREAS = ['O jogo inteiro', 'Voo e controles', 'Armas', 'Telas e menus', 'Hangar, moedas e prêmios', 'História e treino', 'Jogar online', 'Tabela de ajustes', 'Publicação'];

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const lerJson = (arq) => { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) { return null; } };
const gravar = (arq, dado) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, JSON.stringify(dado, null, 1)); };

/**
 * Onde estão os testes que valem agora. O normal é nesta pasta mesmo. Enquanto uma versão nova é montada em outro lugar, o arquivo
 * testes/onde.json diz onde ela está: { "testes": "pasta dos testes dela", "base": "pasta do jogo, para o que ela não mudou" }.
 */
export function lugar() {
  const o = lerJson(path.join(CASA, 'onde.json')) || {}, outra = o.testes && path.resolve(CASA, o.testes), vale = !!outra && fs.existsSync(path.join(outra, 'telas'));
  return { testes: vale ? outra : CASA, base: (vale && o.base && path.resolve(CASA, o.base)) || process.env.VOO_BASE || null, emMontagem: vale };
}

/** As três linhas do começo de cada teste: NOME, O QUE CONFERE e DE ONDE VEM (a continuação começa com dois espaços). */
export function cabecalho(texto) {
  const r = {}; let campo = null;
  for (const l of texto.split(/\r?\n/)) {
    const m = l.match(/^\/\/ (NOME|O QUE CONFERE|DE ONDE VEM): (.*)$/);
    if (m) { campo = m[1]; r[campo] = m[2].trim(); } else if (campo && /^\/\/ {2,}\S/.test(l)) r[campo] += ' ' + l.slice(2).trim(); else break;
  }
  return r;
}
export function listar(testes = lugar().testes) {
  const telas = path.join(testes, 'telas');
  if (!fs.existsSync(telas)) return [];
  const lista = fs.readdirSync(telas).filter((f) => /^teste-.*\.ts$/.test(f)).sort().map((arquivo) => {
    const c = cabecalho(fs.readFileSync(path.join(telas, arquivo), 'utf8')), veio = c['DE ONDE VEM'] || '', area = AREAS.find((a) => veio.startsWith(a + '. '));
    return { id: arquivo.slice(0, -3), arquivo, nome: c.NOME || arquivo, confere: c['O QUE CONFERE'] || '', area: area || 'Outros', deOnde: area ? veio.slice(area.length + 2) : veio };
  });
  const ordem = (t) => (AREAS.indexOf(t.area) + 1 || AREAS.length + 1);
  return lista.sort((a, b) => ordem(a) - ordem(b) || (a.nome < b.nome ? -1 : 1));
}
/** O número da versão do jogo que está sendo testada (o que aparece na capa). */
export function versaoDoJogo(onde = lugar()) {
  for (const pasta of [path.dirname(onde.testes), onde.base]) {
    try { const m = pasta && fs.readFileSync(path.join(pasta, 'index.html'), 'utf8').match(/Versão (\d+\.\d+)/); if (m) return m[1]; } catch (e) { /* não está nessa */ }
  }
  return null;
}

// ---- a rodada ----------------------------------------------------------------------------------------------------------------------------
const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
/** A rodada que está em andamento neste computador, de quem for (ou null). */
export function andamento() {
  const a = lerJson(RODANDO);
  return a && a.pid && vivo(a.pid) && Date.now() - Date.parse(a.desde) < ESQUECIDA ? a : null;
}
export const resultados = () => lerJson(RESULTADOS) || {};
/** Quanto falta, em segundos, contando com o tempo que cada teste levou na última vez. */
export function faltam(a) {
  if (!a) return 0;
  const antes = resultados(), dura = (id) => (antes[id] && antes[id].ms) || 40000, prontos = new Set(a.parcial.map((t) => t.id)), agora = new Map(a.agora);
  let s = 0, maior = 0;
  for (const id of a.lista) if (!prontos.has(id)) { const x = Math.max(3000, dura(id) - (agora.has(id) ? Date.now() - agora.get(id) : 0)); s += x; if (x > maior) maior = x; }
  return Math.round(Math.max(maior, s / (a.juntos || JUNTOS)) / 1000);
}

// o navegador do teste é filho dele: para parar um teste, cai a família toda
function derruba(p) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else p.kill('SIGKILL');
}
const vivos = new Set();
let pararJa = false;
/** Para a rodada deste programa no meio. */
export function parar() { pararJa = true; for (const p of vivos) derruba(p); }

const limpo = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|VOO_)/.test(k)));      // (o git deixa recados no ambiente dos ganchos)
function umTeste(t, onde) {
  return new Promise((acabou) => {
    const env = Object.assign(limpo(), { NO_COLOR: '1' }, onde.base ? { VOO_BASE: onde.base } : {}), t0 = Date.now();
    const p = spawn(process.versions.bun ? process.execPath : 'bun', [path.join(onde.testes, 'telas', t.arquivo)], { cwd: path.dirname(onde.testes), windowsHide: true, env });
    let saida = '', demais = false, soltou = false;
    vivos.add(p);
    const relogio = setTimeout(() => { demais = true; derruba(p); }, PRAZO), junta = (d) => { saida += d; };
    p.stdout.on('data', junta); p.stderr.on('data', junta);
    const fim = (codigo) => {
      if (soltou) return;
      soltou = true; clearTimeout(relogio); vivos.delete(p);
      const texto = saida.replace(/\r/g, '').trim(), certo = texto.match(/RESULTADO: tudo ok \((\d+)/), errado = texto.match(/RESULTADO: (\d+) falha\(s\) de (\d+)\n([\s\S]*)$/), r = { ms: Date.now() - t0, ok: 0, falhas: 0, detalhe: '' };
      if (codigo === 0 && certo) Object.assign(r, { situacao: 'passou', ok: +certo[1] });
      else if (errado) Object.assign(r, { situacao: 'falhou', ok: Math.max(0, errado[2] - errado[1]), falhas: +errado[1], detalhe: errado[3].trim() });
      else Object.assign(r, { situacao: 'erro', detalhe: demais ? 'Não terminou em ' + PRAZO / 60000 + ' minutos.' : texto.split('\n').slice(-12).join('\n') || 'Parou sem dizer o resultado (código ' + codigo + ').' });
      acabou(r);
    };
    p.on('error', (e) => { saida += '\n' + e.message; fim(-1); });
    p.on('close', fim);
  });
}
// com o computador muito ocupado, uma aba do navegador pode cair no meio: isso não é erro do jogo, e só nesse caso o teste roda mais uma vez
const ABA_CAIU = /Session with given id not found|Target closed|Inspected target navigated or closed/;

const dois = (n) => String(n).padStart(2, '0');
const carimbo = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())} ${dois(d.getHours())}-${dois(d.getMinutes())}-${dois(d.getSeconds())}`;

/**
 * Roda os testes e guarda a rodada. so: palavras do nome (vazio = todos); onde: lugar() ou outra pasta; avisa(tipo, teste, resultado, andamento).
 * Uma rodada por vez neste computador: com outra em andamento, espera se "esperar" for verdadeiro; senão, devolve naoRodou.
 */
export async function rodar({ origem = 'claude', so = [], onde = lugar(), commit = null, juntos = JUNTOS, esperar = false, avisa = () => {} } = {}) {
  const palavras = so.map((x) => x.toLowerCase()), todos = listar(onde.testes), lista = todos.filter((t) => !palavras.length || palavras.some((p) => (t.id + ' ' + t.nome).toLowerCase().includes(p)));
  const inicio = new Date(), r = { id: carimbo(inicio) + ' - ' + origem, origem, inicio: inicio.toISOString(), fim: null, versao: versaoDoJogo(onde), commit, so: palavras, total: lista.length, passaram: 0, falharam: 0, conferencias: 0, parada: false, naoRodou: null, testes: [] };
  const nao = (motivo) => { r.naoRodou = motivo; r.fim = new Date().toISOString(); return r; };
  if (!lista.length) return nao(palavras.length ? 'Nenhum teste com esse nome.' : 'Não achei nenhum teste nesta versão do jogo.');
  for (let avisei = false, a = andamento(); a; a = andamento()) {
    if (!esperar) return nao('Já tem uma rodada em andamento (' + ORIGENS[a.origem] + '). Espere ela terminar.');
    if (!avisei) { avisei = true; avisa('espera', null, null, a); }
    await espera(3000);
  }
  // os mais demorados primeiro: assim, com mais de um por vez, todos terminam juntos
  const antes = resultados(), fila = [...lista].sort((a, b) => ((antes[b.id] || {}).ms || 4e4) - ((antes[a.id] || {}).ms || 4e4));
  const a = { pid: process.pid, origem, desde: r.inicio, versao: r.versao, juntos, lista: lista.map((t) => t.id), agora: [], parcial: [] };
  const anota = () => { if (!pararJa) gravar(RODANDO, a); };
  pararJa = false; anota(); avisa('comeca', null, null, a);
  await Promise.all(Array.from({ length: Math.min(juntos, fila.length) }, async () => {
    for (let t = fila.shift(); t && !pararJa; t = fila.shift()) {
      const nome = t.id; a.agora.push([nome, Date.now()]); anota();
      let q = await umTeste(t, onde);
      if (!pararJa && q.situacao !== 'passou' && ABA_CAIU.test(q.detalhe)) { avisa('denovo', t, q, a); q = await umTeste(t, onde); }
      a.agora = a.agora.filter(([id]) => id !== nome);
      if (pararJa) break;
      const feito = { id: t.id, nome: t.nome, area: t.area, ...q };
      a.parcial.push(feito); r.testes.push(feito); anota(); avisa('teste', t, feito, a);
    }
  }));
  r.parada = pararJa; r.fim = new Date().toISOString();
  r.testes.sort((x, y) => a.lista.indexOf(x.id) - a.lista.indexOf(y.id));
  r.passaram = r.testes.filter((t) => t.situacao === 'passou').length; r.falharam = r.testes.length - r.passaram; r.conferencias = r.testes.reduce((s, t) => s + t.ok, 0);
  gravar(path.join(HISTORICO, r.id + '.json'), r);
  const novos = resultados();
  for (const t of r.testes) novos[t.id] = { situacao: t.situacao, ok: t.ok, falhas: t.falhas, detalhe: t.detalhe, ms: t.ms, quando: r.fim, versao: r.versao };
  gravar(RESULTADOS, novos); gravar(RODANDO, {});
  return r;
}
/** 0 = passou tudo; 1 = algum falhou; 2 = não rodou (ou foi parado no meio). */
export const codigoDeSaida = (r) => (r.naoRodou || r.parada || !r.total ? 2 : r.falharam ? 1 : 0);

// ---- o histórico -------------------------------------------------------------------------------------------------------------------------
const NOME_DA_RODADA = /^\d{4}-\d\d-\d\d \d\d-\d\d-\d\d - (botao|claude|subida)\.json$/;
export function historico(limite = 120) {
  if (!fs.existsSync(HISTORICO)) return [];
  return fs.readdirSync(HISTORICO).filter((n) => NOME_DA_RODADA.test(n)).sort().reverse().slice(0, limite).map((n) => { const { testes, ...r } = lerJson(path.join(HISTORICO, n)) || {}; return r; }).filter((r) => r.id);
}
export const rodada = (id) => (NOME_DA_RODADA.test(id + '.json') ? lerJson(path.join(HISTORICO, id + '.json')) : null);
/** A última rodada inteira (com todos os testes, até o fim). */
export const ultimaInteira = () => historico().find((r) => !r.so.length && !r.parada) || null;

// ---- a trava de subida -------------------------------------------------------------------------------------------------------------------
const JOGO = path.dirname(CASA);      // a pasta do jogo, que tem o git
function git(...args) {
  const r = spawnSync('git', args, { cwd: JOGO, env: limpo(), encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26, timeout: 3 * 60000 });      // (passou de 3 minutos, desiste: a subida para, mas nunca fica presa)
  return { ok: r.status === 0, texto: ((r.stdout || '') + (r.stderr || '')).trim() || (r.error ? 'o git não respondeu (' + r.error.message + ')' : '') };
}
/**
 * Testa exatamente a versão que vai subir: ela é separada numa pasta só dela, igual ao que o site vai receber. Assim, um arquivo esquecido fora
 * do envio, ou um conserto feito e não incluído, aparece como falha aqui, e não no celular de quem joga.
 */
export async function testarAntesDeSubir(commit, avisa) {
  const nao = (motivo) => ({ origem: 'subida', naoRodou: motivo, testes: [], so: [] }), pasta = path.join(os.tmpdir(), 'voo-livre-testes');
  if (!/^[0-9a-f]{7,64}$/i.test(commit || '')) return nao('Não entendi qual versão vai subir (' + commit + ').');
  // o que sobrou de uma rodada interrompida (só as pastas que esta trava mesma criou)
  for (const l of git('worktree', 'list', '--porcelain').texto.split('\n')) if (/^worktree .*voo-livre-testes\/versao-/.test(l)) git('worktree', 'remove', '--force', l.slice(9));
  git('worktree', 'prune');
  const separada = path.join(pasta, 'versao-' + commit.slice(0, 10) + '-' + Date.now().toString(36));
  fs.mkdirSync(pasta, { recursive: true }); if (avisa) avisa('separa');
  const saiu = git('-c', 'core.autocrlf=false', '-c', 'core.eol=lf', 'worktree', 'add', '--detach', '--force', separada, commit);      // (os arquivos como estão no repositório)
  if (!saiu.ok) return nao('Não consegui separar a versão que vai subir: ' + saiu.texto.split('\n').pop());
  try { return await rodar({ origem: 'subida', onde: { testes: path.join(separada, 'testes'), base: null }, commit, esperar: true, avisa }); } finally { git('worktree', 'remove', '--force', separada); }
}
const GANCHO = `#!/bin/sh
# Trava de subida do Voo Livre: antes de todo "git push", roda todos os testes do jogo na versão que vai subir (testes/programa).
# Se um teste falhar, ou se não der para rodar, a subida para. Instalada por: bun testes/programa/programa.js --instalar
RODAR="$(git rev-parse --show-toplevel)/testes/programa/rodar-os-testes.sh"
VERSOES=""
while read -r _ versao _ _; do
  case "$versao" in
    *[!0]*) case " $VERSOES " in *" $versao "*) ;; *) VERSOES="$VERSOES $versao" ;; esac ;;      # (só zeros: está apagando um ramo, não há o que testar)
  esac
done
[ -z "$VERSOES" ] && exit 0
if [ ! -f "$RODAR" ]; then
  echo "SUBIDA BLOQUEADA: não achei o programa dos testes ($RODAR)." >&2
  exit 1
fi
for versao in $VERSOES; do
  sh "$RODAR" --antes-de-subir "$versao" || exit 1
done
`;
function lugarDoGancho() { const r = git('rev-parse', '--git-common-dir'); return r.ok ? path.join(path.resolve(JOGO, r.texto), 'hooks', 'pre-push') : null; }
/** A trava está instalada, e é a nossa, do jeito que tem que ser? */
export function travaInstalada() { try { return fs.readFileSync(lugarDoGancho(), 'utf8').replace(/\r/g, '') === GANCHO; } catch (e) { return false; } }
/** Põe na área de trabalho o atalho que abre a janela. Ele chama o Bun, que é um programa assinado e já conhecido do Windows e do antivírus. */
export function porAtalho() {
  const q = (s) => "'" + s.replace(/'/g, "''") + "'", codigo = path.join(CASA, 'programa', 'programa.js');
  const passos = [
    `$onde = Join-Path ([Environment]::GetFolderPath('Desktop')) ${q(PROGRAMA + '.lnk')}`,
    `$a = (New-Object -ComObject WScript.Shell).CreateShortcut($onde)`,
    `$a.TargetPath = ${q(process.execPath)}`,
    `$a.Arguments = ${q('"' + codigo + '"')}`,
    `$a.WorkingDirectory = ${q(CASA)}`,
    `$a.IconLocation = ${q(path.join(CASA, 'programa', 'icone.ico'))}`,
    `$a.WindowStyle = 7`,
    `$a.Description = 'Roda todos os testes do jogo Voo Livre'`,
    `$a.Save()`,
    `$onde`,
  ];
  const r = spawnSync('powershell', ['-NoProfile', '-Command', passos.join('\n')], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
  return { ok: r.status === 0, texto: ((r.stdout || '') + (r.stderr || '')).trim() };
}
export function instalarTrava() {
  const arq = lugarDoGancho();
  if (!arq) return { ok: false, texto: 'não achei o git do jogo em ' + JOGO };
  let antes = null;
  try { antes = fs.readFileSync(arq, 'utf8'); } catch (e) { /* não tinha */ }
  if (antes && !/Trava de subida do Voo Livre/.test(antes)) return { ok: false, texto: 'já existe outro gancho em ' + arq + ', e não mexi nele' };
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  fs.writeFileSync(arq, GANCHO, { mode: 0o755 });
  return { ok: true, texto: arq };
}
