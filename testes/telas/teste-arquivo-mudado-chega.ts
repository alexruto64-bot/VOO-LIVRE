// NOME: Versão nova: o arquivo que mudou chega a quem já tem o jogo
// O QUE CONFERE: O aparelho guarda os arquivos do jogo pelo endereço. Compara com a versão que está no ar: todo arquivo que mudou tem que ter
//   endereço novo (senão, quem já tem o jogo continua com o antigo), com o mesmo número em todas as páginas, e o número da capa também muda.
// DE ONDE VEM: Publicação. 28/12/2026: é o esquecimento mais fácil de acontecer ao publicar, e ninguém percebe olhando o jogo no computador.
//
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { teste, confere, diz, ler, onde, RAIZ, BASE } from "./apoio/jogo.js";

const env: any = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
const pasta = [RAIZ, BASE].find((d) => fs.existsSync(path.join(d, ".git"))) || RAIZ;
const git = (...a: string[]) => { const r = spawnSync("git", ["-C", pasta, ...a], { env, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 }); return r.status === 0 ? r.stdout : ""; };
const TEXTO = /\.(html|js|css|json|md|txt|webmanifest|svg)$/;
// a assinatura que o repositório dá a um arquivo (com o fim de linha dele)
const assina = (rel: string) => { let b = fs.readFileSync(onde(rel)); if (TEXTO.test(rel)) b = Buffer.from(b.toString("utf8").replace(/\r\n/g, "\n")); return createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex"); };
// a página, o manifesto e o próprio guardador vêm sempre da internet; o servidor, os testes e o leia-me não vão para o aparelho
const SEMPRE_NOVO = /^(index\.html|ajustes\.html|manifest\.webmanifest|sw\.js|README\.md|\.[\w.]+|servidor\/.*|testes\/.*)$/;
await teste(async () => {
  const noAr = new Map(git("ls-tree", "-r", "origin/main").split("\n").filter(Boolean).map((l) => { const [dados, nome] = l.split("\t"); return [nome, dados.split(" ")[2]] as [string, string]; }));
  // o número de cada arquivo (nome?v=número), em todas as páginas e códigos do jogo
  const PAGINAS = ["index.html", "ajustes.html", "hangar.js", "hangar3d.js", "tour.js", "armas3d.js", "trem.js", "economia.js", "valores.js", "sw.js"].filter((a) => fs.existsSync(onde(a)));
  const numeros = (texto: string) => [...texto.matchAll(/([\w.-]+\.(?:js|css))\?v=([\w.]+)/g)].map((m) => [m[1], m[2]]), agora: Record<string, Set<string>> = {};
  for (const a of PAGINAS) for (const [nome, v] of numeros(ler(a))) (agora[nome] = agora[nome] || new Set()).add(v);
  for (const nome in agora) confere(`${nome}: o mesmo número em todas as páginas`, agora[nome].size === 1, [...agora[nome]]);
  confere("os códigos do jogo têm número no endereço", ["valores.js", "economia.js", "hangar.js", "hangar.css"].every((a) => agora[a]), Object.keys(agora));
  if (!noAr.size) return diz("aqui não dá para ver a versão que está no ar: comparei só os números entre si");
  const paginaNoAr = git("show", "origin/main:index.html"), antes = Object.fromEntries(numeros(paginaNoAr)), guardador = (t: string) => (t.match(/const ARQUIVOS = '([^']+)'/) || [])[1];
  const tudoNovo = guardador(git("show", "origin/main:sw.js")) !== guardador(ler("sw.js"));      // (trocou o nome do depósito: o aparelho baixa tudo de novo)
  const mudou = [...noAr].filter(([nome, sinal]) => fs.existsSync(onde(nome)) && assina(nome) !== sinal).map(([nome]) => nome), presos: string[] = [];
  for (const nome of mudou) { const curto = path.basename(nome), v = agora[curto] && [...agora[curto]][0]; if (!SEMPRE_NOVO.test(nome) && !tudoNovo && !(v && v !== antes[curto])) presos.push(nome); }
  diz(`mudaram ${mudou.length} arquivos que já existiam no ar`);
  confere("todo arquivo que mudou tem endereço novo", presos.length === 0, presos);
  const capa = (t: string) => (t.match(/Versão (\d+\.\d+)/) || [])[1], doJogo = mudou.filter((n) => !/^(README\.md|servidor\/|testes\/|\.)/.test(n));
  confere("a capa diz uma versão", !!capa(ler("index.html")), capa(ler("index.html")));
  confere("mudou o jogo, mudou o número da capa", !doJogo.length || capa(ler("index.html")) !== capa(paginaNoAr), [capa(paginaNoAr), capa(ler("index.html")), doJogo.slice(0, 5)]);
}, 1);
