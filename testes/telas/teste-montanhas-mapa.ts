// NOME: Montanhas: chão, lago, túnel e árvores no lugar certo
// O QUE CONFERE: O mapa das montanhas abre com o cartão dele no menu. A altura na tela é a do chão de verdade, dentro do túnel também. Cair no lago dá
//   "Você caiu no lago", com o respingo na altura da água dali. Um tiro não atravessa o morro, mas passa por dentro do túnel. Bater numa árvore
//   derruba. As nuvens passam por cima das montanhas e voltam ao lugar nos outros mapas.
// DE ONDE VEM: O jogo inteiro. O mapa das montanhas entrou em 29/12/2026; em 30/12/2026 os túneis ficaram 3 vezes maiores.
//
import fs from "node:fs";
import { teste, confere, diz, abreJogo, onde } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo();
  confere("o cartão do mapa está no menu, com a foto", await p.roda("const b = document.querySelector('#cenarios [data-cenario=\"montanhas\"]'); return !!b && /montanhas_12/.test(b.querySelector('img').src)") && fs.existsSync(onde("cenarios/montanhas_12.webp")));
  if (!confere("decolou nas montanhas", await p.voa({ modo: "livre", cenario: "montanhas" }))) return;
  const lista: string[] = (await p.roda("return __vooTeste.arquivos()")).filter((u: string) => u.includes("cenarios/montanhas/")).map((u: string) => decodeURI(u.replace(/^https?:\/\/[^/]+\//, "").replace(/\?.*$/, "")));
  const tem = fs.readdirSync(onde("cenarios/montanhas"), { recursive: true }).map((x) => String(x).replace(/\\/g, "/")).filter((x) => /\.\w+$/.test(x)).map((x) => "cenarios/montanhas/" + x);
  confere("os arquivos do mapa ficam guardados para jogar sem internet", lista.length > 20 && tem.every((x) => lista.includes(x)) && lista.every((x) => tem.includes(x)), { faltam: tem.filter((x) => !lista.includes(x)), sobram: lista.filter((x) => !tem.includes(x)) });
  const r = await p.voo(`const s = {}, V3 = a.pos.constructor, t = RELEVO.tuneis[0], co = Math.cos(t.giro), si = Math.sin(t.giro), mostrada = () => parseInt(document.getElementById('hud-vel').parentElement.textContent.split('km/h')[1] || document.getElementById('hud-vel').textContent.split('km/h')[1]);
    // por cima do lago e dentro do túnel
    T.ir(7454, 59.1 + 300, 12108, 60, 0, 0); passa(0.05); s.lago = [Math.round(a.pos.y - T.altura(a.pos.x, a.pos.z)), RELEVO.agua(a.pos.x, a.pos.z) > 0];
    T.ir(t.x, RELEVO.piso(t, t.x, t.z) + 14, t.z, Math.atan2(co, -si) * 180 / Math.PI, 0, 0); passa(0.3); T.avancar(0.05, 60); s.tunel = [T.chao().tunel, Math.round(a.pos.y - RELEVO.chao(a.pos.x, a.pos.y, a.pos.z)), Math.round(RELEVO.altura(a.pos.x, a.pos.z) - a.pos.y), document.body.innerText.match(/km\\/h\\s*(\\d+)/) ? +document.body.innerText.match(/km\\/h\\s*(\\d+)/)[1] : null];
    // de uma ponta do túnel à outra se enxerga por dentro, e não por fora
    const ponta = (q, alto) => new V3(t.x + co * t.comp * 0.45 * q, RELEVO.piso(t, t.x, t.z) + alto, t.z + si * t.comp * 0.45 * q); s.ve = [T.visivel(ponta(-1, 14), ponta(1, 14)), T.visivel(ponta(-1.6, t.alt + 40), ponta(1.6, t.alt + 40))]; s.nuvens = Math.min(...T.nuvens().lista.map((n) => n[1]));
    // cai no lago
    T.ir(7454, 59.1 + 60, 12108, 60, 0, -70); a.vel = 277; T.config('ajudaChao', false); a.invulneravel = 0; for (let k = 0; k < 200 && __voo.estado === 'voando'; k++) passa(0.02);
    s.caiu = [__voo.estado, document.body.innerText.includes('Você caiu no lago') || /caiu no lago/i.test(document.body.innerText), Math.round(a.pos.y - 59.1)]; T.config('ajudaChao', true); for (let k = 0; k < 60 && __voo.estado !== 'voando'; k++) passa(0.2);
    // uma árvore: o tronco derruba, 25 m acima da copa não
    let q = null; for (let k = 0; k < 4000 && !q; k++) { const x = -3000 + (k % 80) * 9.6, z = 9000 + Math.floor(k / 80) * 9.6, h = RELEVO.altura(x, z); if (MATA.bate(x, h + 14, z)) q = [x, h, z]; } s.arvore = !!q && !MATA.bate(q[0], q[1] + 80, q[2]);
    return s;`);
  await p.solta(); diz("medidas", r);
  confere("em cima do lago, a água é o chão", r.lago[1] && Math.abs(r.lago[0] - 300) <= 3, r.lago);
  confere("dentro do túnel, a altura é até o piso dele", /curto/i.test(r.tunel[0]) && r.tunel[1] >= 8 && r.tunel[1] <= 20 && r.tunel[2] > 100, r.tunel);
  confere("por dentro do túnel se enxerga de uma ponta à outra; através do morro, não", r.ve[0] === true && r.ve[1] === false, r.ve);
  confere("as nuvens ficam por cima das montanhas", r.nuvens > 3000, r.nuvens);
  confere("caiu no lago: a frase certa e na altura da água", r.caiu[0] === "batido" && r.caiu[1] && Math.abs(r.caiu[2]) < 12, r.caiu);
  confere("as árvores são duras, e só até a altura delas", r.arvore, r.arvore);
  confere("depois delas, a cidade abre normal", await p.voa({ modo: "livre", cenario: "cidade" }) && await p.roda("return !__vooTeste.partes || __voo.cenario === 'cidade'"));
  const c = await p.roda("const T = __vooTeste; T.ir(0, 700, 5600, 0, 0, 0); T.avancar(0.3, 60); return { nuvens: Math.max(...T.nuvens().lista.map((n) => n[1])), folga: T.chao().folga, estado: __voo.estado, tunel: T.chao().tunel }");
  confere("na cidade o chão é o dela", c.estado === "voando" && c.folga > 400 && c.tunel === "", c);
  confere("e as nuvens voltaram para baixo", c.nuvens < 2300, c.nuvens);
}, 4);
