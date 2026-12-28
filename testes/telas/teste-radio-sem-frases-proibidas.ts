// NOME: Rádio: sem as frases que você mandou tirar
// O QUE CONFERE: Lê todas as falas do rádio, das missões e do comandante e procura as frases proibidas ("míssil na sua cauda" e
//   "quebra, quebra") ou aviso falado de míssil no combate. Confere também o silêncio entre uma fala e outra.
// DE ONDE VEM: Voo e controles. Pedido de 25/12/2026.
//
import fs from "node:fs";
import { teste, confere, regras, ler, onde } from "./apoio/jogo.js";

const limpo = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
await teste(async () => {
  const index = ler("index.html"), tour = ler("tour.js"), usados = [...new Set([...(index + tour).matchAll(/radio\/[\w]+\.(?:json|bin)/g)].map((m) => m[0]))];
  const jsons = usados.filter((a) => a.endsWith(".json"));
  confere("o jogo usa os três grupos de falas", jsons.length === 3, usados);
  for (const a of usados) confere(`existe: ${a.replace("radio/", "")}`, fs.existsSync(onde(a)));
  let falas = 0;
  for (const a of jsons) {
    const textos: string[] = [];
    const anda = (x: any) => { if (typeof x === "string") textos.push(x); else if (x && typeof x === "object") Object.values(x).forEach(anda); };
    anda(JSON.parse(ler(a)));
    falas += textos.length;
    const ruins = textos.filter((t) => /missil na (sua|tua) cauda|quebra[,!. ]+quebra/.test(limpo(t)));
    confere(`${a.replace("radio/", "")}: nenhuma frase proibida`, ruins.length === 0, ruins);
  }
  confere("achou as falas", falas > 40, falas);
  const T = regras("valores.js").VOO_TABELA;
  for (const m of ["sobrevivencia", "equipe", "missoes"]) { const s = T.valores(m, 1).radioSilencio; confere(`${m}: pelo menos 20 segundos entre as falas`, s >= 20, s); }
}, 1);
