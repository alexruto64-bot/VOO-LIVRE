// NOME: Montanhas: dá para atravessar os túneis sem bater no paredão
// O QUE CONFERE: Leva o caça até os três túneis, nos dois sentidos, de quatro jeitos: um piloto que mira mal e chega torto, um que aponta para a
//   boca e larga o manche, um que desiste e puxa para cima a dois segundos da boca, e um que vem reto, mais alto que a boca, sem mexer em nada. Os
//   dois primeiros têm que atravessar sem encostar; os outros dois não podem bater no morro. Confere também o tamanho dos túneis e a boca livre.
// DE ONDE VEM: Voo e controles. Em 29/12/2026, com o manche solto, a volta do nariz para o horizonte brigava com a ajuda do chão, e o caça batia no
//   paredão. Em 30/12/2026 os túneis ficaram 3 vezes mais largos e mais altos.
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

await teste(async () => {
  const p = await abreJogo({ antes: "let s0 = 11; window.__sorte = () => { s0 = (s0 + 0x6D2B79F5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };" });
  if (!confere("decolou nas montanhas", await p.voa({ modo: "livre", cenario: "montanhas" }))) return;
  const tudo = await p.voo(`const S = window.__sorte, saida = [], V3 = a.pos.constructor;
    for (const piloto of ['torto', 'solta', 'desiste', 'cima']) for (const t of RELEVO.tuneis) for (const dir of [1, -1]) {
      for (let k = 0; k < 40 && __voo.estado !== 'voando'; k++) passa(0.25);
      const co = Math.cos(t.giro), si = Math.sin(t.giro), L = t.comp / 2, em = (s, l) => [t.x + s * co - l * si, t.z + s * si + l * co], piso = dir > 0 ? t.piso0 : t.piso1;
      const lado = (S() - 0.5) * 120, alto = piloto === 'cima' ? 125 + S() * 60 : 30 + S() * 70, [x, z] = em(-dir * (L + 1300), lado);
      // (começa já acima das árvores e das casas do primeiro meio quilômetro)
      let y0 = piso + alto; for (let q = 0; q < 600; q += 80) { const [u, w] = em(-dir * (L + 1300 - q), lado); y0 = Math.max(y0, Math.max(R.alturaPerigo(u, w), CIDADE.topo(u, w)) + 25 - q * 0.03); }
      const [bx, bz] = em(-dir * L, (S() - 0.5) * 24), by = piloto === 'cima' ? y0 : piso + 14 + (S() - 0.5) * 16, d = Math.hypot(bx - x, bz - z);
      T.manche(0, 0); T.ir(x, y0, z, Math.atan2(bx - x, -(bz - z)) * 180 / Math.PI, 0, Math.atan2(by - y0, d) * 180 / Math.PI); a.vel = 277; a.vida = 100;
      let folga = 1e9, dentro = 0, bateu = null, passou = false, s = -dir * (L + 1300), el = 0, eh = 0; const fila = [];
      for (let k = 0; k < 60 * 20 && !bateu && !passou; k++) {
        const falta = -s * dir - L;
        if (piloto === 'torto' && k % 6 === 0) {
          // mira num ponto que erra o meio em até 13 m, com um terço de segundo de atraso
          if (k % 48 === 0) { el = (S() - 0.5) * 26; eh = (S() - 0.5) * 16; }
          const [qx, qz] = em(dir * Math.max(-L, dir * s + 320), el), dx = qx - a.pos.x, dz = qz - a.pos.z, f = new V3(0, 0, -1).applyQuaternion(a.quat);
          let g = Math.atan2(-dx, -dz) - Math.atan2(-f.x, -f.z); g -= Math.PI * 2 * Math.round(g / (Math.PI * 2));
          fila.push([Math.atan2(RELEVO.piso(t, qx, qz) + 14 + eh - a.pos.y, Math.hypot(dx, dz)) - Math.asin(f.y), g]);
          if (fila.length > 3) { const [v, h] = fila.shift(); T.manche(Math.max(-0.8, Math.min(0.8, -v * 4)), Math.max(-0.8, Math.min(0.8, h * 4))); }
        } else if (piloto === 'desiste') T.manche(falta < 554 ? -1 : 0, 0);
        passa(1 / 60);
        const dx = RELEVO.grade(a.pos.x - t.x), dz = RELEVO.grade(a.pos.z - t.z), l = dz * co - dx * si, h = a.pos.y - RELEVO.piso(t, a.pos.x, a.pos.z); s = dx * co + dz * si;
        if (Math.abs(s) < L && Math.abs(l) < t.larg / 2 && h < t.alt) { dentro++; folga = Math.min(folga, t.larg / 2 - Math.abs(l), h, RELEVO.teto(a.pos.x, a.pos.y, a.pos.z) - a.pos.y); }
        if (__voo.estado === 'batido') bateu = [Math.round(s * dir + L), Math.round(l), Math.round(h)];
        passou = s * dir > L + 150;
      }
      saida.push({ piloto, tunel: t.nome, dir, bateu, dentro: dentro > 20, passou, folga: dentro > 20 ? +folga.toFixed(1) : null });
    }
    T.manche(0, 0);
    // o tamanho e a boca: do piso ao teto e de uma parede à outra, medidos no meio de cada túnel, e o chão na frente das bocas sem morro nem árvore
    const tam = RELEVO.tuneis.map((t) => { const co = Math.cos(t.giro), si = Math.sin(t.giro), em = (s, l) => [t.x + s * co - l * si, t.z + s * si + l * co], piso = RELEVO.piso(t, t.x, t.z), bocas = [];
      for (const dir of [1, -1]) for (let s = 40; s <= 300; s += 20) for (let l = -40; l <= 40; l += 20) { const [x, z] = em(dir * (t.comp / 2 + s), l); bocas.push(R.alturaPerigo(x, z) - (dir > 0 ? t.piso1 : t.piso0)); }
      let l = 0; while (l < 200 && !RELEVO.bate(...((q) => [q[0], piso + 20, q[1]])(em(0, l)), 0.5)) l++;
      return { nome: t.nome, larg: t.larg, alt: t.alt, teto: Math.round(RELEVO.teto(t.x, piso + 20, t.z) - piso), meia: l, boca: Math.round(Math.max(...bocas)) }; });
    return { saida, tam };`);
  const { saida: r, tam } = tudo, de = (q: string) => r.filter((x: any) => x.piloto === q), feio = (l: any[]) => l.filter((x) => x.bateu || !x.dentro || !x.passou);
  diz("folga até a parede, o teto ou o piso (m):", r.filter((x: any) => x.folga !== null).map((x: any) => x.piloto + " " + x.folga).join(", "));
  confere("os túneis têm 114 m de largura e 84 m de altura (3 vezes os de antes)", tam.length === 3 && tam.every((x: any) => x.larg === 114 && x.alt === 84 && Math.abs(x.teto - 84) <= 3 && Math.abs(x.meia - 57) <= 3), tam);
  confere("na frente das bocas não tem morro nem árvore", tam.every((x: any) => x.boca < 25), tam.map((x: any) => x.boca));
  confere("são 24 viagens", r.length === 24, r.length);
  confere("quem mira mal atravessa os três, nos dois sentidos", feio(de("torto")).length === 0, feio(de("torto")));
  confere("quem aponta e larga o manche atravessa também", feio(de("solta")).length === 0, feio(de("solta")));
  confere("dentro do túnel, sempre a 9 m ou mais de tudo", r.every((x: any) => x.folga === null || x.folga >= 9), r.map((x: any) => x.folga));
  confere("quem desiste a dois segundos da boca não bate no morro", de("desiste").every((x: any) => !x.bateu), de("desiste").filter((x: any) => x.bateu));
  confere("quem vem reto por cima da boca, com o manche solto, não bate no paredão", de("cima").every((x: any) => !x.bateu), de("cima").filter((x: any) => x.bateu));
}, 6);
