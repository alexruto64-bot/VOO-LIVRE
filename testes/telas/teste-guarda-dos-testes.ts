// NOME: Guarda dos testes: todos dizem o que conferem e não atrapalham
// O QUE CONFERE: Todo teste tem nome, explicação e motivo escritos para qualquer pessoa entender, roda sem abrir janela e sem som, não usa a pasta
//   nem os dados de ninguém, não tem espera longa no escuro e não foi desligado. Confere também se o jeito de rodar todos continua funcionando.
// DE ONDE VEM: Publicação. Pedido de 28/12/2026 ("a cada bug que der no jogo, você cria um teste novo, para nunca mais acontecer de novo").
//
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { teste, confere, RAIZ } from "./apoio/jogo.js";
import { AREAS } from "../programa/rodadas.js";

const PASTA = path.join(RAIZ, "testes/telas"), TECNICAS = /\b(rls|rpc|trigger|migration|policy|select|insert|update|jsonb|uuid|schema|ensaio|transação|localStorage|canvas|DOM|json|commit|push|deploy)\b/i;
// junta as linhas de um campo do cabeçalho (a continuação começa com // e dois espaços ou mais)
const campo = (t: string, nome: string) => { const l = t.split("\n"), i = l.findIndex((x) => x.startsWith(`// ${nome}: `)); if (i < 0) return ""; let r = l[i].slice(nome.length + 5); for (let k = i + 1; /^\/\/ {2,}\S/.test(l[k] || ""); k++) r += " " + l[k].replace(/^\/\/\s+/, ""); return r.trim(); };
await teste(async () => {
  const lista = fs.readdirSync(PASTA).filter((n) => n.endsWith(".ts"));
  confere("nenhum teste sumiu da pasta", lista.length >= 37, lista.length);      // (teste novo: suba este número)
  const nomes = new Set<string>();
  for (const n of lista) {
    const t = fs.readFileSync(path.join(PASTA, n), "utf8"), nome = campo(t, "NOME"), oque = campo(t, "O QUE CONFERE"), deonde = campo(t, "DE ONDE VEM"), ruins: string[] = [];
    if (!/^teste-[a-z0-9-]+\.ts$/.test(n)) ruins.push("nome do arquivo");
    if (nome.length < 10 || nome.length > 70) ruins.push(`NOME com ${nome.length} letras`);
    if (oque.length < 40 || oque.length > 420) ruins.push(`O QUE CONFERE com ${oque.length} letras`);
    if (!AREAS.some((a) => deonde.startsWith(a + ". "))) ruins.push("DE ONDE VEM não começa com uma área da janela: " + deonde.slice(0, 40));
    if (deonde.length < 15 || deonde.length > 220) ruins.push(`DE ONDE VEM com ${deonde.length} letras`);
    const tecnica = TECNICAS.exec([nome, oque, deonde].join(" ")); if (tecnica) ruins.push("palavra técnica no cabeçalho: " + tecnica[0]);
    if (nomes.has(nome)) ruins.push("nome repetido"); nomes.add(nome);
    if (!/await teste\(/.test(t)) ruins.push("não usa teste()");
    if (!/confere\(|olhaBotoes\(/.test(t)) ruins.push("não confere nada");
    if (n !== "teste-guarda-dos-testes.ts") {
      if (/[A-Z]:[\\/]|\/Users\/|@[\w-]+\.(com|br)/.test(t.replace(/https?:\/\/\S+/g, ""))) ruins.push("pasta, usuário ou e-mail de alguém");
      if (/github\.io|workers\.dev/.test(t.replace(/github\\\.\(io/g, ""))) ruins.push("usa o site ou o servidor de verdade");
      for (const m of t.matchAll(/espera\((\d+)\)/g)) if (+m[1] > 5000) ruins.push("espera fixa de " + m[1] + " ms");
      if (/^\s*return;\s*$/m.test(t.split("await teste(")[1] || "") && !/if \(/.test(t)) ruins.push("parece desligado");
    }
    confere(n, ruins.length === 0, ruins);
  }
  const base = fs.readFileSync(path.join(PASTA, "apoio/jogo.js"), "utf8");
  for (const x of ["--headless=new", "--mute-audio", "windowsHide: true", "--user-data-dir="]) confere(`o navegador do teste abre com ${x}`, base.includes(x));
  // o programa que roda todos: sem janela preta, e sem nada do computador de alguém (este repositório é público)
  const prog = path.join(RAIZ, "testes/programa"), motor = fs.readFileSync(path.join(prog, "rodadas.js"), "utf8"), dono = os.userInfo().username;
  confere("o programa abre cada teste sem janela preta", motor.split("spawn(").length > 1 && !/spawn(Sync)?\((?![^;]*windowsHide: true)/.test(motor));
  for (const n of ["programa.js", "rodadas.js", "tela.html", "rodar-os-testes.sh", "icone.ico", "icone.png", "capa.webp"]) confere("o programa tem " + n, fs.existsSync(path.join(prog, n)));
  for (const n of fs.readdirSync(prog).filter((x) => /\.(js|html|sh)$/.test(x))) { const x = fs.readFileSync(path.join(prog, n), "utf8"); confere(`${n}: nada do computador de alguém`, !/[A-Z]:[\\/](?!~BUN)\w|\/Users\/|@[\w-]+\.(com|br)/.test(x) && !(dono.length > 4 && x.includes(dono))); }
  // 28/12/2026: um programa do Windows montado aqui travou o computador inteiro duas vezes: o antivírus isola todo programa novo para analisar, e a
  // análise não terminou. Desde então os testes rodam só pelo código, e nada aqui monta nem abre um .exe da pasta
  const exes = [...fs.readdirSync(path.join(RAIZ, "testes")), ...fs.readdirSync(prog)].filter((x) => /\.(exe|com|bat|cmd|vbs|scr)$/i.test(x)); confere("não existe programa do Windows junto dos testes", exes.length === 0, exes);
  for (const n of [...fs.readdirSync(prog).filter((x) => /\.(js|sh)$/.test(x)).map((x) => path.join(prog, x)), path.join(RAIZ, "testes/rodar.js")]) confere(`${path.basename(n)}: não monta nem abre programa .exe da pasta`, !/--compile|Testes Voo Livre\.exe/.test(fs.readFileSync(n, "utf8")));
  confere("o normal é um teste por vez, para não pesar o computador", /const JUNTOS = 1\b/.test(motor));
  confere("o que é só deste computador e o histórico ficam fora do repositório", ["*.exe", "historico/", "onde.json"].every((x) => fs.readFileSync(path.join(RAIZ, "testes/.gitignore"), "utf8").split(/\r?\n/).includes(x)));
}, 1);
