// NOME: Decolagem: acelera na pista, puxa o manche e sobe
// O QUE CONFERE: Nas montanhas o voo começa com o caça parado dentro do hangar. Segurando Acelera ele corre na pista; puxar antes da hora não
//   levanta. Na hora certa a placa manda subir, o nariz levanta, as rodas saem do chão e recolhem, ele ganha velocidade sem tranco e as armas
//   aparecem. O lado que a placa diz para levar o manche é o que faz subir, em todo jeito de pilotar. Num celular lento ele sai do chão no mesmo lugar.
// DE ONDE VEM: Voo e controles. Pedidos de 28/12 e 31/12/2026 ("o avião começa parado … acelerar até ganhar velocidade e depois puxar o leme").
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const VE = `const naTela = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const ve = () => { T.avancar(1 / 60, 60); return Object.assign({ y: +a.pos.y.toFixed(2), kmh: Math.round(a.vel * 3.6), estado: __voo.estado, armas: ['.bt-tiro', '.bt-missil', '.bt-foguete', '.bt-flare'].filter(naTela).length, placaNaTela: naTela('#pista'), pede: document.querySelector('.bt-acel').classList.contains('segure') }, T.decola() || { fase: 'voo' }); };
  const ate = (cond, s) => { let k = 0; while (!cond() && k++ < s * 60) passa(1 / 60); return k / 60; };`;
await teste(async () => {
  const p = await abreJogo();
  if (!confere("começou o voo livre", await p.voa({ modo: "livre", cenario: "montanhas", decola: true }))) return;
  const r = await p.voo(`${VE} const r = {}; passa(3); r.parado = ve();
    // acelerando com o manche já puxado: antes da velocidade, o nariz não levanta
    T.comandos(true, false); T.manche(-1, 0); r.cedo = 0; ate(() => { if (a.vel * 3.6 < 268) r.cedo = Math.max(r.cedo, T.decola().nariz); return a.vel * 3.6 >= 255; }, 20); r.correndo = ve();
    // soltou o manche: passa da hora de subir e continua no chão, com a placa mandando
    T.manche(0, 0); ate(() => a.vel * 3.6 >= 315, 10); r.hora = ve();
    // puxou: sai do chão
    T.manche(-1, 0); r.demora = ate(() => T.decola().fase === 'ar', 5); r.saiu = ve(); r.onde = T.decola().s;
    // no ar: o maior tranco (m/s²) no primeiro segundo e em toda a subida
    let v = a.vel, no1 = 0, maior = 0, n = 0, menor = 1e9; r.sobe = ate(() => { const g = (a.vel - v) * 60; v = a.vel; if (n++ < 60) no1 = Math.max(no1, g); maior = Math.max(maior, g); return !T.decola(); }, 20); r.tranco = [Math.round(no1), Math.round(maior)]; r.voando = ve(); r.rodas = T.rodas();
    T.manche(0, 0); T.comandos(false, false); const y = a.pos.y; passa(4, () => { menor = Math.min(menor, a.pos.y); }); r.depois = ve(); r.desceu = +(y - menor).toFixed(1); return r;`);
  diz(r);
  confere("começa parado, dentro do hangar, com as rodas no chão", r.parado.fase === "chao" && r.parado.kmh === 0 && r.parado.s < -4 && r.parado.s > -30 && r.parado.rodas && r.parado.y < 5, r.parado);
  confere("a placa pede para segurar Acelera, e o botão chama", r.parado.placaNaTela && /^Segure/.test(r.parado.placa) && r.parado.pede, r.parado);
  confere("no chão os botões das armas não aparecem", r.parado.armas === 0 && r.correndo.armas === 0, [r.parado.armas, r.correndo.armas]);
  confere("antes da velocidade, puxar não levanta o nariz", r.cedo === 0, r.cedo);
  confere("na hora certa a placa manda subir", /^Suba/.test(r.hora.placa) && r.hora.fase === "chao" && r.hora.nariz === 0, r.hora);
  confere("puxou, saiu do chão em menos de 2 segundos", r.demora < 2 && r.saiu.fase === "ar", [r.demora, r.saiu]);
  confere("a corrida na pista é como a de um caça de verdade: de 300 a 650 m", r.onde >= 300 && r.onde <= 650, r.onde);
  confere("a placa some no ar", !r.saiu.placaNaTela, r.saiu);
  confere("sem tranco ao sair do chão", r.tranco[0] <= 32 && r.tranco[1] <= 145, r.tranco);
  confere("em 8 segundos o voo é da pessoa, com as armas e sem as rodas", r.sobe <= 8 && r.voando.fase === "voo" && r.voando.armas === 4 && !r.rodas, [r.sobe, r.voando, r.rodas]);
  confere("solto, ele segue voando, sem voltar para o chão", r.depois.estado === "voando" && r.desceu < 5 && r.depois.y >= 60, [r.desceu, r.depois]);

  // para que lado a placa diz para levar o manche, em cada jeito de pilotar (fácil ou profissional, normal ou invertido)
  const l = await p.voo(`${VE} const l = []; for (const jeito of ['facil', 'pro']) for (const inv of [false, true]) {
      T.controle(jeito); const c = document.querySelector('#cfg-inverter'); if (c.checked !== inv) c.click(); T.manche(0, 0); T.decola(4); T.comandos(true, false); ate(() => a.vel * 3.6 >= 280, 20); const x = ve(), lado = /cima/.test(x.texto) ? -1 : 1;
      T.manche(-lado, 0); passa(0.4); const contra = T.decola().nariz; T.manche(lado, 0); passa(0.4); l.push([jeito, inv ? 'invertido' : 'normal', x.texto, contra, T.decola().nariz]);
    } T.controle('facil'); const c = document.querySelector('#cfg-inverter'); if (c.checked) c.click(); return l;`);
  diz(l);
  confere("o lado da placa é o que sobe, nos quatro jeitos", l.every((x: any) => x[3] === 0 && x[4] > 2), l);
  confere("no fácil é para cima, no profissional é para baixo", /cima/.test(l[0][2]) && /baixo/.test(l[1][2]) && /baixo/.test(l[2][2]) && /cima/.test(l[3][2]), l.map((x: any) => x[2]));

  // o mesmo caminho num celular lento e numa tela rápida: [quadros por segundo, onde saiu do chão (m), km/h, segundos até o voo ser da pessoa, como acabou]
  const q = await p.voo(`const l = []; for (const fps of [12, 30, 60, 120]) { T.decola(6); T.comandos(true, false); T.manche(-1, 0); let t = 0;
      const anda = (chegou) => { while (!chegou() && t < 40) { T.avancar(1 / fps, fps, true); t += 1 / fps; } }; anda(() => !a.decola || a.decola.fase === 'ar' || __voo.estado !== 'voando');
      const onde = a.decola ? Math.round(a.decola.s) : -1, kmh = Math.round(a.vel * 3.6); anda(() => !a.decola || __voo.estado !== 'voando'); l.push([fps, onde, kmh, +t.toFixed(1), __voo.estado]);
    } T.manche(0, 0); T.comandos(false, false); return l;`);
  diz(q);
  confere("com poucos ou muitos quadros por segundo, ele sai do chão no mesmo lugar e sobe", q.length === 4 && q.every((x: any) => x[4] === "voando" && Math.abs(x[1] - q[2][1]) < q[2][1] * 0.12), q);
}, 4);
