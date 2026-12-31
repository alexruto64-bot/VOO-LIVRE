// NOME: Medalhas: pagam moedas na partida, ganhando ou perdendo
// O QUE CONFERE: Joga partidas de 5 × 5 e provoca as medalhas: dois abates duplos, 3 e 5 seguidos sem cair, vingança, foguete, terminar sem
//   cair e terminar sem levar nenhum dano. Confere se cada uma sai na hora certa e só então, se a faixa do voo e a tela do fim mostram as
//   moedas, e se quem perde a partida recebe as moedas das medalhas do mesmo jeito.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedido de 28/12/2026 ("faz medalhas… 2 abates duplos, nenhum dano… dão bônus em moedas independente de quem ganhou").
//
import { teste, confere, diz, abreJogo, regras } from "./apoio/jogo.js";

const E = regras("valores.js", "economia.js").VOO_ECONOMIA, P = E.valores(), vale = (m: Record<string, number>) => Object.entries(m).reduce((s, [id, n]) => s + n * P[E.MEDALHAS[id].chave], 0);
// só as medalhas e o prêmio da partida: sem desafio, sem primeira vitória do dia, em nível alto
const AJUDA = `const q = T.hangar.perfil, dia = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), so = () => { q.dia = { data: dia, caixas: 0, vitoria: true }; q.desafios.lista.forEach((d) => { d.pago = true; }); q.desafios.extra = true; };
  const N = () => T.numeros().numeros, tem = () => Object.assign({}, N().medalhas), relogio = performance.now.bind(performance); let salto = 0; performance.now = () => relogio() + salto * 1000;
  // derruba um inimigo que esteja no ar (arma: tiro, guiado ou foguete); a janela dos abates seguidos corre pelo relógio, por isso o "pula"
  const derruba = (arma) => { for (let v = 0; v < 400; v++) { const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0) { R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000, arma || 'tiro'); return R.inimigos[c]; } passa(0.1, calmo); } return null; };
  const calmo = () => { a.invulneravel = 9; a.pos.y = Math.max(a.pos.y, 2500); for (const o of R.inimigos) o.tempoMissil = o.tempoFoguete = o.tempoTiro = 99; }, pula = (s) => { salto += s; };
  const faixa = () => { const e = document.querySelector('#abate'), g = document.querySelector('#abate-ganho'); return e.hidden ? null : [e.querySelector('b, strong, h2, p, span') ? e.textContent.replace(/\\s+/g, ' ').trim() : '', g.hidden ? null : (g.className || 'moedas') + ' ' + g.textContent.trim()]; };
  const acaba = (venceu) => { const antes = q.moedas; so(); T.pontuar(venceu ? 0 : 1, 9000); T.tempoPartida(0.1); for (let n = 0; n < 60 && __voo.estado !== 'fim'; n++) passa(0.05, calmo); document.querySelector('#fim-premio').click(); return { titulo: document.querySelector('#fim-titulo').textContent, moedas: q.moedas - antes, medalhas: tem(), linhas: [...document.querySelectorAll('#fim-premio .fp-moedas li')].map((l) => l.textContent), nomes: [...document.querySelectorAll('#fim-premio .fp-medalhas > div')].map((l) => l.textContent), alto: (document.querySelector('.fp-feitos h3') || {}).textContent }; };
  const denovo = () => { document.querySelector('#denovo').click(); passa(0.2); };`;
await teste(async () => {
  const p = await abreJogo({ perfil: { xp: 90000 } });
  confere("decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
  // 1ª partida: perde, sem levar um arranhão, com dois abates duplos
  const r = await p.voo(`${AJUDA} so(); passa(0.5, calmo); const l = {};
    derruba(); l.um = tem(); pula(20); l.faixa1 = faixa(); passa(4, calmo);
    derruba(); passa(0.3, calmo); derruba(); l.duplo = tem(); l.faixa2 = faixa(); pula(20); passa(4, calmo);
    derruba(); passa(0.3, calmo); derruba(); l.dobra = tem(); l.faixa3 = faixa(); pula(20); passa(4, calmo);
    N().tempo = 91; l.fim = acaba(false); return l;`);
  diz("1ª partida", r);
  confere("o primeiro abate da partida vale medalha", r.um.primeiro === 1 && Object.keys(r.um).length === 1, r.um);
  confere("dois abates seguidos: Abate duplo", r.duplo.duplo === 1 && !r.duplo.dobra, r.duplo);
  confere("três derrubados sem cair: Em chamas; cinco: Imparável", r.duplo.seq3 === 1 && !r.duplo.seq5 && r.dobra.seq5 === 1, [r.duplo, r.dobra]);
  confere("dois abates duplos na mesma partida: Dose dupla", r.dobra.duplo === 2 && r.dobra.dobra === 1, r.dobra);
  confere("a faixa do voo mostra as moedas da medalha", /^moedas \\+\d+$|moedas .*\+\d+/.test(String(r.faixa3 && r.faixa3[1])) && !/em-pontos/.test(String(r.faixa3 && r.faixa3[1])), [r.faixa1, r.faixa2, r.faixa3]);
  confere("terminou sem levar dano: Nenhum dano, e não Casco de ferro", r.fim.medalhas.limpo === 1 && !r.fim.medalhas.inteiro, r.fim.medalhas);
  const soma1 = Math.min(P.medTeto, vale(r.fim.medalhas));
  confere("perdeu a partida e recebeu as moedas das medalhas", r.fim.titulo === "Derrota" && r.fim.moedas === P.ecoDerrota + soma1 && r.fim.linhas.some((x: string) => x === "Medalhas+" + soma1), [r.fim, soma1]);
  confere("a tela do fim mostra quanto cada medalha valeu", r.fim.nomes.length >= 4 && r.fim.nomes.every((x: string) => /\+\d+$/.test(x)), r.fim);
  // 28/12/2026: título mais curto, para caber no celular pequeno: "+N moedas" ou, quando a partida chega no teto, "+150 (máximo)"
  confere("o título diz quanto as medalhas pagaram e avisa quando chegou no máximo", r.fim.alto === "Medalhas +" + soma1 + (vale(r.fim.medalhas) > P.medTeto ? " (máximo)" : " moedas"), [r.fim.alto, soma1]);

  // 2ª partida: leva dano mas não cai, com um foguete certeiro; vence
  const s = await p.voo(`${AJUDA} denovo(); so(); const l = { comeco: tem() }; passa(0.5, calmo); a.invulneravel = 0; R.ferir(30); l.vida = Math.round(a.vida); derruba('foguete'); l.foguete = tem(); pula(20); N().tempo = 91; l.fim = acaba(true); return l;`);
  diz("2ª partida", s);
  confere("partida nova começa sem medalhas", Object.keys(s.comeco).length === 0, s.comeco);
  confere("abate de foguete: Na mosca", s.foguete.foguete === 1, s.foguete);
  confere("levou dano e não caiu: Casco de ferro, e não Nenhum dano", s.vida < 100 && s.fim.medalhas.inteiro === 1 && !s.fim.medalhas.limpo, s);
  confere("venceu: o prêmio da vitória mais as medalhas", s.fim.titulo === "Vitória!" && s.fim.moedas === [500, 400, 300, 200, 200][+s.fim.linhas[0].match(/(\d)º/)[1] - 1] + Math.min(P.medTeto, vale(s.fim.medalhas)), s.fim);
  confere("com menos medalhas o título fala em moedas", s.fim.alto === "Medalhas +" + vale(s.fim.medalhas) + " moedas", s.fim.alto);

  // 3ª partida: cai, e depois derruba quem derrubou (vingança); sem Casco de ferro. 4ª: partida curta ou sem abate não dá medalha de terminar bem
  const v = await p.voo(`${AJUDA} denovo(); so(); passa(0.5, calmo); const l = {}, k = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time), quem = R.inimigos[k]; a.invulneravel = 0; R.ferir(1000, quem); l.caiu = N().algoz ? 1 : 0;
    for (let n = 0; n < 200 && !(__voo.estado === 'voando' && a.vida === 100); n++) passa(0.05); const c = R.inimigos.indexOf(quem); R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000); l.vinganca = tem(); N().tempo = 91; l.fim = acaba(true);
    denovo(); so(); passa(0.5, calmo); derruba(); pula(20); N().tempo = 60; l.curta = acaba(true).medalhas; denovo(); so(); passa(0.5, calmo); N().tempo = 120; l.semAbate = acaba(true).medalhas; return l;`);
  diz("3ª e 4ª partidas", v);
  confere("derrubou quem derrubou: Vingança", v.caiu === 1 && v.vinganca.vinganca === 1, v);
  confere("quem caiu não leva Casco de ferro nem Nenhum dano", !v.fim.medalhas.inteiro && !v.fim.medalhas.limpo, v.fim.medalhas);
  confere("partida de menos de um minuto e meio não dá Nenhum dano", !v.curta.limpo && !v.curta.inteiro, v.curta);
  confere("sem derrubar ninguém não ganha medalha", Object.keys(v.semAbate).length === 0, v.semAbate);
}, 3);
