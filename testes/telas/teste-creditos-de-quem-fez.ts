// NOME: Créditos: quem fez cada modelo, som e música aparece no jogo
// O QUE CONFERE: Todo trabalho de outra pessoa citado no README aparece também na tela de Créditos do jogo, e o contrário. Cada caça tem o crédito
//   dele. E não entra no jogo nenhum arquivo que deixamos de fora por ter pintura ou foto de outra pessoa.
// DE ONDE VEM: Publicação. 28/12/2026: o jogo vai ser vendido, e o crédito ao autor é a condição de usar os modelos.
//
import fs from "node:fs";
import { teste, confere, ler, onde, regras, BASE, RAIZ } from "./apoio/jogo.js";

await teste(async () => {
  const pagina = ler("index.html"), i = pagina.indexOf('id="creditos"'), tela = pagina.slice(i, pagina.indexOf('id="pausa"', i)), leia = ler("README.md");
  const links = (t: string) => new Set([...t.matchAll(/https?:\/\/[^")\s>]+/g)].map((m) => m[0]).filter((u) => !/github\.(io|com)|bun\.sh|threejs\.org/.test(u)));
  const a = links(leia), b = links(tela);
  confere("a tela de créditos foi achada", i > 0 && b.size > 25, b.size);
  confere("tudo que está no README está na tela do jogo", [...a].every((u) => b.has(u)), [...a].filter((u) => !b.has(u)));
  confere("tudo que está na tela do jogo está no README", [...b].every((u) => a.has(u)), [...b].filter((u) => !a.has(u)));
  for (const autor of ["andertan", "helijah", "AConnorB", "mgg8", "CMPLab", "GeoHereditas", "Kevin MacLeod", "Poly Haven", "ambientCG", "qubodup", "Supertonic", "FLUX.1", "HiDream", "three.js"]) confere(`crédito: ${autor}`, tela.includes(autor) && (leia.includes(autor) || autor === "three.js"));
  const letras = [...new Set([...(pagina.match(/fonts\.googleapis\.com\/css2\?([^"]+)/) || ["", ""])[1].matchAll(/family=([\w+]+)/g)].map((m) => m[1].split("+")[0]))];
  confere("as letras do jogo têm crédito", letras.length > 0 && letras.every((f) => tela.includes(f) && leia.includes(f)), letras.filter((f) => !tela.includes(f) || !leia.includes(f)));
  // cada caça do jogo, pelo nome, no README e na tela
  const E = regras().VOO_ECONOMIA, nomes: Record<string, string> = { f16: "F-16D", f5: "F-5E", f4: "F-4", viper: "Viper", gripen: "Gripen", f18: "F/A-18", f14: "F-14", rafale: "Rafale", typhoon: "Typhoon", f15: "F-15", su35: "Su-35", f22: "F-22", su57: "Su-57" };
  // (o F-16C Viper veio de um arquivo sem autor escrito: trocar o modelo antes de vender. Enquanto isso, o README tem que dizer que falta confirmar)
  const SEM_AUTOR = ["viper"];
  for (const c of E.ORDEM) confere(`caça ${nomes[c] || c}: tem crédito`, !!nomes[c] && (SEM_AUTOR.includes(c) ? new RegExp(nomes[c] + ".{0,140}a confirmar").test(leia) : tela.includes(nomes[c]) && leia.includes(nomes[c])));
  // o jogo só usa os modelos com a nossa pintura
  const js = ["index.html", "hangar.js", "hangar3d.js", "hangar.css", "tour.js", "tour.css"].map(ler).join("\n"), usados = [...js.matchAll(/modelos\/[\w-]+\.(?:glb|webp|jpg)/g)].map((m) => m[0]);
  confere("os caças do jogo são os de pintura nossa", !usados.some((u) => /_9\.glb|_91_peq\.glb/.test(u)), usados.filter((u) => /_9\.glb|_91_peq\.glb/.test(u)));
  for (const c of E.ORDEM) confere(`${nomes[c]}: arquivos do caça no lugar`, [`modelos/${c}_12.glb`, `modelos/${c}_12_peq.glb`, `modelos/${c}_12.webp`].every((u) => fs.existsSync(onde(u))));
  const doOutro = [BASE, RAIZ].flatMap((d) => fs.readdirSync(d + "/modelos").filter((n) => /^(f5|f4|gripen|rafale|typhoon|f15|su35|f22|su57)_9/.test(n)));
  confere("nenhum modelo novo com a pintura de outra pessoa na pasta", doOutro.length === 0, doOutro);
}, 1);
