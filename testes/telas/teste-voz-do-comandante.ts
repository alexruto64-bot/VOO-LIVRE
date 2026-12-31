// NOME: Voz do comandante: 15% mais rápida, com todas as falas
// O QUE CONFERE: Lê o arquivo das 26 falas do comandante e compara a duração de cada uma com a da versão 12.0, que era devagar: têm que estar
//   mais rápidas, todas presentes, com o mesmo texto que aparece na tela e sem pedaço faltando no arquivo de som.
// DE ONDE VEM: História e treino. Pedido de 28/12/2026 ("ele tá falando muito devagar" e, depois de ouvir as seis, "velocidade de 15%").
//
import fs from "node:fs";
import { teste, confere, diz, onde } from "./apoio/jogo.js";

// quanto durava cada fala na 12.0, em segundos
const ANTES: Record<string, number> = { h1: 4.64, h2: 6.98, h3: 7.81, h4: 4.34, p1: 5.89, p2: 2.21, p3: 7.14, p4: 3.05, p5: 2.04, p6: 4.71, p7: 5.37, p8: 2.94, p9: 5.31, p10: 6.83, p11: 4.46, p12: 3.17, p13: 6.95, p14: 3.43, p15: 4.64, p16: 5.86, b1: 4.39, b2: 5.73, b3: 2.97, b4: 3.7, b5: 3.48, b6: 3.47 };
await teste(async () => {
  const tour = fs.readFileSync(onde("tour.js"), "utf8"), [indice, sons] = [...tour.match(/const ARQ = \[([^\]]+)\]/)![1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const falas = JSON.parse(fs.readFileSync(onde(indice), "utf8")).vozes.comandante, bloco = fs.readFileSync(onde(sons)), ids = Object.keys(ANTES);
  confere("as 26 falas estão lá", Object.keys(falas).sort().join() === ids.slice().sort().join(), Object.keys(falas).length);
  const soma = (f: (id: string) => number) => ids.reduce((s, id) => s + f(id), 0), antes = soma((id) => ANTES[id]), agora = soma((id) => falas[id][0][2]);
  diz("todas juntas, em segundos", [antes.toFixed(1), agora.toFixed(1)]);
  confere("no total, de 12% a 18% mais rápidas", antes / agora >= 1.12 && antes / agora <= 1.18, (antes / agora).toFixed(3));
  const lentas = ids.filter((id) => ANTES[id] / falas[id][0][2] < 1.09); confere("nenhuma ficou para trás", !lentas.length, lentas);
  // cada pedaço do arquivo é um mp3 inteiro, um depois do outro, sem sobrar nem faltar
  let fim = 0; const ruins: string[] = [];
  for (const id of ids.sort((a, b) => falas[a][0][0] - falas[b][0][0])) { const [comeco, bytes] = falas[id][0]; if (comeco !== fim || bytes < 5000 || !(bloco[comeco] === 0xff && (bloco[comeco + 1] & 0xe0) === 0xe0 || bloco.toString("latin1", comeco, comeco + 3) === "ID3")) ruins.push(id); fim = comeco + bytes; }
  confere("o arquivo de som está inteiro", !ruins.length && fim === bloco.length, [ruins, fim, bloco.length]);
  // o que se ouve é o que se lê
  const naTela = (id: string) => (tour.match(new RegExp("\\b" + id + ": (?:'((?:[^'\\\\]|\\\\.)*)'|\"([^\"]*)\")")) || []).slice(1).find(Boolean) || "";
  const diferentes = ids.filter((id) => { const t = naTela(id); return t && t !== falas[id][0][3]; }); confere("o texto falado é o da tela", !diferentes.length, diferentes.map((id) => [id, naTela(id), falas[id][0][3]]));
  confere("e deu para comparar o texto de quase todas", ids.filter((id) => naTela(id)).length >= 20, ids.filter((id) => !naTela(id)));
}, 1);
