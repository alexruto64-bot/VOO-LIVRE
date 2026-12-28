// Jogadores de teste no online: cada um é um celular separado, com o jogador dele, na sala do servidor do próprio teste.
//   const [a, b] = await turma(["Teste 1", "Teste 2"], { pcs: 0 });      // a é quem criou a sala; todos já voando
import { abreJogo, confere, espera } from './jogo.js';

const id = (x) => `document.getElementById('${x}')`;
export const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Abre o jogo e vai até a tela do online, com o nome escrito. */
export async function jogador(nome, opc = {}) {
  const p = await abreJogo(Object.assign({ nome }, opc));
  p.online = async () => {
    await p.ate(`!${id('menu-online')}.hidden`, 30);
    if (await p.roda('return __vooTeste.tela() !== "online"')) { await p.roda(`${id('menu-online')}.click(); return 1`); await p.ate('__vooTeste.tela() === "online"', 10); }
    await p.roda(`${id('on-nome')}.value = ${JSON.stringify(nome)}; return 1`);
  };
  p.naSala = () => p.ate(`!${id('sala')}.hidden && ${id('sala-codigo')}.textContent.trim().length === 4`, 20);
  p.cria = async () => { await p.online(); await p.roda(`${id('on-criar')}.click(); return 1`); if (!await p.naSala()) throw new Error(nome + ': não criou a sala'); return p.roda(`return ${id('sala-codigo')}.textContent.trim()`); };
  p.entra = async (codigo) => { await p.online(); await p.roda(`${id('on-codigo')}.value = '${codigo}'; document.querySelector('#on-form button').click(); return 1`); };
  p.voando = (s = 60) => p.ate('__voo.estado === "voando" && __vooRede.rede', s);
  // muda o número de caças do computador, tocando no + ou no −
  p.poePcs = (n) => p.roda(`const v = () => +${id('sala-pcs-n')}.textContent; for (let k = 0; k < 40 && v() !== ${n}; k++) { document.querySelector('#sala-pcs [data-soma="' + (v() > ${n} ? -1 : 1) + '"]').click(); await new Promise((r) => setTimeout(r, 40)); } return v()`);
  // o caça de outra pessoa, visto deste aparelho
  p.doOutro = (num) => p.roda(`const i = __vooRede.inimigos.find((x) => x.num === ${num}), f = __vooRede.fichas.find((x) => x.id === ${num}); return { vivo: !!i && i.vivo, vida: i ? Math.round(i.vida) : null, pos: i ? i.pos.toArray() : null, caca: i ? i.modelo || (i.ficha && i.ficha.modelo) || null : null, fora: !!(f && f.fora), mortes: f ? f.mortes : null }`);
  p.eu = () => p.roda('return __vooRede.rede && __vooRede.rede.eu');
  p.pausa = () => p.roda('window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyP", key: "p" })); return 1');
  p.meu = () => p.roda(`const a = __vooRede.aviao; return { estado: __voo.estado, viva: !!__vooRede.pausaViva, menu: !${id('pausa')}.hidden, vida: Math.round(a.vida), pos: a.pos.toArray() }`);
  return p;
}
/** Uma sala com todos voando. opc: { pcs, cada: [opções de cada jogador], servidor } */
export async function turma(nomes, opc = {}) {
  const l = [];
  for (const [k, n] of nomes.entries()) l.push(await jogador(n, Object.assign({ servidor: opc.servidor }, (opc.cada || [])[k])));
  const codigo = await l[0].cria();
  await l[0].poePcs(opc.pcs || 0);
  for (const p of l.slice(1)) { await p.entra(codigo); if (!await p.naSala()) throw new Error(p.nome + ': não entrou na sala'); }
  await l[0].ate(`!${id('sala-comecar')}.disabled`, 10);
  await l[0].roda(`${id('sala-comecar')}.click(); return 1`);
  const voam = await Promise.all(l.map((p) => p.voando()));
  confere('todos da sala estão voando', voam.every(Boolean), voam);
  for (const p of l) await p.ate(`__vooRede.inimigos.filter((i) => i.pessoa).length === ${nomes.length - 1}`, 20);
  await espera(3600);      // sai da proteção do começo
  for (const p of l) p.num = await p.eu();
  l.codigo = codigo; l.sala = l[0].salas.get(codigo);
  return l;
}
