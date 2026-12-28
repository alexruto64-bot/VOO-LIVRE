// NOME: Hangar: os 13 caças de verdade, com as rodas no chão e sem escada
// O QUE CONFERE: Abre cada caça no hangar e confere se as rodas encostam no chão (nem voando, nem enterradas), se nada mais encosta, se o
//   tamanho é o de verdade, se ele aparece grande e inteiro na tela, e se não há escada nem pedestal.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedidos de 28/12/2026 ("com os trens de pouso no chão, aquele pedestal faz parecer brinquedo" e "tira aquela escada").
//
import { teste, confere, regras, ler, abreJogo } from "./apoio/jogo.js";

const IDS: string[] = [...regras("valores.js", "economia.js").VOO_ECONOMIA.ORDEM];
// comprimento de verdade de cada um, em metros
const REAL: Record<string, number> = { f16: 15, f5: 14.5, f4: 19.2, viper: 15, gripen: 14.5, f18: 18.3, f14: 19.1, rafale: 15.3, typhoon: 16, f15: 19.4, su35: 21.9, f22: 18.9, su57: 20.1 };
await teste(async () => {
  confere("nenhuma escada no trem de pouso", !/escada/i.test(ler("trem.js").replace(/\/\/.*$/gm, "")));
  const p = await abreJogo();
  await p.ate("__vooTeste.hangar.teste.pronta && __vooTeste.hangar.teste.exposto", 30);
  await p.roda("__vooTeste.mostrar('hangar'); return 1");
  for (const id of IDS) {
    await p.roda(`__vooTeste.hangar.verCaca('${id}'); return 1`);
    if (!confere(`${id}: apareceu no hangar`, await p.ate(`(__vooTeste.hangar.teste.exposto || {}).id === '${id}'`, 30))) continue;
    await p.espera(600);      // a câmera chega ao lugar
    const r = await p.roda(`const x = __vooTeste.hangar.teste.exposto, cam = __vooTeste.hangar.camera; x.grupo.updateMatrixWorld(true);
      const v = x.grupo.position.clone(), baixo = (o) => { let y = 1e9; o.traverse((m) => { if (!m.isMesh || !m.visible) return; const q = m.geometry.attributes.position, n = Math.min(q.count, m.geometry.index ? 1e9 : q.count); for (let k = 0; k < n; k++) y = Math.min(y, v.fromBufferAttribute(q, k).applyMatrix4(m.matrixWorld).y); }); return +y.toFixed(3); };
      const tela = x.pontos.slice(0, 5).map((e) => v.clone().set(e[0], e[1], e[2]).project(cam)).map((e) => [e.x, e.y]), lx = tela.map((e) => e[0]), ly = tela.map((e) => e[1]);
      return { rodas: x.trem ? baixo(x.trem.grupo) : null, aviao: baixo(x.modelo), escala: x.grupo.scale.x, metros: +x.comprimento.toFixed(1), nomes: (() => { const l = []; x.grupo.traverse((o) => { if (/escada|pedestal|base_|ladder/i.test(o.name)) l.push(o.name); }); return l; })(),
        largura: +((Math.max(...lx) - Math.min(...lx)) / 2).toFixed(2), dentro: Math.max(...lx.map(Math.abs)) < 1.02 && Math.max(...ly) < 1.02 && Math.min(...ly) > -1.02 };`);
    confere(`${id}: rodas no chão`, r.rodas !== null && Math.abs(r.rodas) < 0.04, r.rodas);
    confere(`${id}: só as rodas encostam`, r.aviao > 0.15, r.aviao);
    confere(`${id}: tamanho de verdade`, r.escala === 1 && Math.abs(r.metros - REAL[id]) < 1.6, [r.metros, REAL[id]]);
    confere(`${id}: grande e inteiro na tela`, r.largura > 0.3 && r.dentro, r);
    confere(`${id}: sem escada nem pedestal`, r.nomes.length === 0, r.nomes);
  }
}, 3);
