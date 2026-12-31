// NOME: Prêmio certo: pelo lugar na equipe, por nível e por missão
// O QUE CONFERE: No 5 × 5, a equipe que vence recebe 500, 400, 300 e, do 4º lugar em diante, 200; a que perde, 50 para todos. Na sobrevivência,
//   15 por nível e até 60 em medalhas; nas missões, de 20 a 50. Confere na tela do fim, na carteira, nos avisos do voo e nos cartões de escolher o modo.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedido de 28/12/2026 ("sobrevivência 15 moedas por nível, missões 20 até 50, 5x5 500, 400, 300, 200 e 50 para quem perdeu").
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  // nível alto e desafios pagos: só o prêmio da partida entra na conta. A primeira vitória do dia já foi
  const prepara = "const q = T.hangar.perfil, dia = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); const prepara = () => { q.serie = 0; q.dia = { data: dia, caixas: 0, vitoria: true }; q.desafios.lista.forEach((d) => { d.pago = true; }); q.desafios.extra = true; return q.moedas; };";
  const linhas = "const linhas = () => { document.querySelector('#fim-premio').click(); return [...document.querySelectorAll('#fim-premio .fp-moedas li')].map((l) => l.textContent); };";
  const mm = async () => {
    const p = await abreJogo({ nome: "mata-mata", perfil: { xp: 86000 } });
    confere("mata-mata: decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
    const casos = [[1, 1, 500], [2, 1, 400], [3, 1, 300], [4, 1, 200], [5, 1, 200], [1, -1, 50], [5, -1, 50], [2, 0, 200]];
    const veio = await p.voo(`${prepara} ${linhas} const veio = [];
      for (const [lugar, vence] of ${JSON.stringify(casos)}) {
        const antes = prepara(), nos = R.fichas.filter((f) => f.time === 0 && !f.jogador), eles = R.fichas.filter((f) => f.time === 1), eu = R.fichas.find((f) => f.jogador);
        a.invulneravel = 99; T.tempoPartida(0.2);
        nos.forEach((f, k) => { f.pontos = k < lugar - 1 ? 900 : 10; }); eu.pontos = 500; const nosso = nos.reduce((s, f) => s + f.pontos, 500);
        eles.forEach((f, k) => { f.pontos = vence > 0 ? 0 : vence < 0 ? 5000 : k ? 0 : nosso; });
        for (let n = 0; n < 40 && __voo.estado !== 'fim'; n++) passa(0.05);
        veio.push({ lugar, vence, estado: __voo.estado, moedas: q.moedas - antes, linhas: linhas(), texto: document.querySelector('#fim-texto').textContent });
        document.querySelector('#denovo').click(); passa(1);
      } return veio;`);
    casos.forEach(([lugar, vence, certo]: any, k: number) => {
      const v = veio[k], nome = vence > 0 ? `venceu em ${lugar}º lugar` : vence < 0 ? `perdeu em ${lugar}º lugar` : "empatou";
      confere(`5 × 5, ${nome}: ${certo} moedas`, v.estado === "fim" && v.moedas === certo && v.linhas.length === 1 && v.linhas[0].endsWith("+" + certo), v);
      confere(`5 × 5, ${nome}: a tela diz o mesmo lugar`, (vence <= 0 || v.linhas[0].includes(lugar + "º lugar")) && v.texto.includes(lugar + "º na sua equipe"), v);
    });
    // a primeira vitória do dia continua valendo o dobro, escrita na tela. Vitória seguida não paga mais nada a mais (28/12/2026, 12.2)
    const d = await p.voo(`${prepara} ${linhas} const veio = []; prepara(); q.dia.vitoria = false;
      for (let k = 0; k < 2; k++) { const antes = q.moedas; a.invulneravel = 99; T.tempoPartida(0.2); R.fichas.forEach((f) => { f.pontos = f.jogador ? 500 : 0; }); for (let n = 0; n < 40 && __voo.estado !== 'fim'; n++) passa(0.05); veio.push([q.moedas - antes, linhas()]); document.querySelector('#denovo').click(); passa(1); } return veio;`);
    confere("primeira vitória do dia em dobro, escrita na tela", d[0][0] === 1000 && d[0][1].some((x: string) => /Primeira vitória do dia\+500/.test(x)), d);
    confere("segunda vitória seguida: paga 500, sem bônus nenhum", d[1][0] === 500 && d[1][1].length === 1 && !/seguida/i.test(d[1][1].join()), d);
  };
  const outros = async () => {
    const p = await abreJogo({ nome: "outros modos", perfil: { xp: 86000 } });
    // os cartões e o "Como jogar" dizem os mesmos números
    await p.roda("__vooTeste.mostrar('inicio'); return 1"); await p.espera(500);
    const c = await p.roda("document.querySelector('[data-modo=missoes]').click(); const t = (e) => e.textContent.trim(); return { modos: ['sobrevivencia', 'equipe', 'missoes'].map((m) => t(document.querySelector('[data-paga=' + m + ']'))), missoes: [...document.querySelectorAll('.missao .ganha')].map(t) }");
    confere("cartões dos modos", c.modos.join(" | ") === "15 por nível | até 500 | 20 a 50", c.modos);
    confere("cartões das missões: de 20 a 50, da mais fácil à mais difícil", c.missoes.join() === "20,25,30,35,40,50", c.missoes);
    await p.roda("__vooTeste.mostrar('comojogar'); return 1"); const t = await p.roda("return document.getElementById('cj-moedas').textContent");
    confere('"Como jogar" diz os números', ["500, 400, 300", "4º em diante, 200", "perde ganha 50", "15 por nível", "20 a 50"].every((x) => t.includes(x)), t);
    await p.roda("__vooTeste.mostrar('menu'); return 1"); await p.espera(300);
    confere("sobrevivência: decolou", await p.voa({ modo: "sobrevivencia", cenario: "litoral" }));
    const s = await p.voo(`${prepara} ${linhas} const antes = prepara(), g = document.querySelector('#abate-ganho'), avisos = { abate: '', nivel: '' };
      for (let v = 0; v < 900 && T.combate().nivel < 4; v++) { a.vida = 100; a.invulneravel = 3; const n = T.combate().nivel, k = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time);
        if (k >= 0) { R.inimigos[k].invulneravel = 0; T.ferirK(k, 1000); if (!g.hidden) avisos.abate = g.className + ' ' + g.textContent; }
        passa(0.25); if (T.combate().nivel > n && !g.hidden) avisos.nivel = g.className + ' ' + g.textContent; }
      const nivel = T.combate().nivel; a.invulneravel = 0; T.morrer(); passa(5); return { nivel, estado: __voo.estado, moedas: q.moedas - antes, linhas: linhas(), avisos };`);
    // (mudou de propósito em 28/12/2026: as medalhas pagam moedas; na sobrevivência, no máximo 60 por partida)
    confere("sobrevivência: 3 níveis passados pagam 45 moedas, e as medalhas no máximo 60", s.nivel === 4 && s.estado === "fim" && s.moedas === 45 + 60 && s.linhas.length === 2 && /3 níveis passados\+45/.test(s.linhas[0]) && /Medalhas\+60/.test(s.linhas[1]), s);
    confere("no voo, o abate mostra pontos", /^em-pontos \+\d+$/.test(s.avisos.abate), s.avisos);
    confere("no voo, passar de nível mostra 15 moedas", s.avisos.nivel.trim() === "+15", s.avisos);
    await p.solta(); confere("missão 5: decolou", await p.voa({ modo: "missoes", missao: 5 }));
    const m = await p.voo(`${prepara} ${linhas} const antes = prepara(); for (let v = 0; v < 400 && __voo.estado === 'voando'; v++) { a.vida = 100; a.invulneravel = 3; if (v % 6 === 0) T.unidades().forEach((u, k) => { if (u.vivo && u.alvo !== false) T.ferirU(k, 5000); }); const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0 && v % 5 === 0) T.ferirK(c, 1000); passa(0.4); } return { estado: __voo.estado, titulo: document.querySelector('#fim-titulo').textContent, moedas: q.moedas - antes, linhas: linhas() };`);
    confere("missão 5: paga 40 moedas, com qualquer número de estrelas", m.estado === "fim" && /cumprida/i.test(m.titulo) && m.moedas === 40 && m.linhas.length === 1 && /Missão 5 cumprida\+40/.test(m.linhas[0]), m);
    // no online, cada um por si: os três primeiros como os três primeiros lugares, e os outros como quem perdeu
    const o = await p.roda("const E = VOO_ECONOMIA, P = E.valores(); return [1, 2, 3, 4, 9].map((lugar) => { const x = E.novoPerfil(1); x.dia = { data: '2027-01-01', caixas: 0, vitoria: true }; x.desafios = { data: '2027-01-01', lista: [], extra: false }; return E.pagarPartida(x, { modo: 'equipe', rede: true, todos: true, lugar, resultado: lugar === 1 ? 1 : lugar < 4 ? 0 : -1 }, P, '2027-01-01').moedas; })");
    confere("cada um por si: 500, 400, 300 e, dali em diante, 50", o.join() === "500,400,300,50,50", o);
  };
  await Promise.all([mm(), outros()]);
}, 4);
