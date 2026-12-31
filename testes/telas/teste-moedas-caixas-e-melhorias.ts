// NOME: Moedas: partidas, caixas, prêmios e compras pagam o certo
// O QUE CONFERE: Todas as contas do dinheiro: o que cada partida paga, primeira vitória do dia, medalhas (pagam até para quem perde), desafios,
//   caixas (20 mil de cada tipo), prêmio do dia, caixa da base, presente do treino, compra de caça, melhorias e pinturas, e o progresso
//   guardado com defeito.
// DE ONDE VEM: Hangar, moedas e prêmios. Pedidos de 27/12 e 28/12/2026.
//
import { teste, confere, regras, sorteio as semente } from "./apoio/jogo.js";

const E = regras("valores.js", "economia.js").VOO_ECONOMIA, P = E.valores();
const ok = (nome: string, certo: unknown, ...veio: unknown[]) => confere(nome, !!certo, veio.length ? veio : undefined);
await teste(async () => {
  const TODOS = E.ORDEM, QUATRO = ['f16', 'viper', 'f18', 'f14'], D = '2026-12-28';
  const jogo = (p, x, dia) => E.pagarPartida(p, Object.assign({ modo: 'equipe', pontos: 0, abates: 0, resultado: 0 }, x), P, dia || D);

  // ---- perfil novo e perfis estragados
  {
    const p = E.novoPerfil(1000);
    ok('novo: um caça', Object.keys(p.cacas).join() === 'f16' && p.moedas === 0 && p.xp === 0);
    ok('arrumar nada', E.arrumar(null) === null && E.arrumar('x') === null && E.arrumar(7) === null);
    const q = E.arrumar({ moedas: -50, xp: 'abc', cacas: { f16: { motor: 99, pintura: 'nao_existe' }, naoexiste: {}, viper: { motor: -3, asas: 2.7 } }, pecas: { viper: 10, f18: -4, f14: 'z', xyz: 5 }, caixas: { comum: 'a', rara: 3 }, pinturas: ['ouro', 'falsa', 'ouro'], fotos: ['raio', 'nada'], meta: 'viper', foto: 'c_f22', nome: 'um nome comprido demais', bonus: { data: D, passo: 12 }, desafios: { lista: 'x' } });
    ok('arrumar: números', q.moedas === 0 && q.xp === 0 && q.cacas.f16.motor === 5 && q.cacas.viper.motor === 0 && q.cacas.viper.asas === 3, q.cacas);
    ok('arrumar: tira o que não existe', !q.cacas.naoexiste && !q.pecas.viper && !q.pecas.f18 && !q.pecas.f14 && !q.pecas.xyz && q.cacas.f16.pintura === 'original', q.pecas);
    ok('arrumar: listas', q.pinturas.join() === 'original,ouro' && q.fotos.join() === 'raio' && q.meta === null && q.foto === E.FOTOS[0].id && q.nome.length === 12 && q.bonus.passo === 5 && Array.isArray(q.desafios.lista), q);
    ok('arrumar duas vezes dá o mesmo', JSON.stringify(E.arrumar(JSON.parse(JSON.stringify(q)))) === JSON.stringify(q));
    let quebrou = 0;
    for (const x of [{}, { cacas: null }, { cacas: [], pecas: null, caixas: null, dia: null, numeros: null, fotos: null }, { dia: 5, bonus: 'x', desafios: [] }]) { try { const r = E.arrumar(x); E.premioDoDia(r, P, D); E.desafiosDoDia(r, P, D); jogo(r, { pontos: 10 }); } catch (e) { quebrou++; console.log(e.message); } }
    ok('perfil estragado não quebra', quebrou === 0);
  }
  // ---- comprar
  {
    const p = E.novoPerfil(1);
    ok('sem nível', E.comprarCaca(p, 'viper', P).motivo === 'nivel');
    p.xp = E.pontosDoNivel(P.viper_nivel, P);
    ok('sem moedas', E.comprarCaca(p, 'viper', P).motivo === 'moedas' && !p.cacas.viper);
    p.moedas = P.viper_preco; p.pecas.viper = 13;
    const q = E.precoDe(p, 'viper', P);
    ok('peça desconta', q.preco < q.cheio && q.preco === Math.ceil(P.viper_preco * (P.viper_pecas - 13) / P.viper_pecas / 10) * 10, q);
    ok('compra', E.comprarCaca(p, 'viper', P).ok && p.moedas === P.viper_preco - q.preco && p.pecas.viper === undefined);
    ok('não compra duas vezes', E.comprarCaca(p, 'viper', P).motivo === 'tem' && E.comprarCaca(p, 'naoexiste', P).ok === false);
    const r = E.novoPerfil(1); r.pecas.su57 = P.su57_pecas;
    ok('todas as peças: de graça em qualquer nível', E.precoDe(r, 'su57', P).preco === 0 && E.comprarCaca(r, 'su57', P).ok && r.moedas === 0);
  }
  // ---- melhorar e força
  {
    const p = E.novoPerfil(1); p.moedas = 1e7;
    let gasto = 0, n = 0; for (let k = 0; k < 7; k++) { const q = E.melhorar(p, 'f16', 'motor', P); if (q.ok) { gasto += q.pagou; n++; } else ok('melhoria: para no máximo', q.motivo === 'maximo' && k >= 5); }
    ok('melhorias somam a tabela', n === 5 && gasto === [1, 2, 3, 4, 5].reduce((s, k) => s + P['melhora' + k], 0), gasto);
    const f = E.forcaDe(p, 'f16', P); ok('força melhorada', Math.abs(f.vel - (1 + 5 * P.melhoraGanho / 100)) < 1e-9 && f.curva === 1, f);
    ok('sem melhorias', E.forcaDe(p, 'f16', P, true).vel === 1);
    ok('não melhora o que não tem', E.melhorar(p, 'su57', 'motor', P).ok === false);
    for (const id of TODOS) { const q = E.forcaNoOnline(E.forcaDe(p, id, P), P); ok('online igual ' + id, ['vel', 'curva', 'casco', 'tiro', 'radar'].every((x) => q[x] === 1) && q.misseis === 0 && q.flares === 0, q); }
    // o caça seguinte tem que ser melhor do que os de antes no conjunto
    const soma = TODOS.map((id) => { const x = E.forcaDe(p, id, P, true); return Math.round((x.vel + x.curva * 2 + x.casco + x.tiro + x.radar * 0.7) * 100) + x.misseis * 3 + x.flares * 2; });      // (a curva pesa mais)
    ok('cada caça vale mais que o anterior', soma.every((x, k) => k < 1 || x > soma[k - 1]), soma);
  
  }
  // ---- pinturas e fotos
  {
    const p = E.novoPerfil(1); p.moedas = 5000;
    ok('pintura cara', E.comprarPintura(p, 'ouro', P).motivo === 'moedas' && E.comprarPintura(p, 'original', P).ok === false && E.comprarPintura(p, 'nada', P).ok === false);
    ok('compra e usa', E.comprarPintura(p, 'areia', P).ok && E.usarPintura(p, 'f16', 'areia') && p.cacas.f16.pintura === 'areia' && p.moedas === 5000 - P.tinta_areia);
    ok('não usa a que não tem', !E.usarPintura(p, 'f16', 'ouro') && !E.usarPintura(p, 'viper', 'areia'));
    ok('fotos', E.temFoto(p, 'azul') && !E.temFoto(p, 'raio') && E.temFoto(p, 'c_f16') && !E.temFoto(p, 'c_viper') && !E.temFoto(p, 'zzz'));
  }
  // ---- caixas: 20 mil de cada, com as chances e o garantido
  for (const lista of [TODOS, QUATRO]) for (const tipo of ['comum', 'rara', 'lendaria']) {
    const s = semente(7), k = 'cx' + { comum: 'Comum', rara: 'Rara', lendaria: 'Lend' }[tipo], C = E.CAIXAS[tipo].chave, q = 'cx' + C;
    let extras = 0, moedasMin = 1e9, moedasMax = 0, pecasMin = 1e9, pecasMax = 0, seca = 0, maiorSeca = 0, erradas = 0;
    for (let n = 0; n < 20000; n++) {
      const p = E.novoPerfil(1); p.caixas[tipo] = 1; p.semExtra[tipo] = 0;
      const r = E.abrirCaixa(p, tipo, P, lista, s), t = r.pecas.reduce((a, x) => a + x.n, 0);
      if (r.extra) extras++; moedasMin = Math.min(moedasMin, r.moedas); moedasMax = Math.max(moedasMax, r.moedas); pecasMin = Math.min(pecasMin, t); pecasMax = Math.max(pecasMax, t);
      if (r.pecas.some((x) => x.caca === 'f16' || !lista.includes(x.caca)) || p.caixas[tipo] !== 0 || p.moedas !== r.moedas + r.sobra) erradas++;
    }
    ok(tipo + ': moedas na faixa', moedasMin === P[q + 'MoedasMin'] && moedasMax === P[q + 'MoedasMax'], moedasMin, moedasMax);
    ok(tipo + ': peças na faixa', pecasMin >= P[q + 'PecasMin'] && pecasMax === P[q + 'PecasMax'], pecasMin, pecasMax);
    ok(tipo + ': chance do extra', Math.abs(extras / 200 - P[q + 'Extra']) < 1.2, extras / 200);
    ok(tipo + ': peça só de caça que falta', erradas === 0, erradas);
    // o garantido, abrindo em seguida no mesmo perfil
    const p = E.novoPerfil(1), azar = () => 0.999999; let nada = 0;
    for (let n = 0; n < P[q + 'Garante']; n++) { p.caixas[tipo] = 1; const r = E.abrirCaixa(p, tipo, P, lista, azar); if (r.extra) break; nada++; }
    ok(tipo + ': extra garantido', nada === P[q + 'Garante'] - 1 || P[q + 'Extra'] >= 100, nada);
  }
  {
    const p = E.novoPerfil(1); ok('sem caixa não abre', E.abrirCaixa(p, 'comum', P, TODOS) === null && E.abrirCaixa(p, 'xx', P, TODOS) === null);
    for (const id of TODOS) if (id !== 'f16') p.cacas[id] = JSON.parse(JSON.stringify(p.cacas.f16));
    p.pinturas = E.PINTURAS.map((x) => x.id); p.fotos = E.FOTOS.map((x) => x.id); p.caixas.lendaria = 1;
    const r = E.abrirCaixa(p, 'lendaria', P, TODOS, semente(3)); ok('tem tudo: peças viram moedas', r.pecas.length === 0 && r.sobra >= P.cxLendariaPecasMin * P.cxPecaSobra && r.extra === null && p.moedas === r.moedas + r.sobra, r);
    const q = E.novoPerfil(1); q.pecas.viper = P.viper_pecas - 1; q.meta = 'viper'; q.caixas.rara = 1;
    const m = E.abrirCaixa(q, 'rara', P, QUATRO, semente(4)); ok('monta o caça na caixa', m.montou.includes('viper') && !!q.cacas.viper && q.pecas.viper === undefined && q.meta === null && m.pecas.reduce((a, x) => a + x.n, 0) >= P.cxRaraPecasMin, m);
    // só com os quatro caças de hoje: abre muitas e ninguém ganha peça de caça que o jogo não tem
    const z = E.novoPerfil(1); z.caixas.comum = 400; const s = semente(9); for (let n = 0; n < 400; n++) E.abrirCaixa(z, 'comum', P, QUATRO, s);
    ok('quatro caças: só peças deles', Object.keys(z.pecas).every((id) => QUATRO.includes(id)) && Object.keys(z.cacas).every((id) => QUATRO.includes(id)), z.pecas);
  }
  // ---- prêmio do dia
  {
    const p = E.novoPerfil(1); p.caixas.rara = 0;
    const dia = (n) => new Date(Date.UTC(2026, 11, 28 + n)).toISOString().slice(0, 10);
    const veio = []; for (let n = 0; n < 8; n++) { const r = E.pegarPremio(p, P, dia(n), TODOS, semente(n)); veio.push(r.que); ok('uma vez por dia', E.pegarPremio(p, P, dia(n), TODOS) === null); }
    ok('sete dias e recomeça', veio.join() === 'moedas,comum,moedas,pecas,moedas,rara,lendaria,moedas', veio);
    ok('pular dias não perde a conta', E.pegarPremio(p, P, dia(30), TODOS).que === 'comum');
    ok('relógio um dia atrás não dá de novo', E.pegarPremio(p, P, dia(29), TODOS) === null && p.bonus.data === dia(30));
    ok('relógio que estava errado: volta a valer', E.pegarPremio(p, P, dia(5), TODOS) === null && p.bonus.data === dia(5) && E.pegarPremio(p, P, dia(6), TODOS) !== null);
  }
  // ---- desafios
  {
    const vistos = {}; let repetiu = 0, parecidos = 0;
    for (let n = 0; n < 400; n++) { const p = E.novoPerfil(5), l = E.desafiosDoDia(p, P, new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10)); if (new Set(l.map((x) => x.tipo)).size !== 3) repetiu++; if (l.filter((x) => ['abates', 'tiros', 'misseis'].includes(x.tipo)).length > 1) parecidos++; for (const x of l) vistos[x.tipo] = (vistos[x.tipo] || 0) + 1; }
    ok('três diferentes por dia', repetiu === 0 && parecidos === 0 && Object.keys(vistos).length === Object.keys(E.DESAFIOS).length, vistos);
    const p = E.novoPerfil(1); E.desafiosDoDia(p, P, D); p.desafios.lista = [{ t: 'abates', k: 0, feito: 0, pago: false }, { t: 'partidas', k: 1, feito: 0, pago: false }, { t: 'sequencia', k: 2, feito: 0, pago: false }];
    let r = jogo(p, { abates: 5, sequencia: 2 }); ok('paga o que fez', r.desafios.length === 1 && r.moedasDesafios === P.desafio1);
    r = jogo(p, { abates: 9, sequencia: 3 }); ok('não paga duas vezes; sequência não soma', r.desafios.length === 0 && p.desafios.lista[2].feito === 3);
    r = jogo(p, { sequencia: 4 }); ok('sequência paga', r.desafios.length === 1 && !r.todos);
    const antes = p.caixas.rara; r = jogo(p, { saiu: true, pontos: 1 }); ok('sair não conta partida', p.desafios.lista[1].feito === 3 && !r.todos);
    r = jogo(p, {}); ok('os três: caixa rara, uma vez', r.todos && p.caixas.rara === antes + 1); r = jogo(p, { abates: 50 }); ok('a rara não se repete', !r.todos && p.caixas.rara === antes + 1);
  }
  // ---- pagamento
  {
    const p = E.novoPerfil(1); p.desafios = { data: D, lista: [], extra: false };
    let r = jogo(p, { pontos: 900, resultado: 1 });
    ok('primeira vitória em dobro', r.moedas === P.ecoVitoria * P.ecoPrimeira && r.primeira && r.caixas.comum === 1 && p.xp === 900, r);
    r = jogo(p, { pontos: 100, resultado: 1 }); ok('segunda seguida: paga o mesmo de sempre (e sobe de nível)', r.moedas === P.ecoVitoria && !r.primeira && r.serie === 2 && r.subiu.length === 1 && r.moedasNivel === P.ecoSubir * 2 && r.caixas.comum === 2, r);
    r = jogo(p, { pontos: 100, resultado: 0 }); ok('empate não zera a sequência', r.moedas === P.ecoEmpate && r.caixas.comum === 0 && r.serie === 2);
    r = jogo(p, { pontos: 0, resultado: -1 }); ok('derrota zera a sequência', r.moedas === P.ecoDerrota && r.serie === 0 && r.serieAntes === 2);
    r = jogo(p, { pontos: 700, resultado: 1, saiu: true }); ok('saiu no meio: só os pontos', r.moedas === 0 && r.pontos === 700 && r.caixas.comum + r.caixas.rara === r.subiu.length && p.numeros.partidas === 4, r);
    for (const x of [NaN, -500, undefined, null, 'abc', Infinity]) { const m = p.moedas, xp = p.xp; r = jogo(p, { pontos: x, resultado: 0, abates: x, tempo: x }); ok('pontos estranhos: ' + x, Number.isFinite(p.moedas) && Number.isFinite(p.xp) && p.moedas >= m && p.xp >= xp && p.xp - xp < 1e9, r.moedas); }
    let caixas = 0, limite = 0; const q = E.novoPerfil(1); q.desafios = { data: D, lista: [], extra: false }; for (let n = 0; n < 12; n++) { const z = jogo(q, { pontos: 0, resultado: 1 }); caixas += z.caixas.comum; if (z.limite) limite++; }
    ok('limite de caixas por dia', caixas === P.cxPorDia && limite === 12 - P.cxPorDia, caixas, limite);
    r = jogo(q, { pontos: 0, resultado: 1 }, '2026-12-29'); ok('no outro dia volta', r.caixas.comum === 1 && r.primeira);
    r = jogo(E.novoPerfil(1), { modo: 'sobrevivencia', pontos: 50000, niveis: 20 }); ok('sobrevivência: só os níveis pagam', r.moedas === 20 * P.ecoNivelSobrev && r.linhas.length === 1 && r.caixas.rara >= 1, r.linhas);
    const s = (niveis, saiu) => { const z = E.novoPerfil(1); z.desafios = { data: D, lista: [], extra: false }; return jogo(z, { modo: 'sobrevivencia', pontos: 0, niveis, saiu }); };
    ok('caixa na sobrevivência', s(P.cxSobrevComum - 1).caixas.comum === 0 && s(P.cxSobrevComum).caixas.comum === 1 && s(P.cxSobrevRara).caixas.rara === 1 && s(P.cxSobrevRara, true).caixas.rara === 0);
    const m = E.novoPerfil(1); m.desafios = { data: D, lista: [], extra: false }; r = jogo(m, { modo: 'missoes', missao: 6, cumpriu: true, novas: 3, tres: true }); ok('missão com três estrelas', r.moedas === P.ecoMissao6 && r.caixas.rara === 1);
    r = jogo(m, { modo: 'missoes', cumpriu: true, repetidas: 3 }); ok('missão repetida', r.moedas === P.ecoMissao1 && r.caixas.comum === 1 && r.caixas.rara === 0);
    r = jogo(m, { modo: 'missoes', cumpriu: false, pontos: 200 }); ok('missão falhou', r.moedas === 0 && r.pontos === 200 && r.caixas.comum === 0);
    const u = E.novoPerfil(1); u.desafios = { data: D, lista: [], extra: false }; r = jogo(u, { pontos: E.pontosDoNivel(11, P) }); ok('dez níveis de uma vez', r.subiu.length === 10 && r.caixas.lendaria === 1 && r.caixas.rara === 1 && r.caixas.comum === 8 && r.patente === 'Major' && u.fotos.includes('bussola') && u.fotos.includes('fenix'), r.caixas, r.patente);
  }
  // ---- níveis e patentes
  {
    let ant = -1; for (let n = 1; n < 60; n++) { const x = E.pontosDoNivel(n, P); ok('nível ' + n, x > ant && E.nivelDe(x, P).nivel === n && (n === 1 || E.nivelDe(x - 1, P).nivel === n - 1)); ant = x; }
    ok('patentes nas pontas', E.patenteDe(1, P).nome === 'Aspirante' && E.patenteDe(499, P).nome === 'Marechal do ar' && E.patenteDe(499, P).proxima === null);
  }
  // ---- quem já jogava
  {
    for (const [abates, est, caca] of [[0, 0, null], [5, 0, 'f14'], [340, 6, 'f14'], [1999, 18, 'viper'], [2000, 18, 'f16'], [50000, 18, 'f18']]) {
      const p = E.novoPerfil(1), r = E.chegada(p, { abates, estrelas: est, caca }, P);
      ok('chegada ' + abates, p.moedas <= P.velhoTeto && p.moedas === Math.min(P.velhoTeto, abates * P.velhoAbate + est * P.velhoEstrela) && (!caca || p.cacas[caca]) && E.nivelDe(p.xp, P).nivel === r.nivel && r.jogava === (abates > 0 || est > 0 || (!!caca && caca !== 'f16')), r);
    }
    const p = E.novoPerfil(1), r = E.chegada(p, {}, P); ok('chegada vazia', !r.jogava && p.moedas === 0 && p.caixas.rara === P.inicioCaixas, r);
  }
  // ---- vitórias seguidas (28/12/2026, 12.2: "+10% cada, até +50%: tira isso". A conta das seguidas ficou só para a conquista Invencível)
  {
    const p = E.novoPerfil(1), limpa = () => { p.desafios = { data: D, lista: [], extra: false }; }; p.dia = { data: D, caixas: 0, vitoria: true };
    const veio = []; for (let n = 0; n < 9; n++) { limpa(); veio.push(jogo(p, { resultado: 1 }).moedas); }
    ok('nove vitórias seguidas pagam sempre o mesmo', veio.every((x) => x === P.ecoVitoria), veio);
    ok('melhor sequência fica nos números', p.numeros.melhorSerie === 9);
    limpa(); jogo(p, { saiu: true, pontos: 10 }); ok('sair no meio zera', p.serie === 0 && p.numeros.melhorSerie === 9);
    limpa(); jogo(p, { resultado: 1 }); limpa(); jogo(p, { modo: 'sobrevivencia', niveis: 1 }); ok('sobrevivência curta não mexe', p.serie === 1);
    limpa(); jogo(p, { modo: 'missoes', cumpriu: false }); ok('missão falhada não mexe', p.serie === 1);
    limpa(); jogo(p, { modo: 'missoes', cumpriu: true }); limpa(); jogo(p, { modo: 'sobrevivencia', niveis: 9 }); limpa(); jogo(p, { modo: 'sobrevivencia', niveis: 2, saiu: true }); ok('missão cumprida e sobrevivência não mexem na sequência', p.serie === 1);
    const q = E.novoPerfil(1); q.desafios = { data: D, lista: [], extra: false }; const a1 = jogo(q, { modo: 'missoes', missao: 1, cumpriu: true }); q.desafios.lista = []; const a2 = jogo(q, { modo: 'sobrevivencia', niveis: 5 }); q.desafios.lista = [];
    ok('missão e sobrevivência não gastam a primeira vitória do dia', !a1.primeira && !a2.primeira && a1.moedas === P.ecoMissao1 && a2.moedas === 5 * P.ecoNivelSobrev && jogo(q, { resultado: 1 }).primeira);
  }
  // ---- medalhas (28/12/2026, 12.2: "essas medalhas dão bônus em moedas independente de quem ganhou… de 10 até 60")
  {
    const p = E.novoPerfil(1), limpa = (vitoria = true) => { p.desafios = { data: D, lista: [], extra: false }; p.dia = { data: D, caixas: 0, vitoria }; };
    const M = { duplo: 2, triplo: 1, naoexiste: 9, foguete: 0, vinganca: -3 }, certo = 2 * P.medDuplo + P.medTriplo;
    limpa(); let r = jogo(p, { medalhas: M });
    ok('medalhas valem moedas e pontos, o mesmo tanto', r.moedas === P.ecoEmpate + certo && r.moedasMedalhas === certo && r.dasMedalhas === certo && p.xp === certo && r.pontos === certo && r.medalhas.length === 2 && p.numeros.medalhas === 3 && r.linhas.some((l) => l[0] === 'Medalhas' && l[1] === certo), r);
    const veio = [1, 0, -1].map((resultado) => { limpa(); return jogo(p, { resultado, medalhas: M }).moedas; });
    ok('o bônus é igual para quem vence, empata ou perde', veio.join() === [P.ecoVitoria, P.ecoEmpate, P.ecoDerrota].map((x) => x + certo).join(), veio);
    limpa(false); r = jogo(p, { resultado: 1, medalhas: M }); ok('a primeira vitória do dia não dobra as medalhas', r.primeira && r.moedas === P.ecoVitoria * P.ecoPrimeira + certo, r.linhas);
    limpa(); r = jogo(p, { medalhas: M, saiu: true }); ok('quem sai no meio fica com os pontos, sem as moedas', r.moedas === 0 && r.moedasMedalhas === 0 && r.pontos === certo, r);
    limpa(); r = jogo(p, { pontos: 40, medalhas: { multiplo: 500 } }); ok('o máximo por partida', r.moedas === P.ecoEmpate + P.medTeto && r.medalhasNoTeto && r.dasMedalhas === P.medTeto && r.pontos === 40 + P.medTeto, r);
    limpa(); r = jogo(p, { modo: 'sobrevivencia', niveis: 2, medalhas: { multiplo: 500 } }); ok('na sobrevivência o máximo é menor', r.moedas === 2 * P.ecoNivelSobrev + P.medTetoSobrev && P.medTetoSobrev < P.medTeto, r.linhas);
    limpa(); r = jogo(p, { modo: 'missoes', missao: 1, cumpriu: true, medalhas: { duplo: 1 } }); ok('nas missões, só pontos', r.moedas === P.ecoMissao1 && r.moedasMedalhas === 0 && r.dasMedalhas === P.medDuplo, r);
    limpa(); r = jogo(p, {}); ok('sem medalha não aparece a linha', !r.linhas.some((l) => l[0] === 'Medalhas'), r.linhas);
    for (const x of [null, 5, 'a', []]) { let q = 0; try { jogo(p, { medalhas: x === null ? undefined : x }); } catch (e) { q = 1; } ok('medalhas estranhas: ' + JSON.stringify(x), q === 0 && Number.isFinite(p.moedas)); }
    ok('todas têm valor na tabela, de 10 a 60', Object.values(E.MEDALHAS).every((m) => P[m.chave] >= 10 && P[m.chave] <= 60));
  }
  // ---- caixa da base
  {
    const H = 3600e3, p = E.novoPerfil(1), t = 1e12;
    ok('a primeira já espera pronta', E.caixaDaBase(p, P, t).pode && E.pegarDaBase(p, P, t) === 'comum' && p.caixas.comum === 1);
    ok('depois espera as horas da tabela', !E.caixaDaBase(p, P, t + 1).pode && E.pegarDaBase(p, P, t + P.baseHoras * H - 1) === null && Math.abs(E.caixaDaBase(p, P, t + P.baseHoras * H / 2).parte - 0.5) < 1e-6);
    ok('não acumula', E.pegarDaBase(p, P, t + 100 * P.baseHoras * H) === 'comum' && E.pegarDaBase(p, P, t + 100 * P.baseHoras * H + 5) === null && p.caixas.comum === 2);
    ok('relógio para trás não dá outra', E.pegarDaBase(p, P, t) === null && p.base.hora === t && E.caixaDaBase(p, P, t + P.baseHoras * H).pode);
  }
  // ---- treino com o comandante: o presente vem uma vez só
  {
    const p = E.novoPerfil(1), a = p.moedas, b = p.caixas.rara, r = E.pagarTreino(p, P);
    ok('treino: paga', r && r.moedas === P.treinoMoedas && r.rara === P.treinoCaixas && p.moedas === a + P.treinoMoedas && p.caixas.rara === b + P.treinoCaixas && p.treino === 1, r);
    ok('treino: só uma vez', E.pagarTreino(p, P) === null && p.moedas === a + P.treinoMoedas && p.caixas.rara === b + P.treinoCaixas);
    p.historia = 1; const q = E.arrumar(JSON.parse(JSON.stringify(p)));
    ok('treino: guardado não paga de novo', q.treino === 1 && q.historia === 1 && E.pagarTreino(q, P) === null);
    const v = E.arrumar({ moedas: 10, cacas: { f16: {} } });
    ok('quem já jogava antes do treino existir: vê a história e pode ganhar o presente', v.historia === 0 && v.treino === 0 && !!E.pagarTreino(v, P));
    ok('treino estragado', E.arrumar({ treino: 'x', historia: -3, cacas: { f16: {} } }).treino === 0 && E.arrumar({ treino: 'x', historia: -3, cacas: { f16: {} } }).historia === 0);
    ok('treino feito sai do "quase lá"', !E.quaseLa(p, P, D, 1e12, TODOS).some((x) => x.tipo === 'treino'));
  }
  // ---- conquistas
  {
    const p = E.novoPerfil(1); ok('doze, três graus subindo', E.CONQUISTAS.length === 12 && E.CONQUISTAS.every((c) => c.metas[0] < c.metas[1] && c.metas[1] < c.metas[2]));
    ok('nada pronto no começo', E.conquistas(p, P).every((c) => !c.pode && c.nivel === 0));
    p.numeros.abates = 300; let c = E.conquistas(p, P).find((x) => x.id === 'cacador'); ok('pronta no primeiro grau', c.pode && c.grau === 1 && c.moedas === P.conquista1);
    ok('paga um grau de cada vez', E.pegarConquista(p, 'cacador', P).moedas === P.conquista1 && E.pegarConquista(p, 'cacador', P).moedas === P.conquista2 && E.pegarConquista(p, 'cacador', P) === null && p.moedas === P.conquista1 + P.conquista2);
    p.numeros.abates = 1e6; E.pegarConquista(p, 'cacador', P); c = E.conquistas(p, P).find((x) => x.id === 'cacador'); ok('no ouro, acabou', c.tudo && !c.pode && E.pegarConquista(p, 'cacador', P) === null && E.pegarConquista(p, 'naoexiste', P) === null);
    const q = E.arrumar({ conquistas: { cacador: 99, xx: 2 }, serie: -4, base: 'x', treino: 'y' }); ok('arrumar conquistas', q.conquistas.cacador === 3 && q.conquistas.xx === undefined && q.serie === 0 && q.base.hora === 0 && q.treino === 0, q);
  }
  // ---- trilha da carreira, poder e "quase lá"
  {
    const l = E.trilha(P, 1, 50); ok('trilha: do nível 2 ao 50, com todos os caças e patentes', l.length === 49 && l.flatMap((x) => x.cacas).length === TODOS.length - 1 && l.filter((x) => x.patente).length === E.PATENTES.length - 1 && l.every((x) => x.moedas === P.ecoSubir * x.nivel && E.CAIXAS[x.caixa]));
    const p = E.novoPerfil(1), poder = TODOS.map((id) => E.poderDe(p, id, P)); ok('poder: 500 no primeiro e subindo', poder[0] === 500 && poder.every((x, k) => !k || x > poder[k - 1]), poder); console.log('poder:', poder.join(' '));
    p.moedas = 1e6; E.melhorar(p, 'f16', 'radar', P); ok('melhoria aumenta o poder', E.poderDe(p, 'f16', P) > 500 && E.poderDe(p, 'f16', P, true) === 500);
    const n = E.novoPerfil(1), agora = 1e12; let q = E.quaseLa(n, P, D, agora, TODOS); ok('quase lá: o que está pronto vem antes', q[0].pronto && q.filter((x) => x.pronto).map((x) => x.tipo).sort().join() === 'base,dia,treino' && q.every((x) => x.parte >= 0 && x.parte <= 1 && x.onde), q);
    E.pegarDaBase(n, P, agora); E.pegarPremio(n, P, D, TODOS); E.pagarTreino(n, P); q = E.quaseLa(n, P, D, agora, TODOS); ok('quase lá: depois de pegar, só o que falta', q.every((x) => !x.pronto) && new Set(q.map((x) => x.tipo)).size === q.length && q.every((x, k) => !k || x.parte <= q[k - 1].parte), q);
    n.xp = E.pontosDoNivel(2, P) + 1; n.moedas = P.f5_preco; q = E.quaseLa(n, P, D, agora, TODOS); ok('quase lá: caça que já dá para comprar', q[0].tipo === 'caca' && q[0].pronto && q[0].id === 'f5', q[0]);
    n.xp = 0; q = E.quaseLa(n, P, D, agora, TODOS).find((x) => x.tipo === 'caca'); ok('quase lá: sem nível não diz que está pronto', !q.pronto && !q.noNivel && q.parte < 1, q);
    for (const id of TODOS) n.cacas[id] = n.cacas.f16; ok('quase lá: com todos os caças não quebra', !E.quaseLa(n, P, D, agora, TODOS).some((x) => x.tipo === 'caca'));
  }
}, 2);
