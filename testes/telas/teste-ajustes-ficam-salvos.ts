// NOME: Tabela de ajustes: o número mudado fica salvo e vale no jogo
// O QUE CONFERE: Muda números na tabela (um no mata-mata, outro só no nível 3 da sobrevivência), recarrega a página e confere se continuam lá,
//   se o jogo usa cada um só no lugar dele, se tudo continua depois de atualizar, e se "voltar ao padrão" volta.
// DE ONDE VEM: Tabela de ajustes. Pergunta de 26/12/2026 ("as configurações que eu escolho na tabela ficam salvas, mesmo que eu atualize a página?").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ caminho: "/ajustes.html#equipe" });
  const abre = async (hash: string, categoria: string) => {
    await p.roda(`location.hash = '${hash}'; return 1`); await p.ate(`document.querySelector('#categorias [data-categoria="${categoria}"]')`, 20);
    await p.roda(`document.querySelector('#categorias [data-categoria="${categoria}"]').click(); return 1`);
  };
  // escreve num campo do jeito que uma pessoa escreve
  const escreve = async (id: string, texto: string) => { await p.roda(`const e = document.getElementById('${id}'); e.scrollIntoView({ block: 'center' }); e.focus(); e.select(); return 1`); await p.envia("Input.insertText", { text: texto }); await p.roda("document.activeElement.blur(); return 1"); };
  const le = (id: string) => p.roda(`return document.getElementById('${id}').value`);
  confere("a tabela abriu", await p.ate("document.querySelectorAll('.linha input').length > 3", 30));
  await abre("equipe", "flares"); await escreve("flaresQtd", "3"); await escreve("flaresVolta", "22,5");
  await abre("sobrevivencia/3", "flares"); await escreve("flaresQtd", "5");
  confere("avisa que ficou guardado", /guardad/.test(await p.roda("return document.getElementById('estado').textContent")));
  await escreve("flaresQtd", "99"); confere("número fora do limite volta para o limite", await le("flaresQtd") === "20", await le("flaresQtd")); await escreve("flaresQtd", "5");
  // recarregou a página: continua
  await p.abre("/ajustes.html#equipe"); await p.envia("Page.reload"); await p.ate("document.querySelectorAll('.linha input').length > 3", 30);
  await abre("equipe", "flares"); confere("mata-mata: os dois números continuam", await le("flaresQtd") === "3" && await le("flaresVolta") === "22,5", [await le("flaresQtd"), await le("flaresVolta")]);
  await abre("sobrevivencia/3", "flares"); confere("nível 3: o número continua", await le("flaresQtd") === "5", await le("flaresQtd"));
  await abre("sobrevivencia/2", "flares"); confere("nível 2 não mudou", await le("flaresQtd") === "2", await le("flaresQtd"));
  // no jogo
  await p.abre("/"); await p.pronto(); await p.menu();
  confere("decolou no mata-mata", await p.voa({ modo: "equipe", cenario: "litoral" }));
  const mm = await p.roda("const x = __vooTeste.armas({}); return [x.flares, x.maxFlares]"); confere("no mata-mata o caça sai com 3 flares", mm.join() === "3,3", mm);
  confere("decolou na sobrevivência", await p.voa({ modo: "sobrevivencia", cenario: "litoral" }));
  const s1 = await p.roda("const x = __vooTeste.armas({}); return [x.flares, x.maxFlares]"); confere("no nível 1 da sobrevivência continuam 2", s1.join() === "2,2", s1);
  await p.envia("Page.reload"); await p.pronto(); await p.menu();      // atualizou a página do jogo
  const d = await p.roda("return [VOO_TABELA.valores('equipe', 1).flaresQtd, VOO_TABELA.valores('sobrevivencia', 3).flaresQtd, VOO_TABELA.valores('sobrevivencia', 1).flaresQtd]"); confere("depois de atualizar a página do jogo, os números continuam", d.join() === "3,5,2", d);
  // voltar ao padrão
  await p.abre("/ajustes.html#equipe"); await p.ate("document.querySelectorAll('.linha input').length > 3", 30); await abre("equipe", "flares");
  await p.roda("document.getElementById('flaresQtd').closest('.linha').querySelector('.desfazer').click(); return 1");
  confere('"voltar ao padrão" volta só aquele número', await le("flaresQtd") === "2" && await le("flaresVolta") === "22,5", [await le("flaresQtd"), await le("flaresVolta")]);
}, 3);
