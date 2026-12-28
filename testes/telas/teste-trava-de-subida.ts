// NOME: Trava de subida: com um teste falhando, nada vai para o ar
// O QUE CONFERE: Num jogo de mentira, com um site de mentira: com tudo certo a versão sobe. Com um teste falhando, com um conserto feito e não
//   incluído, com um arquivo esquecido ou sem teste nenhum, a subida para e o site fica como estava. Um programa .exe na
//   pasta nunca é aberto. Confere também a janela: mostra os testes, roda pelo botão e guarda no histórico.
// DE ONDE VEM: Publicação. Pedido de 28/12/2026 ("roda sempre antes de subir uma atualização, obrigatoriamente", e "eu também consigo clicar").
//
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { teste, confere, espera, PASTA, RAIZ } from "./apoio/jogo.js";

const AQUI = path.join(PASTA, "jogo de mentira " + Date.now().toString(36)), JOGO = path.join(AQUI, "jogo"), SITE = path.join(AQUI, "site");
const env: any = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|VOO_)/.test(k)));
const roda = (cmd: string, ...args: string[]) => { const r = spawnSync(cmd, args, { cwd: JOGO, env, encoding: "utf8", windowsHide: true }); return { codigo: r.status, texto: (r.stdout || "") + (r.stderr || "") }; };
const git = (...a: string[]) => roda("git", "-c", "user.name=Teste", "-c", "user.email=teste@localhost", "-c", "core.autocrlf=false", ...a);
const poe = (rel: string, texto: string) => { const a = path.join(JOGO, rel); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, texto); };
const noSite = () => spawnSync("git", ["-C", SITE, "log", "-1", "--format=%s"], { env, encoding: "utf8", windowsHide: true }).stdout.trim();
const guarda = (nome: string) => { git("add", "-A"); return git("commit", "-m", nome).codigo === 0; };
// um teste de mentira, com o mesmo começo dos de verdade: passa só se o arquivo dele diz "certo"
const deMentira = (nome: string, arq: string) => `// NOME: Teste de mentira ${nome}\n// O QUE CONFERE: Se o arquivo ${arq} está certo.\n// DE ONDE VEM: Publicação. Só para o teste da trava.\n//\nimport fs from "node:fs";\nconst arq = new URL("../../${arq}", import.meta.url), t = fs.existsSync(arq) ? fs.readFileSync(arq, "utf8").trim() : "não existe";\nconsole.log(t === "certo" ? "RESULTADO: tudo ok (1 conferências)" : "RESULTADO: 1 falha(s) de 1\\n- " + t);\nprocess.exit(t === "certo" ? 0 : 1);\n`;

await teste(async () => {
  // (se uma rodada anterior parou no meio, o jogo de mentira dela ficou aqui: esta pasta é só deste teste)
  for (const n of fs.readdirSync(PASTA)) if (n.startsWith("jogo de mentira ")) fs.rmSync(path.join(PASTA, n), { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  // o jogo de mentira, com o programa de testes de verdade, e um site vazio
  fs.mkdirSync(JOGO, { recursive: true });
  fs.cpSync(path.join(RAIZ, "testes/programa"), path.join(JOGO, "testes/programa"), { recursive: true });
  poe("index.html", '<p class="capa-versao">Versão 1.0</p>'); poe("um.txt", "certo"); poe("dois.txt", "certo"); poe(".gitignore", "*.exe\nhistorico/\n");
  poe("testes/telas/teste-um.ts", deMentira("um", "um.txt")); poe("testes/telas/teste-dois.ts", deMentira("dois", "dois.txt"));
  spawnSync("git", ["init", "-q", "--bare", "-b", "main", SITE], { env, windowsHide: true }); git("init", "-q", "-b", "main"); git("remote", "add", "origin", SITE);
  const inst = roda(process.execPath, "testes/programa/programa.js", "--instalar"); confere("a trava foi instalada", inst.codigo === 0 && fs.existsSync(path.join(JOGO, ".git/hooks/pre-push")), inst.texto);
  const sobe = (nome: string) => { confere(`${nome}: guardou a versão`, guarda(nome)); return git("push", "-q", "origin", "main"); };

  let r = sobe("tudo certo"); confere("com tudo certo, a versão sobe", r.codigo === 0 && noSite() === "tudo certo" && /PODE SUBIR/.test(r.texto), r.texto);
  poe("um.txt", "quebrado"); r = sobe("com erro"); confere("com um teste falhando, a subida para", r.codigo !== 0 && /SUBIDA BLOQUEADA/.test(r.texto) && /quebrado/.test(r.texto), r.texto); confere("e o site fica como estava", noSite() === "tudo certo", noSite());
  poe("um.txt", "certo"); r = git("push", "-q", "origin", "main"); confere("consertar e não incluir na versão não engana a trava", r.codigo !== 0 && noSite() === "tudo certo", r.texto);
  r = sobe("consertado"); confere("consertado e incluído, sobe", r.codigo === 0 && noSite() === "consertado", r.texto);
  poe("tres.txt", "certo"); poe("testes/telas/teste-tres.ts", deMentira("três", "tres.txt")); poe(".git/info/exclude", "tres.txt\n"); r = sobe("faltou um arquivo"); confere("com um arquivo esquecido fora da versão, a subida para", r.codigo !== 0 && noSite() === "consertado", r.texto);
  poe(".git/info/exclude", ""); r = sobe("arquivo incluído"); confere("com o arquivo incluído, sobe", r.codigo === 0 && noSite() === "arquivo incluído", r.texto);
  // 28/12/2026: abrir um .exe recém-montado travou o computador. Aqui, um de mentira (só texto) que deixa um rastro se alguém tentar abrir
  poe("testes/Testes Voo Livre.exe", '#!/bin/sh\necho abriu > "$(dirname "$0")/abriu.txt"\nexit 0\n'); poe("um.txt", "quebrado de novo"); r = sobe("com erro e um programa na pasta"); confere("com um programa .exe na pasta, os testes rodam pelo código e param a subida", r.codigo !== 0 && /quebrado de novo/.test(r.texto) && noSite() === "arquivo incluído", r.texto);
  poe("um.txt", "certo"); r = sobe("certo e um programa na pasta"); confere("e com tudo certo a versão sobe", r.codigo === 0 && noSite() === "certo e um programa na pasta", r.texto);
  confere("o programa .exe da pasta nunca é aberto", !fs.existsSync(path.join(JOGO, "testes/abriu.txt")));
  for (const n of ["um", "dois", "tres"]) git("rm", "-q", `testes/telas/teste-${n}.ts`);
  r = sobe("sem teste nenhum"); confere("uma versão sem nenhum teste não sobe", r.codigo !== 0 && noSite() === "certo e um programa na pasta", r.texto);
  confere("não sobra pasta separada no fim", git("worktree", "list").texto.trim().split("\n").length === 1, git("worktree", "list").texto);

  // a janela, sem abrir nada na tela
  poe("testes/telas/teste-um.ts", deMentira("um", "um.txt")); poe("testes/telas/teste-dois.ts", deMentira("dois", "dois.txt")); poe("dois.txt", "deu errado");
  // (o atalho abre assim: o primeiro passa a vez para outro, que fica escondido, e fecha na hora. Aqui o endereço da janela vai para um arquivo)
  const recado = path.join(AQUI, "endereço da janela.txt"), t0 = Date.now(), abriu = spawnSync(process.execPath, ["testes/programa/programa.js"], { cwd: JOGO, env: { ...env, VOO_TESTES_SEM_JANELA: recado }, encoding: "utf8", windowsHide: true, timeout: 8000 });
  confere("quem abriu a janela fecha na hora, e não fica uma tela preta parada", abriu.status === 0 && Date.now() - t0 < 6000, [abriu.status, Date.now() - t0]);
  for (let k = 0; k < 100 && !fs.existsSync(recado); k++) await espera(100);
  const base = fs.existsSync(recado) ? fs.readFileSync(recado, "utf8").trim() : "http://127.0.0.1:9/?s=", respira = () => fetch(base).then(() => true, () => false), api = async (rota: string, corpo?: any) => (await fetch(base.replace("/?", rota + (rota.includes("?") ? "&" : "?")), corpo ? { method: "POST", body: JSON.stringify(corpo) } : {})).json();
  confere("a janela abre com o botão de rodar todos", /Rodar todos os testes/.test(await (await fetch(base)).text()));
  confere("sem a senha do endereço ninguém entra", (await fetch(base.split("?")[0])).status === 403);
  let e = await api("/api/estado"); confere("a janela mostra os testes, a versão e a trava ligada", e.testes.length === 2 && e.versao === "1.0" && e.trava === true, e);
  await api("/api/rodar", {}); for (let k = 0; k < 150; k++) { await espera(200); e = await api("/api/estado"); if (!e.rodando && e.ultima && e.ultima.origem === "botao") break; }
  confere("pelo botão, rodou os dois e mostrou o que falhou", e.ultima && e.ultima.total === 2 && e.ultima.passaram === 1 && e.resultados["teste-dois"].detalhe.includes("deu errado"), e.ultima);
  const h = await api("/api/historico"), quem = h.map((x: any) => x.origem); confere("o histórico guardou a do botão e as de antes de subir", quem[0] === "botao" && quem.filter((x: string) => x === "subida").length >= 7, quem);
  await api("/api/fechar"); await espera(4500); let vivo = true; for (let k = 0; k < 3 && vivo; k++) { await espera(1500); vivo = await respira(); }
  confere("fechou a janela, o programa escondido fecha também", !vivo);
  fs.rmSync(AQUI, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });      // apaga o jogo e o site de mentira que este teste criou
}, 4);
