// NOME: Montanhas: a cidade e o campo do jeito que foram pedidos
// O QUE CONFERE: A cidade tem uns 150 km², o dobro da antiga: 60% de prédios grandes, 20% de médios, 13% de pequenos e 7% de casas, com os grandes no meio e
//   a maioria das casas nas bordas. O centro tem avenidas de 4 faixas, o resto ruas de 2, e nada fica em cima da rua. As casas aparecem inteiras até 4 km.
//   Fora da cidade há bosque, plantação e terra no lugar da grama, e a mata de pinheiros não mudou.
// DE ONDE VEM: O jogo inteiro. Pedidos de 29 e 30/12/2026 (o tamanho da cidade, "60% prédios grandes", as avenidas de 4 faixas, o raio de 4 km e o campo sem só grama).
//
import { teste, confere, diz, abreJogo } from "./apoio/jogo.js";

const ANTES = `(() => { let c; Object.defineProperty(window, 'CIDADE', { configurable: true, get: () => c, set(v) { const faz = v.criar; v.criar = (...a) => (window.__cidade = faz(...a)); c = v; } }); })()`;
await teste(async () => {
  const p = await abreJogo({ dpr: 1.5, antes: ANTES });
  if (!confere("decolou nas montanhas", await p.voa({ modo: "livre", cenario: "montanhas" }))) return;
  const r = await p.roda(`const C = CIDADE, s = { total: 0, soma: 0, tipos: { grandes: 0, medios: 0, pequenos: 0, casas: 0 }, casasNaBorda: 0, grandesFora: 0, torres: 0, naRua: [], juntos: [], vias: {} };
    const letra = (i, j) => (C.MAPA[j] || '')[i] || '.', beira = (q) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => letra(q.i + a, q.j + b) === '.');
    for (const q of C.Q) { if (!q.t) continue; const area = q.W * q.H / 1e6; s.total += area; if (q.t === 4 || q.t === 6) continue; const u = area / (q.nx * q.nz);
      for (let b = 0; b < q.nz; b++) for (let c = 0; c < q.nx; c++) { const k = C.quadraDe(q, c, b); if (k.esp) continue; s.soma += u; if (k.casas) { s.tipos.casas += u; if (beira(q)) s.casasNaBorda += u; continue; }
        const l = q.obras.filter((o) => o.x0 >= k.X0 - 1 && o.x1 <= k.X1 + 1 && o.z0 >= k.Z0 - 1 && o.z1 <= k.Z1 + 1), h = l.length ? Math.max(...l.map((o) => o.alto)) : 0; s.tipos[h >= 100 ? 'grandes' : h >= 35 ? 'medios' : 'pequenos'] += u; }
      for (const [i, o] of q.obras.entries()) { if (o.alto >= 100) { s.torres++; if (beira(q)) s.grandesFora++; } const k = C.acha((o.x0 + o.x1) / 2, (o.z0 + o.z1) / 2); if (o.n !== 75 && (o.x0 < k.x0 - 0.7 || o.x1 > k.x1 + 0.7 || o.z0 < k.z0 - 0.7 || o.z1 > k.z1 + 0.7)) s.naRua.push([o.n, Math.round(o.x0), Math.round(o.z0)]);
        for (let m = i + 1; m < q.obras.length; m++) { const v = q.obras[m]; if (o.x0 < v.x1 - 0.7 && v.x0 < o.x1 - 0.7 && o.z0 < v.z1 - 0.7 && v.z0 < o.z1 - 0.7) s.juntos.push([o.n, v.n, Math.round(o.x0), Math.round(o.z0)]); } }
      if (q.t === 3) for (const t of q.ruas) s.vias[t] = (s.vias[t] || 0) + 1; }
    s.vias = Object.assign({ de4: 0, outras: 0 }, { de4: s.vias[3] || 0, outras: Object.entries(s.vias).reduce((n, [t, v]) => n + (t === '3' ? 0 : v), 0) }); s.meiaPista = C.RUA.map((v) => v[0]); s.canteiro = C.CANTEIRO; s.ligacoes = C.estradas.length; s.alcance = window.__cidade.alcance;
    // o campo: pontos de 400 em 400 m, longe da cidade, sem lago e sem morro forte
    const R = RELEVO, f = { pontos: 0, mata: 0, cultivo: 0, grama: 0 }, pinheiro = { n: 0, soma: 0 }; for (let x = -24400; x < 24500; x += 400) for (let z = -24400; z < 24500; z += 400) { const m = R.mata(x, z); if (m > 0.5) pinheiro.n++; pinheiro.soma += m;
      if (Math.abs(x) < 8200 && Math.abs(z) < 7400) continue; if (R.agua(x, z) > 0 || R.altura(x, z) > 900) continue; const g = R.inclina(x, z); if (Math.hypot(g[0], g[1]) > 0.25) continue; f.pontos++; const folha = Math.abs(R.folha ? R.folha(x, z, 0.5) : 0), t = R.talhao ? R.talhao(x, z) : null; if (m > 0.1 || folha > 0.1) f.mata++; else if (t && t.tipo) f.cultivo++; else f.grama++; }
    s.campo = f; s.pinheiro = pinheiro; return s;`);
  diz("medidas", r);
  const parte = (v: number) => +(100 * v / r.soma).toFixed(1), T = r.tipos, perto = (v: number, alvo: number, folga: number) => Math.abs(v - alvo) <= folga, campo = (v: number) => +(100 * v / r.campo.pontos).toFixed(1);
  confere("a cidade tem uns 150 km², o dobro da antiga (73)", perto(r.total, 150, 3), r.total);
  confere("60% dela são prédios grandes, de 100 m ou mais", perto(parte(T.grandes), 60, 2), parte(T.grandes));
  confere("20% são prédios médios, de 35 a 100 m", perto(parte(T.medios), 20, 2), parte(T.medios));
  confere("13% são prédios pequenos", perto(parte(T.pequenos), 13, 2), parte(T.pequenos));
  confere("7% são casas", perto(parte(T.casas), 7, 1.5), parte(T.casas));
  confere("a maioria das casas fica nas bordas da cidade", r.casasNaBorda / T.casas >= 0.6, +(r.casasNaBorda / T.casas).toFixed(2));
  confere("prédio grande é coisa do centro: quase nenhum encosta no campo", r.torres > 3000 && r.grandesFora / r.torres <= 0.03, [r.grandesFora, r.torres]);
  confere("no centro as ruas grandes são avenidas de 4 faixas, com canteiro no meio", r.vias.de4 > 300 && r.vias.outras <= 0.03 * r.vias.de4 && r.meiaPista[3] - r.canteiro >= 7, [r.vias, r.meiaPista, r.canteiro]);
  confere("nas outras, uma faixa de 3,5 m para cada lado", r.meiaPista[1] >= 3.5 && r.meiaPista[2] >= 3.5 && r.meiaPista[2] < 7, r.meiaPista);
  confere("as ruas da cidade continuam nas estradas das montanhas", r.ligacoes >= 12, r.ligacoes);
  confere("nenhum prédio fica em cima da rua", r.naRua.length === 0, r.naRua.slice(0, 5));
  confere("nenhum prédio fica em cima de outro", r.juntos.length === 0, r.juntos.slice(0, 5));
  confere("as casas aparecem inteiras até 4 km", r.alcance === 4000, r.alcance);
  confere("fora da cidade quase não sobra lugar plano só com grama", r.campo.pontos > 3000 && campo(r.campo.grama) <= 8, [campo(r.campo.mata), campo(r.campo.cultivo), campo(r.campo.grama)]);
  confere("a mata de pinheiros continua a mesma", perto(r.pinheiro.n, 6181, 40) && perto(r.pinheiro.soma, 6195, 40), r.pinheiro);
}, 4);
