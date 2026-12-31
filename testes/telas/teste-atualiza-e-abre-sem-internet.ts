// NOME: Atualização e sem internet: versão nova chega, e o jogo abre desligado
// O QUE CONFERE: Guarda o jogo no aparelho ("Baixar tudo"), publica uma versão nova de mentira e toca em "Atualizar versão": ela tem que entrar,
//   as cópias velhas têm que sair e o jogador tem que continuar com o que tinha. Depois desliga a internet: o jogo abre, mostra os caças e voa, também nas montanhas.
// DE ONDE VEM: O jogo inteiro. 26/12/2026: a versão nova demorava para chegar no app; e o jogo tem que abrir sem internet. 30/12/2026: o mapa das montanhas sumia do aparelho a cada abertura.
//
import fs from "node:fs";
import path from "node:path";
import { teste, confere, abreJogo, ligaServidor, espera, ler, PASTA } from "./apoio/jogo.js";

// no computador de testes o guardador de arquivos só liga com ?sw=1 no endereço; no site ele está sempre ligado
const LIGA = "try { if (!location.search.includes('sw')) history.replaceState(null, '', location.pathname + '?sw=1'); } catch (e) {}";
const VELHAS = ["/valores.js?v=1.0", "/hangar.js?v=1.0", "/modelos/f16_9.glb", "/modelos/f14_9.jpg", "/modelos/viper_91_peq.glb", "/texturas/fotos.webp", "/texturas/hangar.webp", "/radio/vozes_1.bin", "/cenarios/montanhas/mata.js?v=1.0", "/cenarios/montanhas/mata.bin?v=1.0"];
await teste(async () => {
  const srv = await ligaServidor();
  const p = await abreJogo({ antes: LIGA, perfil: { moedas: 777, cacas: { f16: {}, f5: {} } } });
  await p.roda("await navigator.serviceWorker.ready; return 1");
  // cópias que uma versão antiga teria deixado
  await p.roda(`const c = await caches.open('voo-arquivos-1'); for (const u of ${JSON.stringify(VELHAS)}) await c.put(u, new Response('velho')); return 1`);
  await p.roda("document.getElementById('baixar').click(); return 1");
  const baixou = await p.ate("/^(Pronto|Não deu)/.test(document.getElementById('offline-texto').textContent) && document.getElementById('offline-texto').textContent", 90);
  confere('"Baixar tudo" guardou o jogo inteiro', /^Pronto/.test(baixou || ""), baixou);
  // versão nova no site
  const pagina = path.join(PASTA, "nova.html"), atual = /Versão (\d+(?:\.\d+)*)/.exec(ler("index.html"))![1];
  fs.writeFileSync(pagina, ler("index.html").replaceAll("Versão " + atual, "Versão 99.7")); srv.trocas["/index.html"] = pagina;
  confere("sem mexer em nada, ainda está na versão de antes", await p.roda("return document.querySelector('.capa-versao').textContent.includes('" + atual + "')"));
  await p.roda("document.getElementById('atualizar').click(); return 1");
  confere("o botão trouxe a versão nova", await p.ate("window.__voo && document.readyState === 'complete' && document.querySelector('.capa-versao').textContent.includes('99.7')", 40));
  await p.pronto(); await p.menu();
  confere("as cópias velhas saíram do aparelho", await p.ate(`(async () => { const l = (await (await caches.open('voo-arquivos-1')).keys()).map((r) => r.url.replace(location.origin, '')); return !${JSON.stringify(VELHAS)}.some((u) => l.includes(u)); })()`, 20),
    await p.roda(`const l = (await (await caches.open('voo-arquivos-1')).keys()).map((r) => r.url.replace(location.origin, '')); return ${JSON.stringify(VELHAS)}.filter((u) => l.includes(u))`));
  const q = await p.roda("const x = JSON.parse(localStorage.getItem('voo-perfil')); return [x.moedas, Object.keys(x.cacas).sort().join()]"); confere("o jogador continua com o que tinha", q[0] >= 777 && q[1] === "f16,f5", q);
  confere("e o jogo continua todo guardado", await p.ate("/^Pronto/.test(document.getElementById('offline-texto').textContent)", 30), await p.roda("return document.getElementById('offline-texto').textContent"));
  // sem internet
  srv.servidor.closeAllConnections(); srv.servidor.close(); await espera(200);
  const morto = await fetch(srv.endereco.replace("localhost", "127.0.0.1")).then(() => false, () => true); confere("a internet está desligada", morto);
  p.semConferirErros = true;      // sem internet, pedir o servidor das salas dá erro mesmo
  await p.abre("/"); confere("o jogo abre sem internet", await p.pronto()); confere("chega ao menu", await p.menu());
  const cacas = await p.roda("return __vooTeste.hangar.LISTA"), faltou: string[] = [];
  for (const c of cacas) { await p.roda(`__vooTeste.hangar.verCaca('${c}'); return 1`); if (!await p.ate(`__vooTeste.hangar.exposto() === '${c}'`, 12)) faltou.push(c); }
  confere(`os ${cacas.length} caças aparecem no hangar`, cacas.length === 13 && faltou.length === 0, faltou);
  const fotos = await p.roda("return await Promise.all([...new Set([...document.querySelectorAll('.foto')].map((e) => (getComputedStyle(e).backgroundImage.match(/url\\(\"([^\"]+)\"/) || [])[1]).filter(Boolean))].map((u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth); i.onerror = () => ok(0); i.src = u; })))");
  confere("as fotos de perfil aparecem", fotos.length > 0 && fotos.every((x: number) => x > 0), fotos);
  confere("e dá para voar", await p.voa({ modo: "sobrevivencia", cenario: "cidade", ceu: "noite" }));
  confere("e nas montanhas também, que só carregam quando alguém escolhe", await p.voa({ modo: "livre", cenario: "montanhas" }));
}, 4);
