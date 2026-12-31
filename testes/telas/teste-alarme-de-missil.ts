// NOME: Alarme de míssil: toca certo e se escuta no celular
// O QUE CONFERE: Com um míssil atrás do jogador, o alarme começa, repete sem falha na emenda, fica mais agudo quando ele chega perto e para quando
//   ele some. O alto-falante do celular não toca o grave: boa parte do alarme tem que estar na parte que ele toca.
// DE ONDE VEM: Armas. Pedido de 30/12/2026: um alarme feito por nós, no jeito do antigo, que no celular sumia atrás do motor.
//
import { teste, confere, abreJogo, diz } from "./apoio/jogo.js";

await teste(async () => {
  // o navegador anota cada som que o jogo põe para repetir
  const p = await abreJogo({ antes: `window.__voltas = []; const cria = BaseAudioContext.prototype.createBufferSource;
    BaseAudioContext.prototype.createBufferSource = function () { const s = cria.call(this), comeca = s.start; s.start = function (...v) { if (s.loop) window.__voltas.push(s); return comeca.apply(s, v); }; return s; };` });
  await p.envia("Runtime.evaluate", { expression: "1", userGesture: true });      // o som do navegador só liga depois de um toque

  // o arquivo: quanto dele o celular toca, e os silêncios entre os bipes em três voltas seguidas
  const f = await p.roda(`
    const som = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await (await fetch(encodeURI("SONS/alarme_missil.mp3"))).arrayBuffer());
    const toca = async (corte) => { const c = new OfflineAudioContext(1, som.length * 3, 44100), s = c.createBufferSource(); s.buffer = som; s.loop = true; let fim = s;
      for (let k = 0; corte && k < 2; k++) { const q = c.createBiquadFilter(); q.type = "highpass"; q.frequency.value = corte; fim = fim.connect(q); }
      fim.connect(c.destination); s.start(); return (await c.startRendering()).getChannelData(0); };
    const forca = (d) => Math.sqrt(d.reduce((t, v) => t + v * v, 0) / d.length), tudo = await toca(0), alto = [], silencios = [];
    for (let i = 0; i + 264 <= tudo.length; i += 88) alto.push(forca(tudo.subarray(i, i + 264)));      // de 2 em 2 milésimos de segundo
    const minimo = Math.max(...alto) * 0.25; let quieto = -1;
    alto.forEach((v, i) => { if (v < minimo) { if (quieto < 0) quieto = i; } else { if (quieto > 0) silencios.push(Math.round((i - quieto) * 88 / 44.1)); quieto = -1; } });
    return { segundos: som.duration, celular: +(forca(await toca(500)) / forca(tudo)).toFixed(3), silencios };`);
  diz("o arquivo", f);
  confere("boa parte do alarme está no que o celular toca (no antigo era 0,20)", f.celular > 0.35, f.celular);
  confere("repete sem falha: todos os silêncios entre os bipes são iguais, até na emenda", f.silencios.length > 6 && Math.max(...f.silencios) - Math.min(...f.silencios) <= 10, f.silencios);

  // no voo, com um míssil posto a cada distância
  confere("decolou no mata-mata", await p.voa({ modo: "equipe", cenario: "litoral" }));
  const r = await p.voo(`
    const dorme = (ms) => new Promise((f) => setTimeout(f, ms)), alarme = () => window.__voltas.filter((s) => Math.abs(s.buffer.duration - ${f.segundos}) < 0.002).pop(), veio = {};
    const calmo = () => { a.vida = 100; a.invulneravel = 9; a.pos.y = 2500; for (const i of R.inimigos) { i.pos.y = 9000; i.tempoMissil = i.tempoFoguete = i.tempoTiro = 99; } };
    passa(0.5, () => { calmo(); R.misseis.length = 0; }); veio.antes = __voo.alerta().som;
    const i = R.inimigos[0]; i.vivo = true; i.pos.copy(T.aFrente(-3000)); i.quat.copy(a.quat); i.grupo.quaternion.copy(a.quat); i.vel = a.vel; T.missilInimigo(); passa(0.3, calmo);
    const x = R.misseis.find((k) => k.guiado && k.alvo === a); if (!x) return veio;
    const tom = async (d) => { x.pos.copy(T.aFrente(-d)); x.rastreando = true; passa(1 / 60, calmo); await dorme(700); return alarme() ? +alarme().playbackRate.value.toFixed(3) : null; };
    veio.longe = await tom(1600); veio.meio = await tom(750); veio.perto = await tom(150); veio.com = __voo.alerta(); veio.repete = !!alarme() && alarme().loop;
    R.misseis.length = 0; passa(0.1, calmo); veio.depois = __voo.alerta().som; return veio;`);
  diz("no voo", r);
  confere("sem míssil, o alarme fica quieto", r.antes === false, r.antes);
  confere("com um míssil atrás, o alarme toca e repete", !!r.com && r.com.som && r.repete, r);
  confere("com o míssil longe, o tom é o normal", Math.abs(r.longe - 1) < 0.02, r.longe);
  confere("na metade do caminho, o tom já subiu 15%", Math.abs(r.meio - 1.15) < 0.02, r.meio);
  confere("com o míssil colado, o tom sobe quase 30%", r.perto > 1.24 && r.perto <= 1.301, r.perto);
  confere("sem o míssil, o alarme para", r.depois === false, r.depois);
}, 3);
