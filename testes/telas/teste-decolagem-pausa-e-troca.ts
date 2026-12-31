// NOME: Decolagem: pausar, trocar de caça ou acabar no meio dela
// O QUE CONFERE: No meio da corrida na pista: pausar segura o caça onde está, e Continuar segue dali. Trocar de caça na pausa volta à tela de escolha,
//   e o caça novo começa parado no hangar, com as rodas dele. A tecla de recomeçar também volta ao hangar. Se a partida acaba com a pessoa ainda na
//   pista, ou logo depois de bater, a tela do fim aparece inteira, e Jogar de novo começa outra vez no hangar. No voo livre, quem cai também.
// DE ONDE VEM: Voo e controles. Conferência da decolagem em 31/12/2026: o que acontece quando ela é interrompida.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const n = (k: number) => ({ motor: k, asas: k, casco: k, canhao: k, radar: k, missil: k, pintura: "original" });
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000, cacas: { f16: n(1), f14: n(1) } } });
  if (!confere("começou a sobrevivência", await p.voa({ modo: "sobrevivencia", cenario: "montanhas", ceu: "dia", caca: "f16", decola: true }))) return;
  const r = await p.voo(`const r = {}; T.comandos(true, false); passa(7); r.correndo = T.decola();
    tecla('KeyP'); passa(3); r.pausa = Object.assign(T.decola() || {}, { estado: __voo.estado, placaNaTela: document.querySelector('#pista').getClientRects().length > 0 });
    document.querySelector('#continuar').click(); passa(0.1); r.segue = Object.assign(T.decola() || {}, { estado: __voo.estado }); T.comandos(false, false); return r;`);
  await p.solta(); diz(r);
  confere("correndo na pista", r.correndo.fase === "chao" && r.correndo.kmh > 100, r.correndo);
  confere("a pausa segura o caça onde está", r.pausa.estado === "pausado" && Math.abs(r.pausa.s - r.correndo.s) < 3 && Math.abs(r.pausa.kmh - r.correndo.kmh) < 5, [r.correndo, r.pausa]);
  confere("Continuar segue dali", r.segue.estado === "voando" && r.segue.fase === "chao" && Math.abs(r.segue.s - r.correndo.s) < 12 && Math.abs(r.segue.kmh - r.correndo.kmh) < 12, [r.correndo, r.segue]);

  // na pausa, trocar de caça
  await p.roda("window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p' })); return 1"); await p.ate("__voo.estado === 'pausado'", 10);
  await p.roda("document.getElementById('trocar').click(); return 1");
  confere("na pausa, trocar de caça volta à tela de escolha", await p.ate("__voo.estado === 'inicio' && __vooTeste.tela() === 'inicio'", 15));
  const la = await p.roda("return { decola: __vooTeste.decola(), rodas: __vooTeste.rodas(), placa: document.querySelector('#pista').getClientRects().length > 0, decolando: document.body.classList.contains('decolando') }");
  confere("na tela de escolha não sobra nada da decolagem", !la.decola && !la.rodas && !la.placa && !la.decolando, la);
  confere("começou com o outro caça", await p.voa({ modo: "sobrevivencia", cenario: "montanhas", caca: "f14", decola: true }));
  const t = await p.voo(`const r = {}; passa(3); r.outro = Object.assign(T.decola() || {}, { roda: T.rodas(), altura: +(a.pos.y - a.decola.h.y).toFixed(2), certa: +VOO_TREM.montar('f14').altura.toFixed(2) });
    T.comandos(true, false); passa(6); r.antes = T.decola(); T.comandos(false, false); tecla('KeyR'); passa(0.3); r.recomeco = Object.assign(T.decola() || {}, { estado: __voo.estado }); return r;`);
  await p.solta(); diz(t);
  confere("o outro caça começa parado, com as rodas dele", t.outro.fase === "chao" && t.outro.kmh === 0 && t.outro.roda && Math.abs(t.outro.altura - t.outro.certa - 0.12) < 0.05, t.outro);
  confere("recomeçar volta ao hangar, parado", t.antes.kmh > 60 && t.recomeco.estado === "voando" && t.recomeco.fase === "chao" && t.recomeco.s < 0 && t.recomeco.kmh < 5, [t.antes, t.recomeco]);

  // a partida acaba com a pessoa ainda na pista
  if (!confere("começou o 5 × 5", await p.voa({ modo: "equipe", cenario: "montanhas", caca: "f16", decola: true }))) return;
  const f = await p.voo(`const r = {}; T.comandos(true, false); passa(5); r.antes = T.decola(); T.tempoPartida(0.1); let k = 0; while (__voo.estado !== 'fim' && k++ < 200) passa(0.05); T.comandos(false, false); passa(2);
    const v = (s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }; r.fim = { estado: __voo.estado, decola: T.decola(), rodas: T.rodas(), placa: v('#pista'), denovo: v('#denovo'), alto: Math.round(a.pos.y - R.superficie(a.pos.x, a.pos.z)) };
    document.querySelector('#denovo').click(); passa(0.3); r.denovo = Object.assign(T.decola() || {}, { estado: __voo.estado, dentro: R.inimigos.filter((i) => i.decola).length });
    // bateu no fim da pista, e a partida acaba antes de ele voltar ao hangar
    Object.assign(a.decola, { s: 1300, cena: 0 }); a.vel = 120; T.comandos(true, false); k = 0; while (__voo.estado === 'voando' && k++ < 300) passa(0.05); T.comandos(false, false); r.bateu = __voo.estado; T.tempoPartida(0.1); k = 0; while (__voo.estado !== 'fim' && k++ < 200) passa(0.05); passa(4);
    r.fim2 = { estado: __voo.estado, placa: v('#pista'), denovo: v('#denovo') }; document.querySelector('#denovo').click(); passa(0.3); r.denovo2 = Object.assign(T.decola() || {}, { estado: __voo.estado, vida: Math.round(a.vida) }); return r;`);
  await p.solta(); diz(f);
  confere("a partida acabou com ele na pista, e a tela do fim aparece inteira", f.antes.fase === "chao" && f.fim.estado === "fim" && f.fim.denovo && !f.fim.placa && !f.fim.decola && !f.fim.rodas && f.fim.alto > 60, f);
  confere("Jogar de novo começa outra vez no hangar, com os outros nove", f.denovo.estado === "voando" && f.denovo.fase === "chao" && f.denovo.s < 0 && f.denovo.dentro === 9, f.denovo);
  confere("bateu, e a partida acabou logo depois: a tela do fim aparece, e dá para jogar de novo", f.bateu === "batido" && f.fim2.estado === "fim" && f.fim2.denovo && !f.fim2.placa && f.denovo2.estado === "voando" && f.denovo2.fase === "chao" && f.denovo2.s < 0 && f.denovo2.vida === 100, [f.bateu, f.fim2, f.denovo2]);

  // no voo livre, quem cai depois de subir sai de um hangar outra vez
  if (!confere("começou o voo livre", await p.voa({ modo: "livre", cenario: "montanhas", decola: true }))) return;
  const l = await p.voo(`T.semDecolagem(); passa(1); const r = { voando: !T.decola() }; T.morrer(); let k = 0; while (__voo.estado !== 'batido' && k++ < 100) { a.pos.y = 1; passa(0.05); } r.caiu = __voo.estado; k = 0; while (__voo.estado !== 'voando' && k++ < 300) passa(0.05); r.volta = Object.assign(T.decola() || {}, { estado: __voo.estado }); return r;`);
  await p.solta(); diz(l);
  confere("no voo livre, quem cai sai de um hangar outra vez", l.voando && l.caiu === "batido" && l.volta.estado === "voando" && l.volta.fase === "chao" && l.volta.s < 0, l);
}, 4);
