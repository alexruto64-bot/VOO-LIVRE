// NOME: Online: quem está na versão antiga é avisado para atualizar
// O QUE CONFERE: Um celular com o jogo de antes tenta criar uma sala e tenta entrar na de outra pessoa. Nas duas vezes ele não entra e lê que saiu
//   uma versão nova, em vez de voar com regras diferentes das dos outros. O celular com o jogo de hoje cria a sala normalmente.
// DE ONDE VEM: Jogar online. 28/12/2026: o míssil do online passou a travar a outra distância; quem não atualizasse teria vantagem.
//
import fs from "node:fs";
import path from "node:path";
import { teste, confere, ler, onde, ligaServidor, PASTA } from "./apoio/jogo.js";
import { jogador } from "./apoio/sala.js";

await teste(async () => {
  const pagina = ler("index.html"), NUMERO = /const PROTOCOLO = (\d+);/, aqui = +(pagina.match(NUMERO) || [])[1], la = +(ler("servidor/salas.js").match(NUMERO) || [])[1];
  confere("o jogo e as salas têm o mesmo número", aqui > 0 && aqui === la, [aqui, la]);
  // o jogo de antes: a mesma página, com o número anterior
  const velha = path.join(PASTA, "de antes.html"); fs.mkdirSync(PASTA, { recursive: true }); fs.writeFileSync(velha, pagina.replace(NUMERO, `const PROTOCOLO = ${aqui - 1};`));
  const srv = await ligaServidor(); srv.trocas["/index.html"] = velha; const antigo: any = await jogador("Antigo"); await antigo.online();
  confere("o celular antigo está mesmo com o jogo de antes", await antigo.roda(`return (await (await fetch('/index.html')).text()).includes('const PROTOCOLO = ${aqui - 1};')`));
  srv.trocas["/index.html"] = onde("index.html");
  const novo: any = await jogador("Novo"), codigo = await novo.cria();
  confere("o de hoje cria a sala", /^[A-Z0-9]{4}$/.test(codigo), codigo);

  const aviso = () => antigo.ate("/versão nova/.test(document.getElementById('online').textContent) && document.getElementById('sala').hidden", 15), texto = () => antigo.roda("return document.getElementById('online').innerText.slice(0, 300)");
  await antigo.entra(codigo); confere("o antigo não entra na sala dos outros, e lê por quê", await aviso(), await texto()); await antigo.foto("aviso");
  confere("ninguém a mais na sala", srv.salas.get(codigo).gente.size === 1, srv.salas.get(codigo).gente.size);
  await antigo.roda("document.getElementById('on-criar').click(); return 1"); await antigo.espera(1500);
  confere("e não cria uma sala com as regras velhas", await aviso() && srv.salas.size === 1, [srv.salas.size, await texto()]);
}, 1);
