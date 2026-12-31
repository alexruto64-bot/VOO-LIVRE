// NOME: Quem já joga: recebe a versão nova e não perde nada
// O QUE CONFERE: Abre num celular de mentira a versão que está no ar hoje, guarda o jogo inteiro nele e põe um jogador com moedas, caças,
//   melhorias, pintura, peças, caixas, missões e ajustes. Depois publica a versão nova e toca em "Atualizar versão": ela entra, nada do jogador
//   some, os arquivos velhos saem do aparelho, o jogo voa e os números mudados na tabela antiga não valem mais.
// DE ONDE VEM: O jogo inteiro. 28/12/2026: a atualização só era conferida com uma versão de mentira. Agora é com a que está no ar de verdade. A tabela saiu em 31/12/2026.
//
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { teste, confere, diz, abreJogo, ligaServidor, onde, PASTA, RAIZ, BASE } from "./apoio/jogo.js";

// no computador de testes o guardador de arquivos só liga com ?sw=1 no endereço; no site ele está sempre ligado
const LIGA = "try { if (!location.search.includes('sw')) history.replaceState(null, '', location.pathname + '?sw=1'); } catch (e) {}";
const env: any = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), pasta = [RAIZ, BASE].find((d) => fs.existsSync(path.join(d, ".git"))) || RAIZ;
const git = (...a: string[]): Buffer => { const r = spawnSync("git", ["-C", pasta, ...a], { env, windowsHide: true, maxBuffer: 1 << 28 }); return r.status === 0 ? r.stdout : Buffer.alloc(0); };
const TEXTO = /\.(html|js|css|json|md|txt|webmanifest|svg)$/;
const assina = (rel: string) => { let b = fs.readFileSync(onde(rel)); if (TEXTO.test(rel)) b = Buffer.from(b.toString("utf8").replace(/\r\n/g, "\n")); return createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex"); };
const versao = (t: string) => (t.match(/Versão (\d+\.\d+)/) || [])[1];

// o jogador, do jeito que a versão 11.0 guarda no aparelho
const caca = (k: number, pintura: string) => ({ motor: k, asas: 1, casco: 2, canhao: k, radar: 0, pintura });
const JOGADOR = {
  "voo-perfil": { v: 1, id: null, nome: "Falcão", foto: "tigre", moedas: 52340, xp: 61000, cacas: { f16: caca(3, "noite"), viper: caca(5, "original") }, meta: "f18", pecas: { f18: 47, f22: 12 }, caixas: { comum: 2, rara: 1, lendaria: 1 }, semExtra: { comum: 3, rara: 0, lendaria: 0 }, pinturas: ["original", "noite"], fotos: ["tigre"], numeros: { partidas: 41, vitorias: 22, abates: 187, ases: 3, missoes: 6, melhorNivel: 9, melhorPontos: 5120, tempo: 14000 }, criado: 1798000000000, mudado: 1798400000000 },
  "voo-config": { controle: "pro", inverter: true, volume: 40 }, "voo-missoes": { 1: { estrelas: 3 }, 2: { estrelas: 2 } }, "voo-ajustes": { equipe: { 1: { flaresQtd: 9 } } }, "voo-livre-pref": { cenario: "cidade", ceu: "dia", modo: "equipe", caca: "viper" }, "voo-ajuda": "9", "voo-nome": "Falcão",
};
const guardado = (texto: string) => { const x = JSON.parse(texto); return { nome: x.nome, foto: x.foto, cacas: Object.fromEntries(Object.entries(x.cacas).map(([id, c]: any) => [id, [c.motor, c.asas, c.casco, c.canhao, c.radar, c.pintura].join()])), meta: x.meta, pecas: x.pecas, pinturas: x.pinturas, abates: x.numeros.abates, partidas: x.numeros.partidas }; };

await teste(async () => {
  const noAr = git("ls-tree", "-r", "origin/main").toString("utf8").split("\n").filter(Boolean).map((l) => { const [dados, nome] = l.split("\t"); return [nome, dados.split(" ")[2]]; });
  if (!noAr.length) { confere("aqui não dá para ver a versão que está no ar (sem ligação com o repositório)", true); return; }
  // o site como está hoje: só os arquivos que mudaram ou saíram precisam vir da versão que está no ar
  const srv = await ligaServidor(), hoje: Record<string, string> = {}, daNova: Record<string, string> = {};
  for (const [nome, sinal] of noAr) {
    if (/^(testes|servidor)\/|^README|^\./.test(nome) || (fs.existsSync(onde(nome)) && assina(nome) === sinal)) continue;
    const a = path.join(PASTA, "no ar", nome); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, git("show", "origin/main:" + nome)); hoje["/" + nome] = a;
  }
  const nova = versao(fs.readFileSync(onde("index.html"), "utf8")), velha = hoje["/index.html"] ? versao(fs.readFileSync(hoje["/index.html"], "utf8")) : nova;
  for (const k in hoje) { if (srv.trocas[k]) daNova[k] = srv.trocas[k]; srv.trocas[k] = hoje[k]; }
  diz(`da ${velha}, que está no ar, para a ${nova}: ${Object.keys(hoje).length} arquivos diferentes`);

  // quem já joga, com o jogo inteiro guardado no aparelho
  const p = await abreJogo({ nome: "quem já joga", antes: LIGA, perfil: null, guardado: JOGADOR, naCapa: true });
  await p.roda("await navigator.serviceWorker.ready; return 1");
  confere("começa com a versão que está no ar", (await p.roda("return document.querySelector('.capa-versao').textContent")).includes(velha));
  await p.roda("document.getElementById('baixar').click(); return 1");
  const baixou = await p.ate("/^(Pronto|Não deu)/.test(document.getElementById('offline-texto').textContent) && document.getElementById('offline-texto').textContent", 90);
  confere("guardou no aparelho a versão que está no ar", /^Pronto/.test(baixou || ""), baixou);
  await p.roda("document.getElementById('capa').click(); return 1"); await p.ate("document.getElementById('capa').hidden", 10); await p.espera(600);
  const antes = await p.roda("return JSON.stringify(__vooTeste.hangar.perfil)"), moedas = JSON.parse(antes).moedas;
  confere("o jogador está lá, com a pintura", moedas >= 52340 && JSON.parse(antes).cacas.viper.motor === 5 && JSON.parse(antes).cacas.f16.pintura === JOGADOR["voo-perfil"].cacas.f16.pintura, antes);

  // sai a versão nova, e a pessoa toca em "Atualizar versão"
  for (const k in hoje) { if (daNova[k]) srv.trocas[k] = daNova[k]; else srv.trocas[k] = path.join(BASE, k); }
  await p.roda("document.getElementById('atualizar').click(); return 1");
  if (nova !== velha) confere(`a ${nova} entrou pelo botão`, await p.ate(`window.__voo && window.__vooTeste && document.readyState === 'complete' && document.querySelector('.capa-versao').textContent.includes('${nova}')`, 60), await p.roda("return document.querySelector('.capa-versao').textContent"));
  await p.pronto();
  // (o que o jogo novo carregou, e não só o que está salvo: o salvo só muda na partida ou na compra seguinte)
  const agora = await p.roda("return JSON.stringify(__vooTeste.hangar.perfil)"), a = guardado(antes), b = guardado(agora);
  for (const k of Object.keys(a) as (keyof typeof a)[]) confere(`continua igual: ${k}`, JSON.stringify(a[k]) === JSON.stringify(b[k]), [a[k], b[k]]);
  confere("nenhuma moeda sumiu", JSON.parse(agora).moedas >= moedas, [moedas, JSON.parse(agora).moedas]);
  const cx = (t: string) => Object.values(JSON.parse(t).caixas).map(Number); confere("nenhuma caixa sumiu", cx(agora).every((n, k) => n >= cx(antes)[k]), [cx(antes), cx(agora)]);
  confere("as missões, o jeito de pilotar e o resto do que ele guardava continuam no aparelho", await p.roda(`const l = (k) => JSON.parse(localStorage.getItem(k)); return l('voo-ajustes').equipe[1].flaresQtd === 9 && l('voo-missoes')[1].estrelas === 3 && l('voo-config').inverter === true && l('voo-config').controle === 'pro'`),
    await p.roda("return ['voo-ajustes', 'voo-missoes', 'voo-config'].map((k) => localStorage.getItem(k))"));

  // chega ao menu (se a versão nova tiver uma história que ele ainda não viu, ela aparece uma vez)
  await p.roda("const c = document.getElementById('capa'); if (!c.hidden) c.click(); return 1");
  if (await p.ate("['menu', 'historia'].includes(__vooTeste.tela())", 20) && await p.roda("return __vooTeste.tela() === 'historia'")) { diz("viu a história da versão nova"); await p.foto("historia"); await p.roda("__vooTeste.hangar.perfil.historia = 1; __vooTeste.mostrar('menu'); return 1"); }
  confere("chega ao menu", await p.ate("__vooTeste.tela() === 'menu'", 15)); await p.menu();
  // o que o aparelho guarda agora: só o que a versão nova usa
  const SOBRA = `(async () => { const usa = new Set(__vooTeste.arquivos().map((u) => new URL(u, location.href).href)); return (await (await caches.open('voo-arquivos-1')).keys()).map((r) => r.url).filter((u) => u.startsWith(location.origin) && !usa.has(u) && !/\\/(index\\.html)?(\\?sw=1)?$/.test(u)).map((u) => u.replace(location.origin, '')); })()`;
  await p.ate(`${SOBRA}.then((l) => l.length === 0)`, 25);
  const sobra = await p.roda(`return await ${SOBRA}`); confere("os arquivos velhos saíram do aparelho", sobra.length === 0, sobra);
  confere("e o jogo novo voa com o caça dele", await p.voa({ modo: "equipe", cenario: "cidade", caca: "viper" }));
  const flares = await p.roda("return __vooTeste.armas({}).maxFlares"); confere("os números que ele mudou na tabela antiga não valem mais", flares === 2, flares);
}, 1);
