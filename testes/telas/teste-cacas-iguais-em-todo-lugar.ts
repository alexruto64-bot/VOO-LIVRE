// NOME: Caças: os 13 existem no jogo, na loja e na sala online
// O QUE CONFERE: A lista de caças tem que ser a mesma na tabela, no hangar, nos mísseis, no trem de pouso e no servidor do online, e
//   cada um precisa ter o modelo (perto e longe) e a pintura. Preço, peças e nível sobem do primeiro ao último.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedido dos nove caças novos, de 28/12/2026.
//
import fs from "node:fs";
import { teste, confere, regras, ler, onde } from "./apoio/jogo.js";

await teste(async () => {
  const c = regras("valores.js", "economia.js"), E = c.VOO_ECONOMIA, P = E.valores(), lista: string[] = [...E.ORDEM];
  confere("são 13 caças", lista.length === 13 && new Set(lista).size === 13, lista);
  const servidor = (ler("servidor/salas.js").match(/CACAS\s*=\s*(?:new Set\()?\[([^\]]*)\]/) ?? [])[1] ?? "";
  confere("o servidor do online aceita os mesmos", servidor.replace(/['"\s]/g, "") === lista.join(","), servidor);
  const trem = ler("trem.js"), armas = ler("armas3d.js"), index = ler("index.html");
  for (const id of lista) {
    confere(`${id}: tem trem de pouso`, new RegExp(`^\\s*${id}: \\{chao:`, "m").test(trem));
    confere(`${id}: tem míssil próprio`, new RegExp(`\\b${id}\\b`).test(armas));
    for (const fim of ["_123.glb", "_123_peq.glb", "_123.webp"]) { const a = onde(`modelos/${id}${fim}`); confere(`${id}: arquivo ${fim}`, fs.existsSync(a) && fs.statSync(a).size > 5000); }
    confere(`${id}: aparece no jogo`, index.includes(`${id}`));
  }
  const sobe = (k: string) => lista.map((id) => P[`${id}_${k}`]);
  for (const k of ["preco", "pecas", "nivel"]) { const v = sobe(k); confere(`${k} sobe do primeiro ao último`, v.every((x, i) => !i || x > v[i - 1]), v); }
  confere("o primeiro é de graça", P.f16_preco === 0 && P.f16_nivel === 1);
}, 1);
