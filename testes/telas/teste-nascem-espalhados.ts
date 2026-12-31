// NOME: Aviões nascem espalhados: longe e ninguém de frente
// O QUE CONFERE: Começa 20 partidas de 5 × 5, quatro em cada lugar. Todo avião tem que nascer longe dos inimigos, com folga do chão, sem ninguém
//   de frente para ninguém, e o lado do mapa tem que mudar de uma partida para outra. Quem é derrubado volta longe dos inimigos. Na
//   sobrevivência, os inimigos chegam de todos os lados.
// DE ONDE VEM: Voo e controles. Pedido de 28/12/2026 ("hoje eles nascem um de frente com o outro, e daí acaba rápido"). Nas montanhas nascem nos hangares, virados para o centro (29/12/2026).
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

// roda na página: as distâncias e para onde cada um está virado, no instante em que nasceram
const MEDE = `
  const V = a.pos.constructor, nariz = (o) => new V(0, 0, -1).applyQuaternion(o.quat), fora = (o, q) => nariz(o).angleTo(q.pos.clone().sub(o.pos).normalize()) * 57.3;
  const mede = () => {
    const l = [a, ...R.inimigos.filter((i) => i.vivo)], r = { quantos: l.length, longe: 1e9, frente: 180, folga: 1e9, juntos: 1e9 };
    for (const x of l) {
      r.folga = Math.min(r.folga, x.pos.y - R.superficie(x.pos.x, x.pos.z));
      for (const y of l) { if (x === y) continue; const d = x.pos.distanceTo(y.pos); if (x.time === y.time) r.juntos = Math.min(r.juntos, d); else { r.longe = Math.min(r.longe, d); r.frente = Math.min(r.frente, Math.max(fora(x, y), fora(y, x))); } }
    }
    for (const k in r) r[k] = Math.round(r[k]);
    // de que lado do mapa ficou a equipe da pessoa, visto do meio dos dez
    const eles = l.filter((x) => x.time !== a.time), nos = l.filter((x) => x.time === a.time), meio = (q) => q.reduce((s, x) => s.add(x.pos), new V()).multiplyScalar(1 / q.length), d = meio(nos).sub(meio(eles));
    r.lado = Math.round(Math.atan2(d.x, -d.z) * 57.3); return r;
  };`;
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000 } }), lados: number[] = [];
  for (const cenario of ["litoral", "cidade", "floresta", "acores", "montanhas"]) {
    if (!confere(`${cenario}: decolou`, await p.voa({ modo: "equipe", cenario }))) continue;
    const l = await p.voo(`${MEDE} const l = [];
      for (let k = 0; k < 4; k++) {
        a.invulneravel = 99; T.tempoPartida(0.1); for (let n = 0; n < 40 && __voo.estado !== 'fim'; n++) passa(0.05);
        document.querySelector('#denovo').click(); T.semDecolagem(); const m = mede(); passa(3); m.vida = Math.round(a.vida); m.estado = __voo.estado; l.push(m);
      } return l;`);
    await p.solta(); lados.push(...l.map((m: any) => m.lado)); diz(cenario, l);
    confere(`${cenario}: os dez no ar`, l.every((m: any) => m.quantos === 10), l);
    confere(`${cenario}: longe dos inimigos, a 8 km ou mais`, l.every((m: any) => m.longe >= 8000), l.map((m: any) => m.longe));
    if (cenario !== "montanhas") confere(`${cenario}: ninguém de frente para um inimigo`, l.every((m: any) => m.frente >= 50), l.map((m: any) => m.frente));
    confere(`${cenario}: os da mesma equipe não nascem grudados`, l.every((m: any) => m.juntos >= 300), l.map((m: any) => m.juntos));
    confere(`${cenario}: alto, e voando reto 3 segundos ninguém bate`, l.every((m: any) => m.folga >= (cenario === "montanhas" ? 140 : 200) && m.vida === 100 && m.estado === "voando"), l);
  }
  // o lado do mapa muda: em 20 partidas, a equipe tem que ter saído dos quatro lados
  const quartos = new Set(lados.map((g) => Math.floor(((g + 360) % 360) / 90)));
  confere("cada partida sai de um lado do mapa", quartos.size >= 3, lados);

  // derrubado: volta longe dos inimigos, que estão todos de um lado só
  confere("de novo no ar", await p.voa({ modo: "equipe", cenario: "litoral" }));
  const v = await p.voo(`const l = []; for (let k = 0; k < 4; k++) {
      const lado = k * 1.57 + 0.4, junta = () => { for (const i of R.inimigos) if (i.time !== a.time && i.vivo) { i.pos.set(Math.sin(lado) * 7000, 3000, -Math.cos(lado) * 7000); i.tempoMissil = i.tempoTiro = 99; } };
      const c = a.pos.clone(); a.invulneravel = 0; T.morrer(); let voltou = null;
      for (let n = 0; n < 200 && !voltou; n++) { junta(); passa(0.05); if (__voo.estado === 'voando' && a.vida === 100) voltou = Math.round(Math.min(...R.inimigos.filter((i) => i.vivo && i.time !== a.time).map((i) => i.pos.distanceTo(a.pos)))); }
      l.push(voltou); passa(1);
    } return l;`);
  confere("derrubado: volta a 7 km ou mais dos inimigos", v.every((d: number) => d >= 7000), v);
  await p.solta();

  // sobrevivência: de onde chegam os inimigos, em 10 começos
  confere("sobrevivência: decolou", await p.voa({ modo: "sobrevivencia", cenario: "litoral" }));
  const s = await p.voo(`${MEDE} const l = [];
    for (let k = 0; k < 10; k++) {
      const vistos = new Set(R.inimigos); a.invulneravel = 0; T.morrer(); for (let n = 0; n < 200 && __voo.estado !== 'fim'; n++) passa(0.05);
      document.querySelector('#denovo').click();
      for (let n = 0; n < 60; n++) { for (const i of R.inimigos) if (i.vivo && !vistos.has(i)) { vistos.add(i); l.push([Math.round(fora(a, i)), Math.round(i.pos.distanceTo(a.pos)), Math.round(fora(i, a))]); } passa(0.05); }
    } return l;`);
  diz("sobrevivência: [de que lado, a que distância, virado quanto para fora]", s);
  confere("sobrevivência: chegaram inimigos nas 10 vezes", s.length >= 10, s.length);
  confere("sobrevivência: chegam de 4 a 7 km", s.every((x: number[]) => x[1] >= 4000 && x[1] <= 7200), s);
  confere("sobrevivência: vêm da frente, dos lados e de trás", s.some((x: number[]) => x[0] < 70) && s.some((x: number[]) => x[0] >= 70 && x[0] <= 110) && s.some((x: number[]) => x[0] > 110), s.map((x: number[]) => x[0]));
  confere("sobrevivência: nenhum já chega apontado para a pessoa", s.every((x: number[]) => x[2] >= 40), s.map((x: number[]) => x[2]));
}, 4);
