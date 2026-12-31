// NOME: Decolagem: os 13 caças cabem e os 10 hangares funcionam
// O QUE CONFERE: Cada um dos 13 caças, no tamanho de verdade, cabe com folga no hangar e fica com as três rodas no piso. De cada um dos 10 hangares a
//   decolagem automática sai reta, passa pela porta e sobe sem bater em árvore, prédio ou morro. No ar as rodas estão recolhidas. De dia, à
//   tarde e à noite as lâmpadas de dentro estão acesas, e dá para ver o hangar.
// DE ONDE VEM: Voo e controles. Pedido de 31/12/2026: a decolagem de dentro do hangar, com a medida de verdade de cada caça.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const CACAS = ["f16", "f5", "f4", "viper", "gripen", "f18", "f14", "rafale", "typhoon", "f15", "su35", "f22", "su57"];
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 900000, cacas: Object.fromEntries(CACAS.map((c) => [c, {}])) } });
  if (!confere("começou com o maior caça", await p.voa({ modo: "livre", cenario: "montanhas", caca: "su35", decola: true }))) return;
  // as rodas de cada um: o ponto mais baixo de cada perna, com o caça na altura em que o jogo o põe
  const l = await p.voo(`const l = [], V = a.pos.constructor, v = new V();
    for (const id of ${JSON.stringify(CACAS)}) {
      const t = VOO_TREM.montar(id); t.grupo.updateMatrixWorld(true);
      const pes = t.pernas.map((m) => { let y = 1e9; m.traverse((o) => { const q = o.isMesh && o.geometry.attributes.position; if (q) for (let k = 0; k < q.count; k++) y = Math.min(y, v.fromBufferAttribute(q, k).applyMatrix4(o.matrixWorld).y); }); return +(y + t.altura).toFixed(3); });
      l.push([id, pes, +t.altura.toFixed(2)]);
    } return l;`);
  diz("quanto a roda de cada perna fica do piso, em metros", l);
  confere("os 13 têm trem de pouso, com três pernas", l.length === 13 && l.every((x: any) => x[1].length === 3), l);
  confere("as três rodas encostam no piso", l.every((x: any) => x[1].every((y: number) => Math.abs(y) < 0.06)), l);

  const h = await p.voo(`const l = [], ponta = new a.pos.constructor();
    for (let k = 1; k <= 10; k++) {
      T.manche(0, 0); T.comandos(false, false); const d0 = T.decola(k), H = CIDADE.HANGARES[k - 1], q = { k, comeco: d0.s }; a.decola.t = 99; let n = 0, lado = 0;
      while (a.decola && __voo.estado === 'voando' && n++ < 1500) { T.avancar(1 / 30, 30, true); if (a.decola) lado = Math.max(lado, Math.abs((a.pos.z - H.z) * H.fx - (a.pos.x - H.x) * H.fz)); }
      q.estado = __voo.estado; q.s = Math.round((a.pos.x - H.x) * H.fx + (a.pos.z - H.z) * H.fz); q.y = Math.round(a.pos.y - R.superficie(a.pos.x, a.pos.z)); q.tempo = +(n / 30).toFixed(1); q.torto = +lado.toFixed(2); q.rodas = T.rodas(); l.push(q);
      if (__voo.estado !== 'voando') break;
    } return l;`);
  diz("os 10 hangares", h);
  confere("dos 10 hangares ele sobe sozinho sem bater", h.length === 10 && h.every((q: any) => q.estado === "voando" && q.y >= 100), h);
  confere("e sai reto, pelo meio da pista", h.every((q: any) => q.torto < 0.5), h.map((q: any) => q.torto));
  confere("o maior caça cabe: a ponta e a cauda ficam para dentro", h.every((q: any) => q.comeco + 11 <= -1.5 && q.comeco - 11 >= -35), h.map((q: any) => q.comeco));
  confere("no ar, as rodas estão recolhidas", h.every((q: any) => !q.rodas), h.map((q: any) => q.rodas));
  await p.solta();

  // a claridade (0 a 255) da parte de cima da tela, com o caça parado: o teto e as paredes. Sem as lâmpadas, de dia ela era quase preta
  const claros: any[] = [];
  for (const ceu of ["dia", "entardecer", "noite"]) {
    if (!confere(`começou no hangar: ${ceu}`, await p.voa({ modo: "livre", cenario: "montanhas", ceu, caca: "f16", decola: true }))) continue;
    claros.push([ceu, await p.voo(`passa(3); __voo.medirDesenho(1); const tela = [...document.querySelectorAll('canvas')].sort((x, y) => y.width * y.height - x.width * x.height)[0], folha = document.createElement('canvas'), pincel = folha.getContext('2d'); folha.width = 160; folha.height = 74;
      pincel.drawImage(tela, 0, 0, 160, 74); const d = pincel.getImageData(0, 0, 160, 28).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; return Math.round(s * 4 / d.length);`)]);
    await p.solta();
  }
  diz("claridade dentro do hangar", claros);
  confere("dentro do hangar dá para ver o teto e as paredes, em qualquer hora", claros.length === 3 && claros.every((x) => x[1] >= 50 && x[1] <= 170), claros);
}, 4);
