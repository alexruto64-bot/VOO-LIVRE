// NOME: Fotos de perfil: as mesmas 20 de sempre, e nenhum arquivo faltando
// O QUE CONFERE: As 20 fotos de personagem continuam iguais às escolhidas, cada uma no seu lugar, e cada caça tem a dele. Também confere se todos
//   os arquivos que o jogo pede existem, e se todos os tipos de letra e desenho usados nas telas foram achados.
// DE ONDE VEM: Telas e menus. 28/12/2026 ("os personagens que você fez agora para foto de perfil não gostei, volta para os anteriores").
//
import fs from "node:fs";
import { teste, confere, abreJogo, onde, ler, regras } from "./apoio/jogo.js";
import { ASSINA } from "./apoio/assinatura.js";

const PERSONAGENS = "azul brasil preto rosa laranja mata barba topete raio tigre chamas gelo aguia lobo caveira serpente bussola fenix pirata ouro".split(" ");
await teste(async () => {
  const p = await abreJogo(), E = regras().VOO_ECONOMIA, folha = /url\("(texturas\/fotos[^"]*)"\)/.exec(ler("hangar.css"))![1];
  const ids = E.FOTOS.map((f: any) => f.id);
  confere("são 20 personagens, na ordem de sempre", ids.slice(0, 20).join() === PERSONAGENS.join(), ids.slice(0, 20));
  confere("e uma foto para cada caça", ids.slice(20).join() === E.ORDEM.map((c: string) => "c_" + c).join(), ids.slice(20));
  const guardada = JSON.parse(ler("testes/telas/apoio/fotos_de_perfil.json")), agora = await p.roda(ASSINA(folha, ids.length)), mudou: string[] = [];
  guardada.forEach((l: number[], k: number) => { const d = Math.max(...l.map((v, i) => Math.abs(v - agora[k][i]))); if (d > 12) mudou.push(PERSONAGENS[k] + " (" + d + ")"); });
  confere("nenhuma das 20 fotos mudou", guardada.length === 20 && mudou.length === 0, mudou);
  const vazias = agora.slice(20).map((l: number[], k: number) => [ids[20 + k], Math.max(...l) - Math.min(...l)]).filter((x: any) => x[1] < 25);
  confere("a foto de cada caça tem imagem", vazias.length === 0, vazias);
  // os arquivos que o jogo guarda para jogar sem internet existem mesmo
  const lista: string[] = (await p.roda("return __vooTeste.arquivos()")).map((u: string) => decodeURI(u.replace(/^https?:\/\/[^/]+\//, "").replace(/\?.*$/, ""))), faltam = lista.filter((u) => !fs.existsSync(onde(u)));
  confere(`os ${lista.length} arquivos do jogo existem`, lista.length > 100 && faltam.length === 0, faltam);
  // e os que as páginas citam
  const citados = [...["index.html", "hangar.css", "tour.css", "hangar.js", "tour.js", "hangar3d.js"].flatMap((a) => [...ler(a).matchAll(/["'(]((?:texturas|modelos|modos|cenarios|missoes|radio|musicas|SONS|efeitos|ceu|icones)\/[\w./%-]+\.(?:webp|jpg|png|glb|json|bin|mp3|ogg|wav|svg))["')?]/g)].map((m) => m[1]))], somem = [...new Set(citados)].filter((u) => !fs.existsSync(onde(decodeURI(u))));
  confere(`os ${new Set(citados).size} arquivos citados nas telas existem`, citados.length > 20 && somem.length === 0, somem);
  // desenhos (ícones) usados que não existem na página
  const semDesenho = await p.roda("for (const t of ['hangar', 'caixas', 'premios', 'perfil', 'comojogar', 'config', 'inicio', 'menu']) { __vooTeste.mostrar(t); await new Promise((r) => setTimeout(r, 120)); } return [...new Set([...document.querySelectorAll('use')].map((u) => u.getAttribute('href')).filter((h) => h && !document.querySelector(h)))]");
  confere("nenhum desenho faltando nas telas", semDesenho.length === 0, semDesenho);
  confere("nenhum pedido deu erro", p.avisos.length === 0, p.avisos.slice(0, 5));
}, 2);
