// NOME: Partida: paga certo, uma vez só, com as medalhas
// O QUE CONFERE: Joga um mata-mata, uma sobrevivência, uma missão e um voo livre até o fim. Confere se o que entrou na carteira é o que a tela
//   do fim mostrou, se as medalhas saíram, se tocar em "Jogar de novo" não paga outra vez e se sair no meio dá só os pontos do que foi feito.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedidos de 28/12/2026 ("se for a equipe vencedora ganha dinheiro além dos baús" e o prêmio pelo lugar na equipe).
//
import { teste, confere, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const carteira = "const q = T.hangar.perfil; const antes = { moedas: q.moedas, xp: q.xp, partidas: q.numeros.partidas, caixas: q.caixas.comum + q.caixas.rara + q.caixas.lendaria };";
  const mata = "const mata = (n) => { let k = 0; for (let v = 0; v < 600 && k < n && __voo.estado === 'voando'; v++) { a.vida = 100; a.invulneravel = 3; const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0) { R.inimigos[c].invulneravel = 0; T.ferirK(c, 1000); k++; } passa(0.25); } return k; };";
  const conta = "const conta = () => { const p = T.hangar.perfil; return { moedas: p.moedas - antes.moedas, xp: p.xp - antes.xp, partidas: p.numeros.partidas - antes.partidas, caixas: p.caixas.comum + p.caixas.rara + p.caixas.lendaria - antes.caixas }; }; const tela = () => { const e = document.querySelector('#fim-premio'); e.click(); const n = (t) => +String(t).replace(/[^0-9]/g, ''); return { titulo: document.querySelector('#fim-titulo').textContent, escondido: e.hidden, linhas: [...e.querySelectorAll('.fp-moedas li')].map((l) => [l.children[0].textContent, (/^[−-]/.test(l.children[1].textContent) ? -1 : 1) * n(l.children[1].textContent)]), medalhas: [...e.querySelectorAll('.fp-medalhas > div')].length, pontosDasMedalhas: e.querySelector('h3 small') ? n(e.querySelector('h3 small').textContent) : 0 }; };";
  const soma = (l: [string, number][]) => l.reduce((s, x) => s + x[1], 0);
  const mm = async () => {
    const p = await abreJogo({ nome: "mata-mata", perfil: { xp: 90000 } });      // nível alto: subir de nível não entra na conta
    confere("mata-mata: decolou", await p.voa({ modo: "equipe", cenario: "litoral" }));
    const r = await p.voo(`${carteira} ${mata} ${conta} const n = mata(5); T.pontuar(0, 900); T.tempoPartida(0.4); passa(1); return { n, estado: __voo.estado, tela: tela(), ganhou: conta(), pontos: Math.floor(R.fichas.find((f) => f.jogador).pontos), lugar: +document.querySelector('#fim-texto').textContent.match(/em (\\d)º/)[1] };`);
    confere("mata-mata: venceu e acabou", r.n === 5 && r.estado === "fim" && r.tela.titulo === "Vitória!", r);
    confere("mata-mata: a carteira recebeu o que a tela mostrou", r.ganhou.moedas > 0 && soma(r.tela.linhas) === r.ganhou.moedas, r);
    confere("mata-mata: tem a linha da vitória, com o prêmio do lugar", r.tela.linhas.some((l: any) => l[0] === `Vitória, ${r.lugar}º lugar` && l[1] === [500, 400, 300, 200, 200][r.lugar - 1]), r);
    confere("mata-mata: contou uma partida e deu a caixa", r.ganhou.partidas === 1 && r.ganhou.caixas >= 1, r.ganhou);
    // (28/12/2026, 12.2: as medalhas pagam moedas; antes valiam só pontos)
    confere("mata-mata: 5 abates seguidos dão medalhas, que valem moedas e pontos", r.tela.medalhas >= 2 && r.tela.pontosDasMedalhas > 0 && r.ganhou.xp > r.pontos && r.tela.linhas.some((l: any) => l[0] === "Medalhas" && l[1] === r.tela.pontosDasMedalhas), r);
    // de novo: a partida nova começa do zero e a de antes não é paga outra vez
    const d = await p.voo(`${carteira} ${conta} document.querySelector('#denovo').click(); passa(2); return { ganhou: conta(), estado: __voo.estado, abates: T.combate().abates };`);
    confere('"Jogar de novo" não paga outra vez', d.ganhou.moedas === 0 && d.ganhou.partidas === 0 && d.estado === "voando", d);
    // sair no meio: valem os pontos feitos (e os das medalhas), sem moeda nem caixa
    const s = await p.voo(`${carteira} ${mata} ${conta} q.desafios.lista.forEach((d) => { d.pago = true; }); q.desafios.extra = true;
      const n = mata(3), pontos = Math.floor(R.fichas.find((f) => f.jogador).pontos); tecla('KeyP'); passa(0.1); document.querySelector('#pausa-menu').click(); passa(0.3); return { n, pontos, ganhou: conta(), estado: __voo.estado, tela: T.tela() };`);
    confere("sair no meio: valem só os pontos do que foi feito", s.n === 3 && s.ganhou.moedas === 0 && s.ganhou.caixas === 0 && s.pontos > 0 && s.ganhou.xp >= s.pontos && s.ganhou.xp <= s.pontos + 300, s);
    confere("sair no meio: voltou para a tela inicial", s.tela === "menu", s.tela);
    // derrota: o prêmio pequeno
    await p.solta(); confere("mata-mata: decolou para perder", await p.voa({ modo: "equipe", cenario: "litoral" }));
    const l = await p.voo(`${carteira} ${conta} a.invulneravel = 99; T.pontuar(1, 900); T.tempoPartida(0.3); passa(1); return { tela: tela(), ganhou: conta() };`);
    confere("derrota: paga 50 e não dá caixa", l.tela.titulo === "Derrota" && l.tela.linhas.some((x: any) => x[0] === "Derrota" && x[1] === 50) && l.ganhou.caixas === 0, l);
  };
  const outros = async () => {
    const p = await abreJogo({ nome: "outros modos" });
    confere("sobrevivência: decolou", await p.voa({ modo: "sobrevivencia", cenario: "litoral" }));
    const r = await p.voo(`${carteira} ${mata} ${conta} const n = mata(12), nivel = T.combate().nivel; a.invulneravel = 0; T.morrer(); passa(6); return { n, nivel, estado: __voo.estado, tela: tela(), ganhou: conta() };`);
    confere("sobrevivência: acabou quando o caça caiu", r.n === 12 && r.nivel >= 2 && r.estado === "fim", r);
    confere("sobrevivência: a carteira recebeu o que a tela mostrou", r.ganhou.moedas > 0 && soma(r.tela.linhas) === r.ganhou.moedas, r);
    await p.solta(); confere("missão: decolou", await p.voa({ modo: "missoes", missao: 1 }));
    const m = await p.voo(`${carteira} ${conta} for (let v = 0; v < 400 && __voo.estado === 'voando'; v++) { a.vida = 100; a.invulneravel = 3; const U = T.unidades(); U.forEach((u, k) => { if (u.vivo && u.alvo !== false && v % 6 === 0) T.ferirU(k, 5000); }); const c = R.inimigos.findIndex((i) => i.vivo && i.time !== a.time); if (c >= 0 && v % 5 === 0) T.ferirK(c, 1000); passa(0.4); } return { estado: __voo.estado, tela: tela(), ganhou: conta(), estrelas: document.querySelectorAll('#fim .estrela, #fim [class*=estrela]').length };`);
    confere("missão: cumprida", m.estado === "fim" && /cumprida/i.test(m.tela.titulo + m.tela.linhas.map((l: any) => l[0]).join()), m);
    confere("missão: a carteira recebeu o que a tela mostrou", m.ganhou.moedas > 0 && soma(m.tela.linhas) === m.ganhou.moedas && m.ganhou.caixas >= 1, m);
    await p.solta(); confere("voo livre: decolou", await p.voa({ modo: "livre", cenario: "floresta" }));
    const l = await p.voo(`${carteira} ${conta} passa(6); T.ir(a.pos.x, R.superficie(a.pos.x, a.pos.z) + 60, a.pos.z, 0, 0, -80); passa(6); const f = __voo.estado, escondido = document.querySelector("#fim").hidden || document.querySelector("#fim-premio").hidden; return { f, escondido, ganhou: conta() };`);
    confere("voo livre não paga nada", l.ganhou.moedas === 0 && l.ganhou.xp === 0 && l.ganhou.partidas === 0 && l.escondido, l);
  };
  await Promise.all([mm(), outros()]);
}, 4);
