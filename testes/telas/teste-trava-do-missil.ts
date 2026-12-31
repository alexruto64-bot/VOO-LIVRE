// NOME: A trava do míssil leva 2 segundos e solta na curva fechada
// O QUE CONFERE: Com o inimigo reto na frente, a trava fecha em 2 segundos e fica; em curva leve ela também segura. Numa curva fechada o círculo
//   aperta e ela cai logo, e aí é preciso centralizar e esperar os 2 segundos de novo. O nariz não vai mais sozinho atrás do inimigo. Os caças do
//   computador seguem a mesma regra contra a pessoa.
// DE ONDE VEM: Armas. Pedido de 28/12/2026: a trava estava forte demais, porque a ajuda da mira grudava o nariz no inimigo e ela nunca soltava.
//
import { teste, confere, abreJogo, diz } from './apoio/jogo.js';

await teste(async () => {
  const p = await abreJogo();
  confere('o 5 × 5 começou', await p.voa({ modo: 'equipe', cenario: 'litoral' }));
  // um alvo que voa como o teste manda: reto por "antes" segundos, virando a "giro" graus por segundo por "dura" segundos e reto de novo por
  // "depois" segundos. segue: a força com que a pessoa leva o nariz atrás dele (0 = manche solto; depois da curva, sempre centraliza). Devolve
  // quando travou, quando soltou, quando a conta recomeçou e quando travou de novo, em segundos
  await p.voo(`
    const V = a.pos.constructor, Q = a.quat.constructor, CIMA = new V(0, 1, 0);
    window.__cena = (giro, segue, antes, dura, depois) => {
      const alvo = T.caca(R.inimigos.findIndex((i) => i.vivo && i.time !== a.time));
      for (const i of R.inimigos) { i.treino = { vel: 1, fica: 1e6 }; if (i !== alvo) { i.pos.set(0, 9000, 60000); i.vel = 280; } }
      T.manche(0, 0); T.ir(0, 2600, 0, 0, 0, 0); a.vel = 278; a.invulneravel = 999;
      const f = new V(0, 0, -1).applyQuaternion(a.quat), hist = [];
      alvo.pos.set(0, 9000, 60000); passa(0.7); T.ir(0, 2600, 0, 0, 0, 0); a.vel = 278;      // longe: a trava de antes cai
      alvo.quat.copy(a.quat); alvo.pos.copy(a.pos).addScaledVector(f, 1100); alvo.vel = 278; alvo.vida = 100;
      let travou = null, soltou = null, conta = null, denovo = null, desvio = 0, t = 0;
      for (; t < antes + dura + depois; t += 1 / 60) {
        const gira = t < antes || t > antes + dura ? 0 : giro, forca = t > antes + dura ? 5 : segue;
        alvo.vel = 278; alvo.quat.premultiply(new Q().setFromAxisAngle(CIMA, gira / 57.3 / 60)); alvo.treino.vel = 1; alvo.treino.fica = -1e6;
        const nariz = new V(0, 0, -1).applyQuaternion(a.quat), para = alvo.pos.clone().sub(a.pos).normalize(), h = (v) => Math.atan2(-v.x, -v.z);
        hist.push(h(para) - h(nariz)); const e = hist[Math.max(0, hist.length - 16)];
        T.manche(0, Math.max(-1, Math.min(1, e * forca)));
        T.avancar(1 / 60, 60, true);
        const c = T.combate(), tr = c.travado === alvo.nome;
        if (tr && travou === null) travou = t; if (!tr && travou !== null && soltou === null) soltou = t; if (tr && soltou !== null && denovo === null) denovo = t;
        if (soltou !== null && denovo === null) { if (c.candidato !== alvo.nome) conta = null; else if (conta === null) conta = t; }
        desvio = Math.max(desvio, nariz.angleTo(para) * 57.3);
      }
      const s = (x) => (x === null ? null : +x.toFixed(2));
      return { travou: s(travou), soltou: s(soltou), conta: s(conta), denovo: s(denovo), desvio: Math.round(desvio) };
    };`);
  const cena = (giro: number, segue: number, antes: number, dura: number, depois = 0) => p.roda(`return window.__cena(${giro}, ${segue}, ${antes}, ${dura}, ${depois});`);

  const reto = await cena(0, 0, 9, 0);
  diz('reto', reto);
  confere('reto: trava em 2 segundos', reto.travou >= 1.85 && reto.travou <= 2.3, reto);
  confere('reto: a trava fica', reto.travou !== null && reto.soltou === null, reto);
  const leve = await cena(7, 5, 3, 8);
  diz('curva leve, seguindo', leve);
  confere('curva leve: a trava segura', leve.travou !== null && leve.soltou === null, leve);
  const solto = await cena(28, 0, 3, 6);
  diz('curva fechada, manche solto', solto);
  confere('curva fechada: a trava solta em até 1,8 s', solto.soltou !== null && solto.soltou - 3 <= 1.8, solto);
  confere('curva fechada: sem mexer no manche, o inimigo sai do círculo', solto.desvio > 25 && solto.denovo === null, solto);
  const segue = await cena(28, 5, 3, 9);
  diz('curva fechada, seguindo', segue);
  // a trava que caiu recomeça do zero: mais 2 s com ele no meio
  const volta = await cena(28, 0, 3, 2.5, 8);
  diz('curva fechada e depois centraliza', volta);
  confere('soltou na curva, centralizou: trava de novo', volta.soltou !== null && volta.denovo !== null, volta);
  confere('soltou na curva: os 2 segundos recomeçam do zero', volta.conta !== null && volta.denovo - volta.conta >= 1.9 && volta.denovo - volta.conta <= 2.2, volta);

  // os do computador contra a pessoa: um deles atrás, com ela 10 graus fora do nariz dele. Reto, o círculo inteiro pega; em curva fechada, não
  const pc = await p.roda(`const T = __vooTeste, R = __vooRede, a = R.aviao, Q = THREE.Quaternion, V = THREE.Vector3, CIMA = new V(0, 1, 0), i = R.inimigos.find((x) => x.vivo && x.time !== a.time);
    const anda = (giro, s) => { for (let t = 0; t < s; t += 1 / 60) {
      T.manche(0, 0); a.vida = 100; a.invulneravel = 9; a.quat.premultiply(new Q().setFromAxisAngle(CIMA, giro / 57.3 / 60));
      for (const o of R.inimigos) { o.tempoMissil = o.tempoFoguete = o.tempoTiro = 99; if (o !== i) { o.pos.set(0, 9000, 60000); } }
      i.treino = null; i.alvo = a; i.vida = 100; i.pos.copy(a.pos).addScaledVector(new V(0, 0, -1).applyQuaternion(a.quat), -1200);
      i.quat.setFromRotationMatrix(new THREE.Matrix4().lookAt(i.pos, a.pos, CIMA)).premultiply(new Q().setFromAxisAngle(CIMA, 10 / 57.3));
      T.avancar(1 / 60, 60, true); } return +i.trava.toFixed(2); };
    T.ir(0, 2600, 0, 0, 0, 0); a.vel = 278; anda(0, 0.5); i.trava = 0; const reto = anda(0, 2.5), curva = anda(30, 1.5), depois = anda(0, 1); return { reto, curva, depois };`);
  diz("o do computador, contando", pc);
  confere("o do computador trava em quem voa reto", pc.reto > 2, pc);
  confere("o do computador perde a trava de quem faz curva fechada", pc.curva === 0, pc);
  confere("e recomeça a conta do zero", pc.depois > 0.4 && pc.depois < 1.2, pc);
});
