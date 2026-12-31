// NOME: Menus: todos os botões cabem, dão para tocar e não encostam
// O QUE CONFERE: Abre todas as telas e abas em três tamanhos de celular deitado. Em cada uma, todo botão tem que caber na tela (rolando, se for
//   uma lista), nada pode estar por cima dele, um não pode encostar no outro, o tamanho tem que dar para o dedo e o texto não pode ser cortado
//   nem ficar escondido atrás de outra coisa. Título em duas linhas não pode ter uma linha encostando na outra.
// DE ONDE VEM: Telas e menus. O botão que saía da tela, o que ficava atrás de outro, os que encostavam e o aviso escondido atrás do Jogar,
//   em dezembro de 2026.
//
import { teste, abreJogo, confere } from "./apoio/jogo.js";
import { olhaBotoes } from "./apoio/botoes.js";

const n = (k: number) => ({ motor: k, asas: k, casco: k, canhao: k, radar: k, missil: k, pintura: "original" });
const PERFIL = { nome: "Falcão Doze1", moedas: 1248250, xp: 90000, meta: "f14", cacas: { f16: n(3), f5: n(2), f4: n(0), viper: n(4), gripen: n(5), f18: n(1) }, pecas: { f14: 62, rafale: 24, su57: 35 }, caixas: { comum: 3, rara: 1, lendaria: 1 }, serie: 3 };
await teste(async () => {
  const celular = async (tela: string) => {
    const p = await abreJogo({ nome: tela, tela, perfil: PERFIL }), olha = (nome: string) => olhaBotoes(p, `${tela}, ${nome}`);
    await p.ate("__vooTeste.hangar.teste.pronta && !document.getElementById('menu-online').hidden", 30);
    await p.ate("document.fonts.status === 'loaded' && document.fonts.check('20px Teko')", 15);      // as letras do jogo vêm da internet; sem ela, valem as do aparelho
    await olha("tela inicial");
    // o aviso do prêmio que está perto, embaixo na tela inicial: todos os que o jogo pode mostrar, um de cada vez, com o texto inteiro
    const cortados: string[] = await p.roda(`const H = __vooTeste.hangar.teste, E = H.E, casa = document.getElementById('casa-quase'), antes = casa.innerHTML, l = [], ruins = [];
      for (const id of E.ORDEM) l.push({ tipo: 'caca', id, pronto: true, preco: 300000 }, { tipo: 'caca', id, falta: 299999, preco: 300000, nivel: 40, noNivel: true }, { tipo: 'caca', id, falta: 1, preco: 300000, nivel: 40 });
      for (const c of E.CONQUISTAS) for (const m of c.metas) for (const pronto of [false, true]) l.push({ tipo: 'conquista', id: c.id, nome: c.nome, texto: c.texto(m), feito: m, meta: m, moedas: 2000, pronto });
      for (const d of Object.values(E.DESAFIOS)) for (const m of d.metas) l.push({ tipo: 'desafio', texto: d.texto(m), feito: m, meta: m, moedas: 400 });
      l.push({ tipo: 'treino', moedas: 500, rara: 1, pronto: true }, { tipo: 'dia', pronto: true }, { tipo: 'base', pronto: true }, { tipo: 'base', falta: 14300000 }, { tipo: 'nivel', nivel: 49, falta: 25499, caixa: 'lendaria', moedas: 4900 });
      for (const q of l) {
        casa.innerHTML = H.faixa(Object.assign({ parte: 0.5, onde: 'premios' }, q)); const caixa = casa.firstElementChild.getBoundingClientRect();
        for (const t of casa.querySelectorAll('small, b, .q-premio, .q-pegar')) { const r = t.getBoundingClientRect(); if (t.scrollWidth > t.clientWidth + 1 && t.clientWidth || r.right > caixa.right + 0.5 || r.bottom > caixa.bottom + 0.5) ruins.push(q.tipo + ': ' + t.textContent.trim()); }
        if (caixa.height > 82) ruins.push(q.tipo + ' alto demais, ' + Math.round(caixa.height) + ' de altura: ' + casa.textContent.trim());
      }
      casa.innerHTML = antes; return l.length < 100 ? ['só ' + l.length + ' avisos na lista'] : [...new Set(ruins)]`);
    confere(`${tela}, tela inicial: todos os avisos do próximo prêmio aparecem com o texto inteiro`, !cortados.length, cortados);
    const abre = async (t: string) => { await p.roda(`__vooTeste.mostrar('${t}'); return 1`); await p.ate(`__vooTeste.tela() === '${t}'`, 10); };
    // cada aba de cada tela: todas as que aparecem dentro dela
    for (const [t, nome] of [["hangar", "Hangar"], ["caixas", "Caixas"], ["premios", "Prêmios"], ["perfil", "Perfil"], ["inicio", "Preparar voo"], ["online", "Jogar online"], ["config", "Configurações"], ["comojogar", "Como jogar"], ["creditos", "Créditos"]]) {
      await abre(t);
      const abas: number = await p.roda(`return [...document.querySelectorAll('#${t} [role=tab]')].filter((e) => e.getClientRects().length).length`);
      await olha(nome);
      for (let k = 0; k < abas; k++) {
        const qual = await p.roda(`const b = [...document.querySelectorAll('#${t} [role=tab]')].filter((e) => e.getClientRects().length)[${k}]; if (!b) return ''; b.click(); return b.textContent.trim().replace(/\\s+/g, ' ').slice(0, 24)`);
        if (qual) await olha(`${nome} › ${qual}`);
      }
    }
    await abre("inicio"); await p.roda("document.querySelector('#inicio [data-modo=missoes]').click(); return 1"); await olha("Preparar voo, escolher a missão");
    await abre("hangar"); await p.roda("__vooTeste.hangar.verCaca('su57'); return 1"); await olha("Hangar, caça que ainda não é meu");
  };
  await Promise.all(["gal", "cel", "celp"].map(celular));
}, 3);
