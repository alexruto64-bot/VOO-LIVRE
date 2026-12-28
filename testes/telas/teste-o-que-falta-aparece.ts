// NOME: Hangar e perfil: o que você ainda não tem aparece apagado, nunca some
// O QUE CONFERE: Com um jogador que só tem o primeiro caça, abre o hangar, as pinturas e o perfil. Os 13 caças, todas as pinturas e todas as fotos
//   têm que aparecer na tela, com nome e preço ou cadeado: é o que dá vontade de juntar. As trancadas ficam mais escuras que as dele.
// DE ONDE VEM: Hangar, moedas e prêmios. 28/12/2026: um estilo do texto do comandante apagou de vez as fotos, as pinturas e os caças trancados.
//
import { teste, confere, abreJogo, regras } from "./apoio/jogo.js";

// de cada item: quanto dele aparece (a opacidade dele vezes a de quem o contém) e se a figura carregou
const OLHA = (sel: string) => `return [...document.querySelectorAll('${sel}')].map((e) => { let o = 1; for (let q = e; q; q = q.parentElement) o *= +getComputedStyle(q).opacity; const r = e.getBoundingClientRect(), i = e.querySelector('img'), s = getComputedStyle(e);
  return { quem: e.dataset.caca || e.dataset.tinta || e.dataset.foto || e.textContent.trim().slice(0, 20), aparece: Math.round(o * 100) / 100, tamanho: [Math.round(r.width), Math.round(r.height)], sumido: !!e.closest('[hidden]') || s.visibility === 'hidden', figura: i ? i.complete && i.naturalWidth > 0 : true, falta: e.classList.contains('falta'), trancado: !!e.querySelector('svg') }; })`;

await teste(async () => {
  const E = (regras() as any).VOO_ECONOMIA, p = await abreJogo({ nome: "quem está começando", perfil: { moedas: 900, xp: 1500, cacas: { f16: {} } } }); await p.menu();
  const olha = async (nome: string, sel: string, quantos: number) => {
    await p.ate(`document.getAnimations().every((a) => a.playState !== 'running' || !isFinite(a.effect.getComputedTiming().endTime))`, 6); await p.espera(300);
    await p.roda(`for (const e of document.querySelectorAll('${sel}')) { e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); } return 1`);
    await p.ate(`[...document.querySelectorAll('${sel} img')].every((i) => i.complete && i.naturalWidth > 0)`, 10);
    const l = await p.roda(OLHA(sel)), ruins = l.filter((x: any) => x.aparece < 0.6 || x.sumido || x.tamanho[0] < 26 || x.tamanho[1] < 26 || !x.figura);
    await p.foto(nome.replace(/ /g, "-"));
    confere(`${nome}: são ${quantos}`, l.length === quantos, l.length); confere(`${nome}: todos aparecem`, l.length > 0 && !ruins.length, ruins.slice(0, 4));
    confere(`${nome}: há trancados, para ter o que juntar`, l.filter((x: any) => x.falta).length > 3, l.filter((x: any) => x.falta).length); return l;
  };
  await p.roda("__vooTeste.mostrar('hangar'); return 1"); await p.ate("document.querySelectorAll('#hangar .hg-cartao').length > 0", 20);
  await olha("caças", "#hangar .hg-cartao", E.ORDEM.length);
  await p.roda("__vooTeste.hangar.verCaca('f16'); document.querySelector('#hangar [data-aba=\"pintura\"]').click(); return 1"); await p.ate("document.querySelectorAll('#hangar .tinta').length > 0", 10);
  await olha("pinturas", "#hangar .tinta", E.PINTURAS.length);
  await p.roda("__vooTeste.mostrar('perfil'); return 1"); await p.ate("document.querySelectorAll('#perfil .pf-foto').length > 0", 10);
  await olha("fotos", "#perfil .pf-foto", E.FOTOS.length);
}, 2);
